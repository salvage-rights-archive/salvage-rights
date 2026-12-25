/**
 * Infantry against 'Mechs on the board (maps/options/infantry-against-mechs.ts): attacks on heat sinks and leg actuators, swarming, shaking a
 * swarm off, and dispersing. A platoon that has climbed a 'Mech leaves its hex and is kept on that 'Mech (`riders`) until it is lost.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import { attackDirection } from "./arcs";
import type { BoardOrder, Play, Played } from "./board-actions";
import { legsOf, locationGone, mountLost, randomSlot, strikeSlot, sureCritical, type SlotKind } from "./critical";
import { LOCATION_WORDS, damageAt, explode, isOut } from "./damage";
import { hexDistance } from "./fire";
import { hexAt, type HexCoord, type MapFile, type TerrainKind } from "./format";
import { moveMode, remaining, stuckProblem } from "./move";
import { CLOSE_MODIFIER, INFANTRY_ATTACKS_ID, SHAKE_MODIFIER, SQUAD, SWARM_FAR, SWARM_HEXES, SWARM_MODIFIER, WARRIOR_MODIFIER, swarmLocation } from "./options/infantry-against-mechs";
import { closeTerms, placeOn, toHitSum, type AttackTerm } from "./physical";
import { pilotGunnery, pilotingRoll } from "./pilot";
import { rulesForUnit, type PlayRules, type Settings } from "./play-options";
import { unitAt, type BoardUnit } from "./units";

export type AssaultHow = "sinks" | "foam" | "actuators" | "swarm";

export type InfantryOrder =
  | { kind: "assault"; from: HexCoord; to: HexCoord; how: AssaultHow; leg?: "left" | "right" }
  | { kind: "riders"; at: HexCoord; target: "mech" | "warrior" }
  | { kind: "shake"; at: HexCoord }
  | { kind: "disperse"; at: HexCoord };

const CITE = "Stardate Vol. 3 No. 4";
const same = (a: HexCoord, b: HexCoord): boolean => a.column === b.column && a.row === b.row;
const swap = (units: readonly BoardUnit[], next: BoardUnit): BoardUnit[] => units.map((one) => (same(one, next) ? next : one));
const word = (code: string): string => LOCATION_WORDS[code] ?? code;

/** The rule's settings where it is in force for the unit, else null. */
export const infantryRuleFor = (rules: PlayRules, unit: BoardUnit): Settings | null => rulesForUnit(rules, unit).find((one) => one.option.id === INFANTRY_ATTACKS_ID)?.settings ?? null;

const setTo = (settings: Settings | null, id: string): boolean => (settings?.[id] ?? 0) >= 0.5;

/** The ground a 'Mech can be swarmed on (p. 258): clear, roads and streets, and light woods, the board's one kind of woods. */
const SWARM_GROUND: ReadonlySet<TerrainKind> = new Set<TerrainKind>(["clear", "road", "pavement", "woods"]);

/** What the platoon's attack does at the troopers it has left: half, a fraction counting as a whole, when it is dispersed (p. 259). */
export function platoonDamage(platoon: BoardUnit): number {
  const troopers = platoon.troopers;
  if (troopers?.hit === undefined) return 0;
  const full = Math.floor(troopers.left * troopers.hit + 0.5);
  return platoon.dispersed === true ? Math.ceil(full / 2) : full;
}

/** Why the platoon may not make this attack now, or null when it may. */
export function assaultProblem(map: MapFile, unit: BoardUnit, target: BoardUnit, how: AssaultHow, rules: PlayRules): string | null {
  const settings = infantryRuleFor(rules, unit);
  if (!setTo(settings, how)) return "That attack is not switched on for this unit.";
  if (unit.troopers === undefined) return `${unit.name} is not an infantry platoon.`;
  if (target.side === unit.side) return `${target.name} is on your own side.`;
  if (target.role !== "mech" || target.locations === undefined) return "These attacks are made on a 'Mech with a record sheet.";
  if (isOut(target)) return `${target.name} is already out of the fight.`;
  if (unit.troopers.left < SQUAD) return `It takes ${String(SQUAD)} troopers; ${unit.name} has ${String(unit.troopers.left)} (${CITE}, p. 255).`;
  if (unit.fired === true) return `${unit.name} has attacked this turn.`;
  if (hexDistance(unit, target) > 1) return `${target.name} is not in the next hex.`;
  if (how === "swarm") {
    if (target.riders !== undefined) return `${target.name} already has infantry on it.`;
    if (target.prone === true) return `${target.name} is on the ground.`;
    if ((target.hexes ?? 0) > SWARM_HEXES) return `${target.name} moved ${String(target.hexes ?? 0)} hexes; a 'Mech that moves more than ${String(SWARM_HEXES)} cannot be climbed (${CITE}, p. 258).`;
    const kind = hexAt(map, target.column, target.row)?.terrain;
    if (kind === undefined || !SWARM_GROUND.has(kind)) return `A 'Mech can be swarmed only on clear ground, a road or in light woods (${CITE}, p. 258).`;
  } else {
    const mode = moveMode(target);
    if (mode === "ran" || mode === "jumped") return `${target.name} ${mode} this turn, so the platoon cannot aim at one part of it (${CITE}, p. 255).`;
  }
  if (how !== "swarm" && how !== "foam" && platoonDamage(unit) <= 0) return `${unit.name} has no damage figure on the board. Place it again from your library.`;
  const { number, words } = assaultNumber(map, unit, target, how);
  return number > 12 ? `The attack cannot succeed: ${words}.` : null;
}

