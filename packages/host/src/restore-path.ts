/** The address saved by 404.html, or null when it is missing or does not lie under the app's base path. */
export function restoredPath(stored: string | null, base: string): string | null {
  return stored !== null && stored.startsWith(base) ? stored : null;
}

/** The front page of the game that `pathname` is a page of, or null. The front page itself gives null, so that sending a visitor there cannot go round in circles. */
export function gameFrontPage(pathname: string, bases: readonly string[]): string | null {
  return bases.find((base) => `${pathname}/` === base || (pathname.startsWith(base) && pathname !== base)) ?? null;
}
