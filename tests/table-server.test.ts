// @vitest-environment node
/**
 * The table server's routes, tested against a real SQLite database: a new Worker module and a new in-memory database
 * before each test, so a counter or a room cannot leak from one test to the next. Node's own SQLite stands in for D1
 * behind the three calls the Worker makes (bind, first, run).
 */
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TableDatabase, TableServerEnv } from "../deploy/sites/worker.js";
import { emptyMap, type MapFile } from "../packages/family-battletech/src/maps/format";
import { testMech } from "../packages/family-battletech/src/maps/test-mech";
import { weaponTable } from "../packages/family-battletech/src/table/weapon-table";

const BASE = "https://tables.test";
const ALLOWED_ORIGIN = "https://salvage-rights-archive.github.io";

/** The database's own columns, so a test can age a table or fill the store without going through a route. */
let db: DatabaseSync;
let env: TableServerEnv;
let server: { fetch(request: Request, env: TableServerEnv): Promise<Response>; scheduled(controller: unknown, env: TableServerEnv): Promise<void> };
let addressCount = 0;

/** A fresh caller address per test, so the per-address counters start at nothing. */
const address = (): string => `10.9.${String(Math.floor(addressCount / 250))}.${String((addressCount += 1) % 250)}`;

/** The SQLite handle dressed as D1: the Worker only ever binds, reads one row or runs a statement. */
function asDatabase(database: DatabaseSync): TableDatabase {
  return {
    prepare(sql: string) {
      const statement = database.prepare(sql);
      let values: unknown[] = [];
      const bound = {
        bind(...next: unknown[]) {
          values = next;
          return bound;
        },
        first() {
          return Promise.resolve(statement.get(...(values as never[])) ?? null);
        },
        run() {
          const result = statement.run(...(values as never[]));
          return Promise.resolve({ meta: { changes: Number(result.changes) } });
        },
      };
      return bound as unknown as ReturnType<TableDatabase["prepare"]>;
    },
  };
}

/** The built app, standing in for the assets binding. Only a missing file answers 404. */
const assets: TableServerEnv["ASSETS"] = {
  fetch(request: Request) {
    const missing = request.url.includes("/missing");
    return Promise.resolve(new Response(missing ? "not found" : "<div id=\"root\"></html>", { status: missing ? 404 : 200 }));
  },
};

