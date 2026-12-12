/**
 * The arcs a shot can strike, read from the 'Mech Attack Direction Diagram (Total Warfare p. 119).
 *
 * A 'Mech faces one hexside. A hex has six neighbours, and the board names every one of them:
 * - the hex the feet face, and the two hexes beside it in the same arc, are the front (three hexes);
 * - the hex directly behind the feet is the rear (one hex);
 * - the two hexes left over, at the rear corners, are the left and the right side (one hex each).
 *
 * The diagram draws its front band and its rear band and marks the boundary hexes "target's choice", so a table that
 * prefers it may call a rear-corner hex front or rear; the board gives each of the two to the side it lies on, so no
 * hex is left unnamed.
 *
 * The 'Mech Hit Location Table prints one column for the front and the rear together, so a rear shot reads the front
 * column. That means the arc changes the places a shot strikes only when it comes from a side.
 *
 * A torso twist turns the front arc one hexside to the left or the right (p. 98). A four-legged 'Mech cannot twist, and
 * neither can a prone one, so the board refuses the twist for a quad.
 */
import type { HexCoord } from "./format";
import { facingAngle, type BoardUnit } from "./units";

/** The arc a shot comes from, as the target sees it. */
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
  const raw = ((angle - facingAngle(facing)) % 360 + 540) % 360 - 180;
  return raw;
}

/**
 * The arc a shot from `from` strikes the target in, with the target's torso twist added to its facing. A twist of 1
 * turns the front arc to the right, and -1 to the left.
 */
export function arcOf(target: Pick<BoardUnit, "column" | "row" | "facing" | "twist">, from: HexCoord): ShotArc {
  const turn = turnFrom(bearingTo(target, from), target.facing + (target.twist ?? 0));
  const size = Math.abs(turn);
  if (size <= 60) return "front";
  if (size <= 120) return turn > 0 ? "right" : "left";
  return "rear";
}

/** The column of the 'Mech Hit Location Table an arc reads: the front and the rear share one column (p. 119). */
export const hitColumn = (arc: ShotArc): "front" | "left" | "right" => (arc === "rear" ? "front" : arc);

/** The word the board writes for an arc. */
export const arcLabel = (arc: ShotArc): string => (arc === "rear" ? "rear arc" : `${arc} arc`);
