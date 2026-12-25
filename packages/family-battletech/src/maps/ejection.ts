/**
 * Leaving a 'Mech on the board (maps/options/ejection.ts; Stardate Vol. 3 No. 2, pp. 72-76): the ejection seat, the landing, climbing out by
 * hand and climbing back in. Where the warrior is, and what the way out did, is kept on the 'Mech (`bailout`).
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import type { Play, Played } from "./board-actions";
import { structureStandards } from "./board-check";
import { gyroState, locationGone } from "./critical";
import { isOut } from "./damage";
import { hexAt, inBounds, type HexCoord, type MapFile } from "./format";
import {
  CLIMB_MISHAPS,
  EJECTION_CITE,
  EJECTION_ID,
  EJECTION_MISHAPS,
  EJECTION_MODIFIERS,
  EJECTION_TARGET,
  FIRE_OUT,
  FIRE_STARTS,
  LANDING,
  LANDING_MISHAPS,
  POINTS_PER_HIT,
  WARRIOR_POINTS,
  landingGround,
  mishapAt,
  pilotingLevel,
  type Points,
} from "./options/ejection";
import { pilotPiloting, pilotingRoll } from "./pilot";
import { rulesForUnit, type PlayRules, type Settings } from "./play-options";
import { armlessBody, facingLabel, turn as turned, unitAt, type Bailout, type BoardUnit, type Facing } from "./units";
import { hurtWarrior, wakeRoll, warriorDead } from "./warrior";

export type EjectionOrder = { kind: "eject"; at: HexCoord; pivot: -1 | 0 | 1 } | { kind: "climb"; at: HexCoord } | { kind: "return"; at: HexCoord };

interface Term {
  label: string;
  value: number;
}

const same = (a: HexCoord, b: HexCoord): boolean => a.column === b.column && a.row === b.row;
const swap = (units: readonly BoardUnit[], next: BoardUnit): BoardUnit[] => units.map((one) => (same(one, next) ? next : one));
const sum = (terms: readonly Term[]): number => terms.reduce((total, term) => total + term.value, 0);
const termWords = (terms: readonly Term[]): string => terms.filter((term) => term.value !== 0).map((term) => ` ${term.value < 0 ? "-" : "+"} ${String(Math.abs(term.value))} (${term.label})`).join("");
const hexWords = (hex: HexCoord): string => `column ${String(hex.column)}, row ${String(hex.row)}`;
const count = (many: number, one: string): string => `${String(many)} ${one}${many === 1 ? "" : "s"}`;

/** The rule's settings where it is in force for the unit, else null. */
export const ejectionFor = (rules: PlayRules, unit: BoardUnit): Settings | null => rulesForUnit(rules, unit).find((one) => one.option.id === EJECTION_ID)?.settings ?? null;

/** The points the warrior has taken, of 60: 10 for each hit the board counts, and what the way out added under a whole hit. */
export const warriorPoints = (unit: BoardUnit): number => Math.min(WARRIOR_POINTS, (unit.pilotHits ?? 0) * POINTS_PER_HIT + (unit.bailout?.points ?? 0));

/** One for every five points taken (pp. 75-76). */
const wounds = (unit: BoardUnit): number => Math.floor(warriorPoints(unit) / 5);

/** The unit with its bailout changed; a field set to undefined is dropped, and an empty bailout goes. */
function withBailout(unit: BoardUnit, patch: { [Key in keyof Bailout]?: Bailout[Key] | undefined }): BoardUnit {
  const bailout = Object.fromEntries(Object.entries({ ...unit.bailout, ...patch }).filter(([, value]) => value !== undefined)) as Bailout;
  const next: BoardUnit = { ...unit, bailout };
  if (Object.keys(bailout).length === 0) delete next.bailout;
  return next;
}