const post = (path: string, body: unknown, from = address()) =>
  server.fetch(
    new Request(`${BASE}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", "CF-Connecting-IP": from },
      body: JSON.stringify(body),
    }),
    env,
  );

const get = (path: string, from = address(), headers: Record<string, string> = {}) =>
  server.fetch(new Request(`${BASE}${path}`, { headers: { "CF-Connecting-IP": from, ...headers } }), env);

interface Created {
  code: string;
  seat: number;
  token: string;
}

/** A new table, made the way the page makes one. */
async function create(from = address()): Promise<Created> {
  const response = await post("/api/table/new", { game: "classic", name: "Alice" }, from);
  expect(response.status).toBe(200);
  return (await response.json()) as Created;
}

/** The second seat at a table, taken the way the page takes it. */
async function join(code: string, from = address()): Promise<{ seat: number; token: string; version: number }> {
  const response = await post("/api/table/join", { code, name: "Bob" }, from);
  expect(response.status).toBe(200);
  return (await response.json()) as { seat: number; token: string; version: number };
}

const stateOf = (code: string, token: string, from = address()) => get(`/api/table/state?code=${code}&token=${token}`, from);

/** A war pack table, and a token for each of the first `players` seats. */
async function warTable(packId: string, players: number) {
  const response = await post("/api/table/new", { game: "war-packs", name: "Seat 1", options: { packId } });
  expect(response.status).toBe(200);
  const made = (await response.json()) as Created;
  const tokens = [made.token];
  for (let seat = 1; seat < players; seat += 1) tokens.push((await join(made.code)).token);
  return { code: made.code, tokens };
}

interface Read {
  version: number;
  seat: number;
  seats: { name: string; joined: boolean }[];
  state: { log: string[]; seats: string[]; turn: number };
}

const read = async (code: string, token: string) => (await (await stateOf(code, token)).json()) as Read;

/** One seat's action, the way the pages send it: what was chosen, and no state. */
const act = (code: string, token: string, version: number, seat: number, id: string, extra: object = {}) =>
  post("/api/table/action", { code, token, version, action: { seat, id }, ...extra });

const order = (code: string, token: string, version: number, seat: number, type: string) =>
  post("/api/table/action", { code, token, version, action: { seat, id: type, order: { type } } });

const rowsIn = (table: "tables" | "limits"): number =>
  Number((db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);

beforeEach(async () => {
  // The first load of the server's rules takes over ten seconds when the whole suite is loading at once.
  vi.resetModules();
  const module = await import("../deploy/sites/worker.js");
  server = module.default;
  db = new DatabaseSync(":memory:");
  env = { DB: asDatabase(db), ASSETS: assets };
}, 60_000);

describe("a table", () => {
  it("answers a code, a seat and a token, and that token reads the table back", async () => {
    const made = await create();
    expect(made.code).toMatch(/^[2-9A-HJ-NP-Z]{5}$/);
    expect(made.seat).toBe(0);
    expect(made.token).toMatch(/^[a-f0-9]{64}$/);

    const response = await stateOf(made.code, made.token);
    expect(response.status).toBe(200);
    const room = (await response.json()) as { code: string; version: number; seat: number; seats: { name: string }[]; updatedAt: number };
    expect(room.code).toBe(made.code);
    expect(room.version).toBe(1);
    expect(room.seat).toBe(0);
    expect(room.seats[0]?.name).toBe("Alice");
    expect(room.seats[1]?.name).toBe("");
    expect(typeof room.updatedAt).toBe("number");
  });

  it("gives the second seat to a joiner, names it, and does not move the version", async () => {
    const made = await create();
    const joined = await join(made.code);
    expect(joined.seat).toBe(1);
    expect(joined.version).toBe(1);

    const room = (await (await stateOf(made.code, made.token)).json()) as { version: number; seats: { name: string; joined: boolean }[] };
    expect(room.version).toBe(1);
    expect(room.seats[1]).toMatchObject({ name: "Bob", joined: true });
  });

  it("makes a room with a seat for each side of a war pack, and none for a pack that is not there", async () => {
    const { code, tokens } = await warTable("shatteredfortress", 11);
    const room = await read(code, tokens[0] ?? "");
    expect(room.seats).toHaveLength(11);
    expect(room.state.seats).toEqual(["Seat 1", ...Array<string>(10).fill("Bob")]);
    const full = await post("/api/table/join", { code, name: "Late" });
    expect(full.status).toBe(409);
    expect(((await full.json()) as { error: string }).error).toMatch(/All seats/);

    expect((await post("/api/table/new", { game: "war-packs", name: "Alice", options: { packId: "nope" } })).status).toBe(400);
    expect((await post("/api/table/new", { game: "war-packs", name: "Alice", state: { seed: 1, log: [] } })).status).toBe(400);
  });

  it("seats two at any other game, and keeps none of a state the device sends", async () => {
    const response = await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: 1, log: ["forged"] }, seats: 11 });
    const made = (await response.json()) as Created;
    const room = await read(made.code, made.token);
    expect(room.seats).toHaveLength(2);
    expect(room.state.log).not.toContain("forged");
  });

  it("works out a move itself, so a state the device sends changes nothing", async () => {
    const made = await create();
    await join(made.code);
    const written = await act(made.code, made.token, 1, 0, "endTurn", { state: { seed: 1, log: ["forged"], board: {} } });
    expect(written.status).toBe(200);
    const room = await read(made.code, made.token);
    expect(room.version).toBe(2);
    expect(room.state.log).not.toContain("forged");
    expect(room.state).not.toHaveProperty("board");
  });

  it("refuses an action the game does not offer that seat, and keeps the table as it was", async () => {
    const made = await create();
    await join(made.code);
    const refused = await act(made.code, made.token, 1, 0, "win");
    expect(refused.status).toBe(403);
    expect((await read(made.code, made.token)).version).toBe(1);
  });

  it("keeps the state the Classic map board sends, since its rules are in the page", async () => {
    const response = await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: 1, log: [], board: { map: "a" } } });
    const made = (await response.json()) as Created;
    const written = await act(made.code, made.token, 1, 0, "move", { state: { seed: 1, log: [], board: { map: "b" } } });
    expect(written.status).toBe(200);
    const room = (await (await stateOf(made.code, made.token)).json()) as { state: { board: { map: string } } };
    expect(room.state.board.map).toBe("b");
  });

  it("plays a full round of a war pack through every seat", async () => {
    const { code, tokens } = await warTable("shatteredfortress", 11);
    for (let seat = 0; seat < 11; seat += 1) {
      expect((await order(code, tokens[seat] ?? "", seat + 1, seat, "end-turn")).status).toBe(200);
    }
    const room = await read(code, tokens[10] ?? "");
    expect(room.version).toBe(12);
    expect(room.seat).toBe(10);
    expect(room.state.turn).toBe(2);
  });

  it("has the computer play the sides nobody has taken", async () => {
    const { code, tokens } = await warTable("shatteredfortress", 1);
    expect((await post("/api/table/seat", { code, token: tokens[0], do: "start" })).status).toBe(200);
    expect((await order(code, tokens[0] ?? "", 2, 0, "end-turn")).status).toBe(200);
    const room = await read(code, tokens[0] ?? "");
    // Ten computer turns have passed, and it is this player's turn again.
    expect(room.state.turn).toBe(2);
    expect((await order(code, tokens[0] ?? "", room.version, 0, "end-turn")).status).toBe(200);
  });

  it("lets only the player who started a war pack reset it, and starts it from the beginning", async () => {
    const { code, tokens } = await warTable("serpent", 2);
    expect((await order(code, tokens[0] ?? "", 1, 0, "end-turn")).status).toBe(200);

    const refused = await post("/api/table/reset", { code, token: tokens[1], version: 2 });
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { error: string }).error).toMatch(/who started/);

    expect((await post("/api/table/reset", { code, token: tokens[0], version: 2 })).status).toBe(200);
    const room = await read(code, tokens[0] ?? "");
    expect(room.state.turn).toBe(1);
    expect(room.state.seats).toEqual(["Seat 1", "Bob"]);
    expect(room.state.log).toHaveLength(1);
  });

  it("refuses a write from a stale version with 409 and leaves the table alone", async () => {
    const made = await create();
    const joined = await join(made.code);
    expect((await act(made.code, made.token, 1, 0, "endTurn")).status).toBe(200);
    const before = await read(made.code, made.token);

    const stale = await act(made.code, joined.token, 1, 1, "endTurn");
    expect(stale.status).toBe(409);
    const room = (await stale.json()) as { room: { state: { log: string[] }; version: number } };
    expect(room.room.version).toBe(2);
    expect(room.room.state.log).toEqual(before.state.log);
  });

  it("refuses a write from another seat, and a token that belongs to no seat", async () => {
    const made = await create();
    const joined = await join(made.code);

    expect((await act(made.code, made.token, 1, 1, "endTurn")).status).toBe(403);
    expect((await stateOf(made.code, "0".repeat(64))).status).toBe(403);
    expect((await act(made.code, "0".repeat(64), 1, joined.seat, "endTurn")).status).toBe(403);
  });
});

describe("the limits", () => {
  it("sweeps stale counters when any caller opens a fresh window, not only when a room is made", async () => {
    const made = await create();
    const stale = Date.now() - 60_000;
    const insert = db.prepare("INSERT INTO limits (key, count, reset_at) VALUES (?, 1, ?)");
    for (let i = 0; i < 30; i += 1) insert.run(`join:stale${String(i)}`, stale);
    const before = rowsIn("limits");
    // A read from a new address opens that address's state window, which sweeps the stale counters on the way.
    expect((await stateOf(made.code, made.token)).status).toBe(200);
    expect(Number((db.prepare("SELECT COUNT(*) AS n FROM limits WHERE reset_at < ?").get(Date.now()) as { n: number }).n)).toBe(0);
    expect(rowsIn("limits")).toBeLessThan(before);
  });

  it("sweeps old tables and counters on a scheduled run", async () => {
    const made = await create();
    db.prepare("UPDATE tables SET updated_at = ? WHERE code = ?").run(Date.now() - 15 * 24 * 60 * 60 * 1000, made.code);
    db.prepare("INSERT INTO limits (key, count, reset_at) VALUES ('join:old', 1, ?)").run(Date.now() - 1000);
    await server.scheduled({}, env);
    expect(rowsIn("tables")).toBe(0);
    expect(Number((db.prepare("SELECT COUNT(*) AS n FROM limits WHERE key = 'join:old'").get() as { n: number }).n)).toBe(0);
  });

  it("stops an address at ten new tables an hour, and does not stop another address", async () => {
    const from = address();
    for (let i = 0; i < 10; i += 1) {
      expect((await post("/api/table/new", { game: "classic", name: "Alice" }, from)).status).toBe(200);
    }
    const eleventh = await post("/api/table/new", { game: "classic", name: "Alice" }, from);
    expect(eleventh.status).toBe(429);
    expect(((await eleventh.json()) as { error: string }).error).toMatch(/Too many new tables/);

    expect((await post("/api/table/new", { game: "classic", name: "Cara" })).status).toBe(200);
  });

  it("stops an address at thirty join attempts, and a wrong code counts as one", async () => {
    const from = address();
    const made = await create();
    // Thirty wrong codes use up the whole allowance, so the real code is refused: a guess costs the same as a join.
    for (let i = 0; i < 30; i += 1) {
      const response = await post("/api/table/join", { code: "Z2345", name: "Guess" }, from);
      expect(response.status).toBe(404);
    }
    const thirtyFirst = await post("/api/table/join", { code: made.code, name: "Late" }, from);
    expect(thirtyFirst.status).toBe(429);
    expect(((await thirtyFirst.json()) as { error: string }).error).toMatch(/Too many join attempts/);

    // Another address is untouched by that.
    expect((await join(made.code)).seat).toBe(1);
  });

  it("stops a room at 600 reads a minute", async () => {
    const made = await create();
    for (let i = 0; i < 600; i += 1) {
      expect((await stateOf(made.code, made.token)).status).toBe(200);
    }
    const over = await stateOf(made.code, made.token);
    expect(over.status).toBe(429);
    expect(((await over.json()) as { error: string }).error).toMatch(/read too often/);
  });

  it("stops a room at 60 writes a minute", async () => {
    const made = await create();
    const joined = await join(made.code);
    const tokens = [made.token, joined.token];
    for (let i = 0; i < 60; i += 1) {
      expect((await act(made.code, tokens[i % 2] ?? "", i + 1, i % 2, "endTurn")).status).toBe(200);
    }
    const over = await act(made.code, made.token, 61, 0, "endTurn");
    expect(over.status).toBe(429);
    expect(((await over.json()) as { error: string }).error).toMatch(/moved too often/);
  });
});

describe("a seat is proved before a counter is spent", () => {
  it("lets two joins at the same moment take one seat between them, never the same seat twice", async () => {
    const made = await create();
    const [a, b] = await Promise.all([
      post("/api/table/join", { code: made.code, name: "Bob" }),
      post("/api/table/join", { code: made.code, name: "Cara" }),
    ]);
    const statuses = [a.status, b.status].sort();
    expect(statuses).toEqual([200, 409]);
    const winner = (await (a.status === 200 ? a : b).json()) as { seat: number; token: string };
    const winnerName = a.status === 200 ? "Bob" : "Cara";
    expect(winner.seat).toBe(1);
    // The seat holds the winner's name and token: the loser did not overwrite it.
    const room = (await (await stateOf(made.code, winner.token)).json()) as { seat: number; seats: { name: string }[] };
    expect(room.seat).toBe(1);
    expect(room.seats[1]?.name).toBe(winnerName);
  });

  it("does not spend a room's read counter on a token that holds no seat", async () => {
    const made = await create();
    // More bad reads than the room's whole allowance, each from its own address.
    for (let i = 0; i < 250; i += 1) {
      expect((await stateOf(made.code, "0".repeat(64))).status).toBe(403);
    }
    expect((await stateOf(made.code, made.token)).status).toBe(200);
    expect(db.prepare("SELECT COUNT(*) AS n FROM limits WHERE key LIKE 'state:%'").get()).toEqual({ n: 1 });
  });

  it("does not spend a room's write counter on a token that holds no seat", async () => {
    const made = await create();
    await join(made.code);
    for (let i = 0; i < 70; i += 1) {
      expect((await act(made.code, "0".repeat(64), 1, 0, "endTurn")).status).toBe(403);
    }
    const real = await act(made.code, made.token, 1, 0, "endTurn");
    expect(real.status).toBe(200);
  });

  it("answers a missing room and a wrong token the same way, and stops an address after thirty refusals", async () => {
    const made = await create();
    const from = address();
    const missing = await stateOf("Z2345", "0".repeat(64), from);
    const wrong = await stateOf(made.code, "0".repeat(64), from);
    expect(missing.status).toBe(403);
    expect(wrong.status).toBe(403);
    expect(await missing.json()).toEqual(await wrong.json());
    for (let i = 0; i < 28; i += 1) expect((await stateOf("Z2345", "0".repeat(64), from)).status).toBe(403);
    const over = await stateOf(made.code, "0".repeat(64), from);
    expect(over.status).toBe(429);
    // The seat itself still reads, from that same address.
    expect((await stateOf(made.code, made.token, from)).status).toBe(200);
  });
});

describe("the life of a table", () => {
  it("refuses a read of an expired table with 410 and deletes the row", async () => {
    const made = await create();
    const longAgo = Date.now() - 15 * 24 * 60 * 60 * 1000;
    db.prepare("UPDATE tables SET updated_at = ? WHERE code = ?").run(longAgo, made.code);

    const response = await stateOf(made.code, made.token);
    expect(response.status).toBe(410);
    expect(((await response.json()) as { error: string }).error).toMatch(/expired/);
    expect(rowsIn("tables")).toBe(0);
  });

  it("refuses a new table while the store is full", async () => {
    const made = await create();
    const insert = db.prepare(
      "INSERT INTO tables (code, game, state, version, seats, created_at, updated_at) VALUES (?, 'classic', '{}', 1, '[]', ?, ?)",
    );
    const now = Date.now();
    db.exec("BEGIN");
    for (let i = 0; i < 4999; i += 1) insert.run(`Z${String(i).padStart(4, "0")}`, now, now);
    db.exec("COMMIT");
    expect(rowsIn("tables")).toBe(5000);

    const response = await post("/api/table/new", { game: "classic", name: "Late" });
    expect(response.status).toBe(503);
    expect(((await response.json()) as { error: string }).error).toMatch(/full/);
    // The table that was there was not swept away by the refusal.
    expect((await stateOf(made.code, made.token)).status).toBe(200);
  });
});

describe("cross-origin headers", () => {
  const preflight = () =>
    server.fetch(
      new Request(`${BASE}/api/table/new`, {
        method: "OPTIONS",
        headers: { Origin: ALLOWED_ORIGIN, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" },
      }),
      env,
    );

  it("answers a preflight from the Pages site with 204 and that origin", async () => {
    const response = await preflight();
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe(ALLOWED_ORIGIN);
    expect(response.headers.get("access-control-allow-methods")).toContain("POST");
    expect(response.headers.get("access-control-allow-headers")).toBe("content-type");
  });

  it("puts the origin on a real answer to that site", async () => {
    const response = await server.fetch(
      new Request(`${BASE}/api/table/new`, {
        method: "POST",
        headers: { "content-type": "application/json", Origin: ALLOWED_ORIGIN, "CF-Connecting-IP": address() },
        body: JSON.stringify({ game: "classic", name: "Alice" }),
      }),
      env,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe(ALLOWED_ORIGIN);
  });

  it("names no origin for a site we do not know, and none for a request without one", async () => {
    const stranger = await server.fetch(
      new Request(`${BASE}/api/table/new`, {
        method: "POST",
        headers: { "content-type": "application/json", Origin: "https://evil.example", "CF-Connecting-IP": address() },
        body: JSON.stringify({ game: "classic", name: "Eve" }),
      }),
      env,
    );
    expect(stranger.headers.get("access-control-allow-origin")).toBeNull();

    const plain = await get("/api/table/health");
    expect(plain.headers.get("access-control-allow-origin")).toBeNull();
  });
});

describe("the other routes", () => {
  it("says the database is there, and says it is not when it is not", async () => {
    const healthy = await get("/api/table/health");
    expect(healthy.status).toBe(200);
    expect(await healthy.json()).toEqual({ ok: true, tables: true });

    const broken: TableServerEnv = {
      DB: {
        prepare() {
          throw new Error("the database is gone");
        },
      },
      ASSETS: assets,
    };
    const answer = await server.fetch(new Request(`${BASE}/api/table/health`), broken);
    expect(answer.status).toBe(503);
    expect(await answer.json()).toEqual({ ok: false, tables: false });
  });

  it("names a joiner in the table itself, so no device writes names", async () => {
    const made = await create();
    const joined = await join(made.code);
    const room = (await (await stateOf(made.code, made.token)).json()) as { state: { sides: { name: string }[] } };
    expect(room.state.sides.map((side) => side.name)).toEqual(["Alice", "Bob"]);
    expect((await post("/api/table/name", { code: made.code, token: joined.token, version: 1 })).status).toBe(404);
  });

  it("answers an unknown API path with JSON 404, and serves anything else from the app", async () => {
    const unknown = await get("/api/table/nothing");
    expect(unknown.status).toBe(404);
    expect(((await unknown.json()) as { error: string }).error).toMatch(/no such address/);

    const page = await get("/battletech/classic/shared-table");
    expect(page.status).toBe(200);
    expect(await page.text()).toContain("id=\"root\"");

    // A deep link the assets do not hold still gets the app shell, because the app decides its own pages.
    const deepLink = await get("/missing/page", address(), { accept: "text/html" });
    expect(deepLink.status).toBe(200);
    expect(await deepLink.text()).toContain("id=\"root\"");
  });
});

describe("games that are apps of their own", () => {
  /** A site that answers every unknown address with the wrapper's front page, as FreeBuff Sites does. */
  const site = (list: string): TableServerEnv["ASSETS"] => ({
    fetch(request: Request) {
      const { pathname } = new URL(request.url);
      const files: Record<string, string> = { "/modules.json": list, "/mek/": "mek front page", "/mek/readme.html": "mek readme" };
      return Promise.resolve(new Response(files[pathname] ?? "wrapper"));
    },
  });
  /** A fresh copy of the Worker, since it reads the list of games once. */
  async function open(list: string) {
    vi.resetModules();
    const fresh = ((await import("../deploy/sites/worker.js")) as { default: typeof server }).default;
    return async (path: string, accept = "text/html") =>
      (await fresh.fetch(new Request(`${BASE}${path}`, { headers: { accept } }), { ...env, ASSETS: site(list) })).text();
  }

  it("gives a game's deep link that game's front page, and leaves files and other addresses alone", async () => {
    const at = await open(JSON.stringify([{ id: "mek" }]));
    expect(await at("/mek/")).toBe("mek front page");
    expect(await at("/mek/units/7")).toBe("mek front page");
    expect(await at("/mek/readme.html")).toBe("mek readme");
    expect(await at("/mek-two/units")).toBe("wrapper");
    expect(await at("/battletech/classic/home")).toBe("wrapper");
    expect(await at("/mek/data", "*/*")).toBe("wrapper");
  });

  it("treats a site with no list as one with no games", async () => {
    const at = await open("<html>wrapper</html>");
    expect(await at("/mek/units/7")).toBe("wrapper");
  });
});

describe("the Classic map board, played by orders", () => {
  /** An open field where each side's starting hex is in the other's reach. */
  const field: MapFile = {
    ...emptyMap("Field", 8, 8),
    deploy: [
      { name: "Red", hexes: [{ column: 4, row: 6 }] },
      { name: "Blue", hexes: [{ column: 4, row: 3 }] },
    ],
  };
  const laser = weaponTable().get("Medium Laser")![0]!;
  const unit = (side: 0 | 1) => testMech({ id: `u${String(side)}`, name: side === 0 ? "Red Hunchback" : "Blue Hunchback", side, weapons: [laser] });
  const hexOf = (side: 0 | 1) => field.deploy[side].hexes[0]!;
  const place = (side: 0 | 1) => ({ kind: "place", unit: unit(side), at: hexOf(side), facing: side === 0 ? 0 : 3 });

  interface Board {
    phase: string;
    units: { name: string; fired?: boolean }[];
    turn: { active: 0 | 1 };
    log: string[];
  }

  async function open() {
    const response = await post("/api/table/new", { game: "classic-board", name: "Alice", options: { map: field.name, mapFile: field } });
    expect(response.status).toBe(200);
    const made = (await response.json()) as Created;
    const boardNow = async () => ((await (await stateOf(made.code, made.token)).json()) as { version: number; started: boolean; state: { board: Board } });
    return { ...made, boardNow };
  }

  const send = (code: string, token: string, version: number, seat: number, ordered: unknown, extra: object = {}) =>
    post("/api/table/action", { code, token, version, action: { seat, id: "board", order: ordered }, ...extra });

  it("waits for the second player before it takes an order", async () => {
    const made = await open();
    expect(await made.boardNow()).toMatchObject({ started: false, computer: false });
    const early = await send(made.code, made.token, 1, 0, place(0));
    expect(early.status).toBe(403);
    expect(await early.json()).toEqual({ error: "The game has not started yet." });
    await join(made.code);
    expect((await made.boardNow()).started).toBe(true);
  });

  it("plays from setup to a shot, each reply carrying the table as the server holds it", async () => {
    const made = await open();
    const other = await join(made.code);
    const tokens = [made.token, other.token];
    let version = 1;
    const play = async (seat: 0 | 1, ordered: unknown): Promise<Board> => {
      const response = await send(made.code, tokens[seat]!, version, seat, ordered);
      const reply = (await response.json()) as { version: number; state: { board: Board }; error?: string };
      expect([response.status, reply.error]).toEqual([200, undefined]);
      const held = await made.boardNow();
      expect(reply.state).toEqual(held.state);
      expect(reply.version).toBe(held.version);
      version = reply.version;
      return reply.state.board;
    };
    await play(0, place(0));
    await play(1, place(1));
    await play(0, { kind: "accept", on: true });
    expect((await play(1, { kind: "accept", on: true })).phase).toBe("play");
    const rolled = await play(0, { kind: "initiative" });
    const active = rolled.turn.active;
    const shot = await play(active, { kind: "fire", from: hexOf(active), to: hexOf(active === 0 ? 1 : 0) });
    expect(shot.units.filter((one) => one.fired === true)).toHaveLength(1);
    expect(shot.log.at(-1)).toContain("Hunchback");

    const idle = active === 0 ? 1 : 0;
    const refused = await send(made.code, tokens[idle]!, version, idle, { kind: "endTurn" });
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { error: string }).error).toContain("'s turn.");
  });

  it("takes nothing a device writes itself, and keeps one side off the other's units", async () => {
    const made = await open();
    const other = await join(made.code);
    const before = await made.boardNow();
    const forged = await post("/api/table/action", { code: made.code, token: made.token, version: 1, action: { seat: 0, id: "board" }, state: { seed: 1, log: ["forged"], board: {} } });
    expect(forged.status).toBe(403);
    expect((await made.boardNow()).state).toEqual(before.state);

    expect((await send(made.code, made.token, 1, 0, place(0))).status).toBe(200);
    const theirs = await send(made.code, other.token, 2, 1, { kind: "remove", at: hexOf(0) });
    expect(theirs.status).toBe(403);
    expect(await theirs.json()).toEqual({ error: "Red Hunchback belongs to Red. Your seat moves Blue." });
  });

  it("answers the second of two orders sent at once with the table as it stands", async () => {
    const made = await open();
    const other = await join(made.code);
    expect((await send(made.code, made.token, 1, 0, place(0))).status).toBe(200);
    const late = await send(made.code, other.token, 1, 1, place(1));
    expect(late.status).toBe(409);
    expect(((await late.json()) as { room: { state: { board: Board } } }).room.state.board.units).toHaveLength(1);
  });

  it("lets only the player who opened it start again, on the same map", async () => {
    const made = await open();
    const other = await join(made.code);
    expect((await send(made.code, made.token, 1, 0, place(0))).status).toBe(200);
    expect((await post("/api/table/reset", { code: made.code, token: other.token, version: 2 })).status).toBe(403);
    expect((await post("/api/table/reset", { code: made.code, token: made.token, version: 2 })).status).toBe(200);
    expect((await made.boardNow()).state.board).toMatchObject({ units: [], phase: "setup" });
  });
});

describe("a map board on the largest map", () => {
  it("opens a table and takes it as an order", async () => {
    const big: MapFile = { ...emptyMap("Sixty square", 60, 60), deploy: [{ name: "Red", hexes: [{ column: 1, row: 1 }] }, { name: "Blue", hexes: [{ column: 60, row: 60 }] }] };
    expect(JSON.stringify(big).length).toBeGreaterThan(96 * 1024);
    const made = await post("/api/table/new", { game: "classic-board", name: "Alice", options: { map: big.name, mapFile: big } });
    expect(made.status).toBe(200);
    const host = (await made.json()) as Created;
    const guest = await join(host.code);
    const chosen = await post("/api/table/action", { code: host.code, token: host.token, version: guest.version, action: { seat: 0, id: "board", order: { kind: "map", name: big.name, file: big } } });
    expect(chosen.status).toBe(200);
  }, 30_000);
});
