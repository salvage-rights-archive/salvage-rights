/**
 * Firing on the map board.
 *
 * A shot needs three things: a target on the other side, a range of six hexes or less, and a line of sight that no
 * high ground blocks. A shot that lands does five points of damage. A unit is out of the fight when the damage it has
 * taken is as much as its armour.
 *
 * The range is counted in hexes, the way a map counts them. The line of sight is found by walking a line between the
 * two hex middles and reading the ground it crosses: a building or a cliff (cover 2) stops the line.
 */
import { centreOf, terrainAt, type HexCoord, type MapFile } from "./format";
import { armourFor, damageOf, type BoardUnit } from "./units";

/** How far a shot reaches, in hexes. */
export const SHOT_RANGE = 6;
/** The points one shot puts on a unit. */
export const SHOT_DAMAGE = 5;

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
export function lineOfSight(map: MapFile, from: HexCoord, to: HexCoord): LineOfSight {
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
    const ground = terrainAt(map, place.column, place.row);
    if (ground === null) return { clear: false, blocker: place, why: "The line of sight runs off the map." };
    if (ground.cover >= 2) {
      return { clear: false, blocker: place, why: `${ground.label} at column ${String(place.column)}, row ${String(place.row)} blocks the line of sight.` };
    }
  }
  return { clear: true };
}

/** Why a shot cannot be taken, in a sentence, or null when it can. */
export function shotProblem(map: MapFile, units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit): string | null {
  if (shooter.side === target.side) return `${target.name} is on your own side.`;
  if (isOut(shooter)) return `${shooter.name} is out of the fight and cannot fire.`;
  if (isOut(target)) return `${target.name} is already out of the fight.`;
  const range = hexDistance(shooter, target);
  if (range > SHOT_RANGE) {
    return `${target.name} is ${String(range)} hexes away. A shot reaches ${String(SHOT_RANGE)} hexes.`;
  }
  const seen = lineOfSight(map, shooter, target);
  if (!seen.clear) return seen.why;
  return null;
}

/** The targets a unit may fire at now, so the page can outline them. */
export function shotsOpen(map: MapFile, units: readonly BoardUnit[], shooter: BoardUnit): BoardUnit[] {
  return units.filter((unit) => shotProblem(map, units, shooter, unit) === null);
}

/** The armour a unit has left: its own, less the damage it has taken. */
export const armourLeft = (unit: BoardUnit): number => Math.max(0, (unit.armour ?? armourFor(unit.tons)) - damageOf(unit));

/** True when the damage it has taken is as much as its armour. */
export const isOut = (unit: BoardUnit): boolean => damageOf(unit) >= (unit.armour ?? armourFor(unit.tons));

/** The list with the shot's damage on the target, and a sentence saying what happened. */
export function fireAt(units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit, damage = SHOT_DAMAGE): { units: BoardUnit[]; line: string } {
  const next = units.map((unit) =>
    unit.column === target.column && unit.row === target.row ? { ...unit, damage: damageOf(unit) + damage } : unit,
  );
  const after = next.find((unit) => unit.column === target.column && unit.row === target.row) ?? target;
  const line = isOut(after)
    ? `${shooter.name} fires at ${target.name}: ${String(damage)} points. ${target.name} is out of the fight.`
    : `${shooter.name} fires at ${target.name}: ${String(damage)} points. ${target.name} has ${String(armourLeft(after))} of ${String(after.armour ?? armourFor(after.tons))} armour left.`;
  return { units: next, line };
}
