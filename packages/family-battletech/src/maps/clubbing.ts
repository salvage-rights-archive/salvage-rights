/**
 * Clubbing on the board (maps/options/clubbing.ts): picking up a blown-off limb, swinging it, and freeing a frozen shoulder. The steps of a swing
 * follow the order the article gives (Stardate Vol. 3 No. 2, p. 84). Pages in brackets are Total Warfare's unless the magazine is named.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import { attackDirection, vehicleAttackDirection, weaponCovers } from "./arcs";
import type { Play, Played } from "./board-actions";
import { hitsOn, locationGone } from "./critical";
import { LOCATION_WORDS, damageAt, groupings, isOut, strike } from "./damage";
import { fireProblem, hexDistance } from "./fire";
import { hexAt, terrainAt, type HexCoord, type MapFile } from "./format";
import { levelOf, stuckProblem } from "./move";
import { CLUBBING_ID, CLUB_ACTUATOR, CLUB_BASE, CLUB_BREAKS, CLUB_HEAT, LIMB_HAZARDS, TRAP_DAMAGE, TRAP_NUMBERS, clubDamage } from "./options/clubbing";
import { closeLocation, closeTerms, toHitSum } from "./physical";
import { fall, pilotGunnery, pilotingRoll } from "./pilot";
import { rulesForUnit, type PlayRules, type Settings } from "./play-options";
import type { BoardUnit, DroppedLimb } from "./units";

export type ClubOrder =
  | { kind: "grab"; at: HexCoord }
  | { kind: "club"; from: HexCoord; to: HexCoord; overhead: boolean }
  | { kind: "thaw"; at: HexCoord; heat: number };

const CITE = "Stardate Vol. 3 No. 2";
const same = (a: HexCoord, b: HexCoord): boolean => a.column === b.column && a.row === b.row;
const swap = (units: readonly BoardUnit[], next: BoardUnit): BoardUnit[] => units.map((one) => (same(one, next) ? next : one));

/** The rule's settings where it is in force for the unit, else null. */
export const clubbingFor = (rules: PlayRules, unit: BoardUnit): Settings | null => rulesForUnit(rules, unit).find((one) => one.option.id === CLUBBING_ID)?.settings ?? null;

/** A limb in words: "the left arm of Red Hunchback". */
export const limbWords = (limb: Pick<DroppedLimb, "code" | "of">): string => `the ${LOCATION_WORDS[limb.code] ?? limb.code} of ${limb.of}`;

/** The limbs lying in a hex. */
export const limbsAt = (units: readonly BoardUnit[], at: HexCoord): DroppedLimb[] => units.flatMap((unit) => (unit.limbs ?? []).filter((limb) => same(limb, at)));

/** Why the 'Mech cannot hold a club: it takes two working hands and shoulders (p. 145). */
function handsProblem(unit: BoardUnit): string | null {
  if (unit.role !== "mech" || unit.locations === undefined || unit.slots === undefined) return `${unit.name} has no arms the board can read.`;
  for (const arm of ["LA", "RA"]) {
    if (locationGone(unit, arm)) return `A club takes two arms, and ${unit.name} does not have both.`;
    if (!(unit.slots[arm] ?? []).some((slot) => slot.kind === "hand" && slot.hit !== true)) return `A club takes two working hands; ${unit.name} has none on its ${LOCATION_WORDS[arm] ?? arm} (p. 145).`;
    if (hitsOn(unit, "shoulder", arm) > 0) return `The ${LOCATION_WORDS[arm] ?? arm} of ${unit.name} has a shoulder hit, so it cannot swing a club (p. 145).`;
  }
  if (unit.frozen !== undefined) return `The ${LOCATION_WORDS[unit.frozen] ?? "arm"} of ${unit.name} is locked at the shoulder (${CITE}, p. 82).`;
  return null;
}

/** What stops any use of the arms now. */
function readyProblem(unit: BoardUnit): string | null {
  if (isOut(unit)) return `${unit.name} is out of the fight.`;
  if (unit.prone === true) return `${unit.name} is prone.`;
  if (unit.arms === "fired") return `${unit.name} has fired an arm-mounted weapon this turn (p. 145).`;
  if (unit.arms !== undefined) return `${unit.name} has used its arms this turn.`;
  return stuckProblem(unit) ?? fireProblem(unit) ?? handsProblem(unit);
}