function assaultNumber(map: MapFile, unit: BoardUnit, target: BoardUnit, how: AssaultHow): { number: number; words: string } {
  const own: AttackTerm[] =
    how === "swarm"
      ? [
          { label: "swarming", value: SWARM_MODIFIER, cite: `${CITE}, p. 258` },
          ...((unit.hexes ?? 0) > 2 ? [{ label: `moved ${String(unit.hexes ?? 0)} hexes to it`, value: SWARM_FAR, cite: `${CITE}, p. 258` }] : []),
        ]
      : [{ label: how === "actuators" ? "aimed at the leg actuators" : "aimed at the heat sinks", value: CLOSE_MODIFIER, cite: `${CITE}, p. ${how === "actuators" ? "258" : "255"}` }];
  return toHitSum(pilotGunnery(unit), "Gunnery", [...closeTerms(unit, target, map), ...own]);
}

interface Change {
  unit: BoardUnit;
  seed: number;
  words: string;
}

const hurt = (unit: BoardUnit, code: string, points: number, rear: boolean, seed: number): Change => {
  const blow = damageAt(unit, placeOn(unit, code), points, rear, seed);
  return { unit: blow.unit, seed: blow.seed, words: [`${blow.line}.`, ...blow.notes].join(" ") };
};

/** The heat points one of the 'Mech's heat sinks takes away. */
const sinkSize = (unit: BoardUnit): number => (Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((slot) => slot.kind === "heatSink" && slot.sinks === 2)) || (unit.sinks ?? 0) >= 20 ? 2 : 1);

/** One heat sink knocked out, or foamed over. One with slots of its own goes first, in a leg before elsewhere; then one in the engine. */
function sinkHit(unit: BoardUnit, foam: boolean): { unit: BoardUnit; words: string } {
  const size = sinkSize(unit);
  if (foam) return { unit: { ...unit, foam: (unit.foam ?? 0) + size }, words: `A heat sink is covered in foam: ${String(size)} less heat sunk a turn until water washes it off (${CITE}, p. 255).` };
  const legs = new Set(legsOf(unit));
  const open = Object.entries(unit.slots ?? {})
    .flatMap(([code, list]) => (list ?? []).map((slot, index) => ({ code, slot, index })))
    .filter(({ slot }) => slot.kind === "heatSink" && slot.hit !== true && slot.mount !== undefined && !mountLost(unit, slot.mount))
    .sort((a, b) => Number(legs.has(b.code)) - Number(legs.has(a.code)))[0];
  if (open !== undefined) {
    const struck = strikeSlot(unit, open.code, open.index);
    return { unit: struck.unit, words: `In the ${word(open.code)}: ${struck.phrase}.` };
  }
  return { unit: { ...unit, sinks: Math.max(0, (unit.sinks ?? 10) - size) }, words: `A heat sink is destroyed: ${String(size)} less heat sunk a turn.` };
}

const ACTUATORS: ReadonlySet<SlotKind> = new Set<SlotKind>(["hip", "upperLeg", "lowerLeg", "foot"]);

/** The nearest standing leg on a side, or the first leg left. */
function legOn(unit: BoardUnit, side: "left" | "right"): string {
  const legs = legsOf(unit).filter((code) => !locationGone(unit, code));
  return legs.find((code) => (side === "left" ? /L$/.test(code) && /^(L|FL|ML|RL)L$/.test(code) : /^(R|FR|MR|RR)L$/.test(code))) ?? legs[0] ?? "CT";
}

