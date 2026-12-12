/**
 * Damage to the warrior (Total Warfare p. 41).
 *
 * A MechWarrior survives up to 5 points of damage; the sixth kills him, and the 'Mech is destroyed with him (p. 128).
 * Every point taken calls for a Consciousness Roll at once: 2D6 against the Consciousness Table's number for the damage
 * he now has (3, 5, 7, 10, 11). Below it he is knocked out: the unit is an immobile target and cannot move or fire, and
 * any piloting skill roll for it fails. Once out, no more Consciousness Rolls are made that turn. In the End Phase of each
 * later turn the player rolls to wake him, against the number for his current damage.
 *
 * The board puts damage on the warrior for a hit to the head (1 point, even if the armor holds), an ammunition explosion
 * (2), a fall he fails to ride out (1), life support with the heat at 15 or more (1 or 2), a cockpit hit or a head blown
 * off (dead).
 */
import { rollDice } from "@salvage-rights/shared";
import { TW_CONSCIOUSNESS_PAGE, consciousnessNumber } from "../data/tw-damage-tables";
import type { BoardUnit } from "./units";

export interface Hurt {
  unit: BoardUnit;
  seed: number;
  line: string;
}

/** True when the warrior is dead: 6 points of damage (p. 41). */
export const warriorDead = (unit: Pick<BoardUnit, "pilotHits">): boolean => (unit.pilotHits ?? 0) >= 6;

/**
 * The warrior takes `points` of damage for `why`, with a Consciousness Roll for each point while he is awake (p. 41).
 * An unconscious warrior makes no roll: he wakes only in a later End Phase (`wakeRoll`).
 */
export function hurtWarrior(unit: BoardUnit, points: number, seed: number, why: string): Hurt {
  if (points <= 0 || warriorDead(unit)) return { unit, seed, line: "" };
  const hits = Math.min(6, (unit.pilotHits ?? 0) + points);
  let next = seed;
  const after: BoardUnit = { ...unit, pilotHits: hits };
  if (hits >= 6) return { unit: after, seed: next, line: `The warrior of ${unit.name} takes ${String(points)} from ${why} and is killed (p. ${String(TW_CONSCIOUSNESS_PAGE)}).` };
  if (unit.unconscious === true) {
    return { unit: after, seed: next, line: `The unconscious warrior of ${unit.name} takes ${String(points)} from ${why}, ${String(hits)} in all (p. ${String(TW_CONSCIOUSNESS_PAGE)}).` };
  }
  const rolls: string[] = [];
  let out = false;
  // One roll for each point, against the number for the damage taken by then (p. 41).
  for (let point = 1; point <= points && !out; point += 1) {
    const reached = (unit.pilotHits ?? 0) + point;
    const need = consciousnessNumber(reached) ?? 13;
    const roll = rollDice(next);
    next = roll.seed;
    rolls.push(`${String(roll.total)} against ${String(need)}`);
    if (roll.total < need) out = true;
  }
  if (out) after.unconscious = true;
  return {
    unit: after,
    seed: next,
    line: `The warrior of ${unit.name} takes ${String(points)} from ${why}, ${String(hits)} in all; Consciousness ${points === 1 ? "Roll" : "Rolls"} ${rolls.join(", ")}: ${out ? "knocked unconscious" : "stays conscious"} (p. ${String(TW_CONSCIOUSNESS_PAGE)}).`,
  };
}

/** The End Phase roll to wake an unconscious warrior (p. 42): 2D6 against the number for his current damage. */
export function wakeRoll(unit: BoardUnit, seed: number): Hurt {
  if (unit.unconscious !== true || warriorDead(unit)) return { unit, seed, line: "" };
  const need = consciousnessNumber(unit.pilotHits ?? 0) ?? 13;
  const roll = rollDice(seed);
  const woke = roll.total >= need;
  const after: BoardUnit = { ...unit };
  if (woke) delete after.unconscious;
  return {
    unit: after,
    seed: roll.seed,
    line: `The warrior of ${unit.name} tries to wake: rolled ${String(roll.total)} against ${String(need)}, ${woke ? "and comes round" : "and stays out"} (p. 42).`,
  };
}
