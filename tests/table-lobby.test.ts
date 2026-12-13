// @vitest-environment node
/** The waiting room and dropped players, on the real Worker against SQLite. */
import { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TableDatabase, TableServerEnv } from "../deploy/sites/worker.js";

let env: TableServerEnv;
let server: { fetch(request: Request, env: TableServerEnv): Promise<Response> };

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
        first: () => Promise.resolve(statement.get(...(values as never[])) ?? null),
        run: () => Promise.resolve({ meta: { changes: Number(statement.run(...(values as never[])).changes) } }),
      };
      return bound as unknown as ReturnType<TableDatabase["prepare"]>;
    },
  };
}

beforeEach(async () => {
  // The first load of the server's rules takes over ten seconds when the whole suite is loading at once.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.resetModules();
  server = (await import("../deploy/sites/worker.js")).default;
  env = { DB: asDatabase(new DatabaseSync(":memory:")), ASSETS: { fetch: () => Promise.resolve(new Response("")) } };
}, 60_000);

afterEach(() => {
  vi.useRealTimers();
});

const later = (seconds: number) => vi.setSystemTime(Date.now() + seconds * 1000);
const post = (path: string, body: unknown) =>
  server.fetch(new Request(`https://t.test/api/table/${path}`, { method: "POST", body: JSON.stringify(body) }), env);

interface Seat {
  code: string;
  token: string;
}

interface Room {
  version: number;
  started: boolean;
  joinBy: number;
  computer: boolean;
  seats: { name: string; joined: boolean; computer: boolean; away: boolean }[];
  state: { turn: number; seats: string[]; active: number; log: string[] };
}

async function open(game: string, options: object = {}): Promise<Seat> {
  const response = await post("new", { game, name: "Alice", options });
  expect(response.status).toBe(200);
  return (await response.json()) as Seat;
}

async function sit(code: string, name = "Bob"): Promise<Seat> {
  const response = await post("join", { code, name });
  expect(response.status).toBe(200);
  return (await response.json()) as Seat;
}

const read = async ({ code, token }: Seat): Promise<Room> =>
  (await (await server.fetch(new Request(`https://t.test/api/table/state?code=${code}&token=${token}`), env)).json()) as Room;

const seatDo = (at: Seat, what: string, seat?: number) => post("seat", { code: at.code, token: at.token, do: what, seat });

const endTurn = async (at: Seat, seat: number, order = true) =>
  post("action", {
    code: at.code,
    token: at.token,
    version: (await read(at)).version,
    action: order ? { seat, id: "end-turn", order: { type: "end-turn" } } : { seat, id: "endTurn" },
  });

describe("the waiting period", () => {
  it("lasts five minutes unless the host chooses, and nothing is played until the game starts", async () => {
    const host = await open("war-packs", { packId: "serpent" });
    const room = await read(host);
    expect(room.started).toBe(false);
    expect(room.joinBy - Date.now()).toBe(5 * 60 * 1000);
    expect((await endTurn(host, 0)).status).toBe(403);
    const long = await read(await open("war-packs", { packId: "serpent", wait: 30 }));
    expect(long.joinBy - Date.now()).toBe(30 * 60 * 1000);
  });

  it("starts by itself when every seat is taken", async () => {
    const host = await open("war-packs", { packId: "serpent" });
    await sit(host.code);
    expect((await read(host)).started).toBe(true);
    expect((await endTurn(host, 0)).status).toBe(200);
  });

  it("lets the host alone wait longer, or start with the computer in the empty seats", async () => {
    const host = await open("war-packs", { packId: "shatteredfortress" });
    const other = await sit(host.code);
    later(301);
    expect((await seatDo(other, "start")).status).toBe(403);
    expect((await seatDo(host, "wait")).status).toBe(200);
    expect((await read(host)).joinBy - Date.now()).toBe(5 * 60 * 1000);
    expect((await seatDo(host, "start")).status).toBe(200);
    const room = await read(other);
    expect(room.started).toBe(true);
    expect(room.seats.map((seat) => seat.computer)).toEqual([false, false, ...Array<boolean>(9).fill(true)]);
  });

  it("closes the game to newcomers once it starts", async () => {
    const host = await open("war-packs", { packId: "shatteredfortress" });
    await seatDo(host, "start");
    const late = await post("join", { code: host.code, name: "Late" });
    expect(late.status).toBe(409);
    expect(((await late.json()) as { error: string }).error).toMatch(/already started/);
  });

  it("does not start a game alone where there is no computer player", async () => {
    const host = await open("alpha-strike");
    expect((await read(host)).computer).toBe(false);
    expect((await seatDo(host, "start")).status).toBe(403);
  });

  it("has the computer play Succession Wars for an empty seat", async () => {
    const host = await open("succession-wars");
    expect((await seatDo(host, "start")).status).toBe(200);
    expect((await endTurn(host, 0, false)).status).toBe(200);
    const room = await read(host);
    expect(room.state.active).toBe(0);
    expect(room.state.turn).toBeGreaterThan(1);
  });
});

describe("a player who drops", () => {
  async function game() {
    const host = await open("war-packs", { packId: "serpent" });
    const other = await sit(host.code);
    return { host, other };
  }

  it("is shown as away after a long silence or on leaving, and not before", async () => {
    const { host, other } = await game();
    later(100);
    await read(host);
    expect((await read(host)).seats[1]?.away).toBe(false);
    later(100);
    expect((await read(host)).seats[1]?.away).toBe(true);
    await read(other);
    expect((await read(host)).seats[1]?.away).toBe(false);
    await seatDo(other, "leave");
    expect((await read(host)).seats[1]?.away).toBe(true);
  });

  it("is replaced by the computer only when the one who stayed says so", async () => {
    const { host, other } = await game();
    expect((await seatDo(host, "computer", 1)).status).toBe(403);
    await seatDo(other, "leave");
    expect((await endTurn(host, 0)).status).toBe(200);
    expect((await seatDo(host, "computer", 1)).status).toBe(200);
    const room = await read(host);
    expect(room.seats[1]?.computer).toBe(true);
    expect(room.state.seats[1]).toBe("");
    // The computer took the waiting turn, so it is the host's move again.
    expect((await endTurn(host, 0)).status).toBe(200);
  });

  it("can be the host, and then the other player decides", async () => {
    const { host, other } = await game();
    await seatDo(host, "leave");
    expect((await seatDo(other, "computer", 0)).status).toBe(200);
    expect((await read(other)).seats[0]?.computer).toBe(true);
  });

  it("takes the seat back on returning", async () => {
    const { host, other } = await game();
    await seatDo(other, "leave");
    await seatDo(host, "computer", 1);
    const back = await read(other);
    expect(back.seats[1]).toMatchObject({ computer: false, away: false });
    expect(back.state.seats[1]).toBe("Bob");
  });
});
