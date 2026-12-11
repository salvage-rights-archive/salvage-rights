// How a skill is rolled, in one union for the six books: a target number to meet or beat (MW1, MW2), a bonus against a target set by the
// situation (MW3, A Time of War), or a bonus against dice (Destiny). Each edition's `skillLine` returns one per skill; the engine never
// works a target out on its own.
import { chanceAtLeast, chanceBeats, diceText } from "./dice";
import type { Dice } from "./dice";
import { signed } from "../types";

export type Resolution =
  | { kind: "target"; dice: Dice; target: number }
  | { kind: "bonus-vs-tn"; dice: Dice; bonus: number; tn?: number }
  | { kind: "bonus-vs-dice"; dice: Dice; bonus: number; against: Dice[] };

/** The roll in words: "8+ on 2D6", "2D10 (open) +5 vs TN 8: 3+ needed on the dice", "2D6 +5 vs 3D6". */
export function describe(r: Resolution): string {
  if (r.kind === "target") return `${String(r.target)}+ on ${diceText(r.dice)}`;
  if (r.kind === "bonus-vs-tn") {
    const base = `${diceText(r.dice)} ${signed(r.bonus)} vs TN`;
    return r.tn === undefined ? base : `${base} ${String(r.tn)}: ${String(r.tn - r.bonus)}+ needed on the dice`;
  }
  return `${diceText(r.dice)} ${signed(r.bonus)} vs ${r.against.map(diceText).join(" or ")}`;
}

/** The chance of success. A bonus-vs-tn with no target of its own takes `tn`; a bonus-vs-dice is worked against its first opposing dice. */
export function chance(r: Resolution, tn?: number): number {
  if (r.kind === "target") return chanceAtLeast(r.dice, r.target);
  if (r.kind === "bonus-vs-tn") {
    const target = r.tn ?? tn;
    return target === undefined ? 0 : chanceAtLeast(r.dice, target - r.bonus);
  }
  const against = r.against[0];
  return against === undefined ? 0 : chanceBeats({ ...r.dice, plus: (r.dice.plus ?? 0) + r.bonus }, against);
}

/** The average of the scores, rounded down (MW1 skills on two attributes). */
export const avgDown = (scores: readonly number[]): number => (scores.length === 0 ? 0 : Math.floor(scores.reduce((a, b) => a + b, 0) / scores.length));

/** A characteristic: a base less the two attributes it rests on (MW2: 18 less two attributes). */
export const characteristic = (base: number, a: number, b: number): number => base - a - b;
