// Range is measured in kilometres, not hexes, and the bands are wide enough for the setting's real ranges.
// Ground: 100 m knife, 500 m close, 1.5 km short, 4 km medium, 10 km long, 40 km extreme. Anything past
// 40 km is strategic fire. Space: 100 km knife, 1,000 km close, 10,000 km short, 100,000 km medium,
// 300,000 km (one light-second) long, and 3,000,000 km extreme.
import type { Environment, RangeBand, Weapon } from "./types";

export interface BandRow {
  readonly band: RangeBand;
  readonly maxKm: number;
  readonly modifier: number;
}

export const GROUND_BANDS: readonly BandRow[] = [
  { band: "knife", maxKm: 0.1, modifier: 0 },
  { band: "close", maxKm: 0.5, modifier: 1 },
  { band: "short", maxKm: 1.5, modifier: 2 },
  { band: "medium", maxKm: 4, modifier: 3 },
  { band: "long", maxKm: 10, modifier: 4 },
  { band: "extreme", maxKm: 40, modifier: 6 },
  { band: "strategic", maxKm: Number.POSITIVE_INFINITY, modifier: 8 },
];

export const SPACE_BANDS: readonly BandRow[] = [
  { band: "knife", maxKm: 100, modifier: 0 },
  { band: "close", maxKm: 1000, modifier: 1 },
  { band: "short", maxKm: 10000, modifier: 2 },
  { band: "medium", maxKm: 100000, modifier: 3 },
  { band: "long", maxKm: 300000, modifier: 4 },
  { band: "extreme", maxKm: 3000000, modifier: 6 },
  { band: "strategic", maxKm: Number.POSITIVE_INFINITY, modifier: 8 },
];

export const bandFor = (
  distanceKm: number,
  environment: Environment,
): RangeBand => {
  const rows = environment === "ground" ? GROUND_BANDS : SPACE_BANDS;
  const row = rows.find((candidate) => distanceKm <= candidate.maxKm);
  return row?.band ?? "strategic";
};

export const rangeModifier = (band: RangeBand): number => {
  const row = [...GROUND_BANDS, ...SPACE_BANDS].find(
    (candidate) => candidate.band === band,
  );
  return row?.modifier ?? 0;
};

/** A weapon can fire only inside its own effective range and only in an environment it lists. */
export const inRange = (
  weapon: Weapon,
  distanceKm: number,
  environment: Environment,
): boolean => {
  const max = weapon.rangeKm[environment];
  return max !== undefined && distanceKm >= 0 && distanceKm <= max;
};
