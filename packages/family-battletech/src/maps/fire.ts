/**
 * Firing on the map board.
 *
 * A shot needs a target on the other side, a weapon that reaches that far, a clear line of sight, and a shooter that has
 * not fired this turn. The weapon's own range bands decide the reach, so a medium laser reaches nine hexes and an LRM 20
 * reaches twenty-one. A single-shot weapon puts its damage on the target; a missile launcher fires all its missiles, two
 * dice decide how many land, and the damage arrives in clusters of five, each cluster on a place of its own.
 *
 * The range is counted in hexes, the way a map counts them. The line of sight is found by walking a line between the
 * two hex middles and reading the ground it crosses: a building or a cliff (cover 2) stops the line.
 */
import { centreOf, type HexCoord, type MapFile } from "./format";
import { armourFor, damageOf, type BoardUnit } from "./units";
import { bestWeapon, type BoardWeapon } from "./weapons";
import { NO_RULES, bracketAt, clusterFor, damageFor, groundAt, reachOf, toHitParts, weaponBarredBy, type PlayRules } from "./play-options";
import { rollDice } from "@salvage-rights/shared";
import { clusterHits, hitLocation } from "../data/tw-tables";
import { TW_TERRAIN_MODIFIER, heatModifier, targetMovementModifier } from "../data/tw-attack-modifiers";

/** The hex as a pair of map axes, so a distance on the map is a subtraction. */
function axial(place: HexCoord): { q: number; r: number } {
  return { q: place.column, r: place.row - (place.column - (Math.abs(place.column) % 2)) / 2 };
}

/** How many hexes lie between two hexes, counting the step from one to the next as one. */
export function hexDistance(from: HexCoord, to: HexCoord): number {
  const a = axial(from);
  const b = axial(to);
  const dq = b.q - a.q;
  const dr = b.r - a.r;
  return (Math.abs(dq) + Math.abs(dq + dr) + Math.abs(dr)) / 2;
}

/** The hex a point on the board falls in. The columns sit half a hex apart, so the column is found first. */
export function pointToHex(x: number, y: number): HexCoord {
  const step = Math.sqrt(3);
  const column = Math.round((x - 1) / 1.5) + 1;
  const shift = Math.abs(column) % 2 === 1 ? step / 2 : 0;
  return { column, row: Math.round((y - step / 2 - shift) / step) + 1 };
}

/** Whether a line between two hexes is clear, and what stops it when it is not. */
export type LineOfSight = { clear: true } | { clear: false; blocker: HexCoord; why: string };

/** The line of sight between two hexes: a building or a cliff on the way stops it. Both ends are left out. */
export function lineOfSight(map: MapFile, from: HexCoord, to: HexCoord, rules: PlayRules = NO_RULES): LineOfSight {
  const a = centreOf(from.column, from.row, 1);
  const b = centreOf(to.column, to.row, 1);
  const steps = Math.max(8, Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 6));
  const seen = new Set<string>();
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps;
    const place = pointToHex(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
    const key = `${String(place.column)},${String(place.row)}`;
    if (key === `${String(from.column)},${String(from.row)}` || key === `${String(to.column)},${String(to.row)}`) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    const held = groundAt(map, place.column, place.row, rules);
    if (held === null) return { clear: false, blocker: place, why: "The line of sight runs off the map." };
    const ground = held.rule;
    if (ground.cover >= 2) {
      return { clear: false, blocker: place, why: `${ground.label} at column ${String(place.column)}, row ${String(place.row)} blocks the line of sight.` };
    }
  }
  return { clear: true };
}

/** The weapon a shooter would use at this distance, or null when none reaches it. */
export const weaponAt = (unit: BoardUnit, distance: number, rules: PlayRules = NO_RULES): BoardWeapon | null => bestWeapon(unit.weapons ?? [], distance, rules, unit);