/** Why the warrior cannot leave by any way, or null when nothing prevents it. */
function leaveProblem(unit: BoardUnit, rules: PlayRules): string | null {
  if (ejectionFor(rules, unit) === null) return "Ejection is not switched on.";
  if (unit.role !== "mech" || unit.locations === undefined) return `${unit.name} is not a 'Mech with a record sheet.`;
  if (unit.bailout?.at !== undefined) return `The warrior of ${unit.name} has left it already.`;
  if (warriorDead(unit) || locationGone(unit, "HD")) return `The warrior of ${unit.name} is dead.`;
  if (unit.unconscious === true) return `The warrior of ${unit.name} is unconscious (p. 41).`;
  if (unit.bailout?.stuck === true) return `The warrior of ${unit.name} is trapped in the cockpit for good (${EJECTION_CITE}, p. 76).`;
  const wait = unit.bailout?.wait ?? 0;
  return wait > 0 ? `The warrior of ${unit.name} is trapped for ${count(wait, "turn")} more (${EJECTION_CITE}, p. 76).` : null;
}

/** Why the warrior cannot eject now, or null when it can be tried. */
export function ejectProblem(map: MapFile, unit: BoardUnit, rules: PlayRules): string | null {
  const problem = leaveProblem(unit, rules);
  if (problem !== null) return problem;
  if (unit.bailout?.seat === true) return `The ejection seat of ${unit.name} is spent.`;
  if (Object.entries(unit.slots ?? {}).some(([code, list]) => code !== "HD" && (list ?? []).some((slot) => slot.kind === "cockpit"))) {
    return `${unit.name} has a torso-mounted cockpit, and there is no ejecting from one (TO:AUE p. 142).`;
  }
  const ground = hexAt(map, unit.column, unit.row)?.terrain;
  return ground === "cave" || ground === "building" ? `There is a roof over ${unit.name}, so its warrior cannot eject (${EJECTION_CITE}, p. 73).` : null;
}

/** Why the torso cannot be turned a hexside before the ejection, or null when it can be tried (p. 74). */
export function pivotProblem(unit: BoardUnit): string | null {
  if (armlessBody(unit.body)) return `${unit.name} has no torso to turn.`;
  if (unit.prone === true) return `${unit.name} is prone and cannot turn its torso (p. 106).`;
  if (unit.shutdown === true) return `${unit.name} is shut down and cannot turn its torso (p. 160).`;
  return locationGone(unit, "CT") ? `${unit.name} has no center torso left to turn (${EJECTION_CITE}, p. 74).` : null;
}

/** The hex on a side of this one, on the map or off it. An odd column sits half a hex lower. */
export function hexBeside({ column, row }: HexCoord, side: Facing): HexCoord {
  if (side === 0 || side === 3) return { column, row: side === 0 ? row - 1 : row + 1 };
  const odd = column % 2 !== 0;
  const up = side === 1 || side === 5;
  const shift = up ? (odd ? 0 : -1) : odd ? 1 : 0;
  return { column: side < 3 ? column + 1 : column - 1, row: row + shift };
}

/** What is added to the ejection roll (p. 74). */
export function ejectionTerms(unit: BoardUnit): Term[] {
  const hits = unit.pilotHits ?? 0;
  const head = unit.headHits ?? 0;
  const { warriorHit, damaged, headHit, gyro, falling, prone } = EJECTION_MODIFIERS;
  return [
    { label: "Piloting level", value: pilotingLevel(pilotPiloting(unit)) },
    { label: `${count(hits, "hit")} on the warrior`, value: warriorHit * hits },
    { label: "'Mech damaged this turn", value: unit.struck === true || (unit.phaseDamage ?? 0) > 0 ? damaged : 0 },
    { label: count(head, "head hit"), value: headHit * head },
    { label: "gyro hit", value: gyroState(unit).hits > 0 ? gyro : 0 },
    { label: "falling", value: unit.pending?.some((one) => one.fall === true) === true ? falling : 0 },
    { label: "prone", value: unit.prone === true ? prone : 0 },
  ].filter((term) => term.value !== 0);
}

