import { applyServerParam, hostOf, probeTableServer, readCustomServer } from "@salvage-rights/shared";
import type { TableActionRequest, TableRoomGameId, TableStateBase } from "@salvage-rights/shared";
import { forgetRemembered, readRemembered, serverLabel, serverOrder, writeRemembered } from "./servers";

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
/** The player's own server (or null) that `chosen` was picked under, so a change in the box or on a link picks again. */
let chosenUnder: string | null = null;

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

/**
 * The server to use. A player who has named a server of their own (in the Table server box, or with `?server=` on a link)
 * gets that server and no other, so two players who both named it are always at the same table. Otherwise the page tries
 * the places it knows: the one that answered last, this site, then the hosted ones. The app is published on more than one
 * site and only some keep tables, so it asks each in turn.
 */
async function chooseServer(): Promise<string | null> {
  applyServerParam();
  const own = readCustomServer();
  // A server chosen earlier holds only while the player's own choice is the one it was chosen under.
  if (chosen !== null && chosenUnder === own) return chosen;
  chosen = null;
  chosenUnder = own;
  if (own !== null) {
    if (await probeTableServer(own)) chosen = own;
    return chosen;
  }
  for (const server of serverOrder(readRemembered(), Date.now())) {
    if (await probeTableServer(server.origin)) {
      chosen = server.origin;
      writeRemembered(server.origin);
      return chosen;
    }
  }
  return null;
}

/** What to tell the player when no server answered. A server of their own is named, because it is the one they chose. */
function noServerMessage(): string {
  const own = readCustomServer();
  if (own !== null) {
    return `Your table server, ${hostOf(own)}, did not answer. Check the address in the Table server box, or choose Use our free server.`;
  }
  return "No table server answered. Shared play needs one of the sites that keeps tables, so open it from the published site.";
}

async function call<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  // Two tries: a server that has just gone away is dropped, and the next one is asked.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const origin = await chooseServer();
    if (origin === null) {
      return { ok: false, error: noServerMessage(), status: 0 };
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
