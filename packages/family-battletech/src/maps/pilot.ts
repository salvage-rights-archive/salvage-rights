/**
 * The pilot in a seat, and the piloting skill roll.
 *
 * A pilot has a Gunnery skill and a Piloting skill (Total Warfare p. 40). The board's pilot is a regular one: Gunnery 4,
 * Piloting 5. A piloting skill roll is made only for the events the Piloting/Driving Skill Roll Table lists (p. 60): the
 * board meets entering water and rubble, standing up, 20 or more points of damage in one phase, gyro, hip and leg
 * actuator hits, and running or jumping with that damage. A destroyed gyro or leg is an automatic fall.
 *
 * The roll is 2D6 against the pilot's Piloting skill plus the event's modifier and the 'Mech's preexisting damage
 * (p. 60): +1 for each leg or foot actuator destroyed, +2 for each hip (the leg's other actuators then count nothing),
 * +3 once the gyro is hit, +5 for each leg destroyed (in place of its actuators). A four-legged 'Mech with all four legs
 * adds -2 (p. 59). A shut-down 'Mech or one with its warrior unconscious fails every roll (p. 59). A failed roll puts the
 * 'Mech on the ground, and the warrior rolls again to escape 1 point of damage (p. 69).
 */
import { HEAVIER_STRUCTURE } from "../data/heavier-structure";
import { rollDice, rollValue } from "@salvage-rights/shared";
import { TW_FACING_AFTER_FALL } from "../data/tw-tables";
import { gyroState, legState, legsOf } from "./critical";
import { LOCATION_WORDS, groupings, strike } from "./damage";
import { moveMode } from "./move";
import { NO_RULES, pilotingParts, type Part, type PlayRules } from "./play-options";
import { facingLabel, turn, type BoardUnit, type PendingRoll } from "./units";
import { hurtWarrior } from "./warrior";
import { turretDown } from "./extendable-turret";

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
  heavyDamage: { label: "20 or more points of damage this phase", modifier: 1 },
  ran: { label: "running with a damaged hip or gyro", modifier: 0 },
  jumped: { label: "jumping with a damaged gyro, leg or actuators", modifier: 0 },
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

/** One modifier of a piloting skill roll, in words. */
interface Term {
  label: string;
  value: number;
}

/** The unit fields a piloting skill roll reads. */
type Roller = Pick<BoardUnit, "name" | "pilot" | "body"> & Partial<BoardUnit>;

/**
 * The preexisting damage modifiers (p. 60) and the four-legged 'Mech's -2 (p. 59), as terms. A quad with a leg destroyed
 * loses its -2 (p. 122).
 */
export function damageTerms(unit: Roller): Term[] {
  const terms: Term[] = [];
  const full = unit as BoardUnit;
  const legs = unit.locations === undefined && unit.slots === undefined ? [] : legsOf(full);
  let legLost = false;
  // A hexapod counts its destroyed legs in pairs, as a quad's single legs (data/hexapod.ts, rules H and I).
  const hexapod = unit.body === "hexapod";
  const lost = legs.filter((code) => legState(full, code).destroyed);
  if (hexapod && lost.length >= 2) {
    legLost = true;
    terms.push({ label: `${String(lost.length)} legs destroyed, counted as ${String(Math.floor(lost.length / 2))} (6 Legged mechs, rule I)`, value: 5 * Math.floor(lost.length / 2) });
  }
  for (const code of legs) {
    const leg = legState(full, code);
    if (leg.destroyed) {
      if (hexapod) continue;
      legLost = true;
      terms.push({ label: `${LOCATION_WORDS[code] ?? code} destroyed`, value: 5 });
    } else if (leg.hip) terms.push({ label: `${LOCATION_WORDS[code] ?? code} hip`, value: 2 });
    else if (leg.actuators > 0) terms.push({ label: `${LOCATION_WORDS[code] ?? code} actuators`, value: leg.actuators });
  }
  const gyro = unit.slots === undefined ? null : gyroState(full);
  if (gyro !== null && gyro.hits > 0 && !gyro.destroyed) terms.push({ label: "gyro hit", value: gyro.heavy && gyro.hits === 1 ? 1 : 3 });
  if (unit.body === "quad" && !legLost) terms.push({ label: "four legs, p. 59", value: -2 });
  if (hexapod && !legLost) terms.push({ label: "six legs (6 Legged mechs, rule H)", value: -2 });
  if (unit.heavyFrame === true) terms.push({ label: "Heavier Internal Structure, Solaris7", value: HEAVIER_STRUCTURE.piloting });
  return terms;
}