/** What is added to the landing roll (p. 75). Off the map is open ground. */
export function landingTerms(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, spot: HexCoord, seat = 0): Term[] {
  const hex = hexAt(map, spot.column, spot.row);
  const drop = hex === null ? 0 : Math.max(0, (hexAt(map, unit.column, unit.row)?.elevation ?? 0) - hex.elevation);
  const there = unitAt(units, spot.column, spot.row);
  const hostile = there !== undefined && there.side !== unit.side;
  const standing: Term[] = [];
  if (there !== undefined) {
    if (there.role === "infantry") standing.push({ label: `${there.name} there`, value: hostile ? LANDING.hostileInfantry : 0 });
    else {
      standing.push({ label: `${there.name} there`, value: there.role === "mech" ? LANDING.mech : LANDING.vehicle });
      // A wreck is no longer anyone's enemy.
      if (hostile && !isOut(there)) standing.push({ label: "it is hostile", value: LANDING.hostile });
    }
  }
  return [
    landingGround(hex?.terrain),
    { label: `${count(drop, "level")} lower`, value: LANDING.lower * drop },
    ...standing,
    { label: `${String(warriorPoints(unit))} points taken`, value: -wounds(unit) },
    { label: "the seat's spin", value: seat },
  ].filter((term) => term.value !== 0);
}

interface Harm {
  unit: BoardUnit;
  seed: number;
  words: string;
  /** How many of the damage dice came up 6. */
  sixes: number;
}

/** Points on the warrior: every ten in all are one of the board's hits, with its Consciousness Roll. */
function harm(unit: BoardUnit, row: Points, start: number, why: string): Harm {
  let seed = start;
  let points = row.plus;
  let sixes = 0;
  for (let die = 0; die < row.dice; die += 1) {
    const roll = rollValue(seed, 6);
    seed = roll.seed;
    points += roll.value + 1;
    if (roll.value === 5) sixes += 1;
  }
  if (points === 0) return { unit, seed, words: "", sixes };
  const total = Math.min(WARRIOR_POINTS, warriorPoints(unit) + points);
  const hits = Math.floor(total / POINTS_PER_HIT) - (unit.pilotHits ?? 0);
  const under = total % POINTS_PER_HIT;
  const noted = withBailout(unit, { points: under === 0 ? undefined : under });
  const words = `${count(points, "point")} to the warrior from ${why}, ${String(total)} of ${String(WARRIOR_POINTS)} in all.`;
  if (hits <= 0) return { unit: noted, seed, words, sixes };
  const hurt = hurtWarrior(noted, hits, seed, why);
  return { unit: hurt.unit, seed: hurt.seed, words: `${words} In the board's hits: ${hurt.line}`, sixes };
}

const killed = (unit: BoardUnit): BoardUnit => ({ ...unit, pilotHits: 6 });

