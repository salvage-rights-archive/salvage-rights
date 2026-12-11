/**
 * Units on a Classic map board.
 *
 * A unit is a 'Mech from the player's own library: it stands on one hex and faces one side of that hex. A flat-topped
 * hex has six sides, so a unit faces one of six ways: north (the top of the board), north-east, south-east, south,
 * south-west or north-west. A facing is kept as a number from 0 to 5, counted clockwise from north, so a turn to the
 * right is adding one.
 *
 * This module holds the unit and the rules for putting it on the board: only in its own deployment zone, only on
 * ground a 'Mech can stand on, and one unit to a hex. It draws nothing and keeps nothing; the board draws a unit and
 * the page keeps the list on the device.
 */
import { inBounds, terrainAt, type MapFile } from "./format";

/** The six sides a unit may face, clockwise from the top of the board. */
export const FACINGS = ["North", "North-east", "South-east", "South", "South-west", "North-west"] as const;

/** A facing as 0 (north) to 5 (north-west), clockwise. */
export type Facing = 0 | 1 | 2 | 3 | 4 | 5;

export interface BoardUnit {
  /** The saved 'Mech's id, so the page can point back at the library. */
  id: string;
  /** The name the page writes: "Marauder MAD-3R". */
  name: string;
  /** The 'Mech's tonnage, kept so a later phase can weigh a force without reading the library. */
  tons: number;
  /** 0 or 1: the place of the unit's side in the map's `deploy` list. */
  side: 0 | 1;
  column: number;
  row: number;
  facing: Facing;
}

/** Any number as a facing from 0 to 5, so a turn never leaves the six sides. */
export const normaliseFacing = (facing: number): Facing => (((Math.trunc(facing) % 6) + 6) % 6) as Facing;

/** The facing this many sides round: 1 turns right (clockwise on the board), -1 turns left, 3 is the opposite side. */
export const turn = (facing: number, sides: number): Facing => normaliseFacing(facing + sides);

/** The name a person reads: "North-east". */
export const facingLabel = (facing: number): string => FACINGS[normaliseFacing(facing)];

/**
 * The direction a facing points in, as an angle in degrees for the drawing: 0 is right, 90 is down and 270 is up.
 * North is up, because the top side of a flat-topped hex points up.
 */
export const facingAngle = (facing: number): number => (270 + 60 * normaliseFacing(facing)) % 360;

/** The unit on a hex, or undefined when the hex is empty. */
export function unitAt(units: readonly BoardUnit[], column: number, row: number): BoardUnit | undefined {
  return units.find((unit) => unit.column === column && unit.row === row);
}

/** Whether a hex is one of a side's starting hexes. */
export function startsOnSide(map: MapFile, side: number, column: number, row: number): boolean {
  const zone = map.deploy[side === 1 ? 1 : 0];
  if (zone === undefined) return false;
  return zone.hexes.some((place) => place.column === column && place.row === row);
}

/**
 * Why a 'Mech may not be placed on a hex, in one sentence, or null when it may. The page says the sentence.
 */
export function placementProblem(
  map: MapFile,
  units: readonly BoardUnit[],
  side: 0 | 1,
  column: number,
  row: number,
): string | null {
  if (!inBounds(map, column, row)) return "That hex is off the map.";
  const zone = map.deploy[side];
  if (zone === undefined) return "This map has no deployment zone for that side.";
  const taken = unitAt(units, column, row);
  if (taken !== undefined) return `Column ${String(column)}, row ${String(row)} already holds ${taken.name}.`;
  if (!startsOnSide(map, side, column, row)) {
    return `Column ${String(column)}, row ${String(row)} is not a ${zone.name} starting hex.`;
  }
  const ground = terrainAt(map, column, row);
  if (ground !== null && ground.impassable) {
    // A sound map never lists such a hex, but a map read from a file could, so the placement says no as well.
    return `A 'Mech cannot start on ${ground.label.toLowerCase()} at column ${String(column)}, row ${String(row)}.`;
  }
  return null;
}

/** The list with a unit on it. A unit that stood on the same hex is taken off, so one hex never holds two. */
export function addUnit(units: readonly BoardUnit[], unit: BoardUnit): BoardUnit[] {
  return [...units.filter((other) => other.column !== unit.column || other.row !== unit.row), unit];
}

/** The list with the unit on a hex turned by some sides. An empty hex changes nothing. */
export function turnUnit(units: readonly BoardUnit[], column: number, row: number, sides: number): BoardUnit[] {
  return units.map((unit) => (unit.column === column && unit.row === row ? { ...unit, facing: turn(unit.facing, sides) } : unit));
}

/** The list without the unit on a hex. */
export function withoutUnit(units: readonly BoardUnit[], column: number, row: number): BoardUnit[] {
  return units.filter((unit) => unit.column !== column || unit.row !== row);
}

/** What a screen reader hears for one unit. */
export function unitLabel(unit: BoardUnit, sideName: string): string {
  return `${unit.name}, ${sideName}, column ${String(unit.column)}, row ${String(unit.row)}, facing ${facingLabel(unit.facing)}`;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function readUnit(map: MapFile, value: unknown): BoardUnit | null {
  if (!isObject(value)) return null;
  const { id, name, tons, side, column, row, facing } = value;
  if (typeof id !== "string" || id === "") return null;
  if (typeof name !== "string" || name.trim() === "") return null;
  if (typeof tons !== "number" || !Number.isFinite(tons) || tons <= 0) return null;
  if (side !== 0 && side !== 1) return null;
  if (typeof column !== "number" || typeof row !== "number") return null;
  if (!inBounds(map, column, row)) return null;
  if (terrainAt(map, column, row)?.impassable === true) return null;
  if (typeof facing !== "number" || !Number.isFinite(facing)) return null;
  return { id, name: name.trim(), tons, side, column, row, facing: normaliseFacing(facing) };
}

/**
 * Reads a board kept on the device. A unit that cannot be read, stands off the map, or shares a hex with one already
 * read is dropped and counted, so the page can say that the board it loaded is not the whole of what was saved.
 */
export function readBoard(map: MapFile, value: unknown): { units: BoardUnit[]; dropped: number } {
  const list = isObject(value) ? value.units : undefined;
  if (!Array.isArray(list)) return { units: [], dropped: 0 };
  const units: BoardUnit[] = [];
  let dropped = 0;
  list.forEach((entry) => {
    const unit = readUnit(map, entry);
    if (unit === null || unitAt(units, unit.column, unit.row) !== undefined) {
      dropped += 1;
      return;
    }
    units.push(unit);
  });
  return { units, dropped };
}
