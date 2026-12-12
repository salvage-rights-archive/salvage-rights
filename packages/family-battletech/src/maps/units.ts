/**
 * Units on a Classic map board.
 *
 * A unit stands on one hex and faces one side of that hex. A flat-topped hex has six sides, so a unit faces one of six
 * ways: north (the top of the board), north-east, south-east, south, south-west or north-west. A facing is kept as a
 * number from 0 to 5, counted clockwise from north, so a turn to the right is adding one.
 *
 * A unit also says what it is, because the board draws each kind with its own token:
 * - a 'Mech, drawn by its weight class (light, medium, heavy or assault), with a mark for a quad, a tripod or a LAM;
 * - a vehicle, a VTOL or an artillery piece;
 * - infantry.
 *
 * This module holds the unit and the rules for putting it on the board: only in its own deployment zone, only on
 * ground the unit can stand on, and one unit to a hex. It draws nothing and keeps nothing; the board draws a unit and
 * the page keeps the list on the device.
 */
import { inBounds, terrainAt, type MapFile } from "./format";
import type { BoardWeapon } from "./weapons";

/** The six sides a unit may face, clockwise from the top of the board. */
export const FACINGS = ["North", "North-east", "South-east", "South", "South-west", "North-west"] as const;

/** A facing as 0 (north) to 5 (north-west), clockwise. */
export type Facing = 0 | 1 | 2 | 3 | 4 | 5;

/** What a unit is, as far as the board's token goes. */
export type UnitRole = "mech" | "vehicle" | "vtol" | "artillery" | "infantry";

/** A 'Mech's weight class, in the Classic ranges: light to 35 tons, medium to 55, heavy to 75, assault above that. */
export type WeightClass = "light" | "medium" | "heavy" | "assault";

/** The four bodies a 'Mech may have. A LAM is a 'Mech that changes into a fighter. */
export type MechBody = "biped" | "quad" | "tripod" | "lam";

export const ROLES: readonly UnitRole[] = ["mech", "vehicle", "vtol", "artillery", "infantry"];
export const WEIGHT_CLASSES: readonly WeightClass[] = ["light", "medium", "heavy", "assault"];
export const BODIES: readonly MechBody[] = ["biped", "quad", "tripod", "lam"];

export interface BoardUnit {
  /** The saved unit's id, so the page can point back at the library. */
  id: string;
  /** The name the page writes: "Marauder MAD-3R", "Foot platoon". */
  name: string;
  /** The unit's tonnage. Infantry has none, and says 0. */
  tons: number;
  /** 0 or 1: the place of the unit's side in the map's `deploy` list. */
  side: 0 | 1;
  column: number;
  row: number;
  facing: Facing;
  /** What the unit is: a 'Mech, a vehicle, a VTOL, artillery or infantry. A unit saved before this was kept reads as a 'Mech. */
  role: UnitRole;
  /** A 'Mech's or vehicle's weight class; absent on infantry. */
  weight?: WeightClass;
  /** A 'Mech's body; absent on everything else. */
  body?: MechBody;
  /** The movement points the unit has for a turn. */
  move: number;
  /** The movement points it has spent this turn. */
  spent: number;
  /** The points of damage its armour takes before it is out of the fight. */
  armour?: number;
  /** The points of damage it has taken. */
  damage?: number;
  /** The weapons its record carries, with the range bands the equipment table prints. */
  weapons?: BoardWeapon[];
  /** True once the unit has fired this turn. */
  fired?: boolean;
  /** The heat it carries into its next shot, from the weapons it has fired. */
  heat?: number;
  /** The pilot's skills when a scenario names them (Classic: Piloting and Gunnery, lower is better). */
  pilot?: BoardPilot;
  /** A word the table wants beside the unit: what a scenario says about its start ("right-arm heavy laser inoperative"). */
  note?: string;
}

/** A pilot as a scenario prints one: a name, then the two skills or the rating word the page gives instead (one is never worked out from the other). */
export interface BoardPilot {
  name?: string;
  piloting?: number;
  gunnery?: number;
  rating?: "green" | "regular" | "veteran" | "elite";
}

/** One weapon as a saved board carries it, checked before it is kept. */
function isWeapon(value: unknown): value is BoardWeapon {
  if (typeof value !== "object" || value === null) return false;
  const { name, short, medium, long, damage, missiles } = value as Record<string, unknown>;
  const number = (one: unknown): boolean => typeof one === "number" && Number.isFinite(one) && one >= 0;
  return (
    typeof name === "string" &&
    number(short) &&
    number(medium) &&
    number(long) &&
    number(damage) &&
    (missiles === undefined || number(missiles))
  );
}

/** A unit's armour from its tonnage, for a board that carries no record: six points for every ten tons, at least ten. */
export const armourFor = (tons: number): number => Math.max(10, Math.round(tons * 0.6));

/** The damage a unit has taken. A board kept before damage was tracked has taken none. */
export const damageOf = (unit: Pick<BoardUnit, "damage">): number => (typeof unit.damage === "number" && unit.damage > 0 ? unit.damage : 0);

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

/** The weight class of a tonnage, by the Classic ranges. */
export function weightOf(tons: number): WeightClass {
  if (!Number.isFinite(tons) || tons <= 35) return "light";
  if (tons <= 55) return "medium";
  if (tons <= 75) return "heavy";
  return "assault";
}

