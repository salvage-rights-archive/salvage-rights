import { applyServerParam, hostOf, probeTableServer, readCustomServer } from "@salvage-rights/shared";
import type { TableActionRequest, TableRoomGameId, TableStateBase } from "@salvage-rights/shared";
import { forgetRemembered, readRemembered, serverLabel, serverOrder, writeRemembered } from "./servers";

/** The server's paths. A server may be at another site, so the address is built from the origin each time. */
const API = "/api/table";

/** A seat as every device sees it. The token hash stays on the server. */
export interface RoomSeatSummary {
  name: string;
  joined: boolean;
  /** The computer is playing this seat. */
  computer?: boolean;
  /** A person sat here and has since left or gone quiet. */
  away?: boolean;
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
  /** False while the table waits for its players. */
  started?: boolean;
  /** When the waiting time ends. */
  joinBy?: number;
  /** True when this game has a computer player. */
  computer?: boolean;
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
 * A new room. The server makes the table and its seats; a war pack names its pack in `options`, and the Classic map
 * board its map and rules.
 */
export function createRoom(game: TableRoomGameId, name: string, state?: TableStateBase, options?: { packId?: string; wait?: number; [more: string]: unknown }) {
  return call<{ code: string; seat: number; token: string }>("/new", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ game, name, ...(state === undefined ? {} : { state: writable(state) }), ...(options === undefined ? {} : { options }) }),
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

/** What a seat chose. The server works out what follows; `state` is only for a map board an older page opened. */
export function sendAction(code: string, token: string, version: number, action: TableActionRequest, state?: TableStateBase) {
  // The reply carries the table from a server new enough to play a map board by orders.
  return call<{ version: number; state?: TableStateBase }>("/action", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, version, action, ...(state === undefined ? {} : { state: writable(state) }) }),
  });
}

export function resetRoom(code: string, token: string, version: number) {
  return call<{ version: number }>("/reset", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, version }),
  });
}

export type SeatRequest = "start" | "wait" | "leave" | "computer";

/** Start the game, wait longer, leave, or give a dropped player's seat to the computer. */
export function seatRequest(code: string, token: string, what: SeatRequest, seat?: number) {
  return call<{ ok: boolean }>("/seat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ code, token, do: what, ...(seat === undefined ? {} : { seat }) }),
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
    localStorage.setItem(`${seatStore.key(code)}:kept`, JSON.stringify({ seat, token }));
  },
  /**
   * The seat this device last held at a table, kept after its tab is gone. It is used only when the table is closed to
   * newcomers, so a second tab can still join an open table as another player.
   */
  kept(code: string): { seat: number; token: string } | null {
    try {
      const value = JSON.parse(localStorage.getItem(`${seatStore.key(code)}:kept`) ?? "null") as { seat?: unknown; token?: unknown } | null;
      return value !== null && typeof value.seat === "number" && typeof value.token === "string" ? { seat: value.seat, token: value.token } : null;
    } catch {
      return null;
    }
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
