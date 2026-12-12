/**
 * The limits of a shared table: how often one address may make a room or join one, how often a room may be read or
 * moved, and how long a table lives. A code is five characters, so the join limit is what stops a stranger from
 * walking the space of codes; the expiry is what stops the database from filling with tables nobody plays.
 */

/** Rooms one address may make in an hour. */
export const CREATE_LIMIT = 10;
export const CREATE_WINDOW_MS = 60 * 60 * 1000;

/** Joins one address may try in ten minutes. A wrong code counts, so guessing is slow. */
export const JOIN_LIMIT = 30;
export const JOIN_WINDOW_MS = 10 * 60 * 1000;

/** Reads of one room in a minute. The page reads every 2.5 seconds: two players use about 48, eleven use about 264. */
export const STATE_LIMIT = 600;
export const STATE_WINDOW_MS = 60 * 1000;

/** Moves of one room in a minute. A table is turn-based; this is far above a real game. */
export const ACTION_LIMIT = 60;
export const ACTION_WINDOW_MS = 60 * 1000;

/** A table nobody has touched for this long is deleted. */
export const TABLE_TTL_MS = 14 * 24 * 60 * 60 * 1000;

/** The most tables the database may hold. A new room is refused while the store is full. */
export const MAX_TABLES = 5000;

/** The moment a window that starts now ends. */
export function windowEnd(now: number, windowMs: number): number {
  return now + windowMs;
}

/** Has the window run out? A window that ends exactly now has. */
export function windowOver(resetAt: number, now: number): boolean {
  return resetAt <= now;
}

/** Is this count already at the limit? The limit is the most that is allowed, so the next one is refused. */
export function overLimit(count: number, limit: number): boolean {
  return count >= limit;
}

/** Is a table too old to keep? */
export function tableExpired(updatedAt: number, now: number): boolean {
  return now - updatedAt >= TABLE_TTL_MS;
}

/** The row a counter lives in. The kind keeps the three limits apart. */
export function limitKey(kind: "create" | "join" | "state" | "action", id: string): string {
  return `${kind}:${id}`;
}

/** How long a table has left, in whole days, for the page to say. */
export function daysLeft(updatedAt: number, now: number): number {
  const left = TABLE_TTL_MS - (now - updatedAt);
  return left <= 0 ? 0 : Math.ceil(left / (24 * 60 * 60 * 1000));
}