function eject(play: Play, held: BoardUnit, pivot: -1 | 0 | 1): Played {
  const { map, units, turn, rules } = play;
  const problem = ejectProblem(map, held, rules) ?? (pivot === 0 ? null : pivotProblem(held));
  if (problem !== null) return { error: problem };
  let seed = turn.seed;
  const lines: string[] = [];
  const done = (unit: BoardUnit): Played => ({ units: swap(units, unit), turn: { ...turn, seed }, lines: [lines.join(" ")] });
  let way = turned(held.facing, held.twist ?? 0);
  if (pivot !== 0) {
    const check = pilotingRoll(held, seed, { label: "turning the torso before the ejection", modifier: 0 });
    seed = check.seed;
    if (check.passed) way = turned(way, pivot);
    lines.push(check.line.replace("and keeps its feet", `and turns it ${facingLabel(way).toLowerCase()}`).replace("and falls", "and it does not turn"));
  }
  const terms = ejectionTerms(held);
  const roll = rollDice(seed);
  seed = roll.seed;
  const result = roll.total + sum(terms);
  const short = EJECTION_TARGET - result;
  let unit = withBailout(held, { seat: true });
  lines.push(`The warrior of ${held.name} ejects (${EJECTION_CITE}, p. 74): rolled ${String(roll.total)}${termWords(terms)} = ${String(result)} against ${String(EJECTION_TARGET)}, ${short <= 0 ? "a clean ejection" : `short by ${String(short)}`}.`);
  let spin = 0;
  if (short > 0) {
    const mishap = mishapAt(EJECTION_MISHAPS, short);
    if (mishap.seat === "explodes") {
      lines.push("The seat explodes and the warrior is killed (p. 75).");
      return done(killed(unit));
    }
    const hurt = harm(unit, mishap, seed, mishap.seat === "stuck" ? "the seat charge" : "the ejection");
    unit = hurt.unit;
    seed = hurt.seed;
    lines.push(hurt.words);
    if (mishap.critical === true) lines.push("It is a critical hit on the warrior.");
    if (mishap.seat === "stuck") {
      lines.push("The seat does not leave the cockpit (p. 75).");
      if (!warriorDead(unit)) {
        const fire = rollDice(seed);
        seed = fire.seed;
        const burns = fire.total >= FIRE_STARTS;
        if (burns) unit = withBailout(unit, { fire: true });
        lines.push(`Rolled ${String(fire.total)}: ${burns ? "the cockpit is on fire" : "no fire starts"}.`);
      }
      return done(unit);
    }
    spin = mishap.landing;
  }
  // 30 to 60 meters is 1 or 2 hexes (p. 73).
  const far = rollValue(seed, 6);
  seed = far.seed;
  const first = hexBeside(held, way);
  const spot = far.value < 3 ? first : hexBeside(first, way);
  unit = withBailout(unit, { at: spot });
  const where = `${far.value < 3 ? "1 hex" : "2 hexes"} ${facingLabel(way).toLowerCase()}, ${inBounds(map, spot.column, spot.row) ? `at ${hexWords(spot)}` : "off the map"}`;
  if (warriorDead(unit)) {
    lines.push(`The seat comes down ${where}.`);
    return done(unit);
  }
  const ground = landingTerms(map, units, unit, spot, spin);
  const land = rollDice(seed);
  seed = land.seed;
  const landed = land.total + sum(ground);
  const missed = EJECTION_TARGET - landed;
  lines.push(`The seat comes down ${where} (p. 75): rolled ${String(land.total)}${termWords(ground)} = ${String(landed)} against ${String(EJECTION_TARGET)}, ${missed <= 0 ? "a safe landing" : `short by ${String(missed)}`}.`);
  if (missed <= 0) return done(unit);
  const mishap = mishapAt(LANDING_MISHAPS, missed);
  if (mishap.dead === true) {
    lines.push("The warrior hits an obstacle and is killed (p. 75).");
    return done(killed(unit));
  }
  const hurt = harm(unit, mishap, seed, "the landing");
  seed = hurt.seed;
  unit = hurt.unit;
  const broken = mishap.limbs === undefined ? 0 : Math.min(mishap.limbs === "one" ? 1 : 4, hurt.sixes);
  if (broken > 0) unit = withBailout(unit, { broken });
  // At 10 short only the sixes past the fourth limb are critical hits; at 11 every six is one.
  const critical = mishap.critical === true ? hurt.sixes : mishap.limbs === "each" ? hurt.sixes - broken : 0;
  lines.push(`The warrior ${mishap.how}: ${hurt.words}`);
  if (broken > 0) lines.push(`${count(broken, "broken limb")}.`);
  if (critical > 0) lines.push(`${count(critical, "critical hit")} on the warrior.`);
  return done(unit);
}

/** The boxes of internal structure crossed off the sheet. */
export function structureLost(unit: BoardUnit): number {
  return Object.entries(unit.locations ?? {}).reduce((total, [code, place]) => {
    if (place === undefined) return total;
    const full = structureStandards(unit, code).find((points) => points >= place.structure) ?? place.structure;
    return total + full - place.structure;
  }, 0);
}

