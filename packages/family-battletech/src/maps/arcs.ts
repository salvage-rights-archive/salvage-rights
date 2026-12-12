/**
 * The arcs a shot can strike, read from the 'Mech Attack Direction Diagram (Total Warfare p. 119).
 *
 * A 'Mech faces one hexside, so the two hexes that share that side are in front of it, the two that share the side
 * behind it are behind it, and the hex to each hand is that side. The diagram's white hexes are the ones the target
 * chooses between, and the board gives them to the side they lean to.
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
