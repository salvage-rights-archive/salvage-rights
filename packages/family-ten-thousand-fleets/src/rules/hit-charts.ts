// The to-hit chart, generated from the same target-number formula the resolver uses. A table should be able to
// read a target number off one page without doing the sum, and the app should print the same numbers. Movement and
// cover are added before the lookup, because they belong to the situation rather than to the gun.
import { clampTargetNumber } from "./dice";
import { GROUND_BANDS, rangeModifier } from "./ranges";
import type { RangeBand } from "./types";

export const GUNNERY_LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type GunneryLevel = (typeof GUNNERY_LEVELS)[number];

/** The number 2D6 must reach. Add target movement and cover before clamping; Gunnery is already subtracted. */
export const toHitNumber = (
  band: RangeBand,
  gunnery: number,
  targetMovement = 0,
  cover = 0,
): number =>
  clampTargetNumber(
    8 + rangeModifier(band) + targetMovement + cover - gunnery,
  );

export interface ToHitRow {
  readonly band: RangeBand;
  readonly modifier: number;
  readonly maxKm: number;
  readonly targets: readonly number[];
}

/**
 * One row per band, one column per Gunnery. Ground and space share the modifiers and therefore the same target
 * numbers; the range table says how far each band reaches in each environment.
 */
export const TO_HIT_TABLE: readonly ToHitRow[] = GROUND_BANDS.map((row) => ({
  band: row.band,
  modifier: row.modifier,
  maxKm: row.maxKm,
  targets: GUNNERY_LEVELS.map((gunnery) => toHitNumber(row.band, gunnery)),
}));

/** The movement and cover modifiers a table adds before reading the chart. */
export interface HitModifierRow {
  readonly id: string;
  readonly name: string;
  readonly value: string;
}

export const HIT_MODIFIERS: readonly HitModifierRow[] = [
  {
    id: "target-still",
    name: "Target stationary",
    value: "+0",
  },
  {
    id: "target-moving",
    name: "Target moved",
    value: "+1 to +3, by the table's movement rule",
  },
  {
    id: "cover",
    name: "Cover",
    value: "+0 to +4, from the terrain",
  },
  {
    id: "gunnery",
    name: "Gunnery",
    value: "−1 (green) to −6 (elite)",
  },
];