/** Why the warrior cannot climb out now, or null when it can be tried: the 'Mech does nothing else that turn (p. 76). */
export function climbProblem(unit: BoardUnit, rules: PlayRules): string | null {
  const problem = leaveProblem(unit, rules);
  if (problem !== null) return problem;
  if ((ejectionFor(rules, unit)?.climb ?? 0) < 0.5) return "Climbing out by hand is not switched on.";
  return unit.spent > 0 || unit.jumped === true || unit.fired === true || unit.arms !== undefined || unit.bailout?.hatch === true
    ? `${unit.name} has moved or attacked this turn, and climbing out takes the whole turn (${EJECTION_CITE}, p. 76).`
    : null;
}

/** The unit with its whole turn gone on the hatch. */
const atHatch = (unit: BoardUnit): BoardUnit => ({ ...withBailout(unit, { hatch: true }), fired: true, arms: "spent" });
const outside = (unit: BoardUnit): BoardUnit => withBailout(unit, { at: { column: unit.column, row: unit.row }, wait: undefined });

function climb(play: Play, held: BoardUnit): Played {
  const { units, turn, rules } = play;
  const problem = climbProblem(held, rules);
  if (problem !== null) return { error: problem };
  const busy = atHatch(held);
  // A warrior who was trapped has made the one roll allowed (p. 76).
  if (held.bailout?.wait === 0) return { units: swap(units, outside(busy)), lines: [`The warrior of ${held.name} is free of the cockpit, climbs out and stands beside the 'Mech (${EJECTION_CITE}, p. 76).`] };
  const level = pilotingLevel(pilotPiloting(held));
  const terms: Term[] = [
    { label: `${String(warriorPoints(held))} points taken`, value: wounds(held) },
    { label: "internal structure lost", value: structureLost(held) },
  ];
  const roll = rollDice(turn.seed);
  let seed = roll.seed;
  const result = roll.total + sum(terms);
  const over = result - level;
  const lines = [`The warrior of ${held.name} climbs out by hand (${EJECTION_CITE}, p. 76): rolled ${String(roll.total)}${termWords(terms)} = ${String(result)} against Piloting level ${String(level)}, ${over <= 0 ? "and is out unhurt" : `over by ${String(over)}`}.`];
  const done = (unit: BoardUnit): Played => ({ units: swap(units, unit), turn: { ...turn, seed }, lines: [lines.join(" ")] });
  if (over <= 0) return done(outside(busy));
  const mishap = mishapAt(CLIMB_MISHAPS, over);
  if (mishap.dead === true) {
    lines.push("The cockpit explodes and the warrior is killed.");
    return done(killed(busy));
  }
  const hurt = harm(busy, mishap, seed, "the climb");
  seed = hurt.seed;
  if (hurt.words !== "") lines.push(hurt.words);
  if (warriorDead(hurt.unit)) return done(hurt.unit);
  if (mishap.trapped === undefined) return done(outside(hurt.unit));
  if (mishap.trapped === "for good") {
    lines.push(`The warrior is trapped in the cockpit for good${mishap.fire === true ? ", and the cockpit is on fire" : ""}.`);
    return done(withBailout(hurt.unit, { stuck: true, ...(mishap.fire === true ? { fire: true } : {}) }));
  }
  lines.push(`The warrior is trapped for ${count(mishap.trapped, "turn")}.`);
  return done(withBailout(hurt.unit, { wait: mishap.trapped }));
}

/** Why the warrior cannot climb back in, or null when nothing prevents it: out by hand, awake, and the 'Mech no wreck (p. 76). */
export function returnProblem(unit: BoardUnit, rules: PlayRules): string | null {
  if (ejectionFor(rules, unit) === null) return "Ejection is not switched on.";
  const at = unit.bailout?.at;
  if (at === undefined) return `The warrior of ${unit.name} has not left it.`;
  if (!same(at, unit)) return `The warrior of ${unit.name} ejected, and is not beside it.`;
  if (warriorDead(unit)) return `The warrior of ${unit.name} is dead.`;
  if (unit.unconscious === true) return `The warrior of ${unit.name} is unconscious (p. 41).`;
  if (unit.bailout?.hatch === true) return `The warrior of ${unit.name} climbed out this turn.`;
  return unit.salvage !== undefined || isOut(withBailout(unit, { at: undefined })) ? `${unit.name} is a wreck.` : null;
}

