/**
 * The table server a player names for themselves. The shared tables need a server, and we run one for everyone, but
 * a player may run their own and tell the app where it is. That choice is one value on the device, read by every
 * game's shared table: the Table server box (on each table page, in Settings and on the "Host your own table" page),
 * a link with `?server=` on the end, and the table client all use the functions here.
 *
 * Plain TypeScript with no React, so the table client can use it too.
 */

/** The one place the device keeps the player's own server. A game must not keep a second copy. */
export const CUSTOM_SERVER_KEY = "sr-table-server-of-my-own";

/** How long a probe waits for a server to answer before it says no. */
export const PROBE_TIMEOUT_MS = 4000;

/** Where a server says whether it is awake and has its database. */
export const HEALTH_PATH = "/api/table/health";

export type OriginCheck = { ok: true; origin: string } | { ok: false; reason: string };

/**
 * Is this an address the app may use for a table server? https only, with no path, no query and no sign-in details,
 * because the app adds the routes itself. `http` is allowed only for the machine itself, for a server run for a test.
 * The reason is written for the player who typed it.
 */
export function checkOrigin(value: unknown): OriginCheck {
  if (typeof value !== "string" || value.trim() === "") {
    return { ok: false, reason: "Type the address of your table server, for example https://tables.example.org." };
  }
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return { ok: false, reason: "That is not an address. Start it with https://, for example https://tables.example.org." };
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol === "http:" && !local) {
    return { ok: false, reason: "The address must start with https://. Plain http:// is allowed only for localhost, to try a server on this computer." };
  }
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) {
    return { ok: false, reason: "The address must start with https://, for example https://tables.example.org." };
  }
  if (url.username !== "" || url.password !== "") {
    return { ok: false, reason: "The address must not hold a user name or a password. Take them out and try again." };
  }
  if (url.pathname !== "/" || url.search !== "" || url.hash !== "") {
    return { ok: false, reason: "Give only the address of the server, with nothing after the host name (no path, no ? and no #). The app adds the rest." };
  }
  return { ok: true, origin: url.origin };
}

/** The address as the app will use it (https origin, no path), or null when it may not be used. */
export function validOrigin(value: unknown): string | null {
  const checked = checkOrigin(value);
  return checked.ok ? checked.origin : null;
}

/** The host a player reads: `tables.example.org`, or `localhost:8787`. */
export function hostOf(origin: string): string {
  try {
    return new URL(origin).host;
  } catch {
    return origin;
  }
}

/** The server the player has named for this device, if any. A storage that refuses us is the same as no server. */
export function readCustomServer(): string | null {
  try {
    return validOrigin(localStorage.getItem(CUSTOM_SERVER_KEY));
  } catch {
    return null;
  }
}

/** Keeps the player's server. Returns false when the browser would not keep it. */
export function setCustomServer(origin: string): boolean {
  try {
    localStorage.setItem(CUSTOM_SERVER_KEY, origin);
    return true;
  } catch {
    return false;
  }
}

/** Goes back to our free server. */
export function clearCustomServer(): void {
  try {
    localStorage.removeItem(CUSTOM_SERVER_KEY);
  } catch {
    // Nothing to clear.
  }
}

/** What a `?server=` on this page's address did: kept a server, took the player's server away, or nothing. */
export type ServerParamResult = { kind: "set"; origin: string } | { kind: "cleared" } | { kind: "none" };

let appliedFor: string | null = null;
let applied: ServerParamResult = { kind: "none" };

/**
 * A link may name the server it belongs to: `?server=https://...` keeps that server on this device, and `?server=none`
 * takes the player's own server away. The address is read once for each address the page has, so a player who then
 * changes the server in the box is not undone by a second read. Every game reads the same value.
 */
export function applyServerParam(search?: string): ServerParamResult {
  let query = search;
  if (query === undefined) {
    try {
      query = window.location.search;
    } catch {
      return applied;
    }
  }
  if (appliedFor === query) return applied;
  appliedFor = query;
  const value = new URLSearchParams(query).get("server");
  if (value === null) {
    applied = { kind: "none" };
  } else if (value === "none") {
    clearCustomServer();
    applied = { kind: "cleared" };
  } else {
    const origin = validOrigin(value);
    if (origin !== null && setCustomServer(origin)) applied = { kind: "set", origin };
    else applied = { kind: "none" };
  }
  return applied;
}

/**
 * Does this origin run the table server? A site without one answers with its own page, not our JSON, so the answer must
 * say it keeps tables. An origin of "" is the page's own site.
 */
export async function probeTableServer(origin: string, timeoutMs: number = PROBE_TIMEOUT_MS): Promise<boolean> {
  // A controller and a timer, not AbortSignal.timeout, so an older browser still gets an answer and not a silent no.
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  try {
    const response = await fetch(`${origin}${HEALTH_PATH}`, { cache: "no-store", signal: controller.signal });
    if (!response.ok) return false;
    const value = (await response.json()) as { tables?: unknown };
    return value.tables === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The address a player sends to a friend so the friend lands on this table with the same server. `page` is the table
 * page's address without a query. The link always names a server: the player's own, or `none` for our free servers, so a
 * friend who had named a server of their own is brought back to the one this table is on.
 */
export function tableJoinAddress(page: string, code: string, server: string | null): string {
  const query = new URLSearchParams({ code, server: validOrigin(server) ?? "none" });
  return `${page}?${query.toString()}`;
}
