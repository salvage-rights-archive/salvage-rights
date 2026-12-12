import type { FamilyManifest, GameManifest } from "./family";
import type { Settings } from "./settings";

export type TileLayout = "none-ready" | "all-hidden" | "single" | "grid";

/** Games of a family that are ready and not hidden, in manifest order. */
export function listedGames(family: FamilyManifest, settings: Settings): GameManifest[] {
  return family.games.filter((game) => game.ready && !settings.hiddenGames.includes(`${family.id}/${game.id}`));
}

/** Families that are not hidden and still list at least one game, in input order. */
export function shownFamilies(families: FamilyManifest[], settings: Settings): FamilyManifest[] {
  return families.filter(
    (family) => !settings.hiddenFamilies.includes(family.id) && listedGames(family, settings).length > 0,
  );
}

/** Families with at least one ready game, ignoring settings. */
export function openableFamilies(families: FamilyManifest[]): FamilyManifest[] {
  return families.filter((family) => family.games.some((game) => game.ready));
}

/** Families that are not hidden and have no ready game yet, in input order: the landing page marks them coming soon. */
export function comingFamilies(families: FamilyManifest[], settings: Settings): FamilyManifest[] {
  return families.filter(
    (family) => !settings.hiddenFamilies.includes(family.id) && !family.games.some((game) => game.ready),
  );
}

export function tileLayout(families: FamilyManifest[], settings: Settings): TileLayout {
  if (openableFamilies(families).length === 0) return "none-ready";
  const shown = shownFamilies(families, settings).length;
  if (shown === 0) return "all-hidden";
  return shown === 1 ? "single" : "grid";
}

/**
 * Families whose tile the landing page shows, ready or coming soon, in input order: the ones the player has not hidden
 * and, when they have games to list, has not hidden every game of. What the app shows about a family's pictures (the
 * Images page) follows this, so hiding a family hides its art and the credits for it together with its tile and games.
 */
export function visibleFamilies(families: FamilyManifest[], settings: Settings): FamilyManifest[] {
  const listed = new Set(
    [...shownFamilies(families, settings), ...comingFamilies(families, settings)].map((family) => family.id),
  );
  return families.filter((family) => listed.has(family.id));
}
