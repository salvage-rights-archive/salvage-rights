import type { FamilyManifest } from "../family";

/** The route a game gives the page of an old fan site it keeps. The host reads it to learn whether an edition holds other people's work at all. */
export const FAN_ARCHIVE_ROUTE = "archaeology/site";

/** Does this build keep old fan sites? Only then does it need the page on names, privacy and copyright. */
export function keepsFanArchive(families: readonly FamilyManifest[]): boolean {
  return families.some((family) => family.games.some((game) => game.ready && game.routes.some((route) => route.path === FAN_ARCHIVE_ROUTE)));
}
