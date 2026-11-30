// 2D6, the same bell curve the host's other games use. A check is roll + skill against a target number;
// every roll takes an RNG so a test or a replay can be deterministic.
export type Rng = () => number;

export const defaultRng: Rng = () => Math.random();

export const rollD6 = (rng: Rng = defaultRng): number =>
  Math.floor(rng() * 6) + 1;

export const roll2D6 = (rng: Rng = defaultRng): number =>
  rollD6(rng) + rollD6(rng);

export interface CheckResult {
  readonly die: number;
  readonly modifier: number;
  readonly total: number;
  readonly targetNumber: number;
  readonly success: boolean;
  readonly margin: number;
}

/** Roll 2D6 + modifier against targetNumber. A natural 2 fails, a natural 12 succeeds. */
export const check = (
  targetNumber: number,
  modifier = 0,
  rng: Rng = defaultRng,
): CheckResult => {
  const die = roll2D6(rng);
  const total = die + modifier;
  const success = die === 12 || (die !== 2 && total >= targetNumber);
  return {
    die,
    modifier,
    total,
    targetNumber,
    success,
    margin: total - targetNumber,
  };
};

export const clampTargetNumber = (value: number): number =>
  Math.max(2, Math.min(12, value));