const sign = (term: Term): string => ` ${term.value < 0 ? "-" : "+"} ${String(Math.abs(term.value))} (${term.label})`;

export interface PilotingRoll {
  /** True when the roll is the modified piloting skill or better. */
  passed: boolean;
  /** The seed after the dice. */
  seed: number;
  /** The sentence the page reads out. */
  line: string;
}

/** Rolls a piloting skill roll for one event of the table (p. 60), or for a roll the damage left waiting. `extra` is what a rule in force adds. */
export function pilotingRoll(unit: Roller, seed: number, event: PilotingEvent | { label: string; modifier: number }, extra: readonly Part[] = []): PilotingRoll {
  const skill = pilotPiloting(unit);
  const { label, modifier } = typeof event === "string" ? PILOTING_EVENTS[event] : event;
  // A shut-down 'Mech and one whose warrior is out fail without a roll (p. 59).
  if (unit.shutdown === true || unit.unconscious === true) {
    const why = unit.shutdown === true ? "is shut down" : "has its warrior unconscious";
    return { passed: false, seed, line: `${unit.name} needs a piloting skill roll for ${label}, but it ${why}, so the roll fails (p. 59) and it falls.` };
  }
  const terms = [...(modifier === 0 ? [] : [{ label: "the event", value: modifier }]), ...damageTerms(unit), ...extra];
  const target = skill + terms.reduce((sum, term) => sum + term.value, 0);
  const roll = rollDice(seed);
  const passed = roll.total >= target;
  const words = `Piloting ${String(skill)}${terms.map((term) => (term.label === "the event" ? ` ${term.value > 0 ? "+" : "-"} ${String(Math.abs(term.value))}` : sign(term))).join("")}`;
  const line = `${unit.name} makes a piloting skill roll for ${label} (p. 60): ${words} = ${String(target)}; rolled ${String(roll.total)}, ${passed ? "and keeps its feet" : "and falls"}.`;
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
 * its arms are back in place (p. 106). Then the warrior rolls to avoid 1 point of damage (p. 69): the piloting skill
 * with the preexisting damage, `phaseModifier` (the modifier of the roll that failed) and +1 for every level above 1; a
 * shut-down 'Mech's or an unconscious warrior takes it without a roll. `pilotModifier` is the +6 of a destroyed gyro
 * (p. 60). Our reading: a fall into Depth 1 or deeper water puts the prone 'Mech under the surface (p. 57: a prone
 * 'Mech in Depth 1 is submerged), so its damage is halved.
 */
export function fall(unit: BoardUnit, seed: number, levels: number, underwater = false, phaseModifier = 0, pilotModifier = 0, rulesParts: readonly Part[] = []): Fall {
  const die = rollValue(seed, 6);
  const roll = die.value + 1;
  const row = TW_FACING_AFTER_FALL.find((entry) => entry.roll === roll) ?? { roll: 1, turn: 0, column: "front" as const };
  // A hexapod takes half, rounded up, from a fall on a failed roll, which is every fall the board makes (data/hexapod.ts, rule K).
  const full = fallingDamage(unit.tons, levels, underwater);
  const points = unit.body === "hexapod" && levels === 0 ? Math.ceil(full / 2) : full;
  // A fall lowers an extendable turret unless it is jammed (data/extendable-turret.ts, rule C).
  const fallen: BoardUnit = turretDown({ ...unit, facing: turn(unit.facing, row.turn), prone: true, twist: 0, armsFlipped: false });
  const hit = strike(fallen, groupings(points, 5), row.column, die.seed, false);
  const pool = unit.locations === undefined;
  const lines = [
    `${unit.name} falls: the facing roll is ${String(roll)}, so it lies facing ${facingLabel(fallen.facing)} and takes the fall in the ${row.column} column (p. 68). The fall does ${String(points)} points${underwater ? ", halved under water (p. 57)" : ""}${points !== full ? ", halved for six legs (6 Legged mechs, rule K)" : ""}${pool || points === 0 ? "" : `: ${hit.places.join("; ")}`}.`,
    ...hit.notes,
  ];
  // The fall's own damage is not counted toward the 20-point roll: the 'Mech is down already (our reading).
  let after: BoardUnit = { ...hit.unit };
  if (unit.phaseDamage === undefined) delete after.phaseDamage;
  else after.phaseDamage = unit.phaseDamage;
  let next = hit.seed;
  // The roll to spare the warrior (p. 69). Its damage counts after the fall's own.
  if (after.shutdown === true || after.unconscious === true) {
    const hurt = hurtWarrior(after, 1, next, "the fall (no roll while shut down or unconscious, p. 69)");
    after = hurt.unit;
    next = hurt.seed;
    if (hurt.line !== "") lines.push(hurt.line);
  } else if (!pool) {
    const extra = phaseModifier + pilotModifier + Math.max(0, levels - 1);
    const avoid = pilotingRoll(after, next, { label: "the warrior to ride out the fall", modifier: extra }, rulesParts);
    next = avoid.seed;
    lines.push(avoid.line.replace("and keeps its feet", "and the warrior is unhurt").replace("and falls", "and the warrior is hurt").replace("(p. 60)", "(p. 69)"));
    if (!avoid.passed) {
      const hurt = hurtWarrior(after, 1, next, "the fall");
      after = hurt.unit;
      next = hurt.seed;
      if (hurt.line !== "") lines.push(hurt.line);
    }
  }
  return { unit: after, seed: next, line: lines.join(" ") };
}

/**
 * The piloting skill rolls and automatic falls a 'Mech has waiting at the end of a phase (p. 60), with the roll for 20 or
 * more points of damage taken in it. Each is rolled on its own; once the 'Mech falls, the rest are moot. Our reading: a
 * 'Mech already prone has no fall to avoid, so its rolls are dropped.
 */
export function resolvePending(unit: BoardUnit, seed: number, underwater = false, rules: PlayRules = NO_RULES): Fall {
  const waiting: PendingRoll[] = [...(unit.pending ?? [])];
  if ((unit.phaseDamage ?? 0) >= 20) waiting.push({ ...PILOTING_EVENTS.heavyDamage });
  const cleared: BoardUnit = { ...unit };
  delete cleared.pending;
  delete cleared.phaseDamage;
  if (waiting.length === 0 || unit.role !== "mech" || unit.prone === true) return { unit: cleared, seed, line: "" };
  const extra = pilotingParts(cleared, rules);
  let next = seed;
  const lines: string[] = [];
  for (const one of waiting) {
    if (one.fall === true) {
      const dropped = fall(cleared, next, 0, underwater, 0, one.pilotModifier ?? 0, extra);
      return { unit: dropped.unit, seed: dropped.seed, line: [...lines, `${unit.name} falls automatically: ${one.label} (p. 60).`, dropped.line].join(" ") };
    }
    const check = pilotingRoll(cleared, next, one, extra);
    next = check.seed;
    lines.push(check.line);
    if (!check.passed) {
      const dropped = fall(cleared, next, 0, underwater, one.modifier, 0, extra);
      return { unit: dropped.unit, seed: dropped.seed, line: [...lines, dropped.line].join(" ") };
    }
  }
  return { unit: cleared, seed: next, line: lines.join(" ") };
}

/**
 * The rolls a move calls for (p. 60): running with a damaged hip or gyro, jumping with a damaged gyro, hip, leg actuators
 * or a destroyed leg. `before` is the unit before the step. Our reading: the board has no end of the Movement Phase, so
 * the roll waits with the others for the end of the turn.
 */
export function movePending(before: BoardUnit, after: BoardUnit): BoardUnit {
  if (after.role !== "mech" || after.slots === undefined) return after;
  const legs = legsOf(after).map((code) => legState(after, code));
  const gyro = gyroState(after).hits > 0;
  const startedJump = after.jumped === true && before.jumped !== true;
  const startedRun = moveMode(before) !== "ran" && moveMode(after) === "ran";
  if (startedJump && (gyro || legs.some((leg) => leg.destroyed || leg.hip || leg.actuators > 0))) {
    return { ...after, pending: [...(after.pending ?? []), { ...PILOTING_EVENTS.jumped }] };
  }
  if (startedRun && (gyro || legs.some((leg) => leg.hip))) return { ...after, pending: [...(after.pending ?? []), { ...PILOTING_EVENTS.ran }] };
  return after;
}
