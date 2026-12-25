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
import { NARROW_HULLS, type NarrowHullId } from "../data/narrow-hull";
import type { ExtendableTurret } from "./extendable-turret";
import type { UnitModes } from "./modes";
import { inBounds, terrainAt, type MapFile } from "./format";
import type { BoardWeapon } from "./weapons";
import type { CritSlot } from "./critical";
import { LIMB_HAZARDS, type LimbHazard } from "./options/clubbing";

/** The six sides a unit may face, clockwise from the top of the board. */
export const FACINGS = ["North", "North-east", "South-east", "South", "South-west", "North-west"] as const;

/** A facing as 0 (north) to 5 (north-west), clockwise. */
export type Facing = 0 | 1 | 2 | 3 | 4 | 5;

/** What a unit is, as far as the board's token goes. */
export type UnitRole = "mech" | "vehicle" | "vtol" | "artillery" | "infantry";

/** A 'Mech's weight class, in the Classic ranges: light to 35 tons, medium to 55, heavy to 75, assault above that. */
export type WeightClass = "light" | "medium" | "heavy" | "assault";

/** The bodies a 'Mech may have. A LAM is a 'Mech that changes into a fighter; a hexapod is the fan-made six-legged 'Mech (data/hexapod.ts). */
export type MechBody = "biped" | "quad" | "tripod" | "lam" | "hexapod";

export const ROLES: readonly UnitRole[] = ["mech", "vehicle", "vtol", "artillery", "infantry"];
export const WEIGHT_CLASSES: readonly WeightClass[] = ["light", "medium", "heavy", "assault"];
export const BODIES: readonly MechBody[] = ["biped", "quad", "tripod", "lam", "hexapod"];