function climbBack(play: Play, held: BoardUnit): Played {
  const problem = returnProblem(held, play.rules);
  if (problem !== null) return { error: problem };
  return { units: swap(play.units, atHatch(withBailout(held, { at: undefined }))), lines: [`The warrior of ${held.name} climbs back in and starts it up: it can act from its next turn (${EJECTION_CITE}, p. 76).`] };
}

export function ejectionOrder(play: Play, order: EjectionOrder, held: BoardUnit): Played {
  switch (order.kind) {
    case "eject":
      return eject(play, held, order.pivot);
    case "climb":
      return climb(play, held);
    case "return":
      return climbBack(play, held);
  }
}

/**
 * The end of a side's turn for what this rule keeps: the wait of a trapped warrior, a fire in the cockpit, and an unconscious warrior outside,
 * whom the rest of the End Phase passes over with the empty 'Mech.
 */
export function cockpitTurn(units: readonly BoardUnit[], ending: 0 | 1, start: number): { units: BoardUnit[]; seed: number; lines: string[] } {
  let seed = start;
  const lines: string[] = [];
  const next = units.map((one) => {
    if (one.side !== ending || one.bailout === undefined) return one;
    const { hatch, wait, fire, at } = one.bailout;
    let unit = hatch === true ? withBailout(one, { hatch: undefined }) : one;
    if (warriorDead(unit)) return fire === true ? withBailout(unit, { fire: undefined }) : unit;
    if (wait !== undefined && wait > 0) {
      unit = withBailout(unit, { wait: wait - 1 });
      if (wait === 1) lines.push(`The warrior of ${unit.name} is no longer trapped, and may climb out.`);
    }
    if (fire === true) {
      const roll = unit.unconscious === true ? null : rollDice(seed);
      if (roll !== null) seed = roll.seed;
      const out = roll !== null && roll.total >= FIRE_OUT;
      lines.push(`The cockpit of ${unit.name} is on fire: ${roll === null ? "its warrior is unconscious" : `rolled ${String(roll.total)} against ${String(FIRE_OUT)}`}, ${out ? "and the fire is out" : "and it burns on"} (${EJECTION_CITE}, pp. 75-76).`);
      if (out) return withBailout(unit, { fire: undefined });
      const burnt = harm(unit, { dice: 1, plus: 0 }, seed, "the fire");
      seed = burnt.seed;
      lines.push(burnt.words);
      return burnt.unit;
    }
    if (at !== undefined && unit.unconscious === true) {
      const wake = wakeRoll(unit, seed);
      seed = wake.seed;
      lines.push(wake.line);
      return wake.unit;
    }
    return unit;
  });
  return { units: next, seed, lines };
}

/** What this rule has left on the unit, in words; empty when nothing. */
export function bailoutWords(unit: BoardUnit): string {
  const { bailout } = unit;
  if (bailout === undefined) return "";
  const dead = warriorDead(unit);
  const broken = bailout.broken ?? 0;
  const state = dead
    ? "dead"
    : [`${String(warriorPoints(unit))} of ${String(WARRIOR_POINTS)} points taken`, broken === 0 ? "" : count(broken, "broken limb"), unit.unconscious === true ? "unconscious" : ""].filter((part) => part !== "").join(", ");
  const { at, wait } = bailout;
  if (at !== undefined) return `${same(at, unit) ? "Its warrior stands beside it" : `Its warrior ejected and came down at ${hexWords(at)}`}: ${state}.`;
  if (dead) return "";
  return [
    bailout.fire === true ? "The cockpit is on fire." : "",
    bailout.stuck === true ? "Its warrior is trapped in the cockpit for good." : "",
    wait === undefined ? "" : wait > 0 ? `Its warrior is trapped for ${count(wait, "turn")}.` : "Its warrior may climb out.",
    bailout.points === undefined ? "" : `Its warrior: ${state}.`,
  ]
    .filter((part) => part !== "")
    .join(" ");
}
