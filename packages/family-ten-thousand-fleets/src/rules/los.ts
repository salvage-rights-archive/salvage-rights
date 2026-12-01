// Line of sight, presented arcs and cover are one piece of geometry: where the two units stand, and which way the
// target is pointed. The rules deliberately leave this to the table — "the player chooses the arc" — so this module is
// an aid, not a new rule: it proposes the arc and the cover the printed rules would call, and the table may overrule
// it. The line is the hex supercover, so it cannot slip between two blocking hexes the way a naive pixel line can.
import { hexToPixel, type Hex } from "./hex";
import type { Arc } from "./types";

/** What the map knows about sight: whether a hex blocks it, and how much cover it gives. */
export interface SightMap {
  readonly blocks: (hex: Hex) => boolean;
  readonly cover: (hex: Hex) => number;
}

export interface SightResult {
  /** False when a hex between the two ends blocks the line. */
  readonly clear: boolean;
  /** The first blocking hex along the line, when there is one. */
  readonly blockedBy?: Hex;
  /** The cover the target's own hex gives. */
  readonly targetCover: number;
  /** Cover from hexes the line crosses, one point per covered hex, added to the target's own cover. */
  readonly crossingCover: number;
  /** The whole line, from the attacker's hex to the target's hex inclusive. */
  readonly line: readonly Hex[];
}

/** The highest cover modifier the rules allow, so a long line through woods cannot make a target unhittable. */
export const MAX_COVER = 6;

interface Cube {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const cubeOf = (hex: Hex): Cube => {
  const x = hex.col - (hex.row - (hex.row & 1)) / 2;
  const z = hex.row;
  return { x, y: -x - z, z };
};

const cubeRound = (x: number, y: number, z: number): Cube => {
  let rx = Math.round(x);
  let ry = Math.round(y);
  let rz = Math.round(z);
  const dx = Math.abs(rx - x);
  const dy = Math.abs(ry - y);
  const dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy > dz) ry = -rx - rz;
  else rz = -rx - ry;
  return { x: rx, y: ry, z: rz };
};

const hexOf = (cube: Cube): Hex => ({
  col: cube.x + (cube.z - (cube.z & 1)) / 2,
  row: cube.z,
});

/**
 * Every hex on the straight line between two hexes, inclusive. Cube interpolation, then rounding, then a
 * de-duplication pass: that is the hex supercover, and it is why a shot cannot thread a gap that is not there.
 */
export const hexLine = (from: Hex, to: Hex): readonly Hex[] => {
  const start = cubeOf(from);
  const end = cubeOf(to);
  const distance = Math.max(
    Math.abs(start.x - end.x),
    Math.abs(start.y - end.y),
    Math.abs(start.z - end.z),
  );
  if (distance === 0) return [from];
  const made: Hex[] = [];
  for (let step = 0; step <= distance; step += 1) {
    const t = step / distance;
    const rounded = cubeRound(
      start.x + (end.x - start.x) * t,
      start.y + (end.y - start.y) * t,
      start.z + (end.z - start.z) * t,
    );
    const hex = hexOf(rounded);
    const last = made[made.length - 1];
    if (last === undefined || last.col !== hex.col || last.row !== hex.row)
      made.push(hex);
  }
  return made;
};

/**
 * The sight line between two hexes. The ends never block themselves: a unit standing in woods can see out, even
 * though the table will usually say the woods hide it from the other side.
 */
export const lineOfSight = (
  from: Hex,
  to: Hex,
  map: SightMap,
): SightResult => {
  const line = hexLine(from, to);
  const inner = line.slice(1, -1);
  const blockedBy = inner.find((hex) => map.blocks(hex));
  const targetCover = map.cover(to);
  const crossingCover = inner.filter((hex) => map.cover(hex) > 0).length;
  return {
    clear: blockedBy === undefined,
    ...(blockedBy === undefined ? {} : { blockedBy }),
    targetCover,
    crossingCover,
    line,
  };
};

/**
 * The cover a shot actually gets: the target's own hex, plus one if the line crosses any covered hex at all. The
 * single point, rather than one per hex, keeps a long shot possible — seven woods between the two units would
 * otherwise make the target unhittable and the band table pointless. The cap is the table's own ceiling.
 */
