// The Total Warfare Attack Modifiers Table (pp. 117-118, corrected eleventh printing), read on the page images and kept
// as plain data. Only the rows the map board can know are kept: the attacker's movement, the terrain, the range, the heat
// and the target's own state. The aerospace, ProtoMech, physical-attack and support-vehicle rows are the book's too, but
// the board has no unit of those kinds and rolls no physical attack, so they are left out rather than kept unused.

/** The pages these figures are read from: the table, and its continuation. */
export const TW_ATTACK_PAGES = [117, 118] as const;

/** The attacker's movement modifiers (p. 117), cumulative with the rest of the table. */
export const TW_ATTACKER_MOVEMENT = {
  stationary: 0,
  walked: 1,
  ran: 2,
  jumped: 3,
  prone: 2,
  skidding: 1,
} as const;

/** The terrain modifiers (p. 117), cumulative. */
export const TW_TERRAIN_MODIFIER = {
  /** +1 for each intervening hex of light woods, and +1 when the target stands in light woods. */
  lightWoods: 1,
  /** +2 for each intervening hex of heavy woods, and +2 when the target stands in heavy woods. */
  heavyWoods: 2,
  /** +1, and the –2 that applies to a shooter in an adjacent hex. */
  partialCover: 1,
  /** +1 for a depth 1 water hex. */
  depthOne: 1,
} as const;

/** The range row (p. 118): short none, medium +2, long +4. */
export const TW_RANGE_MODIFIER = { short: 0, medium: 2, long: 4 } as const;

/** The minimum range row (p. 118): minimum range − target range + 1. */
export const minimumRangeModifier = (minimum: number, targetRange: number): number => minimum - targetRange + 1;

/** The heat row (p. 118). */
export const TW_HEAT_MODIFIER: readonly { upTo: number; modifier: number }[] = [
  { upTo: 7, modifier: 0 },
  { upTo: 12, modifier: 1 },
  { upTo: 16, modifier: 2 },
  { upTo: 23, modifier: 3 },
  { upTo: Number.POSITIVE_INFINITY, modifier: 4 },
];

/** The target's movement band in hexes (p. 117), and the modifier it gives. */
export const TW_TARGET_MOVEMENT: readonly { upTo: number; modifier: number }[] = [
  { upTo: 2, modifier: 0 },
  { upTo: 4, modifier: 1 },
  { upTo: 6, modifier: 2 },
  { upTo: 9, modifier: 3 },
  { upTo: 17, modifier: 4 },
  { upTo: 24, modifier: 5 },
  { upTo: Number.POSITIVE_INFINITY, modifier: 6 },
];

/** One more for the target's own state (p. 117). */
export const TW_TARGET_STATE = {
  /** +1 additional when it jumped or is airborne, on top of the band it moved in. */
  jumpedOrAirborne: 1,
  immobile: -4,
  skidding: 2,
} as const;

/** The modifier a target earns by moving this many hexes (its movement band). */
export function targetMovementModifier(hexes: number): number {
  return TW_TARGET_MOVEMENT.find((band) => hexes <= band.upTo)?.modifier ?? 0;
}

/** The heat modifier at this heat level. */
export function heatModifier(heat: number): number {
  return TW_HEAT_MODIFIER.find((row) => heat <= row.upTo)?.modifier ?? 0;
}
