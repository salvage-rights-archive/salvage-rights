/**
 * The pilot in a seat, and the piloting skill roll.
 *
 * A pilot has a Gunnery skill and a Piloting skill (Total Warfare p. 40). The board's pilot is a regular one: Gunnery 4,
 * Piloting 5. A piloting skill roll is made only for the events the Piloting/Driving Skill Roll Table lists (p. 60): the
 * board meets entering water and rubble, and standing up. Walking, running and jumping need no roll on their own; a run
 * or a jump needs one only with hip, leg or gyro damage (p. 53), which the board does not track.
 *
 * The roll is 2D6 against the pilot's Piloting skill plus the event's modifier; a four-legged 'Mech with intact legs adds
 * -2 (p. 59). A failed roll puts the 'Mech on the ground.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import { TW_FACING_AFTER_FALL } from "../data/tw-tables";
import { groupings, strike } from "./damage";
import { facingLabel, turn, type BoardUnit } from "./units";

/** The page the falling rule is read from. */
export const TW_FALLING_PAGE = 68;

/** The page the piloting skill roll table is read from. */
export const TW_PILOTING_PAGE = 60;

/**
 * The damage a fall does to a 'Mech (p. 68): 1 point for every 10 tons of the 'Mech's weight, rounding up, times one
 * more than the levels it fell. A 'Mech that jumped in the Movement Phase and falls on a failed piloting skill roll is
 * treated as having fallen 0 levels. A 'Mech below the water's surface takes half, rounding down (p. 57).
 */
export function fallingDamage(tons: number, levels: number, underwater = false): number {
  const step = Math.max(1, Math.ceil(tons / 10));
  const full = step * (Math.max(0, levels) + 1);
  return underwater ? Math.floor(full / 2) : full;
}

/** A regular pilot's skills, as the book's own example. */
export const DEFAULT_PILOT = { gunnery: 4, piloting: 5 } as const;

/** The events of the Piloting/Driving Skill Roll Table (p. 60) that the board meets, with their modifiers. */
export const PILOTING_EVENTS = {
  depthOne: { label: "entering Depth 1 water", modifier: -1 },
  depthTwo: { label: "entering Depth 2 water", modifier: 0 },
  rubble: { label: "entering rubble", modifier: 0 },
  stand: { label: "standing up", modifier: 0 },
} as const;

export type PilotingEvent = keyof typeof PILOTING_EVENTS;

/** The event a step onto this ground calls for, or null when it calls for none. */
export function groundEvent(label: string | undefined): PilotingEvent | null {
  if (label === undefined) return null;
  if (/shallow water|depth 1/i.test(label)) return "depthOne";
  if (/deep water|depth 2/i.test(label)) return "depthTwo";
  if (/rubble/i.test(label)) return "rubble";
  return null;
}

/** The pilot's own Gunnery skill, or the regular 4 when the board carries none. */
export const pilotGunnery = (unit: Pick<BoardUnit, "pilot">): number => unit.pilot?.gunnery ?? DEFAULT_PILOT.gunnery;

/** The pilot's own Piloting skill, or the regular 5 when the board carries none. */
export const pilotPiloting = (unit: Pick<BoardUnit, "pilot">): number => unit.pilot?.piloting ?? DEFAULT_PILOT.piloting;

export interface PilotingRoll {
  /** True when the roll is the modified piloting skill or better. */
  passed: boolean;
  /** The seed after the dice. */
  seed: number;
  /** The sentence the page reads out. */
  line: string;
}

/** Rolls a piloting skill roll for one event of the table (p. 60). */
export function pilotingRoll(unit: Pick<BoardUnit, "name" | "pilot" | "body">, seed: number, event: PilotingEvent): PilotingRoll {
  const skill = pilotPiloting(unit);
  const { label, modifier } = PILOTING_EVENTS[event];
  // A four-legged 'Mech with intact legs (p. 59): the board tracks no destroyed leg on a quad, so every quad has them.
  const quad = unit.body === "quad" ? -2 : 0;
  const target = skill + modifier + quad;
  const roll = rollDice(seed);
  const passed = roll.total >= target;
  const terms = `Piloting ${String(skill)}${modifier === 0 ? "" : ` ${modifier > 0 ? "+" : "-"} ${String(Math.abs(modifier))}`}${quad === 0 ? "" : " - 2 (four legs, p. 59)"}`;
  const line = `${unit.name} makes a piloting skill roll for ${label} (p. 60): ${terms} = ${String(target)}; rolled ${String(roll.total)}, ${passed ? "and keeps its feet" : "and falls"}.`;
  return { passed, seed: roll.seed, line };
}

export interface Fall {
  /** The unit after the fall: prone, facing the new way, with the damage on it. */
  unit: BoardUnit;
  seed: number;
  line: string;
}

/**
 * A 'Mech falls (p. 68): 1D6 on the Facing After Fall Table turns it and names the column of the 'Mech Hit Location Table
 * its damage is read in; the damage goes on in groupings of 5 (p. 69). It lands prone, so its torso faces forward and
 * its arms are back in place (p. 106). Our reading: a fall into Depth 1 or deeper water puts the prone 'Mech under the
 * surface (p. 57: a prone 'Mech in Depth 1 is submerged), so its damage is halved.
 */
export function fall(unit: BoardUnit, seed: number, levels: number, underwater = false): Fall {
  const die = rollValue(seed, 6);
  const roll = die.value + 1;
  const row = TW_FACING_AFTER_FALL.find((entry) => entry.roll === roll) ?? { roll: 1, turn: 0, column: "front" as const };
  const points = fallingDamage(unit.tons, levels, underwater);
  const fallen: BoardUnit = { ...unit, facing: turn(unit.facing, row.turn), prone: true, twist: 0, armsFlipped: false };
  const hit = strike(fallen, groupings(points, 5), row.column, die.seed, false);
  const pool = unit.locations === undefined;
  const line = `${unit.name} falls: the facing roll is ${String(roll)}, so it lies facing ${facingLabel(fallen.facing)} and takes the fall in the ${row.column} column (p. 68). The fall does ${String(points)} points${underwater ? ", halved under water (p. 57)" : ""}${pool || points === 0 ? "" : `: ${hit.places.join("; ")}`}.`;
  return { unit: hit.unit, seed: hit.seed, line };
}