/** Why the 'Mech may not pick up a limb now, or null when it may. */
export function grabProblem(units: readonly BoardUnit[], unit: BoardUnit, rules: PlayRules): string | null {
  if (clubbingFor(rules, unit) === null) return "Clubbing is not switched on for this unit.";
  if (limbsAt(units, unit).length === 0) return "No arm or leg lies in this hex.";
  if (unit.club !== undefined) return `${unit.name} already holds ${limbWords(unit.club)}.`;
  if (unit.fired === true) return `${unit.name} has fired, and picking up a club takes its attacks for the turn (p. 146).`;
  return readyProblem(unit);
}

function grab(play: Play, held: BoardUnit): Played {
  const problem = grabProblem(play.units, held, play.rules);
  const limb = limbsAt(play.units, held)[0];
  if (problem !== null || limb === undefined) return { error: problem ?? "No arm or leg lies in this hex." };
  const units = play.units.map((unit) => {
    if (unit.limbs?.includes(limb) !== true) return unit;
    const left = unit.limbs.filter((one) => one !== limb);
    const next = { ...unit };
    if (left.length === 0) delete next.limbs;
    else next.limbs = left;
    return next;
  });
  const now = units.find((unit) => same(unit, held)) ?? held;
  const busy: BoardUnit = { ...now, fired: true, arms: "spent" };
  const taken: BoardUnit = { ...busy, club: { code: limb.code, of: limb.of, hazards: limb.hazards } };
  const picked = `${held.name} picks up ${limbWords(limb)} (p. 146).`;
  const trap = TRAP_NUMBERS[clubbingFor(play.rules, held)?.traps ?? 0] ?? null;
  if (trap === null) return { units: swap(units, taken), lines: [picked] };
  const roll = rollDice(play.turn.seed);
  if (roll.total < trap) return { units: swap(units, taken), turn: { ...play.turn, seed: roll.seed }, lines: [`${picked} Booby trap on ${String(trap)} or more: rolled ${String(roll.total)}, none (${CITE}, p. 84).`] };
  const blast = strike(busy, groupings(TRAP_DAMAGE, 5), "front", roll.seed, false);
  return {
    units: swap(units, blast.unit),
    turn: { ...play.turn, seed: blast.seed },
    lines: [[`${picked} Booby trap on ${String(trap)} or more: rolled ${String(roll.total)}, and the limb explodes for ${String(TRAP_DAMAGE)} points (${CITE}, pp. 83-84): ${blast.places.join("; ")}.`, ...blast.notes].join(" ")],
  };
}

const actuatorsLost = (unit: BoardUnit): number => ["LA", "RA"].reduce((sum, arm) => sum + hitsOn(unit, "upperArm", arm) + hitsOn(unit, "lowerArm", arm), 0);

/** The to-hit number of a swing, with its sum in words. */
export function clubNumber(map: MapFile, unit: BoardUnit, target: BoardUnit): { number: number; words: string } {
  const lost = actuatorsLost(unit);
  return toHitSum(CLUB_BASE, "Club", [
    ...closeTerms(unit, target, map),
    ...(lost === 0 ? [] : [{ label: `${String(lost)} arm actuator${lost === 1 ? "" : "s"} out`, value: CLUB_ACTUATOR * lost, cite: `${CITE}, p. 81` }]),
  ]);
}

/** Why the 'Mech may not swing at this target now, or null when it may. */
export function clubProblem(map: MapFile, unit: BoardUnit, target: BoardUnit, rules: PlayRules): string | null {
  if (clubbingFor(rules, unit) === null) return "Clubbing is not switched on for this unit.";
  if (unit.club === undefined) return `${unit.name} holds no club.`;
  if (target.side === unit.side) return `${target.name} is on your own side.`;
  if (target.role !== "mech") return "A club is swung at a 'Mech.";
  if (isOut(target)) return `${target.name} is already out of the fight.`;
  const ready = readyProblem(unit);
  if (ready !== null) return ready;
  if (hexDistance(unit, target) !== 1) return `${target.name} is not in the next hex.`;
  if (!weaponCovers(unit, { location: "CT" }, target)) return `${target.name} is not in front of ${unit.name} (p. 145).`;
  const levels = levelOf(map, target) - levelOf(map, unit);
  if (Math.abs(levels) > 1 || (levels === -1 && target.prone === true)) return `A club does not reach ${target.name} at its level (p. 150).`;
  const { number, words } = clubNumber(map, unit, target);
  return number > 12 ? `The swing cannot hit: ${words}.` : null;
}

