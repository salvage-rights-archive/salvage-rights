/**
 * Calling an air strike and flying it (maps/options/air-strikes.ts): the call and its two rolls (Stardate Vol. 3 No. 3, pp. 161-162), then each
 * fighter's one attack by Total Warfare's air-to-ground rules (pp. 242-247). What waits is kept beside the turn (maps/turn.ts). Pages in brackets
 * are Total Warfare's unless the magazine is named.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import { AERO_READY_MADE, aeroReadyMadeId, aeroReadyMadeName } from "../data/aero-ready-made";
import { TW_TARGET_STATE, TW_TERRAIN_MODIFIER, targetMovementModifier } from "../data/tw-attack-modifiers";
import { arcLabel, attackDirection, vehicleAttackDirection, type ShotArc } from "./arcs";
import type { Play, Played } from "./board-actions";
import { groupings, isOut, strike } from "./damage";
import { hexBeside } from "./ejection";
import { hexAt, inBounds, terrainAt, type HexCoord, type MapFile } from "./format";
import { hitByBombs, hitPlatoon } from "./infantry";
import { flyingMode, strikeOnSheet } from "./modes";
import { AIR_ATTACK, AIR_STRIKES_CITE, AIR_STRIKES_ID, AIR_WEAPONS, BOMB, STRAFE_HEXES, airRow, type AirWeapon } from "./options/air-strikes";
import { inScope, type PlayRules, type Settings } from "./play-options";
import { NO_AIR, type AirSupport, type BoardTurn } from "./turn";
import { facingLabel, isImmobile, onMechSheet, type BoardUnit, type Facing } from "./units";
import { strikeVehicle } from "./vehicles";

export type AirAttack = "strafe" | "strike" | "bomb";
export interface AirPick {
  id: string;
  bombs: number;
}

/** `wing` is the fighter's place in the turn's list; `side` the hex side it flies toward; `count` the hexes strafed or the bombs dropped. */
export interface AirAttackOrder {
  kind: "airAttack";
  wing: number;
  how: AirAttack;
  at: HexCoord;
  side: Facing;
  count: number;
}
export type AirOrder = { kind: "airCall" } | { kind: "airPick"; wings: AirPick[] } | AirAttackOrder;

/** A fighter that may answer the call. */
export interface AirFighter {
  id: string;
  name: string;
  tons: number;
  thrust: number;
  /** Its nose and wing weapons: only those bear on the ground (p. 242). */
  weapons: AirWeapon[];
}

const weaponsOf = (mounts: readonly (readonly [string, string, number?])[]): AirWeapon[] =>
  mounts.flatMap(([arc, id]) => {
    const weapon = arc === "AF" ? undefined : AIR_WEAPONS[id];
    return weapon === undefined ? [] : [weapon];
  });

/** The ready-made aerospace fighters of the AeroTech 2 books, lightest first. */
export const AIR_FIGHTERS: readonly AirFighter[] = AERO_READY_MADE.filter((spec) => spec.edition === "aerotech2" && spec.unitType === "aerospace-fighter")
  .map((spec) => ({ id: aeroReadyMadeId(spec), name: aeroReadyMadeName(spec), tons: spec.tons, thrust: spec.safe, weapons: weaponsOf(spec.mounts) }))
  .sort((a, b) => a.tons - b.tons || a.name.localeCompare(b.name));

export const airFighter = (id: string): AirFighter | undefined => AIR_FIGHTERS.find((one) => one.id === id);

export const airOf = (turn: BoardTurn): AirSupport => turn.air ?? NO_AIR;

/** The Safe Thrust left under a bomb load: 1 off for every 5 bombs or part of 5 (p. 246). */
export const loadedThrust = (fighter: AirFighter, bombs: number): number => fighter.thrust - Math.ceil(bombs / BOMB.perThrust);

/** The most bombs it can lift: one for every 5 tons, while it keeps a point of thrust. */
export const mostBombs = (fighter: AirFighter): number => Math.min(Math.floor(fighter.tons / BOMB.tonsEach), (fighter.thrust - 1) * BOMB.perThrust);

