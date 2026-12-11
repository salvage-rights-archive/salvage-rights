/**
 * The attack roll on the map board, and the two tables a missile shot reads.
 *
 * Every figure here is one the project already records:
 * - the target movement modifier, by hexes the target moved: `TARGET_MOVEMENT`, the Attack Modifiers Table (p. 33), read
 *   through `movementModifier` in rules/bv1.ts;
 * - the attack formula and the range-band modifiers: `packages/family-ten-thousand-fleets/RULES.md` section 3c, whose code
 *   is `src/rules/hit-charts.ts` and `src/rules/cluster.ts`. The target number is `8 + band + movement + cover − Gunnery`,
 *   held between 2 and 12; a natural 2 fails and a natural 12 hits;
 * - the cluster table of section 3c, and the salvo rows beside it: a short-range missile salvo splits into 2 clusters and a
 *   long-range one into 3;
 * - the 'Mech front-arc hit location table, `docs/ten-thousand-fleets/01-game-design.md`: 2 centre torso, 3-4 right torso,
 *   5 right arm, 6 right leg, 7 centre torso, 8 left leg, 9 left arm, 10-11 left torso, 12 head.
 *
 * The terms the board does not roll are named in `LEFT_OUT`, and the board prints them beside the turn so a player is never
 * told that a shot follows a rule it does not.
 */
import { movementModifier } from "../rules/bv1";

/** The range-band modifiers of the attack chart, by the band a weapon's range falls in. */
export const BAND_MODIFIER = { short: 2, medium: 3, long: 4 } as const;

/** The chart's base number, before the band and the modifiers. */
export const BASE = 8;

/** A regular pilot's Gunnery, the chart's middle column. */
export const GUNNERY = 4;

/** The terms the attack roll leaves out, because the project records no figure for them yet. */
export const LEFT_OUT = [
  "the shooter's own movement",
  "terrain other than the target hex's cover",
  "heat",
  "the pilot's Gunnery, which is a regular 4",
] as const;

/** The target number for 2D6: 8 + band + target movement + cover − Gunnery, held between 2 and 12. */
export function targetNumber(band: keyof typeof BAND_MODIFIER, movement: number, cover: number): number {
  return Math.min(12, Math.max(2, BASE + BAND_MODIFIER[band] + movement + cover - GUNNERY));
}

/** Whether a roll of 2D6 lands: the total meets the number, a natural 2 always fails and a natural 12 always hits. */
export function lands(roll: number, target: number): boolean {
  if (roll === 2) return false;
  if (roll === 12) return true;
  return roll >= target;
}

/** The movement modifier a target earns by moving this many hexes (p. 33). */
export const movementFor = (hexes: number): number => movementModifier(hexes);

/** The clusters a launcher's salvo splits into, by the salvo rows of section 3c: 2 for a short-range rack, 3 for a long one. */
export const clustersFor = (missiles: number): 2 | 3 => (missiles > 6 ? 3 : 2);

/** The cluster table of section 3c: the 2D6 result, and how many of the salvo's clusters land. */
export function clustersLanded(roll: number, clusters: 2 | 3): number {
  const row = roll <= 3 ? 0 : roll <= 5 ? 1 : roll <= 8 ? 2 : roll <= 10 ? 3 : 4;
  const rows: Record<2 | 3, readonly number[]> = {
    2: [1, 1, 2, 2, 2],
    3: [1, 2, 2, 3, 3],
  };
  return rows[clusters][row] ?? 0;
}

/** The places of the 'Mech front-arc hit location table, in the order a 2D6 result picks them. */
export const FRONT_LOCATIONS = ["CT", "RT", "RA", "RL", "CT", "LL", "LA", "LT", "HD"] as const;

/** The place a cluster lands on, from a 2D6 result: 2 and 7 the centre torso, 12 the head. */
export function locationFor(roll: number): string {
  if (roll <= 2) return "CT";
  if (roll <= 4) return "RT";
  if (roll === 5) return "RA";
  if (roll === 6) return "RL";
  if (roll === 7) return "CT";
  if (roll === 8) return "LL";
  if (roll === 9) return "LA";
  if (roll <= 11) return "LT";
  return "HD";
}

/** The salvo's damage in blocks, one for each cluster that lands, each block at least one point. */
export function splitDamage(points: number, clusters: number): number[] {
  if (clusters <= 0) return [];
  const block = Math.max(1, Math.ceil(points / clusters));
  const blocks: number[] = [];
  let left = Math.round(points);
  while (left > 0 && blocks.length < clusters) {
    const one = Math.min(block, left);
    blocks.push(one);
    left -= one;
  }
  return blocks;
}
