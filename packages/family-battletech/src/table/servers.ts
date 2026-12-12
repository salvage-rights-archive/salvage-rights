/**
 * Where a shared table's server may live. The app is published on more than one site (FreeBuff Sites and GitHub
 * Pages), and only some of them run the server, so a page tries the places it knows and keeps the first that answers.
 * A saved answer is reused for an hour, so an ordinary page load does not pay for the search.
 */

import { validOrigin } from "@salvage-rights/shared";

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

// The server a player names for themselves is one value on the device. The shared package keeps it, so Settings, the
// Table server box and every game read the same one.
export { clearCustomServer, readCustomServer, setCustomServer, validOrigin } from "@salvage-rights/shared";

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