/** The weight class an index counts from light: 0 light, 1 medium, 2 heavy, 3 assault. */
export const weightRank = (weight: WeightClass | undefined): number => (weight === undefined ? 0 : WEIGHT_CLASSES.indexOf(weight));

/** The body a record names, read from its configuration words. Anything else is a two-legged 'Mech. */
export function bodyOf(configuration: string | undefined): MechBody {
  const word = (configuration ?? "").toLowerCase();
  if (word.includes("quad")) return "quad";
  if (word.includes("tripod")) return "tripod";
  if (word.includes("lam") || word.includes("land-air")) return "lam";
  return "biped";
}

/** The words the page and the board use for a unit: "'Mech", "vehicle", "VTOL", "artillery", "infantry". */
export function roleLabel(unit: Pick<BoardUnit, "role">): string {
  switch (unit.role) {
    case "vehicle":
      return "vehicle";
    case "vtol":
      return "VTOL";
    case "artillery":
      return "artillery";
    case "infantry":
      return "infantry";
    default:
      return "'Mech";
  }
}

/** The whole name of a unit: "Heavy quad 'Mech", "light VTOL", "infantry". */
export function kindLabel(unit: Pick<BoardUnit, "role" | "weight" | "body">): string {
  if (unit.role === "infantry") return "infantry";
  const weight = unit.weight === undefined ? "" : `${unit.weight} `;
  if (unit.role !== "mech") return `${weight}${roleLabel(unit)}`;
  const body = unit.body === undefined || unit.body === "biped" ? "" : `${unit.body} `;
  return `${weight}${body}'Mech`;
}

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
 * Why a unit may not be placed on a hex, in one sentence, or null when it may. The page says the sentence.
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
    return `A unit cannot start on ${ground.label.toLowerCase()} at column ${String(column)}, row ${String(row)}.`;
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
  return `${unit.name}, ${kindLabel(unit)}, ${sideName}, column ${String(unit.column)}, row ${String(unit.row)}, facing ${facingLabel(unit.facing)}`;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function readPilot(value: unknown): BoardPilot | null {
  if (!isObject(value)) return null;
  const { name, piloting, gunnery, rating } = value;
  const skill = (one: unknown): one is number => typeof one === "number" && Number.isInteger(one) && one >= 0 && one <= 12;
  const pilot: BoardPilot = {};
  if (typeof name === "string" && name.trim() !== "") pilot.name = name.trim();
  if (skill(piloting) && skill(gunnery)) {
    pilot.piloting = piloting;
    pilot.gunnery = gunnery;
  }
  if (rating === "green" || rating === "regular" || rating === "veteran" || rating === "elite") pilot.rating = rating;
  return pilot.piloting === undefined && pilot.rating === undefined ? null : pilot;
}

function readUnit(map: MapFile, value: unknown): BoardUnit | null {
  if (!isObject(value)) return null;
  const { id, name, tons, side, column, row, facing, role, weight, body, move, spent, armour, damage, weapons, fired } = value;
  if (typeof id !== "string" || id === "") return null;
  if (typeof name !== "string" || name.trim() === "") return null;
  if (typeof tons !== "number" || !Number.isFinite(tons) || tons < 0) return null;
  if (side !== 0 && side !== 1) return null;
  if (typeof column !== "number" || typeof row !== "number") return null;
  if (!inBounds(map, column, row)) return null;
  if (terrainAt(map, column, row)?.impassable === true) return null;
  if (typeof facing !== "number" || !Number.isFinite(facing)) return null;
  const unit: BoardUnit = {
    id,
    name: name.trim(),
    tons,
    side,
    column,
    row,
    facing: normaliseFacing(facing),
    // A board kept before units had a kind is a board of 'Mechs.
    role: typeof role === "string" && (ROLES as readonly string[]).includes(role) ? (role as UnitRole) : "mech",
    // A board kept before units moved has no allowance: four points is the usual walk of a medium 'Mech.
    move: typeof move === "number" && Number.isFinite(move) && move >= 0 ? move : 4,
    spent: typeof spent === "number" && Number.isFinite(spent) && spent >= 0 ? spent : 0,
    armour: typeof armour === "number" && Number.isFinite(armour) && armour > 0 ? armour : armourFor(tons),
    damage: typeof damage === "number" && Number.isFinite(damage) && damage > 0 ? damage : 0,
  };
  if (typeof weight === "string" && (WEIGHT_CLASSES as readonly string[]).includes(weight)) unit.weight = weight as WeightClass;
  if (typeof body === "string" && (BODIES as readonly string[]).includes(body)) unit.body = body as MechBody;
  if (Array.isArray(weapons)) {
    const kept = weapons.filter(isWeapon);
    if (kept.length > 0) unit.weapons = kept;
  }
  if (fired === true) unit.fired = true;
  const heat = value.heat;
  if (typeof heat === "number" && Number.isFinite(heat) && heat >= 0) unit.heat = heat;
  const pilot = readPilot(value.pilot);
  if (pilot !== null) unit.pilot = pilot;
  if (typeof value.note === "string" && value.note.trim() !== "") unit.note = value.note.trim();
  return unit;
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