/** True for a body with no arms and no torso twist: a quad, and the hexapod, which plays as one where its own rules say nothing. */
export const armlessBody = (body: MechBody | undefined): boolean => body === "quad" || body === "hexapod";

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
  /** The fan-made narrow hull of a two-legged 'Mech (data/narrow-hull.ts); absent on every other unit. */
  hull?: NarrowHullId;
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
  /** The heat level the unit carries on the heat scale: what is left after the last End Phase, which its shots read (p. 118). */
  heat?: number;
  /**
   * The torso twist this turn (Total Warfare pp. 98-99): 1 turns the front arc one hexside right, -1 left, 0 is forward.
   * A four-legged 'Mech cannot twist, so it never carries one. It returns to forward in the End Phase (p. 99).
   */
  twist?: -1 | 0 | 1;
  /** The pilot in the seat. A board with none reads a regular pilot: Gunnery 4, Piloting 5. */
  pilot?: BoardPilot;
  /** A word the table wants beside the unit: what a scenario says about its start ("right-arm heavy laser inoperative"). */
  note?: string;
  /** True when the unit is on the ground: it cannot twist (p. 106), and a shot at it or by it changes (p. 117). */
  prone?: boolean;
  /** The hexside a vehicle's turret points at, 0 to 5. A turret fires along its own facing (p. 106). */
  turret?: Facing;
  /** True when a 'Mech has flipped its arms to fire behind it (p. 106); this takes the place of a torso twist. */
  armsFlipped?: boolean;
  /** True when the 'Mech may flip its arms: built without hand and lower arm actuators in both arms, and no weapon split between torso and arm (p. 106). */
  canFlip?: boolean;
  /** True when the unit jumped this turn: it may not walk or run as well (p. 53), and a shot at it adds +1 (p. 117). */
  jumped?: boolean;
  /** The Jumping MP the record gives (p. 53): one for each jump jet. Absent or 0: the unit cannot jump. */
  jump?: number;
  /** True when the 'Mech is built with swappable power packs (rules/power-packs.ts): the Reverse OmniMech play option reads it. */
  powerPack?: boolean;
  /** True when the 'Mech has a fan-made Heavier Internal Structure (data/heavier-structure.ts): +1 to its Piloting Skill Rolls. */
  heavyFrame?: boolean;
  /** True when the 'Mech has an XXL engine, which makes more heat (TO:AUE, XXL Fusion Engine). */
  hotEngine?: boolean;
  /** True when its jump jets are improved ones, which make half the heat. */
  improvedJets?: boolean;
  /** The hexes the unit has moved this turn, for the target movement modifier (p. 107). */
  hexes?: number;
  /** The heat built up this turn by moving and firing, added to `heat` in the End Phase (pp. 158-159). */
  heatBuilt?: number;
  /** The heat the unit's heat sinks take away each turn, read from its record. */
  sinks?: number;
  /** True when the unit is immobile (p. 110): a shot at it adds -4. A shut-down 'Mech, an unconscious warrior and a stopped vehicle are immobile too (`isImmobile`). */
  immobile?: boolean;
  /**
   * A 'Mech's armor and internal structure, location by location, as they stand now (p. 121): read from its record when
   * it is placed. A unit without them uses the single pool in `armour` and `damage`.
   */
  locations?: Partial<Record<string, LocationState>>;
  /** A 'Mech's Critical Hit Table as its record lays it out, with the slots hit so far (pp. 124-128, maps/critical.ts). */
  slots?: Partial<Record<string, CritSlot[]>>;
  /** Points of damage the warrior has taken (p. 41): the sixth kills. */
  pilotHits?: number;
  /** True while the warrior is unconscious (p. 41): the unit cannot move or fire and is an immobile target. */
  unconscious?: boolean;
  /** True while a 'Mech is shut down by heat (p. 160): it cannot move or fire and is an immobile target. */
  shutdown?: boolean;
  /** A transformable unit's mode sheets, the mode in play and a change under way (maps/modes.ts). */
  modes?: UnitModes;
  /** The damage the unit has taken in this phase, for the piloting skill roll at 20 or more (p. 60). */
  phaseDamage?: number;
  /** Piloting skill rolls and automatic falls waiting for the end of the phase (pp. 60, 124-128). */
  pending?: PendingRoll[];
  /** A Combat Vehicle's damage that is not armor: motive damage and critical hits (pp. 192-198). */
  vehicle?: VehicleState;
  /** How many hits the head has taken, and whether the 'Mech has been damaged since its own last turn: the ejection roll reads them (maps/ejection.ts). */
  headHits?: number;
  struck?: true;
  /** The warrior's way out of the 'Mech (maps/ejection.ts). */
  bailout?: Bailout;
  /** What a search of the wreck found (maps/salvage.ts); a wreck is searched once. */
  salvage?: SalvagedPart[];
  /** True for a platoon that fired a field gun, or weapons it cannot move with, this turn: it stays where it is (TO:AUE p. 123). */
  planted?: true;
  /** A conventional infantry platoon's troopers (p. 212): one box each, and the damage divisor of its armor kit. */
  troopers?: TrooperState;
  /** A 'Mech's extendable turret (Thunder's idea, maps/extendable-turret.ts): its location, its mount and the weapons in it. */
  extTurret?: ExtendableTurret;
  /** True while the extendable turret is raised (data/extendable-turret.ts, rule C). */
  turretRaised?: boolean;
  /** The arms and legs blown off this 'Mech that still lie on the board (maps/clubbing.ts). */
  limbs?: DroppedLimb[];
  /** The limb this 'Mech holds as a club. */
  club?: Omit<DroppedLimb, "column" | "row">;
  /** What its arms have done this turn: fired a weapon, been used up (a club, shaking infantry off), or worked on a locked shoulder. */
  arms?: "fired" | "spent" | "thawing";
  /** The arm locked at the shoulder by an overhead swing. */
  frozen?: "LA" | "RA";
  /** The enemy platoon climbing this 'Mech, the turn it climbed on and the last turn it attacked (maps/infantry-attacks.ts). */
  riders?: { unit: BoardUnit; boarded: number; acted?: number };
  /** The heat its foamed-over heat sinks no longer take away. */
  foam?: number;
  /** The locations whose armor has been hit, kept while infantry may swarm. */
  dented?: string[];
  /** True while a platoon is dispersed: half damage taken and done, until its next turn. */
  dispersed?: boolean;
}

/** A blown-off arm or leg: which one, whose it was, where it lies, and what in it may still go off. */
export interface DroppedLimb {
  code: string;
  of: string;
  column: number;
  row: number;
  hazards: LimbHazard[];
}

/** A piloting skill roll waiting for the end of the phase, or an automatic fall with its modifier to spare the warrior. */
export interface PendingRoll {
  label: string;
  modifier: number;
  /** True for an automatic fall (a destroyed gyro or leg, p. 60). */
  fall?: boolean;
  /** For an automatic fall, the modifier of the roll to avoid damage to the warrior (+6 gyro, +5 leg, p. 60). */
  pilotModifier?: number;
}