/** The rule's settings where it is in force for the side, else null. A rule given to chosen units holds for the side that has one. */
export function airFor(rules: PlayRules, units: readonly BoardUnit[], side: 0 | 1): Settings | null {
  const rule = rules.find((one) => one.option.id === AIR_STRIKES_ID);
  if (rule === undefined) return null;
  const held = rule.scope?.kind === "units" ? units.some((unit) => unit.side === side && inScope(rule.scope, unit)) : inScope(rule.scope, { id: "", side });
  return held ? rule.settings : null;
}

const OFF = "Air strikes are not switched on for this side.";
const superiority = (settings: Settings, side: 0 | 1): number => (side === 0 ? 1 : -1) * (settings.superiority ?? 0);
const signed = (value: number): string => (value === 0 ? "" : value < 0 ? ` - ${String(-value)}` : ` + ${String(value)}`);
const hexWords = (hex: HexCoord): string => `column ${String(hex.column)}, row ${String(hex.row)}`;
const same = (a: HexCoord, b: HexCoord): boolean => a.column === b.column && a.row === b.row;
const counted = (count: number, one: string, many: string): string => `${String(count)} ${count === 1 ? one : many}`;

/** Why the side cannot call now, or null when it can. */
export function airCallProblem(rules: PlayRules, units: readonly BoardUnit[], turn: BoardTurn, side: 0 | 1): string | null {
  const settings = airFor(rules, units, side);
  if (settings === null) return OFF;
  const air = airOf(turn);
  if (air.calls[side] !== null) return "Choose the fighters for the last call first.";
  const most = settings.calls ?? 1;
  return air.made[side] >= most ? `This side has called ${most === 1 ? "its one air strike" : `its ${String(most)} air strikes`}.` : null;
}

/** Why these fighters cannot be sent, or null when they can (Stardate, p. 161). */
export function airPickProblem(tons: number, wings: readonly AirPick[]): string | null {
  if (wings.length === 0) return "Choose at least one fighter.";
  let total = 0;
  for (const { id, bombs } of wings) {
    const fighter = airFighter(id);
    if (fighter === undefined) return "That is not a fighter on the list.";
    if (!Number.isInteger(bombs) || bombs < 0 || bombs > mostBombs(fighter)) return `${fighter.name} carries 0 to ${String(mostBombs(fighter))} bombs (p. 246).`;
    total += fighter.tons;
  }
  return total > tons ? `These fighters weigh ${String(total)} tons, and ${String(tons)} are available.` : null;
}

const withAir = (turn: BoardTurn, seed: number, air: AirSupport): BoardTurn => ({ ...turn, seed, air });
const sideSet = <Value>(pair: readonly [Value, Value], side: 0 | 1, value: Value): [Value, Value] => (side === 0 ? [value, pair[1]] : [pair[0], value]);

function call({ rules, units, turn, names }: Play, side: 0 | 1): Played {
  const settings = airFor(rules, units, side);
  const problem = airCallProblem(rules, units, turn, side);
  if (settings === null || problem !== null) return { error: problem ?? OFF };
  const air = airOf(turn);
  const roll = rollDice(turn.seed);
  const plus = superiority(settings, side);
  const { tons } = airRow(roll.total + plus);
  return {
    turn: withAir(turn, roll.seed, { ...air, made: sideSet(air.made, side, air.made[side] + 1), calls: sideSet(air.calls, side, tons) }),
    lines: [`${names[side]}'s spotter plane calls for an air strike: rolled ${String(roll.total)}${signed(plus)}, ${String(tons)} tons of fighters (${AIR_STRIKES_CITE}, p. 162).`],
  };
}