/** Why a shot cannot be taken, in a sentence, or null when it can. The rules in force may lengthen a weapon's reach or bar a weapon. */
export function shotProblem(map: MapFile, units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit, rules: PlayRules = NO_RULES): string | null {
  if (shooter.side === target.side) return `${target.name} is on your own side.`;
  if (isOut(shooter)) return `${shooter.name} is out of the fight and cannot fire.`;
  if (isOut(target)) return `${target.name} is already out of the fight.`;
  if (shooter.fired === true) return `${shooter.name} has fired this turn.`;
  const weapons = shooter.weapons ?? [];
  if (weapons.length === 0) return `${shooter.name} carries no weapon the board can read.`;
  const range = hexDistance(shooter, target);
  if (weaponAt(shooter, range, rules) === null) {
    const barred = weapons.map((weapon) => (bracketAt(weapon, range, rules, shooter) === null ? null : weaponBarredBy(weapon, shooter, rules))).find((why) => why !== null && why !== undefined);
    if (barred !== undefined && barred !== null) return barred;
    const reach = Math.max(...weapons.map((weapon) => reachOf(weapon, rules, shooter)));
    return `${target.name} is ${String(range)} hexes away. The longest weapon on ${shooter.name} reaches ${String(reach)} hexes.`;
  }
  const seen = lineOfSight(map, shooter, target, rules);
  if (!seen.clear) return seen.why;
  return null;
}

/** The targets a unit may fire at now, so the page can outline them. */
export function shotsOpen(map: MapFile, units: readonly BoardUnit[], shooter: BoardUnit, rules: PlayRules = NO_RULES): BoardUnit[] {
  return units.filter((unit) => shotProblem(map, units, shooter, unit, rules) === null);
}

/** The armour a unit has left: its own, less the damage it has taken. */
export const armourLeft = (unit: BoardUnit): number => Math.max(0, (unit.armour ?? armourFor(unit.tons)) - damageOf(unit));

/** True when the damage it has taken is as much as its armour. */
export const isOut = (unit: BoardUnit): boolean => damageOf(unit) >= (unit.armour ?? armourFor(unit.tons));

/** The list with the damage on the target, and the target with its new damage. */
function hurt(units: readonly BoardUnit[], target: BoardUnit, points: number): { units: BoardUnit[]; after: BoardUnit } {
  const next = units.map((unit) =>
    unit.column === target.column && unit.row === target.row ? { ...unit, damage: damageOf(unit) + points } : unit,
  );
  const after = next.find((unit) => unit.column === target.column && unit.row === target.row) ?? target;
  return { units: next, after };
}

/** How the shot leaves the target: its armour left, or that it is out. */
function endLine(target: BoardUnit, after: BoardUnit): string {
  return isOut(after)
    ? `${target.name} is out of the fight.`
    : `${target.name} has ${String(armourLeft(after))} of ${String(after.armour ?? armourFor(after.tons))} armour left.`;
}

/** The mark on the shooter that it has fired this turn. */
const spentShot = (units: readonly BoardUnit[], shooter: BoardUnit, heat = 0): BoardUnit[] =>
  units.map((unit) => (unit.column === shooter.column && unit.row === shooter.row ? { ...unit, fired: true, heat: (unit.heat ?? 0) + heat } : unit));

export interface Shot {
  units: BoardUnit[];
  /** The seed after the dice, so the next roll differs. */
  seed: number;
  /** The sentence the page reads out. */
  line: string;
}

/**
 * Fires the shooter's best weapon at the target. A launcher's missiles are rolled for, and their damage arrives in
 * clusters of five, each on a place of its own. The caller checks `shotProblem` first, so the shot always lands.
 */