function closeHit(target: BoardUnit, how: Exclude<AssaultHow, "swarm">, side: "left" | "right", points: number, rear: boolean, start: number): Change {
  const die = rollValue(start, 6);
  const first = die.value + 1;
  const second = rollValue(die.seed, 6);
  const next = second.value + 1;
  const rolled = `Location roll ${String(first)}`;
  if (how !== "actuators") {
    if (first <= 3) {
      const sink = sinkHit(target, how === "foam");
      return { unit: sink.unit, seed: die.seed, words: `${rolled}. ${sink.words}` };
    }
    if (how === "foam") return { unit: target, seed: die.seed, words: `${rolled}: the foam misses the heat sinks and does nothing.` };
    const blow = first <= 5 ? hurt(target, legOn(target, next <= 3 ? "left" : "right"), points, rear, second.seed) : hurt(target, "CT", points, rear, die.seed);
    return { ...blow, words: `${rolled}: ${blow.words}` };
  }
  const leg = legOn(target, side);
  if (first === 1) {
    const pick = randomSlot(target, leg, ACTUATORS, die.seed);
    if (pick !== null) {
      const struck = strikeSlot(target, leg, pick.index);
      const after = explode(struck.unit, struck.effects, pick.seed);
      return { unit: after.unit, seed: after.seed, words: [`${rolled}. In the ${word(leg)}: ${struck.phrase}.`, ...after.notes].join(" ") };
    }
  }
  const other = legsOf(target).find((code) => code !== leg && !locationGone(target, code)) ?? leg;
  const blow =
    first <= 5
      ? hurt(target, first > 1 && next === 6 ? other : leg, points, rear, second.seed)
      : hurt(target, next <= 4 ? "CT" : next === 5 ? "RT" : "LT", points, rear, second.seed);
  return { ...blow, words: `${rolled}: ${blow.words}` };
}

function assault(play: Play, held: BoardUnit, order: Extract<InfantryOrder, { kind: "assault" }>): Played {
  const { map, units, turn, rules } = play;
  const target = unitAt(units, order.to.column, order.to.row);
  if (target === undefined) return { error: "There is no unit on that hex." };
  const problem = assaultProblem(map, held, target, order.how, rules);
  if (problem !== null) return { error: problem };
  const { number, words } = assaultNumber(map, held, target, order.how);
  const roll = rollDice(turn.seed);
  const hit = number <= 2 || roll.total >= number;
  const spent: BoardUnit = { ...held, fired: true };
  const what = { sinks: "attacks the heat sinks of", foam: "throws Insol-Grenades at the heat sinks of", actuators: `attacks the ${order.leg ?? "left"} leg actuators of`, swarm: "swarms" }[order.how];
  const line = `${held.name} ${what} ${target.name}: ${words}; rolled ${String(roll.total)}, ${hit ? "a success" : "a miss"}.`;
  if (!hit) return { units: swap(units, spent), turn: { ...turn, seed: roll.seed }, lines: [line] };
  if (order.how === "swarm") {
    const ridden: BoardUnit = { ...target, riders: { unit: spent, boarded: turn.turn } };
    return { units: swap(units.filter((unit) => !same(unit, held)), ridden), turn: { ...turn, seed: roll.seed }, lines: [`${line} The platoon is on the 'Mech, and can attack it from its next turn (${CITE}, p. 258).`] };
  }
  const done = closeHit(target, order.how, order.leg ?? "left", platoonDamage(held), attackDirection(target, held) === "rear", roll.seed);
  return { units: swap(swap(units, spent), done.unit), turn: { ...turn, seed: done.seed }, lines: [`${line} ${done.words}${isOut(done.unit) ? ` ${target.name} is out of the fight.` : ""}`] };
}

/** Why the infantry on this 'Mech may not attack now, or null when it may. */
export function ridersProblem(mech: BoardUnit, turn: number): string | null {
  const riders = mech.riders;
  if (riders === undefined) return `No infantry is on ${mech.name}.`;
  if (isOut(mech)) return `${mech.name} is already out of the fight.`;
  if (turn <= riders.boarded) return `The platoon climbed ${mech.name} this turn; it attacks from its next turn (${CITE}, p. 258).`;
  if (riders.acted === turn) return `${riders.unit.name} has attacked this turn.`;
  return null;
}

