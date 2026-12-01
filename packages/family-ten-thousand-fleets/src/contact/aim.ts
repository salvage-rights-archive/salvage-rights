// The first-person layer moves the dice off the player's hands without changing a number the table prints. One
// trigger pull is one tabletop attack: the same `resolveAttack`, the same WR/DR gate, the same cluster roll. What the
// renderer needs on top of that is only the burst, the dispersion cone and the touch aim assist, and all three are
// pure functions here so they can be tested without a GPU.
import { weaponById } from "../rules/catalog";
import { resolveAttack, type AttackResult } from "../rules/combat";
import type { Rng } from "../rules/dice";
import { bandFor, rangeModifier } from "../rules/ranges";
import type { Arc, Environment, UnitDesign } from "../rules/types";

/** Rounds a trigger pull spends. One pull is one tabletop attack, so the burst is the turn's abstraction. */
const BURSTS: Readonly<Record<string, number>> = {
  "infantry-rifle": 3,
  "flechette-rifle": 3,
  "squad-automatic": 6,
  "heavy-machine-gun": 8,
  "marksman-rifle": 1,
  "combat-shotgun": 1,
  "flechette-pistol": 2,
  "man-portable-missile": 1,
  "psi-rifle": 2,
  "light-autocannon": 3,
  "rotary-autocannon": 6,
  "mortar-60mm": 1,
  "mortar-81mm": 1,
  "mortar-120mm": 1,
  "field-gun-127mm": 1,
  "howitzer-155mm": 1,
  "rocket-artillery": 1,
  "light-laser": 1,
  "medium-laser": 1,
  "heavy-laser": 1,
  "plasma-accelerator": 1,
  "organic-lens-laser": 1,
  "heavy-ion-rifle": 1,
  "railgun": 1,
  "short-range-missiles": 1,
  "long-range-missiles": 1,
  "anti-missile": 12,
  "point-defense": 12,
  "bladestorm-missile": 1,
};

/** Milliradians of dispersion at knife range, before the band and recoil multipliers. */
const BASE_MRAD: Readonly<Record<string, number>> = {
  "infantry-rifle": 1.1,
  "flechette-rifle": 1.3,
  "squad-automatic": 1.6,
  "heavy-machine-gun": 1.4,
  "marksman-rifle": 0.6,
  "combat-shotgun": 4,
  "flechette-pistol": 2.4,
  "psi-rifle": 1.2,
  "man-portable-missile": 0.9,
  "light-autocannon": 1,
  "rotary-autocannon": 1.5,
  "light-laser": 0.6,
  "medium-laser": 0.7,
  "heavy-laser": 0.8,
  "organic-lens-laser": 0.9,
  "heavy-ion-rifle": 0.8,
  "railgun": 0.4,
};

const DEFAULT_BURST = 1;
const DEFAULT_MRAD = 1.2;

/** Recoil is counted in steps of one tabletop movement modifier: each step widens the cone by half again. */
export const RECOIL_WIDENING = 0.5;

export const burstFor = (weaponId: string): number =>
  BURSTS[weaponId] ?? DEFAULT_BURST;

export const baseDispersion = (weaponId: string): number =>
  BASE_MRAD[weaponId] ?? DEFAULT_MRAD;

/**
 * The cone for one shot, in milliradians. The band table does the work a second range table would: a rifle is 1.1
 * mrad at knife range and 5.5 mrad at long, which is why the bands are the weapon's practical range in the shooter
 * exactly as they are on the table.
 */
export const dispersionMrad = (
  weaponId: string,
  distanceKm: number,
  environment: Environment,
  recoilSteps = 0,
): number =>
  baseDispersion(weaponId) *
  (1 + rangeModifier(bandFor(distanceKm, environment))) *
  (1 + Math.max(0, recoilSteps) * RECOIL_WIDENING);

/** The cone's radius at a distance, in metres: what the crosshair's spread actually covers. */
export const coneRadiusM = (
  dispersion: number,
  distanceM: number,
): number => (Math.max(0, dispersion) / 1000) * Math.max(0, distanceM);

/** Whether an angular offset from the aim point falls inside the cone. */
export const inCone = (offsetMrad: number, dispersion: number): boolean =>
  Math.abs(offsetMrad) <= Math.max(0, dispersion);

export type TouchAimMode = "off" | "light" | "standard";

/**
 * Touch aim assist, in degrees of magnetism. It never reaches past 200 m and never applies to a target behind
 * cover; the renderer is expected to check the cover before asking.
 */
export const aimAssistDegrees = (
  distanceM: number,
  mode: TouchAimMode,
): number => {
  if (mode === "off" || distanceM > 200) return 0;
  if (distanceM <= 50) return mode === "standard" ? 2.5 : 1.2;
  return mode === "standard" ? 1.5 : 0.8;
};

export interface BurstInput {
  readonly weaponId: string;
  readonly attackerGunnery: number;
  readonly distanceKm: number;
  readonly environment: Environment;
  readonly target: UnitDesign;
  readonly facing: Arc;
  readonly targetMovement?: number;
  readonly cover?: number;
  readonly rng?: Rng;
}

export interface BurstOutcome {
  /** Rounds the pull spends, whether or not the burst hit. */
  readonly rounds: number;
  /** The table's own result; undefined when the arc or the weapon does not exist. */
  readonly result: AttackResult | undefined;
}

/**
 * Fire one burst. This is the whole conversion: the burst count is presentation, the result is `resolveAttack`.
 * Nothing in the shooter may compute damage itself.
 */
export const fireBurst = (input: BurstInput): BurstOutcome => ({
  rounds: burstFor(input.weaponId),
  result: resolveAttack({
    weaponId: input.weaponId,
    attackerGunnery: input.attackerGunnery,
    distanceKm: input.distanceKm,
    environment: input.environment,
    target: input.target,
    facing: input.facing,
    ...(input.targetMovement === undefined
      ? {}
      : { targetMovement: input.targetMovement }),
    ...(input.cover === undefined ? {} : { cover: input.cover }),
    ...(input.rng === undefined ? {} : { rng: input.rng }),
  }),
});

/** The weapon a kit slot names, for a HUD that has to print it. */
export const weaponName = (weaponId: string): string =>
  weaponById(weaponId)?.name ?? weaponId;