/** Whether a tree or a building stands where the two fight, for a club that goes wide (Stardate Vol. 3 No. 2, p. 82). */
const obstacle = (map: MapFile, ...places: HexCoord[]): boolean => places.some((place) => /woods|building/i.test(terrainAt(map, place.column, place.row)?.label ?? "") || hexAt(map, place.column, place.row)?.terrain === "building");

function club(play: Play, held: BoardUnit, target: BoardUnit, overhead: boolean): Played {
  const { map, turn, rules } = play;
  const problem = clubProblem(map, held, target, rules);
  const settings = clubbingFor(rules, held);
  const limb = held.club;
  if (problem !== null || settings === null || limb === undefined) return { error: problem ?? `${held.name} holds no club.` };
  const on = (id: string): boolean => (settings[id] ?? 0) >= 0.5;
  let me: BoardUnit = { ...held, fired: true, arms: "spent" };
  let foe = target;
  let seed = turn.seed;
  const lines: string[] = [];
  const done = (swungAt = false): Played => ({ units: swap(swap(play.units, me), foe), turn: { ...turn, seed }, lines: [lines.join(" ")], ...(swungAt ? { struckAt: true as const } : {}) });

  if (overhead && on("shoulder")) {
    const strain = rollDice(seed);
    seed = strain.seed;
    if (strain.total === 12) {
      const arm = rollValue(seed, 2);
      seed = arm.seed;
      const code = arm.value === 0 ? "LA" : "RA";
      me = { ...me, frozen: code };
      lines.push(`${held.name} swings ${limbWords(limb)} overhead at ${target.name}: rolled 12, and the ${LOCATION_WORDS[code] ?? code} locks at the shoulder. There is no attack (${CITE}, p. 82).`);
      return done();
    }
  }
  if (on("balance")) {
    let failed = 0;
    for (let time = 0; time < 2; time += 1) {
      const check = pilotingRoll(me, seed, { label: "its balance as it swings a club", modifier: 0 });
      seed = check.seed;
      if (!check.passed) failed += 1;
      lines.push(check.line.replace("and falls", "and loses its balance").replace("(p. 60)", `(${CITE}, p. 82)`));
    }
    if (failed === 2) {
      const dropped = fall(me, seed, 0, /water/i.test(terrainAt(map, me.column, me.row)?.label ?? ""));
      me = dropped.unit;
      seed = dropped.seed;
      lines.push(dropped.line);
    }
    if (failed > 0) {
      lines.push(`${held.name} does nothing more this turn.`);
      return done();
    }
  }
  if (on("heat")) me = { ...me, heatBuilt: (me.heatBuilt ?? 0) + CLUB_HEAT };

  const { number, words } = clubNumber(map, held, target);
  const roll = rollDice(seed);
  seed = roll.seed;
  const hit = number <= 2 || roll.total >= number;
  const swing = `${held.name} swings ${limbWords(limb)}${overhead ? " overhead" : ""} at ${target.name}: ${words}; rolled ${String(roll.total)}, ${hit ? "a hit" : "a miss"}.`;
  lines.push(swing);
  const lost = actuatorsLost(held);
  let struck = hit;
  if (hit) {
    const points = clubDamage(held.tons, lost);
    const direction = foe.body === "hexapod" ? vehicleAttackDirection(foe, me) : attackDirection(foe, me);
    if (foe.prone === true) {
      // A prone target is read on the 'Mech Hit Location Table (p. 151).
      const blow = strike(foe, [points], direction, seed, false);
      foe = blow.unit;
      seed = blow.seed;
      lines.push(`${String(points)} points: ${blow.places.join("; ")}.`, ...blow.notes);
    } else {
      const table = levelOf(map, foe) > levelOf(map, me) ? "kick" : "punch";
      let where = closeLocation(table, foe, direction, seed);
      if (where.code === "HD" && on("shoulder") && !overhead) {
        lines.push("The head: rolled again, as the swing was not overhead.");
        where = closeLocation(table, foe, direction, where.seed);
      }
      if (where.note !== "") lines.push(where.note);
      const blow = damageAt(foe, where.code, points, direction === "rear", where.seed);
      foe = blow.unit;
      seed = blow.seed;
      lines.push(`${blow.line}.`, ...blow.notes);
    }
  } else if (roll.total === 2 && on("broken") && obstacle(map, held, target)) {
    struck = true;
    lines.push(`The club goes wide and strikes what stands there (${CITE}, p. 82).`);
  }

  if (struck && on("broken")) {
    const test = rollDice(seed);
    seed = test.seed;
    const total = test.total - lost;
    const broke = total >= CLUB_BREAKS;
    lines.push(`The club breaks on ${String(CLUB_BREAKS)} or more: rolled ${String(test.total)}${lost === 0 ? "" : ` - ${String(lost)}`}, ${broke ? "and it breaks" : "and it holds"}.`);
    if (broke) {
      me = { ...me };
      delete me.club;
      if (on("exploding")) {
        for (const hazard of limb.hazards) {
          const what = LIMB_HAZARDS[hazard];
          const needs = what.needs ?? pilotGunnery(held);
          const spark = rollDice(seed);
          seed = spark.seed;
          if (spark.total < needs) {
            lines.push(`Left in it, ${what.label}: ${String(needs)} or more sets it off; rolled ${String(spark.total)}, nothing.`);
            continue;
          }
          const who = rollValue(seed, 2);
          seed = who.seed;
          let victim = who.value === 0 ? me : foe;
          const start = `Left in it, ${what.label}: ${String(needs)} or more sets it off; rolled ${String(spark.total)}, and it catches ${victim.name}`;
          if (what.heat > 0) {
            victim = { ...victim, heatBuilt: (victim.heatBuilt ?? 0) + what.heat };
            lines.push(`${start}: ${String(what.heat)} heat.`);
          } else {
            const blast = strike(victim, [what.damage], "front", seed, false);
            victim = blast.unit;
            seed = blast.seed;
            lines.push(`${start}: ${blast.places.join("; ")}.`, ...blast.notes);
          }
          if (who.value === 0) me = victim;
          else foe = victim;
        }
      }
    }
  }
  if (isOut(foe)) lines.push(`${foe.name} is out of the fight.`);
  if (isOut(me)) lines.push(`${me.name} is out of the fight.`);
  return done(true);
}

