// Flight decks, helipads and landing decks of a building or mobile structure (TO:AUE pp. 83-84, 124-125, 130-131; crew TO:AR p. 130). They are multi-hex items: a mount names its first hex
// in `location` and the others in `span`, and the item's weight is shared among them (TO:AUE p. 84). Pure; no UI.
import { BUILDING_DECKS } from "../../data/building";
import type { BuildingMount } from "./building";
import { discAround, lineFrom, sameHex, uniqueHexes } from "./layout";

export type DeckKind = "flight-deck" | "helipad" | "landing-deck";

/** Which deck a catalog id is, if any. */
export const deckKindOf = (id: string | null | undefined): DeckKind | undefined => {
  const m = /^(flight-deck|helipad|landing-deck)-(is|clan)$/.exec(id ?? "");
  return m === null ? undefined : (m[1] as DeckKind);
};

/** The hexes a mount covers: its own, then its span, each once. */
export const coveredHexes = (m: Pick<BuildingMount, "location" | "span">): string[] => uniqueHexes([m.location, ...(m.span ?? [])]);

/** The extra hexes to offer a new deck placed at `at` in a structure of `hexes`: a flight deck's next two hexes in a line (the first direction that fits), a landing deck's disc of the radius
 * asked, as far as the structure has them. Nothing for a helipad. */
export function suggestedSpan(kind: DeckKind | undefined, at: string, hexes: readonly string[], radius: number = BUILDING_DECKS.landingMinRadius): string[] {
  const has = (h: string): boolean => hexes.some((x) => sameHex(x, h));
  if (kind === "flight-deck") {
    for (let side = 0; side < 6; side += 1) {
      const line = lineFrom(at, side, BUILDING_DECKS.flightDeckHexes);
      if (line !== undefined && line.every(has)) return line.slice(1);
    }
    return [];
  }
  if (kind === "landing-deck") return discAround(at, radius).slice(1).filter(has);
  return [];
}

/** The radius of a landing deck whose hexes are a whole disc (a centre and every hex within the radius, 1 to 3), or undefined where they are not. */
export function landingRadius(hexes: readonly string[]): number | undefined {
  for (let radius = BUILDING_DECKS.landingMinRadius; radius <= BUILDING_DECKS.landingMaxRadius; radius += 1) {
    const whole = hexes.some((centre) => {
      const disc = discAround(centre, radius);
      return disc.length === hexes.length && disc.every((d) => hexes.some((h) => sameHex(h, d)));
    });
    if (whole) return radius;
  }
  return undefined;
}
