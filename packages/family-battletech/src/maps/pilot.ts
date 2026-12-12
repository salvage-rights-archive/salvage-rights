/**
 * The pilot in a seat, and the piloting skill roll.
 *
 * A pilot has a Gunnery skill and a Piloting skill (Total Warfare p. 40, and the Piloting Skill Roll Table, p. 43). The
 * board's pilot is a regular one: Gunnery 4, Piloting 5. A 'Mech that runs or jumps must make a piloting skill roll,
 * and a failed roll puts it on the ground.
 *
 * The roll is 2D6 against the pilot's Piloting skill, plus the modifier for the way the unit moved.
 */
import { rollDice } from "@salvage-rights/shared";
import type { BoardUnit } from "./units";

/** The page the falling rule is read from. */
export const TW_FALLING_PAGE = 68;

/**
 * The damage a fall does to a 'Mech (p. 68): 1 point for every 10 tons of the 'Mech's weight, rounding up, times one
 * more than the levels it fell. A 'Mech that jumped in the Movement Phase and falls on a failed piloting skill roll is
 * treated as having fallen 0 levels.
 */
export function fallingDamage(tons: number, levels: number): number {
  const step = Math.max(1, Math.ceil(tons / 10));
  return step * (Math.max(0, levels) + 1);
}

/** A regular pilot's skills, as the book's own example. */
export const DEFAULT_PILOT = { gunnery: 4, piloting: 5 } as const;

/** The piloting skill roll modifier for the way the unit moved (p. 43): a walk is free, a run +1, a jump +2. */
export function pilotingModifier(kind: "walked" | "ran" | "jumped"): number {
  return kind === "jumped" ? 2 : kind === "ran" ? 1 : 0;
}

/** The way a unit moved, from the movement points it has spent against its allowance. */
export function moveKind(spent: number, move: number): "walked" | "ran" | "jumped" {
  if (move <= 0) return "walked";
  return spent > move / 2 ? "ran" : "walked";
}

/** The pilot's own Gunnery skill, or the regular 4 when the board carries none. */
export const pilotGunnery = (unit: Pick<BoardUnit, "pilot">): number => unit.pilot?.gunnery ?? DEFAULT_PILOT.gunnery;

/** The pilot's own Piloting skill, or the regular 5 when the board carries none. */
export const pilotPiloting = (unit: Pick<BoardUnit, "pilot">): number => unit.pilot?.piloting ?? DEFAULT_PILOT.piloting;

export interface PilotingRoll {
  /** True when the roll is the piloting skill or better. */
  passed: boolean;
  /** The seed after the dice. */
  seed: number;
  /** The sentence the page reads out. */
  line: string;
}

/** Rolls a piloting skill roll for a unit that moved this way. */
export function pilotingRoll(
  unit: Pick<BoardUnit, "name" | "pilot" | "spent" | "move">,
  seed: number,
  kind: "walked" | "ran" | "jumped" = moveKind(unit.spent, unit.move),
): PilotingRoll {
  const skill = pilotPiloting(unit);
  const modifier = pilotingModifier(kind);
  const target = skill + modifier;
  const roll = rollDice(seed);
  const passed = roll.total === 12 || (roll.total !== 2 && roll.total >= target);
  const line = `${unit.name} makes a piloting skill roll for the ${kind} move: Piloting ${String(skill)} + ${String(modifier)} = ${String(target)}; rolled ${String(roll.total)}, ${passed ? "the 'Mech keeps its feet" : "and falls"}.`;
  return { passed, seed: roll.seed, line };
}