function pick({ rules, units, turn, names }: Play, side: 0 | 1, wings: readonly AirPick[]): Played {
  const settings = airFor(rules, units, side);
  if (settings === null) return { error: OFF };
  const air = airOf(turn);
  const tons = air.calls[side];
  if (tons === null) return { error: "Call an air strike first." };
  const problem = airPickProblem(tons, wings);
  if (problem !== null) return { error: problem };
  const roll = rollDice(turn.seed);
  const plus = superiority(settings, side);
  const { distance } = airRow(roll.total + plus);
  const words: string[] = [];
  const sent = wings.flatMap(({ id, bombs }) => {
    const fighter = airFighter(id);
    if (fighter === undefined) return [];
    const thrust = loadedThrust(fighter, bombs);
    const wait = Math.ceil(distance / thrust);
    words.push(`${fighter.name}${bombs === 0 ? "" : ` with ${counted(bombs, "bomb", "bombs")}`} at thrust ${String(thrust)} in ${counted(wait, "turn", "turns")}`);
    // The board counts each side's turn as one, so a turn of the article is two of the board's.
    return [{ side, id, bombs, due: turn.turn + 2 * wait }];
  });
  return {
    turn: withAir(turn, roll.seed, { ...air, calls: sideSet(air.calls, side, null), wings: [...air.wings, ...sent] }),
    lines: [`${names[side]}'s fighters are ${String(distance)} Distance Points away, on a roll of ${String(roll.total)}${signed(plus)} (${AIR_STRIKES_CITE}, p. 162): ${words.join("; ")}.`],
  };
}

/** The hexes a straight run crosses from its first, or null when one lies off the map. */
export function airPath(map: MapFile, from: HexCoord, side: Facing, count: number): HexCoord[] | null {
  const path: HexCoord[] = [];
  for (let hex = from; path.length < count; hex = hexBeside(hex, side)) {
    if (!inBounds(map, hex.column, hex.row)) return null;
    path.push(hex);
  }
  return path;
}

/** A unit on the ground that a fighter can attack: a VTOL is airborne (p. 247), and a wreck is no target. */
const onGround = (unit: BoardUnit): boolean => !flyingMode(unit) && !isOut(unit);
const isBeam = (weapon: AirWeapon): boolean => weapon.type === "DE";

/** Why an attack cannot be flown now, or null when it can. */
export function airAttackProblem({ map, units, turn }: Pick<Play, "map" | "units" | "turn">, side: 0 | 1, order: AirAttackOrder): string | null {
  const wing = airOf(turn).wings[order.wing];
  const fighter = wing === undefined ? undefined : airFighter(wing.id);
  if (wing === undefined || fighter === undefined || wing.side !== side) return "That is not one of this side's fighters.";
  if (wing.due > turn.turn) return `${fighter.name} has not arrived yet.`;
  if (!inBounds(map, order.at.column, order.at.row)) return "That hex is off the map.";
  if (order.how === "bomb") {
    if (wing.bombs === 0) return `${fighter.name} carries no bombs.`;
    return order.count >= 1 && order.count <= wing.bombs ? null : `${fighter.name} can drop 1 to ${String(wing.bombs)} bombs.`;
  }
  if (order.how === "strike") {
    if (fighter.weapons.length === 0) return `${fighter.name} has no weapon that bears on the ground.`;
    return units.some((unit) => same(unit, order.at) && onGround(unit)) ? null : "There is no unit on the ground there to strike.";
  }
  if (order.count < 1 || order.count > STRAFE_HEXES) return `A strafing run crosses 1 to ${String(STRAFE_HEXES)} hexes (p. 243).`;
  if (!fighter.weapons.some(isBeam)) return `${fighter.name} has no energy weapon to strafe with (p. 243).`;
  const path = airPath(map, order.at, order.side, order.count);
  if (path === null) return "The run leaves the map.";
  return units.some((unit) => path.some((hex) => same(hex, unit)) && onGround(unit)) ? null : "There is no unit on the ground in the path.";
}

const groundLabel = (map: MapFile, at: HexCoord): string => terrainAt(map, at.column, at.row)?.label ?? "";
const isWoods = (map: MapFile, at: HexCoord): boolean => /woods/i.test(groundLabel(map, at));
/** Ground that gives no to-hit modifier, where infantry takes double (p. 216). */
const isClear = (map: MapFile, at: HexCoord): boolean => !/woods|building/i.test(groundLabel(map, at));

interface AirTerm {
  label: string;
  value: number;
}

/** What is added to the pilot's Gunnery for a weapon attack on the unit (p. 242): a prone target and partial cover count for nothing. */
export function airTerms(map: MapFile, target: BoardUnit, how: "strafe" | "strike"): AirTerm[] {
  const terms: AirTerm[] = [{ label: how === "strafe" ? "strafing" : "striking", value: AIR_ATTACK[how] }];
  const moved = targetMovementModifier(target.hexes ?? 0);
  if (moved !== 0) terms.push({ label: `target moved ${String(target.hexes ?? 0)} hexes`, value: moved });
  if (target.jumped === true) terms.push({ label: "target jumped", value: TW_TARGET_STATE.jumpedOrAirborne });
  if (isWoods(map, target)) terms.push({ label: "woods", value: TW_TERRAIN_MODIFIER.lightWoods });
  if (isImmobile(target)) terms.push({ label: "immobile target", value: TW_TARGET_STATE.immobile });
  return terms;
}