/** What a Combat Vehicle carries of its damage beyond armor and structure. */
export interface VehicleState {
  /** The record's motive type ("tracked", "wheeled", "hover", "vtol"...), for the motive damage modifiers (p. 193). */
  motive: string;
  /** False for an ICE or fuel cell engine: a Fuel Tank result then explodes the vehicle (p. 194). */
  fusion: boolean;
  /** The Cruising MP the record gives; the unit's `move` is what is left of it. */
  cruise: number;
  /** The motive damage results taken (p. 193): their driving modifiers count once each. */
  motiveHits?: string[];
  /** The critical hits taken, by name, with a location after a colon where it matters ("Stabilizer:f"). */
  crits?: string[];
  /** True while the crew is stunned (p. 195): until the end of the vehicle's next turn. */
  stunned?: boolean;
  /** True when the vehicle is destroyed by a critical hit or its crew is killed (pp. 128, 194). */
  destroyed?: boolean;
  /** True when it can no longer move (motive major damage, an engine hit, p. 193-194). */
  immobile?: boolean;
  /** The damage all its ammunition does when an Ammunition result sets it off (p. 194); one-shot weapons and Gauss rounds left out. */
  ammo?: number;
  /** True when it carries CASE: an ammunition explosion goes on the rear armor instead (p. 194). */
  case?: boolean;
  /** True for a VTOL with the fan-made tandem rotor, which loses less speed in thin air (rules/atmosphere.ts). */
  tandemRotor?: boolean;
  /** True for a vehicle with an amphibious chassis or a flotation hull (TO:AUE), which may enter water a ground vehicle may not. */
  amphibious?: boolean;
}

/** A platoon's troopers: how many are left of how many, its damage divisor, and whether it is mechanized (p. 216). */
export interface TrooperState {
  left: number;
  full: number;
  divisor: number;
  mechanized: boolean;
  /** The damage one trooper does, from the platoon's record. Absent on a board kept before it was read. */
  hit?: number;
  /** True when a mechanized trooper has taken the first of the two points that eliminate it (p. 217). */
  hurt?: true;
}

/** What leaving the 'Mech, or trying to, has left behind (maps/ejection.ts). */
export interface Bailout {
  /** Where the warrior is on the ground, on the map or off it: the 'Mech's own hex after climbing out. Absent while in the cockpit. */
  at?: { column: number; row: number };
  /** True once the ejection seat has fired. */
  seat?: true;
  /** MechWarrior points on the warrior under a whole hit of ten. */
  points?: number;
  /** Broken arms and legs. */
  broken?: number;
  /** The turns the warrior is still trapped; 0 once free to climb out with no roll. */
  wait?: number;
  /** True when the warrior is trapped for good. */
  stuck?: true;
  /** True while the cockpit burns. */
  fire?: true;
  /** True in the turn the warrior climbed out or in: the 'Mech does nothing else. */
  hatch?: true;
}

/** One part of a searched wreck: the points its sheet had left, and those of use (maps/salvage.ts). */
export interface SalvagedPart {
  part: string;
  left: number;
  got: number;
}

/** One location of a 'Mech: armor in front, armor behind (torsos only) and internal structure left. */
export interface LocationState {
  armor: number;
  rear?: number;
  structure: number;
}

/**
 * A pilot: a name, then the two skills or the rating word a scenario's page gives instead (one is never worked out from
 * the other). A missing skill reads as a regular pilot's (maps/pilot.ts).
 */
export interface BoardPilot {
  name?: string;
  piloting?: number;
  gunnery?: number;
  rating?: "green" | "regular" | "veteran" | "elite";
}

/** One weapon as a saved board carries it, checked before it is kept. */
function isWeapon(value: unknown): value is BoardWeapon {
  if (typeof value !== "object" || value === null) return false;
  const { name, short, medium, long, damage, missiles, troops, crew } = value as Record<string, unknown>;
  const number = (one: unknown): boolean => typeof one === "number" && Number.isFinite(one) && one >= 0;
  return (
    typeof name === "string" &&
    number(short) &&
    number(medium) &&
    number(long) &&
    number(damage) &&
    (missiles === undefined || number(missiles)) &&
    (crew === undefined || number(crew)) &&
    (troops === undefined || (isObject(troops) && Array.isArray(troops.mods) && troops.mods.length > 0 && troops.mods.every((one) => typeof one === "number" && Number.isFinite(one))))
  );
}