export const sightCover = (sight: SightResult): number =>
  Math.min(MAX_COVER, sight.targetCover + (sight.crossingCover > 0 ? 1 : 0));

/**
 * The six hex directions, east first, in the order the board's neighbour table lists them. A unit's heading is an
 * index into this list; the angle is screen-space degrees, with north up and east at zero.
 */
export const HEADING_ANGLES: readonly number[] = [0, -60, -120, 180, 120, 60];

export const HEADING_LABELS: readonly string[] = [
  "East",
  "North-east",
  "North-west",
  "West",
  "South-west",
  "South-east",
];

export const normaliseHeading = (heading: number): number =>
  ((Math.round(heading) % 6) + 6) % 6;

export const headingAngle = (heading: number): number =>
  HEADING_ANGLES[normaliseHeading(heading)] ?? 0;

export const headingLabel = (heading: number): string =>
  HEADING_LABELS[normaliseHeading(heading)] ?? "East";

/** The heading that best describes a move, so a unit ends a move facing the way it went. */
export const headingFromStep = (from: Hex, to: Hex, current = 0): number => {
  const start = hexToPixel(from, 1);
  const end = hexToPixel(to, 1);
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) < 1e-9 && Math.abs(dy) < 1e-9) return normaliseHeading(current);
  const bearing = (Math.atan2(dy, dx) * 180) / Math.PI;
  let best = 0;
  let bestGap = Number.POSITIVE_INFINITY;
  HEADING_ANGLES.forEach((angle, index) => {
    const gap = Math.abs(((bearing - angle + 540) % 360) - 180);
    if (gap < bestGap) {
      bestGap = gap;
      best = index;
    }
  });
  return best;
};

/** The signed angle from the target's nose to the attacker, in degrees, -180 to 180. */
export const bearingFromHeading = (
  heading: number,
  from: Hex,
  to: Hex,
): number => {
  const start = hexToPixel(from, 1);
  const end = hexToPixel(to, 1);
  const bearing = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
  return ((bearing - headingAngle(heading) + 540) % 360) - 180;
};

/**
 * Which arc of the target an attack from `attacker` strikes, given the target's heading.
 *
 * A ground record carries three arcs, so the side band is 45°–135° off the nose and everything behind 135° is the
 * rear. A space record carries six: the same nose and tail bands, port and starboard for the flanks, and dorsal or
 * ventral when the attacker is two or more altitude bands above or below. The sign of the bearing decides
 * starboard (positive, the target's right) from port (negative).
 */
/**
 * The ground arc a bearing falls in: 45° either side of the nose is the front, out to 135° the side, the rest the rear.
 * One function so the map, the cockpit and the console cannot drift apart on where an arc begins.
 */
export const groundArcFor = (delta: number): Arc => {
  const gap = Math.abs(delta);
  if (gap <= 45) return "front";
  if (gap <= 135) return "side";
  return "rear";
};

export const presentArc = (
  heading: number,
  target: Hex,
  attacker: Hex,
  options: {
    readonly space?: boolean;
    /** The attacker's altitude minus the target's. */
    readonly altitudeDelta?: number;
  } = {},
): Arc => {
  const delta = bearingFromHeading(heading, target, attacker);
  const gap = Math.abs(delta);
  const space = options.space === true;
  const altitude = options.altitudeDelta ?? 0;
  if (space && Math.abs(altitude) >= 2)
    return altitude > 0 ? "dorsal" : "ventral";
  if (!space) return groundArcFor(delta);
  if (gap <= 45) return "fore";
  if (gap <= 135) return delta > 0 ? "starboard" : "port";
  return "aft";
};

/**
 * The arc to use: the geometry's proposal when the target carries that arc, otherwise the first arc it does carry.
 * A ground unit never presents a dorsal arc, so the fallback keeps the console honest instead of handing the
 * resolver an arc the record does not have.
 */
export const proposedArc = (
  heading: number,
  target: Hex,
  attacker: Hex,
  arcs: readonly Arc[],
  options: { readonly space?: boolean; readonly altitudeDelta?: number } = {},
): Arc => {
  const proposed = presentArc(heading, target, attacker, options);
  return arcs.includes(proposed) ? proposed : (arcs[0] ?? "front");
};