/** The side of the target the attack strikes: seen from the hex the fighter came out of (p. 243). */
function sideStruck(target: BoardUnit, toward: Facing): ShotArc {
  const from = hexBeside(target, ((toward + 3) % 6) as Facing);
  return target.body === "hexapod" || (target.vehicle !== undefined && !onMechSheet(target)) ? vehicleAttackDirection(target, from) : attackDirection(target, from);
}

interface Hurt {
  unit: BoardUnit;
  seed: number;
  line: string;
}

/** Damage groups on a unit that has a sheet or a pool of armour. */
function hurt({ map, rules }: Play, target: BoardUnit, groups: readonly number[], direction: ShotArc, seed: number): Hurt {
  const struck =
    target.vehicle === undefined
      ? strike(target, groups, direction, seed, false)
      : onMechSheet(target)
        ? strikeOnSheet(target, groups, direction, seed, false)
        : strikeVehicle(target, groups, direction, seed, { kind: hexAt(map, target.column, target.row)?.terrain ?? null, rules });
  return { unit: struck.unit, seed: struck.seed, line: [`${struck.places.join(", ")}.`, ...struck.notes].join(" ") };
}

const fate = (after: BoardUnit): string => (isOut(after) ? ` ${after.name} is out of the fight.` : "");

/** Every weapon that bears, in turn, at one unit, each with its own roll. */
function gunRun(play: Play, target: BoardUnit, fighter: AirFighter, how: "strafe" | "strike", toward: Facing, gunnery: number, start: number): Hurt {
  const terms = airTerms(play.map, target, how);
  const number = gunnery + terms.reduce((sum, term) => sum + term.value, 0);
  const direction = sideStruck(target, toward);
  const attack = `Gunnery ${String(gunnery)}${terms.map((term) => ` ${term.value < 0 ? "-" : "+"} ${term.label} ${String(Math.abs(term.value))}`).join("")} = ${String(number)} (p. 242)`;
  if (number > 12) return { unit: target, seed: start, line: `${target.name}: ${attack}, more than 12, so nothing can hit (p. 106).` };
  let unit = target;
  let seed = start;
  const lines = [`${target.name}${target.troopers === undefined ? `, ${arcLabel(direction)}` : ""}: ${attack}.`];
  const missed: string[] = [];
  for (const weapon of fighter.weapons.filter((one) => how === "strike" || isBeam(one))) {
    if (isOut(unit)) break;
    const roll = rollDice(seed);
    seed = roll.seed;
    if (number > 2 && roll.total < number) {
      missed.push(`${weapon.name} (${String(roll.total)})`);
      continue;
    }
    const hit: Hurt =
      unit.troopers === undefined
        ? hurt(play, unit, weapon.cluster === true ? groupings(weapon.attack, BOMB.group) : [weapon.attack], direction, seed)
        : hitPlatoon(unit, { name: weapon.name, short: 0, medium: 0, long: 0, damage: weapon.attack, type: weapon.type }, seed, isClear(play.map, unit));
    unit = hit.unit;
    seed = hit.seed;
    lines.push(`${weapon.name} hits on ${String(roll.total)}: ${hit.line}${fate(unit)}`);
  }
  if (missed.length > 0) lines.push(`Missed: ${missed.join(", ")}.`);
  return { unit, seed, line: lines.join(" ") };
}

interface Dropped {
  /** Where the bombs came down, on the map or off it, and how many on each hex. */
  hexes: { at: HexCoord; bombs: number }[];
  seed: number;
  words: string[];
}