/** Tries to free a locked shoulder (Stardate Vol. 3 No. 2, pp. 82-83): 2 to 12 heat, and 2D6 no higher than it. The other arm does nothing else this turn. */
function thaw(play: Play, held: BoardUnit, heat: number): Played {
  if (held.frozen === undefined) return { error: `${held.name} has no locked shoulder.` };
  if (!Number.isInteger(heat) || heat < 2 || heat > 12) return { error: "Freeing a shoulder takes 2 to 12 heat." };
  if (isOut(held)) return { error: `${held.name} is out of the fight.` };
  if (held.arms !== undefined) return { error: `${held.name} has used its other arm this turn, and it needs that arm to free the shoulder.` };
  const stuck = stuckProblem(held);
  if (stuck !== null) return { error: stuck };
  const roll = rollDice(play.turn.seed);
  const free = roll.total <= heat;
  const next: BoardUnit = { ...held, arms: "thawing", heatBuilt: (held.heatBuilt ?? 0) + heat };
  if (free) delete next.frozen;
  return {
    units: swap(play.units, next),
    turn: { ...play.turn, seed: roll.seed },
    lines: [`${held.name} takes ${String(heat)} heat to free its ${LOCATION_WORDS[held.frozen] ?? "arm"}: rolled ${String(roll.total)}, ${free ? "and it moves again" : "and it stays locked"} (${CITE}, p. 82).`],
  };
}

export function clubOrder(play: Play, order: ClubOrder, held: BoardUnit): Played {
  if (order.kind === "grab") return grab(play, held);
  if (order.kind === "thaw") return thaw(play, held, order.heat);
  const target = play.units.find((unit) => same(unit, order.to));
  return target === undefined ? { error: "There is no unit on that hex." } : club(play, held, target, order.overhead);
}
