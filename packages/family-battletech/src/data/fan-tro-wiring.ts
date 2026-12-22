// Which games each Fan TRO entry is wired into, for the marks on the Fan TROs pages (owner's ruling, 2026-12-18): an entry or a family has a green check
// only when it is in every game it applies to, a yellow X when it is in some of them, and an orange X when it is in none.
// "Applies to" is the games that play that kind of thing: Classic for what a ground unit is or mounts, AeroTech for what an aerospace unit is or mounts,
// and Alpha Strike for both (Aces plays the same cards). What Alpha Strike wires is read from the rows the converters use, so a new row turns its mark by
// itself; ui/fan-tro/fan-tro-wiring.test.ts converts every design and item and holds this file to the result.
import { FAN_EQUIPMENT_SPECIALS, FAN_WEAPON_ROW_OF, GROUND_EFFECT } from "./as-convert-fan";

export type FanGame = "Classic" | "Alpha Strike" | "AeroTech";
export interface GameWiring {
  readonly game: FanGame;
  readonly wired: boolean;
}
export type Wiring = readonly GameWiring[];
/** "story": nothing in it is for a game (a thread that is a story or background), so it neither counts as built nor as missing. */
export type WiringState = "all" | "some" | "none" | "story";

export const wiringState = (wiring: Wiring): WiringState => {
  const wired = wiring.filter((one) => one.wired).length;
  if (wiring.length === 0) return "story";
  return wired === 0 ? "none" : wired === wiring.length ? "all" : "some";
};
/** A family's state from its entries': all only when every one is, none only when every one is. Stories are left out of it, unless there is nothing else. */
export function familyState(entries: readonly WiringState[]): WiringState {
  const states = entries.filter((one) => one !== "story");
  if (states.length === 0) return entries.length === 0 ? "none" : "story";
  return states.every((one) => one === "all") ? "all" : states.every((one) => one === "none") ? "none" : "some";
}

const AS_WEAPONS: readonly string[] = FAN_WEAPON_ROW_OF.map((one) => one.id);
/** The fan-made catalog items a card takes notice of: a weapon with a row of ours and its ammunition, and gear that earns an ability. */
const AS_ITEMS: ReadonlySet<string> = new Set([...AS_WEAPONS, ...AS_WEAPONS.map((id) => `ammo-${id}`), ...FAN_EQUIPMENT_SPECIALS.flatMap((one) => one.ids), GROUND_EFFECT.id]);

const AERO_UNITS: readonly string[] = ["aero", "conventional", "smallcraft", "dropship", "jumpship", "warship", "station"];

/** A fan-made catalog item, by its id and the unit types its row names. */
export function itemWiring(id: string, units: readonly string[] | undefined): Wiring {
  const types = units ?? ["mech"];
  return [
    ...(types.some((type) => !AERO_UNITS.includes(type)) ? [{ game: "Classic" as const, wired: true }] : []),
    { game: "Alpha Strike", wired: AS_ITEMS.has(id) },
    ...(types.some((type) => AERO_UNITS.includes(type)) ? [{ game: "AeroTech" as const, wired: true }] : []),
  ];
}

/** The Pleiades designs the Alpha Strike conversion cannot finish, by name: the two Thagomizers' Partial Wings have no printed Move, and the Merman's
 * torpedo launchers have no row in the book's tables. */
export const PLEIADES_WITHOUT_CARD: readonly string[] = ["Thagomizer 2", "Thagomizer 2.5", "Merman MMN-1"];

/** A Pleiades design: battle armor has no Alpha Strike conversion in the app yet. A DropShip is an AeroTech unit. */
export const pleiadesWiring = (spec: { family: string; name: string }): Wiring => [
  { game: spec.family === "aero" ? "AeroTech" : "Classic", wired: true },
  { game: "Alpha Strike", wired: spec.family !== "battlearmor" && !PLEIADES_WITHOUT_CARD.includes(spec.name) },
];