export function shoot(units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit, seed: number, map?: MapFile, rules: PlayRules = NO_RULES): Shot {
  const range = hexDistance(shooter, target);
  const weapon = weaponAt(shooter, range, rules);
  if (weapon === null) return { units: [...units], seed, line: `${shooter.name} has no weapon that reaches ${target.name}.` };
  const bracket = bracketAt(weapon, range, rules, shooter) ?? { id: "long", label: "long", upTo: weapon.long, modifier: 4, cite: "p. 118" };
  const where = `${bracket.label} range, ${String(range)} hexes`;
  // A rack whose column is not entered stops the shot with a sentence, rather than a guess at the missiles that land.
  if (weapon.missiles !== undefined && clusterHits(7, weapon.missiles) === null) {
    return {
      units: [...units],
      seed,
      line: `${weapon.name} carries ${String(weapon.missiles)} tubes, and the board has no column for that rack on the Cluster Hits Table (p. 113). Entered racks: 2, 4, 5, 6, 8, 10, 15, 20, 30 and 40.`,
    };
  }

  // The attack, from the Total Warfare tables: Gunnery 4, the range row (p. 118), the target's movement (p. 117) and the
  // woods of the target's hex (p. 117). Heat and the pilot's own Gunnery are not tracked, so both are fixed.
  const gunnery = 4;
  const ground = map === undefined ? null : (groundAt(map, target.column, target.row, rules)?.rule ?? null);
  const woods =
    ground === null
      ? 0
      : /heavy woods/i.test(ground.label)
        ? TW_TERRAIN_MODIFIER.heavyWoods
        : /woods/i.test(ground.label)
          ? TW_TERRAIN_MODIFIER.lightWoods
          : 0;
  const movement = targetMovementModifier(target.spent);
  const heat = shooter.heat ?? 0;
  const heatPart = heatModifier(heat);
  const heatAfter = heat + (weapon.heat ?? 0);
  // What the rules in force add to the number: each part names itself and its page, so the line shows where the figure came from.
  const facts = { shooter, target, weapon, bracket, distance: range, targetGround: ground };
  const extra = toHitParts(facts, rules);
  const extraTotal = extra.reduce((sum, part) => sum + part.value, 0);
  const number = gunnery + bracket.modifier + movement + woods + heatPart + extraTotal;
  const roll = rollDice(seed);
  const landed = roll.total === 12 || (roll.total !== 2 && roll.total >= number);
  const extraText = extra.map((part) => ` + ${part.label} ${String(part.value)}${part.cite === undefined ? "" : ` (${part.cite})`}`).join("");
  const attack = `Gunnery ${String(gunnery)} + ${bracket.label} range ${String(bracket.modifier)} (${bracket.cite}) + movement ${String(movement)} (p. 117)${woods === 0 ? "" : ` + woods ${String(woods)} (p. 117)`}${heatPart === 0 ? "" : ` + heat ${String(heat)} ${String(heatPart)} (p. 118)`}${extraText} = ${String(number)}; rolled ${String(roll.total)}`;
  if (!landed) {
    return { units: spentShot(units, shooter, weapon.heat ?? 0), seed: roll.seed, line: `${shooter.name} fires its ${weapon.name} at ${target.name} (${where}): ${attack}, a miss.` };
  }

  // The damage in groups of no more than five points, each group on a place of its own from the 'Mech Hit Location Table
  // (p. 119), rolling the front arc as the board has no arc yet.
  // The shot's own heat goes on the shooter for its next shot, where the heat row of p. 118 counts it.
  // A rule with a table of its own for this salvo (the extreme-range missile table) answers first; the Cluster Hits Table is the plain game's.
  const own = weapon.missiles === undefined ? undefined : clusterFor({ ...facts, missiles: weapon.missiles, roll: roll.total }, rules);
  const tubes = weapon.missiles === undefined ? 0 : (own?.hits ?? clusterHits(roll.total, weapon.missiles) ?? 0);
  const rawSalvo = weapon.missiles === undefined ? weapon.damage : tubes * weapon.damage;
  const changed = damageFor({ ...facts, points: rawSalvo }, rules);
  const salvo = changed.points;
  const groups: number[] = [];
  for (let left = salvo; left > 0; left -= 5) groups.push(Math.min(5, left));
  const places: string[] = [];
  let nextSeed = roll.seed;
  for (const group of groups) {
    const pick = rollDice(nextSeed);
    nextSeed = pick.seed;
    places.push(`${hitLocation(pick.total, "front") ?? "Center Torso"} ${String(group)}`);
  }
  const points = groups.reduce((sum, group) => sum + group, 0);
  const result = hurt(units, target, points);
  const notes = `${weapon.missiles === undefined ? "" : ` ${String(tubes)} of ${String(weapon.missiles)} tubes hit (${own?.cite ?? "p. 113"}).`}${changed.notes.map((note) => ` ${note}`).join("")}${(weapon.heat ?? 0) === 0 ? "" : ` Heat rises to ${String(heatAfter)}.`}`;
  return {
    units: spentShot(result.units, shooter, weapon.heat ?? 0),
    seed: nextSeed,
    line: `${shooter.name} fires its ${weapon.name} at ${target.name} (${where}): ${attack}, a hit.${notes} ${String(points)} points in groups of five: ${places.join(", ")}. ${endLine(target, result.after)}`,
  };
}
