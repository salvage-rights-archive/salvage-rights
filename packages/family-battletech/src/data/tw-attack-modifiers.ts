// The Total Warfare Attack Modifiers Table, printed p. 117 (corrected eleventh printing), read on the page image and kept
// as plain data. Only the rows the map board can know are kept: the attacker's movement, the terrain between the two
// units and the target's own state. The aerospace, ProtoMech and support-vehicle rows are the book's too, but the board
// has no unit of those kinds, so they are left out rather than kept unused.
//
// The board's own reading of two rows:
// - "Jumped" is +1 additional on top of the band the target's hexes fall in, as the table prints it.
// - "Partial Cover" is +1, and the –2 for an adjacent shooter is a second figure the board does not roll yet.

/** The page these figures are read from. */
export const TW_ATTACK_PAGE = 117;

/** The attacker's movement modifiers, cumulative with the rest of the table. */
export const TW_ATTACKER_MOVEMENT = {
  stationary: 0,
  walked: 1,
  ran: 2,
  jumped: 3,
  prone: 2,
  skidding: 1,
} as const;

/** The terrain modifiers, cumulative. */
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

/** The target's movement band in hexes, and the modifier it gives. */
export const TW_TARGET_MOVEMENT: readonly { upTo: number; modifier: number }[] = [
  { upTo: 2, modifier: 0 },
  { upTo: 4, modifier: 1 },
  { upTo: 6, modifier: 2 },
  { upTo: 9, modifier: 3 },
  { upTo: 17, modifier: 4 },
  { upTo: 24, modifier: 5 },
  { upTo: Number.POSITIVE_INFINITY, modifier: 6 },
];

/** One more for the target's own state, added to its movement band. */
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