/** The attack of a platoon that has climbed the 'Mech (pp. 258-259). */
function ridersAttack(play: Play, mech: BoardUnit, at: "mech" | "warrior"): Played {
  const { map, units, turn } = play;
  const riders = mech.riders;
  const problem = ridersProblem(mech, turn.turn);
  if (problem !== null || riders === undefined) return { error: problem ?? "" };
  const platoon: BoardUnit = { ...riders.unit, column: mech.column, row: mech.row };
  const points = platoonDamage(platoon);
  if (at === "mech" && points <= 0) return { error: `${platoon.name} has no damage figure on the board.` };
  const far = (riders.unit.hexes ?? 0) > 2;
  const { number, words } = toHitSum(pilotGunnery(platoon), "Gunnery", [
    ...closeTerms(platoon, mech, map),
    ...(at === "warrior"
      ? [{ label: "forcing the cockpit", value: WARRIOR_MODIFIER, cite: `${CITE}, p. 259` }]
      : [{ label: "swarming", value: SWARM_MODIFIER + (far ? SWARM_FAR : 0), cite: `${CITE}, p. 258` }]),
  ]);
  if (number > 12) return { error: `The attack cannot succeed: ${words}.` };
  const roll = rollDice(turn.seed);
  let seed = roll.seed;
  const hit = number <= 2 || roll.total >= number;
  let next: BoardUnit = { ...mech, riders: { ...riders, acted: turn.turn } };
  const lines = [`${platoon.name}, on ${mech.name}, attacks ${at === "warrior" ? "its warrior" : "it"}: ${words}; rolled ${String(roll.total)}, ${hit ? "a hit" : "a miss"}.`];
  if (hit && at === "warrior") {
    next = { ...next, pilotHits: 6 };
    lines.push(`The cockpit is forced open and the warrior killed (${CITE}, p. 259).`);
  } else if (hit) {
    const place = rollDice(seed);
    seed = place.seed;
    const named = swarmLocation(place.total);
    const code = placeOn(next, named);
    const die = rollValue(seed, 6);
    const leg = named === "LL" || named === "RL";
    if (leg) seed = die.seed;
    lines.push(`Location roll ${String(place.total)}, the ${word(code)}.`);
    if (leg && die.value < 2) {
      const sink = sinkHit(next, false);
      next = sink.unit;
      lines.push(sink.words);
    } else {
      const state = next.locations?.[code];
      const open = state !== undefined && state.structure > 0 && (state.armor === 0 || next.dented?.includes(code) === true);
      let twice = false;
      if (open) {
        const gap = rollValue(seed, 6);
        seed = gap.seed;
        const crit = gap.value >= 4 ? sureCritical(next, code, seed) : null;
        twice = crit === null;
        lines.push(`Armor is missing there: rolled ${String(gap.value + 1)}, ${twice ? "double damage" : "a critical hit"} (${CITE}, p. 259).`);
        if (crit !== null) {
          const after = explode(crit.unit, crit.effects, crit.seed);
          next = after.unit;
          seed = after.seed;
          lines.push(`${crit.phrase}.`, ...after.notes);
        }
      }
      const blow = hurt(next, code, twice ? points * 2 : points, false, seed);
      next = blow.unit;
      seed = blow.seed;
      lines.push(blow.words);
    }
  }
  if (isOut(next)) lines.push(`${mech.name} is out of the fight.`);
  return { units: swap(units, next), turn: { ...turn, seed }, lines: [lines.join(" ")] };
}

/** Why the 'Mech may not try to shake its riders off now, or null when it may: it neither moves nor fires that turn (p. 258). */
export function shakeProblem(mech: BoardUnit): string | null {
  if (mech.riders === undefined) return `No infantry is on ${mech.name}.`;
  if (isOut(mech)) return `${mech.name} is out of the fight.`;
  if (mech.spent > 0 || mech.jumped === true || mech.fired === true || mech.arms !== undefined) return `${mech.name} has moved or attacked this turn, and shaking infantry off takes the whole turn (${CITE}, p. 258).`;
  return stuckProblem(mech);
}

function shake(play: Play, mech: BoardUnit): Played {
  const problem = shakeProblem(mech);
  const riders = mech.riders;
  if (problem !== null || riders === undefined) return { error: problem ?? "" };
  const check = pilotingRoll(mech, play.turn.seed, { label: `shaking off ${riders.unit.name}`, modifier: SHAKE_MODIFIER });
  const next: BoardUnit = { ...mech, fired: true, arms: "spent" };
  if (check.passed) delete next.riders;
  const line = check.line.replace("and keeps its feet", "and the platoon is lost").replace("and falls", "and the platoon holds on").replace("(p. 60)", `(${CITE}, p. 258)`);
  return { units: swap(play.units, next), turn: { ...play.turn, seed: check.seed }, lines: [line] };
}