/**
 * A unit's armour from its tonnage, for a unit that carries no armor by location: six points for every ten tons, at
 * least ten. Our reading, not a printed figure: a 'Mech placed from a record carries its own armor and structure by
 * location instead, and only a vehicle, a platoon or a unit kept before that uses this pool.
 */
/**
 * True when the unit's damage is kept on a 'Mech sheet: a 'Mech, or a transformable unit built as one in another mode (a
 * VTOLAM in VTOL mode, a tripod vehicle on its tracks). Such a unit takes damage, criticals and heat by the 'Mech rules in
 * every mode, as a Land-Air 'Mech and a QuadVee do (IO:AE pp. 104, 127).
 */
export const onMechSheet = (unit: Pick<BoardUnit, "locations">): boolean => unit.locations?.CT !== undefined;
/** True when the 'Mech rules for heat, criticals and the warrior apply: a 'Mech, or a unit on a 'Mech sheet. */
export const mechRules = (unit: Pick<BoardUnit, "role" | "locations">): boolean => unit.role === "mech" || onMechSheet(unit);

export const armourFor = (tons: number): number => Math.max(10, Math.round(tons * 0.6));

/**
 * True when a shot at the unit takes the immobile modifier (p. 110): a shut-down 'Mech (p. 160), an unconscious warrior
 * (p. 41), a vehicle stopped by motive or engine damage or with its crew killed (pp. 193-194).
 */
export const isImmobile = (unit: BoardUnit): boolean =>
  unit.immobile === true || unit.shutdown === true || unit.unconscious === true || unit.vehicle?.immobile === true;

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
  if (word.includes("hexapod") || word.includes("six-legged")) return "hexapod";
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

/**
 * The list with the unit's torso twisted one hexside to the left (-1) or the right (1). A quad cannot twist, and a
 * twist of 0 puts the torso back to its forward position.
 */
export function twistUnit(units: readonly BoardUnit[], column: number, row: number, side: -1 | 0 | 1): BoardUnit[] {
  return units.map((unit) => {
    if (unit.column !== column || unit.row !== row) return unit;
    if (armlessBody(unit.body) || unit.prone === true) return unit;
    // A twist and a flipped arm cannot be held at once (p. 106): the twist puts the arms back.
    return { ...unit, twist: side, ...(side === 0 ? {} : { armsFlipped: false }) };
  });
}

/** Why a unit may not flip its arms, in a sentence, or null when it may (p. 106). */
export function flipProblem(unit: BoardUnit): string | null {
  if (unit.role !== "mech" || armlessBody(unit.body)) return `${unit.name} has no arms to flip.`;
  if (unit.prone === true) return `${unit.name} is prone, and a prone 'Mech cannot flip its arms (p. 106).`;
  if (unit.canFlip !== true) {
    return `${unit.name} cannot flip its arms: only a 'Mech built without hand and lower arm actuators in both arms, with no weapon split between torso and arm, may (p. 106).`;
  }
  return null;
}

/**
 * The list with a 'Mech's arms flipped over its back, so its arm weapons fire into the rear arc instead of their usual
 * arcs (p. 106). Only a 'Mech `flipProblem` allows may. Flipping takes the place of a torso twist, so the twist goes back
 * to forward.
 */
export function flipArms(units: readonly BoardUnit[], column: number, row: number, flipped: boolean): BoardUnit[] {
  return units.map((unit) => {
    if (unit.column !== column || unit.row !== row) return unit;
    if (flipped && flipProblem(unit) !== null) return unit;
    return { ...unit, armsFlipped: flipped, twist: 0 };
  });
}

/** The list with a unit marked as having jumped this turn, or as having walked. */
export function jumpUnit(units: readonly BoardUnit[], column: number, row: number, jumped: boolean): BoardUnit[] {
  return units.map((unit) => (unit.column === column && unit.row === row ? { ...unit, jumped } : unit));
}

/** The list with a unit standing up again, so it can twist, fire without the prone penalty and move. */
export function standUp(units: readonly BoardUnit[], column: number, row: number): BoardUnit[] {
  return units.map((unit) => (unit.column === column && unit.row === row ? { ...unit, prone: false } : unit));
}

