import type { TableActionRequest, TableRoomGameId, TableStateBase } from "@salvage-rights/shared";
import {
  clearCustomServer,
  forgetRemembered,
  readCustomServer,
  readRemembered,
  serverLabel,
  serverOrder,
  setCustomServer,
  validOrigin,
  writeRemembered,
} from "./servers";

/** The server's paths. A server may be at another site, so the address is built from the origin each time. */
const API = "/api/table";

/** A seat as every device sees it. The token hash stays on the server. */
export interface RoomSeatSummary {
  name: string;
  joined: boolean;
}

/** The table as the server holds it. */
export interface RoomSnapshot {
  code: string;
  game: TableRoomGameId;
  version: number;
  state: TableStateBase;
  seats: RoomSeatSummary[];
  /** When the table last moved, so the page can say how long it has left. */
  updatedAt: number;
}

export type ApiResult<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

/** The origin this page is using, or null while no server has answered. */
let chosen: string | null = null;

/** Where the page is keeping its table, for the page to print. Empty until a server answers. */
export function tableServerName(): string {
  return chosen === null ? "" : serverLabel(chosen);
}

function message(value: unknown, fallback: string): string {
  if (typeof value === "object" && value !== null) {
    const text = (value as { error?: unknown }).error;
    if (typeof text === "string" && text !== "") return text;
  }
  return fallback;
}

/** Does this origin run the table server? A site without one answers its own page, not our JSON. */
async function probe(origin: string): Promise<boolean> {
  try {
    const response = await fetch(`${origin}${API}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return false;
    const value = (await response.json()) as { tables?: unknown };
    return value.tables === true;
  } catch {
    return false;
  }
}

/**
 * A player who runs a table server of their own names it once, with `?server=https://...` in the address. `?server=none`
 * forgets it. The choice is kept on the device, so an ordinary visit uses it without the parameter.
 */
let appliedServerParam = false;
function applyServerParam(): void {
  if (appliedServerParam) return;
  appliedServerParam = true;
  let value: string | null;
  try {
    value = new URLSearchParams(window.location.search).get("server");
  } catch {
    return;
  }
  if (value === null) return;
  if (value === "none") {
    clearCustomServer();
    return;
  }
  const origin = validOrigin(value);
  if (origin !== null) setCustomServer(origin);
}

/**
 * The server to use: the player's own server, the one that answered last, this site, then the ones the app knows.
 * The app is published on more than one site and only some of them keep tables, so it asks each in turn.
 */
async function chooseServer(): Promise<string | null> {
  applyServerParam();
  if (chosen !== null) return chosen;
  for (const server of serverOrder(readRemembered(), Date.now(), readCustomServer())) {
    if (await probe(server.origin)) {
      chosen = server.origin;
      writeRemembered(server.origin);
      return chosen;
    }
  }
  return null;
}

async function call<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  // Two tries: a server that has just gone away is dropped, and the next one is asked.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const origin = await chooseServer();
    if (origin === null) {
      return {
        ok: false,
        error: "No table server answered. Shared play needs one of the sites that keeps tables, so open it from the published site.",
        status: 0,
      };
    }
    let response: Response;
    try {
      response = await fetch(`${origin}${API}${path}`, { cache: "no-store", ...init });
    } catch {
      chosen = null;
      forgetRemembered();
      continue;
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = null;
    }
    if (!response.ok) {
      return { ok: false, error: message(body, `The table server answered ${String(response.status)}.`), status: response.status };
    }
    return { ok: true, value: body as T };
  }
  return { ok: false, error: "The table server cannot be reached just now.", status: 0 };
}

/** The state as the server can carry it: JSON, with no functions in it. */
function writable(state: TableStateBase): TableStateBase {
  return JSON.parse(JSON.stringify(state)) as TableStateBase;
}

/**
 * A new room. A game that seats more than two people gives the number of seats, up to eleven; the other games
 * leave it out and get the usual two.
 */
export function createRoom(game: TableRoomGameId, name: string, state: TableStateBase, seats?: number) {
  return call<{ code: string; seat: number; token: string }>("/new", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ game, name, state: writable(state), ...(seats === undefined ? {} : { seats }) }),
  });
}

export function joinRoom(code: string, name: string) {
  return call<{ code: string; seat: number; token: string; game: TableRoomGameId; state: TableStateBase; version: number }>("/join", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, name }),
  });
}

export function readRoom(code: string, token: string) {
  const query = new URLSearchParams({ code, token });
  return call<RoomSnapshot & { seat: number }>(`/state?${query.toString()}`);
}

export function sendAction(code: string, token: string, version: number, action: TableActionRequest, state: TableStateBase) {
  return call<{ version: number }>("/action", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, version, action, state: writable(state) }),
  });
}

/** Puts the two players' names into the table. A write like a move, so the version must still match. */
export function nameRoom(code: string, token: string, version: number, state: TableStateBase) {
  return call<{ version: number }>("/name", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, version, state: writable(state) }),
  });
}

export function resetRoom(code: string, token: string, version: number, state: TableStateBase) {
  return call<{ version: number }>("/reset", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, version, state: writable(state) }),
  });
}

/**
 * A seat's token belongs to one tab, so two tabs on one phone can sit in both seats and test a table. The code
 * outlives the tab, so a reload can find its way back.
 */
export const seatStore = {
  key: (code: string) => `sr-table-seat:${code}`,
  save(code: string, seat: number, token: string): void {
    sessionStorage.setItem(`${seatStore.key(code)}:token`, token);
    sessionStorage.setItem(`${seatStore.key(code)}:seat`, String(seat));
    localStorage.setItem("sr-table-last", code);
  },
  load(code: string): { seat: number; token: string } | null {
    const token = sessionStorage.getItem(`${seatStore.key(code)}:token`);
    const seat = sessionStorage.getItem(`${seatStore.key(code)}:seat`);
    if (token === null || seat === null) return null;
    return { token, seat: Number(seat) };
  },
  clear(code: string): void {
    sessionStorage.removeItem(`${seatStore.key(code)}:token`);
    sessionStorage.removeItem(`${seatStore.key(code)}:seat`);
  },
};