/** Why the platoon may not disperse now, or null when it may (p. 259). */
export function disperseProblem(unit: BoardUnit, rules: PlayRules): string | null {
  if (!setTo(infantryRuleFor(rules, unit), "disperse")) return "Dispersing is not switched on for this unit.";
  if (unit.troopers === undefined || isOut(unit)) return `${unit.name} is not a platoon that can disperse.`;
  if (unit.dispersed === true) return `${unit.name} is dispersed already.`;
  if (unit.fired === true) return `${unit.name} has attacked this turn, and dispersing is part of its movement.`;
  return remaining(unit, rules) < 1 ? `Dispersing costs 1 MP, and ${unit.name} has none left.` : null;
}

function disperse(play: Play, held: BoardUnit): Played {
  const problem = disperseProblem(held, play.rules);
  if (problem !== null) return { error: problem };
  return { units: swap(play.units, { ...held, spent: held.spent + 1, dispersed: true }), lines: [`${held.name} disperses for 1 MP: until its next turn it takes half damage and does half damage (${CITE}, p. 259).`] };
}

export function infantryOrder(play: Play, order: InfantryOrder, held: BoardUnit): Played {
  switch (order.kind) {
    case "assault":
      return assault(play, held, order);
    case "riders":
      return ridersAttack(play, held, order.target);
    case "shake":
      return shake(play, held);
    case "disperse":
      return disperse(play, held);
  }
}

/** The 'Mech without its riders. */
function unridden(unit: BoardUnit): BoardUnit {
  const next = { ...unit };
  delete next.riders;
  return next;
}

/**
 * What every order leaves behind for this rule: riders lost to a jump, a fall, deep water or a weapon that is not infantry's (pp. 258-259), foam
 * washed off by water (p. 255), and the locations whose armor has been hit, which a swarm looks for (p. 258).
 */
export function afterOrder(play: Play, order: BoardOrder, result: Played): Played {
  if ("error" in result || result.units === undefined) return result;
  const watched = play.rules.some((one) => one.option.id === INFANTRY_ATTACKS_ID);
  if (!watched && !result.units.some((unit) => unit.riders !== undefined || unit.foam !== undefined)) return result;
  let seed = result.turn?.seed ?? play.turn.seed;
  const start = seed;
  const lines = [...(result.lines ?? [])];
  const aligned = result.units.length === play.units.length;
  const attacker = order.kind === "fire" || order.kind === "club" ? unitAt(play.units, order.from.column, order.from.row) : undefined;
  const shotAt = (order.kind === "fire" && unitAt(result.units, order.from.column, order.from.row)?.fired === true) || (order.kind === "club" && result.struckAt === true) ? order.to : null;
  const units = result.units.map((unit, index) => {
    const before = aligned ? play.units[index] : undefined;
    let next = unit;
    const riders = unit.riders;
    if (riders !== undefined) {
      const lose = (why: string): void => {
        next = unridden(next);
        lines.push(`${riders.unit.name} is lost from ${unit.name}: ${why}.`);
      };
      const ground = hexAt(play.map, unit.column, unit.row)?.terrain;
      if (unit.prone === true) lose(`the 'Mech went to the ground (${CITE}, p. 258)`);
      else if (ground === "depth-2" || ground === "water") lose(`the water washed it off (${CITE}, p. 258)`);
      else if (shotAt !== null && same(shotAt, unit) && attacker?.role !== "infantry") lose(`the 'Mech was attacked (${CITE}, p. 259)`);
      else if (unit.jumped === true && before?.jumped !== true) {
        const die = rollValue(seed, 6);
        seed = die.seed;
        if (die.value < 4) lose(`the jump threw it off on a ${String(die.value + 1)} (${CITE}, p. 258)`);
        else lines.push(`${riders.unit.name} holds on to ${unit.name} through the jump on a ${String(die.value + 1)} (${CITE}, p. 258).`);
      }
    }
    if (unit.foam !== undefined && /^(depth|water)/.test(hexAt(play.map, unit.column, unit.row)?.terrain ?? "")) {
      next = { ...next };
      delete next.foam;
      lines.push(`The water washes the foam off the heat sinks of ${unit.name} (${CITE}, p. 255).`);
    }
    if (watched && before?.locations !== undefined && unit.locations !== undefined && before.locations !== unit.locations) {
      const hit = Object.entries(unit.locations).flatMap(([code, state]) => (state !== undefined && state.armor + (state.rear ?? 0) < (before.locations?.[code]?.armor ?? 0) + (before.locations?.[code]?.rear ?? 0) ? [code] : []));
      const dented = [...new Set([...(unit.dented ?? []), ...hit])];
      if (dented.length > (unit.dented?.length ?? 0)) next = { ...next, dented };
    }
    return next;
  });
  return { ...result, units, lines, ...(seed === start ? {} : { turn: { ...(result.turn ?? play.turn), seed } }) };
}
