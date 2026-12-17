/**
 * Two different arcs, read from two different diagrams of Total Warfare.
 *
 * **Firing arcs** (the 'Mech Firing Arcs Diagram, p. 105): where a unit's weapons may shoot. The forward arc reaches 60
 * degrees either side of the way the unit faces, each side arc runs from there to 120 degrees, and the rear arc is the
 * rest. Of the six hexes beside the unit, three are forward, one is on each side and one is rear. A torso twist turns the
 * upper-body arcs one hexside (p. 99, p. 105); a turret's arc follows the turret (p. 106).
 *
 * **Attack direction** (the 'Mech Attack Direction Diagram, p. 119): which side of a target a shot strikes. Here the front
 * hit zone is everything ahead of a line drawn across the target (90 degrees either side of its facing), the rear hit
 * zone is a wedge 30 degrees either side of straight behind (from 150 degrees round), and the side zones lie between.
 * The target's feet decide, "regardless of torso twist" (p. 119); a prone target uses the way its head points, which the
 * board keeps as its facing.
 *
 * The diagram marks the hexes on those boundary lines white, "target's choice". Our reading: the board makes the choice
 * a defender would usually make and gives a hex exactly on the front line to the front, and a hex exactly on the rear
 * line to the side, so no hex is left unnamed.
 *
 * The 'Mech Hit Location Table prints one column for the front and the rear together, so a rear shot reads the front
 * column, but a rear shot strikes the rear armor of a torso.
 */
import type { HexCoord } from "./format";
import { facingAngle, type BoardUnit } from "./units";

/** An arc as the board names it. */
export type ShotArc = "front" | "left" | "right" | "rear";

/** The hex as a pair of map axes, so a direction is a subtraction. */
function axial(place: HexCoord): { q: number; r: number } {
  return { q: place.column, r: place.row - (place.column - (Math.abs(place.column) % 2)) / 2 };
}

