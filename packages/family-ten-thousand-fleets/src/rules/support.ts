// Indirect fire, artillery barrages and suppression. A direct-fire attack is one weapon against one facing; these
// rules cover the weapons that shoot at a place instead, and the ones that make a unit keep its head down. All of it
// is proposal. The numbers are built on the same 2D6 + modifier against 8 + difficulty as the rest of the game.
import { weaponById, WEAPONS } from "./catalog";
import {
  check,
  clampTargetNumber,
  rollD6,
  type CheckResult,
  type Rng,
} from "./dice";
import type { Weapon } from "./types";

/** Firing without line of sight is harder; a spotter and ranging shots buy the difficulty back. */
export const INDIRECT_PENALTY = 2;
export const MAX_SPOTTERS = 2;
export const MAX_RANGING_SHOTS = 2;
export const SUPPRESSION_BASE = 8;

export const isIndirect = (weapon: Weapon): boolean =>
  weapon.traits?.includes("indirect") ?? false;
export const isArtillery = (weapon: Weapon): boolean =>
  weapon.traits?.includes("artillery") ?? false;
export const isSuppression = (weapon: Weapon): boolean =>
  weapon.traits?.includes("suppression") ?? false;

// The catalogue does not change while the page is open, so each list is filtered once at load; the pages ask for
// these on every render.
const INDIRECT_WEAPONS: readonly Weapon[] = WEAPONS.filter(isIndirect);
const ARTILLERY_WEAPONS: readonly Weapon[] = WEAPONS.filter(isArtillery);
const SUPPRESSION_WEAPONS: readonly Weapon[] = WEAPONS.filter(isSuppression);

export const indirectWeapons = (): readonly Weapon[] => INDIRECT_WEAPONS;
export const artilleryWeapons = (): readonly Weapon[] => ARTILLERY_WEAPONS;
export const suppressionWeapons = (): readonly Weapon[] => SUPPRESSION_WEAPONS;

/**
 * Target number for an indirect shot: 8 + the range band's modifier + 2 for firing blind, less one per spotter and
 * one per ranging shot, each capped at 2. Kept inside 2-12 like every other target number.
 */
export const indirectTargetNumber = (
  bandModifier: number,
  spotters = 0,
  rangingShots = 0,
): number =>
  clampTargetNumber(
    8 +
      bandModifier +
      INDIRECT_PENALTY -
      Math.min(MAX_SPOTTERS, Math.max(0, spotters)) -
      Math.min(MAX_RANGING_SHOTS, Math.max(0, rangingShots)),
  );

/** A suppression hit is a morale check at 8 + the weapon's damage, whether or not it penetrated. */
export const suppressionTargetNumber = (weapon: Weapon): number =>
  SUPPRESSION_BASE + weapon.damage;

/** A weapon with a minimum range cannot engage inside it, spotter or not. */
export const insideMinimumRange = (
  weapon: Weapon,
  distanceKm: number,
): boolean => weapon.minRangeKm !== undefined && distanceKm < weapon.minRangeKm;

export type ScatterDirection = 1 | 2 | 3 | 4 | 5 | 6;

/** Where a missed barrage lands: 1-6 hexes, on a 1-6 compass sector (1 north, clockwise). */
export interface Scatter {
  readonly hexes: number;
  readonly direction: ScatterDirection;
}

export const rollScatter = (rng?: Rng): Scatter => {
  const hexes = rollD6(rng);
  const direction = Math.min(6, Math.max(1, rollD6(rng))) as ScatterDirection;
  return { hexes, direction };
};

export interface BarrageInput {
  /** Observers with line of sight to the aim point; only the first two help. */
  readonly spotters?: number;
  /** Shots already fired to range the gun; only the first two help. */
  readonly rangingShots?: number;
  /** How many units (or stands) are in the aimed hex. */
  readonly unitsInArea?: number;
  readonly bandModifier?: number;
  readonly rng?: Rng;
}

export interface BarrageResult {
  readonly weaponId: string;
  readonly targetNumber: number;
  readonly check: CheckResult;
  readonly onTarget: boolean;
  readonly scatter: Scatter | null;
  readonly damagePerUnit: number;
  readonly unitsHit: number;
  readonly totalDamage: number;
}

/**
 * Resolve one artillery or mortar barrage against a hex. On target, every unit in the hex takes the weapon's damage;
 * a miss scatters and hits nothing, which is the cost of firing blind. Returns undefined for a weapon that cannot
 * barrage (no `indirect` trait) or an unknown id.
 */
export const resolveBarrage = (
  weaponId: string,
  input: BarrageInput = {},
): BarrageResult | undefined => {
  const weapon = weaponById(weaponId);
  if (!weapon || !isIndirect(weapon)) return undefined;
  const targetNumber = indirectTargetNumber(
    input.bandModifier ?? 0,
    input.spotters ?? 0,
    input.rangingShots ?? 0,
  );
  const result = check(targetNumber, 0, input.rng);
  const onTarget = result.success;
  const unitsInArea = Math.max(0, Math.floor(input.unitsInArea ?? 0));
  const unitsHit = onTarget ? unitsInArea : 0;
  return {
    weaponId: weapon.id,
    targetNumber,
    check: result,
    onTarget,
    scatter: onTarget ? null : rollScatter(input.rng),
    damagePerUnit: weapon.damage,
    unitsHit,
    totalDamage: unitsHit * weapon.damage,
  };
};

/** The weapons a barrage scenario can call on, with the trait that justifies each. */
export const barrageSummary = (weapon: Weapon): string =>
  `${weapon.name} — WR ${String(weapon.rating)}, damage ${String(weapon.damage)}, ${String(weapon.rangeKm.ground ?? 0)} km` +
  (weapon.minRangeKm === undefined
    ? ""
    : `, no closer than ${String(weapon.minRangeKm)} km`) +
  (isArtillery(weapon) ? ", off-table barrage" : ", indirect");
