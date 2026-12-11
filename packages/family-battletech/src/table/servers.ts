/**
 * Where a shared table's server may live. The app is published on more than one site (FreeBuff Sites and GitHub
 * Pages), and only some of them run the server, so a page tries the places it knows and keeps the first that answers.
 * A saved answer is reused for an hour, so an ordinary page load does not pay for the search.
 */

export interface TableServer {
  /** Short name, for debugging. */
  id: string;
  /** What the player sees when the page must say where the table is kept. */
  label: string;
  /** A bare origin such as `https://example.org`, or "" for the page's own origin. */
  origin: string;
}

/** The servers we know. The page's own origin is tried first, then the hosted ones. */
export const TABLE_SERVERS: readonly TableServer[] = [
  { id: "this-site", label: "this site", origin: "" },
  { id: "freebuff", label: "salvage-rights-08xnrt.freebuff.site", origin: "https://salvage-rights-08xnrt.freebuff.site" },
];

const KEY = "sr-table-server";
/** A server the player runs themselves, chosen with `?server=` and kept on the device. */
const CUSTOM_KEY = "sr-table-server-of-my-own";
/** How long a saved server is trusted before the page looks again. */
export const REMEMBER_MS = 60 * 60 * 1000;

export interface RememberedServer {
  origin: string;
  at: number;
}

/** What this device remembers, if anything. A storage that refuses us is the same as no memory. */
export function readRemembered(): RememberedServer | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return null;
    const value = JSON.parse(raw) as { origin?: unknown; at?: unknown };
    if (typeof value.origin !== "string" || typeof value.at !== "number") return null;
    return { origin: value.origin, at: value.at };
  } catch {
    return null;
  }
}

export function writeRemembered(origin: string, now = Date.now()): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ origin, at: now } satisfies RememberedServer));
  } catch {
    // A browser that refuses storage just searches again next time.
  }
}

export function forgetRemembered(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to forget.
  }
}

/**
 * An address a player may name for a server of their own: https only, with no path or query, because the app adds the
 * routes. `http` is allowed only on the machine itself, for a server run for a test.
 */
export function validOrigin(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
  if (url.pathname !== "/" || url.search !== "" || url.hash !== "" || url.username !== "" || url.password !== "") return null;
  return url.origin;
}

/** The server the player runs themselves, if they have named one on this device. */
export function readCustomServer(): string | null {
  try {
    return validOrigin(localStorage.getItem(CUSTOM_KEY));
  } catch {
    return null;
  }
}

export function setCustomServer(origin: string): void {
  try {
    localStorage.setItem(CUSTOM_KEY, origin);
  } catch {
    // A browser that refuses storage searches the known servers again.
  }
}

export function clearCustomServer(): void {
  try {
    localStorage.removeItem(CUSTOM_KEY);
  } catch {
    // Nothing to clear.
  }
}

/**
 * The servers to try, best first: the player's own server, the one that answered last, this site, then the rest. A
 * saved origin that is old, or that is not known any more, is dropped.
 */
export function serverOrder(remembered: RememberedServer | null, now: number, custom: string | null = null): TableServer[] {
  const listed = [...TABLE_SERVERS];
  const fresh = remembered !== null && now - remembered.at >= 0 && now - remembered.at < REMEMBER_MS;
  const order = fresh && remembered !== null ? withFirst(listed, remembered.origin) : listed;
  const own = validOrigin(custom);
  return own === null ? order : withFirst(order, own);
}

/** The list with one origin in front, and no second copy of it. */
function withFirst(listed: TableServer[], origin: string): TableServer[] {
  const known = listed.find((server) => server.origin === origin);
  const first: TableServer = known ?? { id: "chosen", label: serverLabel(origin), origin };
  return [first, ...listed.filter((server) => server.origin !== origin)];
}

/** The address a player can read: the host, or "this site" for the page's own origin. */
export function serverLabel(origin: string): string {
  if (origin === "") return "this site";
  try {
    return new URL(origin).host;
  } catch {
    return origin;
  }
}