/** The direction from one hex to another, in degrees, on the board's own axes: 0 is right, 90 is down, 270 is up. */
export function bearingTo(from: HexCoord, to: HexCoord): number {
  const a = axial(from);
  const b = axial(to);
  const x = 1.5 * (b.q - a.q);
  const y = Math.sqrt(3) * (b.r - a.r + (b.q - a.q) / 2);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/** An angle as the turn from the facing, from -180 to 180 degrees. */
function turnFrom(angle: number, facing: number): number {
  return ((((angle - facingAngle(facing)) % 360) + 540) % 360) - 180;
}

/** A hex that lies on a diagram's line, within the noise of the arithmetic. */
const EDGE = 1e-6;

/**
 * The firing arc of `to` as seen from a unit that faces `facing` (p. 105): forward to 60 degrees, a side to 120, the
 * rear beyond. The hexes on the 60 and 120 degree lines belong to the forward arc and to the side arc, as the diagram
 * draws them.
 */
export function firingArcOf(from: HexCoord & { facing: number }, to: HexCoord): ShotArc {
  const turn = turnFrom(bearingTo(from, to), from.facing);
  const size = Math.abs(turn);
  if (size <= 60 + EDGE) return "front";
  if (size <= 120 + EDGE) return turn > 0 ? "right" : "left";
  return "rear";
}

/**
 * The side of the target a shot from `from` strikes (p. 119): the target's own facing, never its torso twist. Front
 * ahead of the 90 degree line, rear behind the 150 degree line, a side between. On a line, our reading of the
 * "target's choice": the front line goes to the front and the rear line to the side.
 */
export function attackDirection(target: Pick<BoardUnit, "column" | "row" | "facing">, from: HexCoord): ShotArc {
  const turn = turnFrom(bearingTo(target, from), target.facing);
  const size = Math.abs(turn);
  if (size <= 90 + EDGE) return "front";
  if (size <= 150 + EDGE) return turn > 0 ? "right" : "left";
  return "rear";
}

/**
 * The side of a Combat Vehicle a shot strikes (the Vehicle Attack Direction diagram, p. 192): front through the front
 * hexside only (30 degrees either side of its facing), rear through the rear hexside, a side through the four between.
 * On a line, our reading as for a 'Mech: the front line goes to the front and the rear line to the side.
 */
export function vehicleAttackDirection(target: Pick<BoardUnit, "column" | "row" | "facing">, from: HexCoord): ShotArc {
  const turn = turnFrom(bearingTo(target, from), target.facing);
  const size = Math.abs(turn);
  if (size <= 30 + EDGE) return "front";
  if (size <= 150 + EDGE) return turn > 0 ? "right" : "left";
  return "rear";
}

/** The column of the 'Mech Hit Location Table an arc reads: the front and the rear share one column (p. 119). */
export const hitColumn = (arc: ShotArc): "front" | "left" | "right" => (arc === "rear" ? "front" : arc);

/** The word the board writes for an arc. */
export const arcLabel = (arc: ShotArc): string => (arc === "rear" ? "rear arc" : `${arc} arc`);

/** Where a weapon sits, as far as its firing arc goes. */
export interface WeaponPlace {
  /** The record's location code ("LA", "CT", "RLL"; a vehicle's "f", "l", "r", "b", "t"). Absent on a board kept before. */
  location?: string;
  /** True when the weapon is mounted to fire to the rear. */
  rear?: boolean;
}

const LEGS = new Set(["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"]);
const MECH_PLACES = new Set(["HD", "CT", "LT", "RT", "LA", "RA", ...LEGS]);

/**
 * A 'Mech-sheet weapon of a transformable unit in its vehicle mode (docs/fan-tro-transformables.md section 5): the torso
 * does not twist and the arms do not flip. On the ground it keeps the 'Mech's arcs, as a QuadVee does (IO:AE p. 127). In
 * flight a leg weapon fires aft, as on a Land-Air 'Mech in fighter mode (IO:AE p. 106).
 */
function vehicleModeArcs(role: BoardUnit["role"], weapon: WeaponPlace, where: string): { arcs: readonly ShotArc[]; turns: "feet" } {
  if (weapon.rear === true) return { arcs: ["rear"], turns: "feet" };
  if (LEGS.has(where)) return { arcs: [role === "vtol" ? "rear" : "front"], turns: "feet" };
  if (where === "LA" || where === "RA") return { arcs: ["front", where === "LA" ? "left" : "right"], turns: "feet" };
  return { arcs: ["front"], turns: "feet" };
}

/**
 * The arcs a weapon may fire into, read from p. 105 and p. 106.
 * - A 'Mech's torso, head and leg weapons fire forward; an arm weapon forward and into its own side; a rear-mounted
 *   weapon only rearward. The upper body turns with a torso twist, the legs never do.
 * - Flipped arms fire their weapons rearward instead of their usual arcs (p. 106).
 * - A vehicle's front, side and rear weapons fire into that arc alone; a turret fires forward along the turret.
 * - Infantry has no facing, and fires all round (p. 49).
 * Our reading: a weapon kept on a board saved before locations were kept fires forward and to both sides, as the board
 * allowed before; a vehicle's arcs use the same 60/120 degree lines as a 'Mech's.
 */
export function weaponArcs(
  shooter: Pick<BoardUnit, "role" | "armsFlipped"> & { body?: BoardUnit["body"] },
  weapon: WeaponPlace,
): { arcs: readonly ShotArc[]; turns: "torso" | "feet" | "turret" | "none" } {
  if (shooter.role === "infantry") return { arcs: ["front", "left", "right", "rear"], turns: "none" };
  const where = weapon.location;
  if (shooter.role === "mech") {
    if (where === undefined) return { arcs: ["front", "left", "right"], turns: "torso" };
    // A hexapod's leg weapons (data/hexapod.ts, rule O): the front legs fire forward, the rear legs rearward, the middle legs as marked.
    if (shooter.body === "hexapod") {
      if (where === "FLL" || where === "FRL") return { arcs: ["front"], turns: "feet" };
      if (where === "RLL" || where === "RRL") return { arcs: ["rear"], turns: "feet" };
    }
    const legs = LEGS.has(where);
    if (weapon.rear === true) return { arcs: ["rear"], turns: legs ? "feet" : "torso" };
    if (where === "LA" || where === "RA") {
      if (shooter.armsFlipped === true) return { arcs: ["rear"], turns: "torso" };
      return { arcs: ["front", where === "LA" ? "left" : "right"], turns: "torso" };
    }
    return { arcs: ["front"], turns: legs ? "feet" : "torso" };
  }
  if (where !== undefined && MECH_PLACES.has(where)) return vehicleModeArcs(shooter.role, weapon, where);
  switch ((where ?? "").toLowerCase()) {
    case "f":
    case "front":
      return { arcs: ["front"], turns: "feet" };
    case "l":
    case "left":
      return { arcs: ["left"], turns: "feet" };
    case "r":
    case "right":
      return { arcs: ["right"], turns: "feet" };
    case "b":
    case "rear":
      return { arcs: ["rear"], turns: "feet" };
    case "t":
    case "t2":
    case "ch":
    case "turret":
      return { arcs: ["front"], turns: "turret" };
    default:
      return { arcs: ["front", "left", "right"], turns: "feet" };
  }
}

/** Whether a weapon on the shooter can fire at a hex: the hex lies in one of the weapon's arcs. */
export function weaponCovers(shooter: BoardUnit, weapon: WeaponPlace, to: HexCoord): boolean {
  const { arcs, turns } = weaponArcs(shooter, weapon);
  if (turns === "none") return true;
  const facing =
    turns === "turret" ? (shooter.turret ?? shooter.facing) : turns === "torso" ? shooter.facing + (shooter.twist ?? 0) : shooter.facing;
  return arcs.includes(firingArcOf({ column: shooter.column, row: shooter.row, facing }, to));
}
