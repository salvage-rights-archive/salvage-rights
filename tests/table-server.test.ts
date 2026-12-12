// @vitest-environment node
/**
 * The table server's routes, tested against a real SQLite database: a new Worker module and a new in-memory database
 * before each test, so a counter or a room cannot leak from one test to the next. Node's own SQLite stands in for D1
 * behind the three calls the Worker makes (bind, first, run).
 */
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WAR_PACKS } from "../packages/family-battletech/src/table/games/war-pack-data";
import { createWarPackTable, warPackSeatCount, warPackTableAction, warPackTableView } from "../packages/family-battletech/src/table/games/war-pack-table";
import type { TableDatabase, TableServerEnv } from "../deploy/sites/worker.js";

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
  const response = await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: 7, log: [] } }, from);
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

const rowsIn = (table: "tables" | "limits"): number =>
  Number((db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n);

beforeEach(async () => {
  vi.resetModules();
  const module = await import("../deploy/sites/worker.js");
  server = module.default;
  db = new DatabaseSync(":memory:");
  env = { DB: asDatabase(db), ASSETS: assets };
});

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
    expect(room.seats[1]).toEqual({ name: "Bob", joined: true });
  });

  it("makes a room with a seat for each side of a war pack, up to eleven", async () => {
    const response = await post("/api/table/new", {
      game: "war-packs",
      name: "Alice",
      state: { seed: 1, log: [] },
      seats: 11,
    });
    expect(response.status).toBe(200);
    const made = (await response.json()) as Created;

    const first = (await (await stateOf(made.code, made.token)).json()) as { seats: { name: string }[] };
    expect(first.seats).toHaveLength(11);
    expect(first.seats[0]?.name).toBe("Alice");

    for (let seat = 1; seat < 11; seat += 1) {
      expect((await join(made.code)).seat).toBe(seat);
    }
    const full = await post("/api/table/join", { code: made.code, name: "Late" });
    expect(full.status).toBe(409);
    expect(((await full.json()) as { error: string }).error).toMatch(/All seats/);

    // A request for more seats than the largest pack is cut to eleven.
    const wide = await post("/api/table/new", { game: "war-packs", name: "Wide", state: { seed: 2, log: [] }, seats: 99 });
    expect(wide.status).toBe(200);
    const wideMade = (await wide.json()) as Created;
    const wideRoom = (await (await stateOf(wideMade.code, wideMade.token)).json()) as { seats: unknown[] };
    expect(wideRoom.seats).toHaveLength(11);
  });

  it("seats two at any other game, whatever the request asks for", async () => {
    const response = await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: 1, log: [] }, seats: 11 });
    const made = (await response.json()) as Created;
    const room = (await (await stateOf(made.code, made.token)).json()) as { seats: unknown[] };
    expect(room.seats).toHaveLength(2);
  });

  it("writes only the seat names on a war pack, not the state the device sends", async () => {
    const state = { packId: "ilclan", turn: 2, seed: 1, log: ["a move"], seats: ["Alice", ""] };
    const response = await post("/api/table/new", { game: "war-packs", name: "Alice", state, seats: 2 });
    const made = (await response.json()) as Created;
    const second = await join(made.code);
    const written = await post("/api/table/name", {
      code: made.code,
      token: second.token,
      version: 1,
      state: { packId: "ilclan", turn: 1, seed: 2, log: ["fresh"], seats: ["Mallory", "Mallory"] },
    });
    expect(written.status).toBe(200);
    const room = (await (await stateOf(made.code, made.token)).json()) as { state: typeof state };
    expect(room.state).toEqual({ ...state, seats: ["Alice", "Bob"] });
  });

  it("refuses a war pack move that wipes or rewinds the game", async () => {
    const state = { packId: "ilclan", turn: 2, seed: 1, log: ["a move", "the start"], seats: ["Alice", "Bob"] };
    const response = await post("/api/table/new", { game: "war-packs", name: "Alice", state, seats: 2 });
    const made = (await response.json()) as Created;
    const second = await join(made.code);
    const send = (next: object) =>
      post("/api/table/action", {
        code: made.code,
        token: second.token,
        version: 1,
        action: { seat: 1, id: "end-turn" },
        state: next,
      });

    for (const bad of [
      { ...state, turn: 1, log: ["x", "a move", "the start"] },
      { ...state, log: ["the start"] },
      { ...state, packId: "serpent", log: ["x", "a move"] },
      { ...state, seats: ["Bob", "Bob"], log: ["x", "a move"] },
    ]) {
      expect((await send(bad)).status).toBe(403);
    }
    expect((await send({ ...state, turn: 3, log: ["x", "a move", "the start"] })).status).toBe(200);
  });

  it("accepts every move the war pack rules make, through to the end of each pack", async () => {
    for (const pack of WAR_PACKS) {
      const seats = warPackSeatCount(pack.id);
      let table = createWarPackTable(pack.id, ["Alice"], 7);
      const made = (await (
        await post("/api/table/new", { game: "war-packs", name: "Alice", state: table, seats })
      ).json()) as Created;
      let version = 1;
      for (let i = 0; i < pack.turns * seats && table.winner === null && table.trial === null; i += 1) {
        const seat = warPackTableView(table, 0).activeSeat;
        const next = warPackTableAction(table, seat, { type: "end-turn" }).state;
        if (next === undefined) throw new Error(`${pack.id}: no move`);
        table = next;
        // Seat 0 sends every move here: the server checks the history, and whose turn it is stays with the rules.
        const written = await post("/api/table/action", {
          code: made.code,
          token: made.token,
          version,
          action: { seat: 0, id: "end-turn" },
          state: table,
        });
        expect(written.status, `${pack.id} move ${String(i + 1)}`).toBe(200);
        version += 1;
      }
    }
  });

  it("holds an eleven-seat room and a full round of writes through every seat", async () => {
    const response = await post("/api/table/new", {
      game: "war-packs",
      name: "Seat 1",
      state: { seed: 1, log: [] },
      seats: 11,
    });
    const made = (await response.json()) as Created;
    const tokens = [made.token];
    for (let seat = 1; seat < 11; seat += 1) {
      tokens.push((await join(made.code)).token);
    }

    let version = 1;
    let log: string[] = [];
    for (let seat = 0; seat < 11; seat += 1) {
      const token = tokens[seat];
      if (token === undefined) throw new Error(`no token for seat ${String(seat)}`);
      const written = await post("/api/table/action", {
        code: made.code,
        token,
        version,
        action: { seat, id: "end-turn" },
        state: { seed: 10 + seat, log: (log = [`seat ${String(seat + 1)} ended the turn`, ...log]) },
      });
      expect(written.status).toBe(200);
      version += 1;
    }

    const lastToken = tokens[10];
    if (lastToken === undefined) throw new Error("no token for the last seat");
    const final = (await (await stateOf(made.code, lastToken)).json()) as {
      version: number;
      seat: number;
      state: { log: string[] };
    };
    expect(final.version).toBe(12);
    expect(final.seat).toBe(10);
    expect(final.state.log[0]).toBe("seat 11 ended the turn");
  });

  it("lets only the player who started a war pack reset it", async () => {
    const response = await post("/api/table/new", { game: "war-packs", name: "Alice", state: { seed: 1, log: [] }, seats: 3 });
    const made = (await response.json()) as Created;
    const second = await join(made.code);

    const refused = await post("/api/table/reset", {
      code: made.code,
      token: second.token,
      version: 1,
      state: { seed: 2, log: [] },
    });
    expect(refused.status).toBe(403);
    expect(((await refused.json()) as { error: string }).error).toMatch(/who started/);

    const allowed = await post("/api/table/reset", {
      code: made.code,
      token: made.token,
      version: 1,
      state: { seed: 2, log: [] },
    });
    expect(allowed.status).toBe(200);
  });

  it("refuses a write from a stale version with 409 and leaves the table alone", async () => {
    const made = await create();
    const joined = await join(made.code);
    const first = await post("/api/table/action", {
      code: made.code,
      token: joined.token,
      version: 1,
      action: { seat: 1, id: "endTurn" },
      state: { seed: 8, log: ["Bob ends the turn"] },
    });
    expect(first.status).toBe(200);

    const stale = await post("/api/table/action", {
      code: made.code,
      token: joined.token,
      version: 1,
      action: { seat: 1, id: "endTurn" },
      state: { seed: 9, log: ["a second, stale move"] },
    });
    expect(stale.status).toBe(409);
    const room = (await stale.json()) as { room: { state: { log: string[] }; version: number } };
    expect(room.room.version).toBe(2);
    expect(room.room.state.log).toEqual(["Bob ends the turn"]);
  });

  it("refuses a write from another seat, and a token that belongs to no seat", async () => {
    const made = await create();
    const joined = await join(made.code);

    const wrongSeat = await post("/api/table/action", {
      code: made.code,
      token: made.token,
      version: 1,
      action: { seat: 1, id: "endTurn" },
      state: { seed: 8, log: [] },
    });
    expect(wrongSeat.status).toBe(403);

    const wrongToken = await stateOf(made.code, "0".repeat(64));
    expect(wrongToken.status).toBe(403);

    const badWrite = await post("/api/table/action", {
      code: made.code,
      token: "0".repeat(64),
      version: 1,
      action: { seat: joined.seat, id: "endTurn" },
      state: { seed: 8, log: [] },
    });
    expect(badWrite.status).toBe(403);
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
      expect((await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: i, log: [] } }, from)).status).toBe(200);
    }
    const eleventh = await post("/api/table/new", { game: "classic", name: "Alice", state: { seed: 99, log: [] } }, from);
    expect(eleventh.status).toBe(429);
    expect(((await eleventh.json()) as { error: string }).error).toMatch(/Too many new tables/);

    expect((await post("/api/table/new", { game: "classic", name: "Cara", state: { seed: 1, log: [] } })).status).toBe(200);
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
    for (let i = 0; i < 60; i += 1) {
      const response = await post("/api/table/action", {
        code: made.code,
        token: joined.token,
        version: i + 1,
        action: { seat: 1, id: "endTurn" },
        state: { seed: i, log: [`move ${String(i)}`] },
      });
      expect(response.status).toBe(200);
    }
    const over = await post("/api/table/action", {
      code: made.code,
      token: joined.token,
      version: 61,
      action: { seat: 1, id: "endTurn" },
      state: { seed: 99, log: [] },
    });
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
    for (let i = 0; i < 70; i += 1) {
      const response = await post("/api/table/action", {
        code: made.code,
        token: "0".repeat(64),
        version: 1,
        action: { seat: 0, id: "endTurn" },
        state: { seed: i, log: [] },
      });
      expect(response.status).toBe(403);
    }
    const real = await post("/api/table/action", {
      code: made.code,
      token: made.token,
      version: 1,
      action: { seat: 0, id: "endTurn" },
      state: { seed: 1, log: ["a real move"] },
    });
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

    const response = await post("/api/table/new", { game: "classic", name: "Late", state: { seed: 1, log: [] } });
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
        body: JSON.stringify({ game: "classic", name: "Alice", state: { seed: 1, log: [] } }),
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
        body: JSON.stringify({ game: "classic", name: "Eve", state: { seed: 1, log: [] } }),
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

  it("writes a seat's names when the version matches, and refuses a stale one", async () => {
    const made = await create();
    const joined = await join(made.code);

    const named = await post("/api/table/name", {
      code: made.code,
      token: joined.token,
      version: 1,
      state: { seed: 7, log: [], names: ["Alice", "Bob"] },
    });
    expect(named.status).toBe(200);
    expect((await named.json()) as { version: number }).toEqual({ version: 2 });

    const stale = await post("/api/table/name", {
      code: made.code,
      token: joined.token,
      version: 1,
      state: { seed: 7, log: [], names: ["someone", "else"] },
    });
    expect(stale.status).toBe(409);
    const room = (await (await stateOf(made.code, made.token)).json()) as { state: { names: string[] } };
    expect(room.state.names).toEqual(["Alice", "Bob"]);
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