/** Each bomb's roll, and the hex it comes down on: a miss scatters by the margin of failure (p. 246). */
export function dropBombs(at: HexCoord, count: number, number: number, start: number): Dropped {
  let seed = start;
  const hexes: Dropped["hexes"] = [];
  const words: string[] = [];
  for (let bomb = 0; bomb < count; bomb += 1) {
    const roll = rollDice(seed);
    seed = roll.seed;
    const off = number - roll.total;
    let down = at;
    if (off <= 0) words.push(`${String(roll.total)}, on target`);
    else {
      const way = rollValue(seed, 6);
      seed = way.seed;
      for (let step = 0; step < off; step += 1) down = hexBeside(down, way.value as Facing);
      words.push(`${String(roll.total)}, ${counted(off, "hex", "hexes")} ${facingLabel(way.value).toLowerCase()}`);
    }
    const held = hexes.find((one) => same(one.at, down));
    if (held === undefined) hexes.push({ at: down, bombs: 1 });
    else held.bombs += 1;
  }
  return { hexes, seed, words };
}

/** The bombs that came down on one unit's hex. Units take them on the front or the back, by one die (p. 247). */
function bombed(play: Play, target: BoardUnit, bombs: number, seed: number): Hurt {
  const points = bombs * BOMB.damage;
  if (target.troopers !== undefined) {
    const hit = hitByBombs(target, points, seed, isClear(play.map, target));
    return { ...hit, line: `${target.name}: ${hit.line}${fate(hit.unit)}` };
  }
  const die = rollValue(seed, 6);
  const front = die.value < 3;
  const hit = hurt(play, target, groupings(points, BOMB.group), front ? "front" : "rear", die.seed);
  return { ...hit, line: `${target.name} takes ${String(points)} points from ${counted(bombs, "bomb", "bombs")} on its ${front ? "front" : "back"}, on a ${String(die.value + 1)} (p. 247): ${hit.line}${fate(hit.unit)}` };
}

function attack(play: Play, side: 0 | 1, order: AirAttackOrder): Played {
  const settings = airFor(play.rules, play.units, side);
  if (settings === null) return { error: OFF };
  const problem = airAttackProblem(play, side, order);
  const air = airOf(play.turn);
  const fighter = airFighter(air.wings[order.wing]?.id ?? "");
  if (problem !== null || fighter === undefined) return { error: problem ?? "That is not one of this side's fighters." };
  const gunnery = settings.gunnery ?? 4;
  let units = play.units;
  let seed = play.turn.seed;
  const lines: string[] = [];
  /** Does the damage to the unit on the ground of a hex, if there is one. */
  const at = (hex: HexCoord, hit: (target: BoardUnit) => Hurt): void => {
    const target = units.find((unit) => same(unit, hex) && onGround(unit));
    if (target === undefined) return;
    const done = hit(target);
    seed = done.seed;
    lines.push(done.line);
    units = units.map((unit) => (unit === target ? done.unit : unit));
  };
  const { how } = order;
  if (how === "bomb") {
    const number = gunnery + AIR_ATTACK.bomb;
    const dropped = dropBombs(order.at, order.count, number, seed);
    seed = dropped.seed;
    lines.push(`${fighter.name} dive-bombs ${hexWords(order.at)}: Gunnery ${String(gunnery)} + bombing ${String(AIR_ATTACK.bomb)} = ${String(number)} for each bomb (p. 246). ${dropped.words.join("; ")}.`);
    for (const { at: hex, bombs } of dropped.hexes) at(hex, (target) => bombed(play, target, bombs, seed));
  } else {
    const path = how === "strike" ? [order.at] : (airPath(play.map, order.at, order.side, order.count) ?? []);
    lines.push(`${fighter.name} ${how === "strike" ? "strikes at" : `strafes ${counted(path.length, "hex", "hexes")} from`} ${hexWords(order.at)}, flying ${facingLabel(order.side).toLowerCase()} (pp. 243-245).`);
    for (const hex of path) at(hex, (target) => gunRun(play, target, fighter, how, order.side, gunnery, seed));
  }
  return { units, turn: withAir(play.turn, seed, { ...air, wings: air.wings.filter((_, index) => index !== order.wing) }), lines };
}

/** One air order from the side whose turn it is. */
export function airOrder(play: Play, order: AirOrder, side: 0 | 1): Played {
  switch (order.kind) {
    case "airCall":
      return call(play, side);
    case "airPick":
      return pick(play, side, order.wings);
    case "airAttack":
      return attack(play, side, order);
  }
}
