// Dice for the MechWarrior RPG editions: one description covers 2D6 (MW1, MW2, AToW, Destiny), 3D6 keep two (MW2 untrained, Combat Sense),
// and open 2D10 (MW3 and the Classic BattleTech RPG, where a 10 rerolls and adds). Exact odds are worked by enumeration, so a table that
// quotes a chance can be checked against the dice that make it. `rng` is always passed in: the rules never know whether the player typed a
// roll, pressed the app's button, or a test supplied a seeded one.

export interface Dice {
  count: number;
  sides: 6 | 10;
  /** Keep only some of the dice: MW2 untrained 3D6 lowest two, saving rolls highest two. */
  keep?: { n: number; which: "high" | "low" };
  /** A die showing `on` or more rolls again and adds, at most `depth` times (the exact table stops there; the odds past it are under 1 in 10^4). */
  explode?: { on: number; depth: number };
  plus?: number;
}

export const d6 = (count: number, plus?: number): Dice => (plus === undefined ? { count, sides: 6 } : { count, sides: 6, plus });
export const OPEN_2D10: Dice = { count: 2, sides: 10, explode: { on: 10, depth: 4 } };

/** The dice in words: "2D6", "3D6 (lowest 2)", "2D10 (open) +3". */
export function diceText(spec: Dice): string {
  const keep = spec.keep ? ` (${spec.keep.which === "high" ? "highest" : "lowest"} ${String(spec.keep.n)})` : "";
  const open = spec.explode ? " (open)" : "";
  const plus = spec.plus === undefined || spec.plus === 0 ? "" : spec.plus > 0 ? ` +${String(spec.plus)}` : ` −${String(-spec.plus)}`;
  return `${String(spec.count)}D${String(spec.sides)}${keep}${open}${plus}`;
}

function rollDie(spec: Dice, rng: () => number): number {
  let total = 0;
  let left = spec.explode?.depth ?? 0;
  for (;;) {
    const face = Math.min(spec.sides, Math.floor(rng() * spec.sides) + 1);
    total += face;
    if (spec.explode === undefined || face < spec.explode.on || left <= 0) return total;
    left--;
  }
}

function kept(values: number[], keep: Dice["keep"]): number[] {
  if (keep === undefined) return values;
  const sorted = [...values].sort((a, b) => (keep.which === "high" ? b - a : a - b));
  return sorted.slice(0, Math.max(0, keep.n));
}

const sum = (values: number[]): number => values.reduce((a, b) => a + b, 0);

/** Rolls the dice. `dice` holds what each die came to (an open die's rerolls included); `total` is the kept dice plus the bonus. */
export function roll(spec: Dice, rng: () => number): { dice: number[]; total: number } {
  const dice = Array.from({ length: Math.max(0, spec.count) }, () => rollDie(spec, rng));
  return { dice, total: sum(kept(dice, spec.keep)) + (spec.plus ?? 0) };
}

/** What a player-entered roll comes to under the same rules (keep and bonus applied), so a typed roll and a pressed button agree. */
export function totalOf(spec: Dice, dice: readonly number[]): number {
  return sum(kept([...dice], spec.keep)) + (spec.plus ?? 0);
}

function dieDistribution(spec: Dice, left: number): Map<number, number> {
  const out = new Map<number, number>();
  const p = 1 / spec.sides;
  for (let face = 1; face <= spec.sides; face++) {
    if (spec.explode !== undefined && face >= spec.explode.on && left > 0) {
      for (const [v, q] of dieDistribution(spec, left - 1)) out.set(face + v, (out.get(face + v) ?? 0) + p * q);
    } else out.set(face, (out.get(face) ?? 0) + p);
  }
  return out;
}

/** The exact chance of every total, by enumeration. */
export function distribution(spec: Dice): Map<number, number> {
  const one = [...dieDistribution(spec, spec.explode?.depth ?? 0)];
  // Without a keep rule the dice simply add, so convolve instead of walking every combination.
  if (spec.keep === undefined) {
    let acc = new Map<number, number>([[spec.plus ?? 0, 1]]);
    for (let i = 0; i < spec.count; i++) {
      const next = new Map<number, number>();
      for (const [a, pa] of acc) for (const [v, q] of one) next.set(a + v, (next.get(a + v) ?? 0) + pa * q);
      acc = next;
    }
    return acc;
  }
  const out = new Map<number, number>();
  const walk = (index: number, chosen: number[], p: number): void => {
    if (index === spec.count) {
      const total = sum(kept(chosen, spec.keep)) + (spec.plus ?? 0);
      out.set(total, (out.get(total) ?? 0) + p);
      return;
    }
    for (const [v, q] of one) walk(index + 1, [...chosen, v], p * q);
  };
  walk(0, [], 1);
  return out;
}

/** The chance the total is `target` or more. */
export function chanceAtLeast(spec: Dice, target: number): number {
  let p = 0;
  for (const [total, q] of distribution(spec)) if (total >= target) p += q;
  return p;
}

/** The chance the first total is at least the second (Destiny: ties go to the roller, p. 33). */
export function chanceBeats(a: Dice, b: Dice): number {
  const db = distribution(b);
  let p = 0;
  for (const [x, px] of distribution(a)) for (const [y, py] of db) if (x >= y) p += px * py;
  return p;
}