/** The list with a vehicle's turret turned some sides. A unit without a turret keeps its facing. */
export function rotateTurret(units: readonly BoardUnit[], column: number, row: number, sides: number): BoardUnit[] {
  return units.map((unit) => {
    if (unit.column !== column || unit.row !== row) return unit;
    if (unit.turret === undefined) return unit;
    return { ...unit, turret: turn(unit.turret, sides) };
  });
}

/** The list without the unit on a hex. */
export function withoutUnit(units: readonly BoardUnit[], column: number, row: number): BoardUnit[] {
  return units.filter((unit) => unit.column !== column || unit.row !== row);
}

/** What a screen reader hears for one unit. */
export function unitLabel(unit: BoardUnit, sideName: string): string {
  return `${unit.name}, ${kindLabel(unit)}, ${sideName}, column ${String(unit.column)}, row ${String(unit.row)}, facing ${facingLabel(unit.facing)}${unit.extTurret !== undefined && unit.turretRaised === true ? ", turret raised" : ""}`;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const SLOT_KINDS = new Set<string>([
  "engine", "gyro", "cockpit", "sensors", "lifeSupport", "shoulder", "upperArm", "lowerArm", "hand", "hip", "upperLeg", "lowerLeg", "foot",
  "weapon", "ammo", "heatSink", "jumpJet", "equipment", "none",
]);

/** One critical slot as a saved board carries it; anything it cannot read becomes an empty slot. */
function readSlot(value: Record<string, unknown>): CritSlot {
  const kind = typeof value.kind === "string" && SLOT_KINDS.has(value.kind) ? (value.kind as CritSlot["kind"]) : "none";
  const number = (one: unknown): number | undefined => (typeof one === "number" && Number.isFinite(one) && one > 0 ? one : undefined);
  const boom = number(value.boom);
  const sinks = number(value.sinks);
  const perShot = number(value.perShot);
  const blowout = number(value.blowout);
  return {
    kind,
    label: typeof value.label === "string" ? value.label : "",
    ...(typeof value.mount === "string" ? { mount: value.mount } : {}),
    ...(value.hit === true ? { hit: true as const } : {}),
    ...(boom === undefined ? {} : { boom }),
    ...(perShot === undefined ? {} : { perShot }),
    ...(blowout === undefined ? {} : { blowout }),
    ...(sinks === undefined ? {} : { sinks }),
    ...(value.heavy === true ? { heavy: true as const } : {}),
    ...(value.vents === true ? { vents: true as const } : {}),
  };
}

/** A pilot as a saved board or a scenario carries one, or null when it names neither the skills nor a rating. */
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

/** The code, the owner and the hazards of a limb on a saved board. */
function readLimb(value: unknown): Omit<DroppedLimb, "column" | "row"> | null {
  if (!isObject(value) || typeof value.code !== "string" || typeof value.of !== "string") return null;
  const hazards = Array.isArray(value.hazards) ? value.hazards.filter((one): one is LimbHazard => typeof one === "string" && Object.hasOwn(LIMB_HAZARDS, one)) : [];
  return { code: value.code, of: value.of, hazards };
}

/** What the optional attack rules leave on a unit (maps/clubbing.ts, maps/infantry-attacks.ts). */
function readOptional(map: MapFile, unit: BoardUnit, value: Record<string, unknown>): void {
  const whole = (one: unknown): number | undefined => (typeof one === "number" && Number.isInteger(one) && one >= 0 ? one : undefined);
  if (Array.isArray(value.limbs)) {
    const limbs = value.limbs.flatMap((one): DroppedLimb[] => {
      const limb = readLimb(one);
      const { column, row } = isObject(one) ? one : {};
      return limb === null || typeof column !== "number" || typeof row !== "number" || !inBounds(map, column, row) ? [] : [{ ...limb, column, row }];
    });
    if (limbs.length > 0) unit.limbs = limbs;
  }
  const club = readLimb(value.club);
  if (club !== null) unit.club = club;
  if (value.arms === "fired" || value.arms === "spent" || value.arms === "thawing") unit.arms = value.arms;
  if (value.frozen === "LA" || value.frozen === "RA") unit.frozen = value.frozen;
  const foam = whole(value.foam);
  if (foam !== undefined && foam > 0) unit.foam = foam;
  if (Array.isArray(value.dented)) {
    const dented = value.dented.filter((one): one is string => typeof one === "string");
    if (dented.length > 0) unit.dented = dented;
  }
  if (value.dispersed === true) unit.dispersed = true;
  if (value.planted === true) unit.planted = true;
  const headHits = whole(value.headHits);
  if (headHits !== undefined && headHits > 0) unit.headHits = headHits;
  if (value.struck === true) unit.struck = true;
  if (isObject(value.bailout) && unit.role === "mech") {
    const { at, seat, points, broken, wait, stuck, fire, hatch } = value.bailout;
    const place = isObject(at) && Number.isInteger(at.column) && Number.isInteger(at.row) ? { column: at.column as number, row: at.row as number } : undefined;
    const under = whole(points);
    const limbs = whole(broken);
    const turns = whole(wait);
    const bailout: Bailout = {
      ...(place === undefined ? {} : { at: place }),
      ...(seat === true ? { seat } : {}),
      ...(under === undefined || under === 0 ? {} : { points: Math.min(9, under) }),
      ...(limbs === undefined || limbs === 0 ? {} : { broken: Math.min(4, limbs) }),
      ...(turns === undefined ? {} : { wait: turns }),
      ...(stuck === true ? { stuck } : {}),
      ...(fire === true ? { fire } : {}),
      ...(hatch === true ? { hatch } : {}),
    };
    if (Object.keys(bailout).length > 0) unit.bailout = bailout;
  }
  if (Array.isArray(value.salvage)) {
    unit.salvage = value.salvage.flatMap((one): SalvagedPart[] => {
      if (!isObject(one) || typeof one.part !== "string") return [];
      const left = whole(one.left);
      const got = whole(one.got);
      return left === undefined || got === undefined ? [] : [{ part: one.part, left, got: Math.min(got, left) }];
    });
  }
  // A platoon that rides carries no riders of its own, so this goes one level down at most.
  const riders = value.riders;
  if (isObject(riders) && isObject(riders.unit) && riders.unit.riders === undefined) {
    const platoon = readUnit(map, riders.unit);
    const acted = whole(riders.acted);
    if (platoon !== null) unit.riders = { unit: platoon, boarded: whole(riders.boarded) ?? 0, ...(acted === undefined ? {} : { acted }) };
  }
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
  if (typeof value.hull === "string" && Object.hasOwn(NARROW_HULLS, value.hull)) unit.hull = value.hull as NarrowHullId;
  if (Array.isArray(weapons)) {
    const kept = weapons.filter(isWeapon);
    if (kept.length > 0) unit.weapons = kept;
  }
  if (fired === true) unit.fired = true;
  const heat = value.heat;
  if (typeof heat === "number" && Number.isFinite(heat) && heat >= 0) unit.heat = heat;
  const twist = value.twist;
  if ((twist === -1 || twist === 1) && !armlessBody(unit.body)) unit.twist = twist;
  if (value.prone === true) unit.prone = true;
  if (value.jumped === true) unit.jumped = true;
  if (value.armsFlipped === true && unit.role === "mech") unit.armsFlipped = true;
  const turret = value.turret;
  if (typeof turret === "number" && Number.isFinite(turret)) unit.turret = normaliseFacing(turret);
  if (value.canFlip === true && unit.role === "mech") unit.canFlip = true;
  const count = (one: unknown): number | undefined => (typeof one === "number" && Number.isFinite(one) && one >= 0 ? one : undefined);
  const jump = count(value.jump);
  if (jump !== undefined && jump > 0) unit.jump = jump;
  if (value.powerPack === true && unit.role === "mech") unit.powerPack = true;
  if (value.heavyFrame === true && unit.role === "mech") unit.heavyFrame = true;
  if (value.hotEngine === true && unit.role === "mech") unit.hotEngine = true;
  if (value.improvedJets === true && unit.role === "mech") unit.improvedJets = true;
  const ext = value.extTurret;
  if (unit.role === "mech" && isObject(ext) && typeof ext.location === "string" && typeof ext.mount === "string" && Array.isArray(ext.weapons)) {
    unit.extTurret = { location: ext.location, mount: ext.mount, weapons: ext.weapons.filter((w): w is string => typeof w === "string") };
    if (value.turretRaised === true) unit.turretRaised = true;
  }
  const hexes = count(value.hexes);
  if (hexes !== undefined && hexes > 0) unit.hexes = hexes;
  const heatBuilt = count(value.heatBuilt);
  if (heatBuilt !== undefined && heatBuilt > 0) unit.heatBuilt = heatBuilt;
  const sinks = count(value.sinks);
  if (sinks !== undefined) unit.sinks = sinks;
  if (value.immobile === true) unit.immobile = true;
  if (isObject(value.modes) && Array.isArray(value.modes.sheets) && typeof value.modes.now === "string" && value.modes.sheets.length > 1) unit.modes = value.modes as unknown as UnitModes;
  if (isObject(value.locations)) {
    const locations: Partial<Record<string, LocationState>> = {};
    for (const [code, state] of Object.entries(value.locations)) {
      if (!isObject(state)) continue;
      const armor = count(state.armor);
      const structure = count(state.structure);
      const rear = count(state.rear);
      if (armor === undefined || structure === undefined) continue;
      locations[code] = { armor, structure, ...(rear === undefined ? {} : { rear }) };
    }
    if (Object.keys(locations).length > 0) unit.locations = locations;
  }
  if (isObject(value.slots)) {
    const slots: Partial<Record<string, CritSlot[]>> = {};
    for (const [code, list] of Object.entries(value.slots)) {
      if (!Array.isArray(list)) continue;
      slots[code] = list.filter(isObject).map(readSlot);
    }
    if (Object.keys(slots).length > 0) unit.slots = slots;
  }
  const pilotHits = count(value.pilotHits);
  if (pilotHits !== undefined && pilotHits > 0) unit.pilotHits = Math.min(6, pilotHits);
  if (value.unconscious === true) unit.unconscious = true;
  if (value.shutdown === true && mechRules(unit)) unit.shutdown = true;
  const phaseDamage = count(value.phaseDamage);
  if (phaseDamage !== undefined && phaseDamage > 0) unit.phaseDamage = phaseDamage;
  if (Array.isArray(value.pending)) {
    const pending = value.pending.filter(isObject).flatMap((entry): PendingRoll[] => {
      if (typeof entry.label !== "string" || typeof entry.modifier !== "number" || !Number.isFinite(entry.modifier)) return [];
      const pilotModifier = typeof entry.pilotModifier === "number" && Number.isFinite(entry.pilotModifier) ? entry.pilotModifier : undefined;
      return [{ label: entry.label, modifier: entry.modifier, ...(entry.fall === true ? { fall: true } : {}), ...(pilotModifier === undefined ? {} : { pilotModifier }) }];
    });
    if (pending.length > 0) unit.pending = pending;
  }
  if (isObject(value.vehicle) && typeof value.vehicle.motive === "string" && count(value.vehicle.cruise) !== undefined) {
    const v = value.vehicle;
    const words = (list: unknown): string[] | undefined => (Array.isArray(list) ? list.filter((one): one is string => typeof one === "string") : undefined);
    const motiveHits = words(v.motiveHits);
    const crits = words(v.crits);
    unit.vehicle = {
      motive: v.motive as string,
      fusion: v.fusion !== false,
      cruise: count(v.cruise) ?? 0,
      ...(motiveHits === undefined || motiveHits.length === 0 ? {} : { motiveHits }),
      ...(crits === undefined || crits.length === 0 ? {} : { crits }),
      ...(v.stunned === true ? { stunned: true } : {}),
      ...(v.destroyed === true ? { destroyed: true } : {}),
      ...(v.immobile === true ? { immobile: true } : {}),
      ...((count(v.ammo) ?? 0) > 0 ? { ammo: count(v.ammo) } : {}),
      ...(v.case === true ? { case: true } : {}),
      ...(v.tandemRotor === true ? { tandemRotor: true } : {}),
      ...(v.amphibious === true ? { amphibious: true } : {}),
    };
  }
  if (isObject(value.troopers)) {
    const t = value.troopers;
    const left = count(t.left);
    const full = count(t.full);
    const divisor = count(t.divisor);
    if (left !== undefined && full !== undefined && full > 0) {
      unit.troopers = { left: Math.min(left, full), full, divisor: divisor !== undefined && divisor > 0 ? divisor : 1, mechanized: t.mechanized === true, ...(count(t.hit) === undefined ? {} : { hit: count(t.hit) }), ...(t.hurt === true ? { hurt: true as const } : {}) };
    }
  }
  const pilot = readPilot(value.pilot);
  if (pilot !== null) unit.pilot = pilot;
  if (typeof value.note === "string" && value.note.trim() !== "") unit.note = value.note.trim();
  readOptional(map, unit, value);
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
