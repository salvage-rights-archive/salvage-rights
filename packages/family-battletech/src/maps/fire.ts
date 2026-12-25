/**
 * Firing on the map board.
 *
 * A shot needs a target on the other side, a weapon that reaches that far and whose firing arc covers the target
 * (pp. 105-106), a clear line of sight, and a shooter that has not fired this turn. The weapon's own range bands decide
 * the reach. The to-hit number is the Attack Modifiers Table (pp. 117-118) in GATOR order (p. 106): Gunnery, the
 * attacker's movement, the target's movement, other modifiers (woods, partial cover, prone, immobile, heat, minimum
 * range) and the range.
 *
 * A hit is resolved on the side of the target the shot strikes (p. 119). A single weapon puts its whole damage on one
 * hit location; a missile launcher rolls a fresh 2D6 on the Cluster Hits Table (p. 116), a Streak launcher hits with
 * every missile (p. 138), and the damage arrives in the launcher's own Damage Value groupings (pp. 303-304), each on a
 * hit location of its own (p. 120).
 *
 * The range is counted in hexes, the way a map counts them. The line of sight (pp. 99-102) runs between the two hex
 * middles and reads the levels it crosses: each unit's eyes stand at its hex's level plus its height, and a hill, a
 * building, woods or water on the way intervenes when it is as high as both units, or stands next to one of them and is
 * as high as that one. A hill or building that intervenes blocks the line, and so do three woods; a hex one level above
 * a standing 'Mech's ground next to it on the line gives partial cover.
 */
import { hexAt, type HexCoord, type MapFile } from "./format";
import { armlessBody, isImmobile, mechRules, onMechSheet, type BoardUnit } from "./units";
import { flyingMode, strikeOnSheet } from "./modes";
import { bestWeapon, type BoardWeapon } from "./weapons";
import { NO_RULES, bracketAt, clusterFor, damageFor, groundAt, reachOf, toHitParts, weaponBarredBy, type PlayRules, type RangeBracket } from "./play-options";
import { rollDice } from "@salvage-rights/shared";
import { TW_CLUSTER_PAGE, clusterHits } from "../data/tw-tables";
import {
  TW_ATTACKER_MOVEMENT,
  TW_RANGE_MODIFIER,
  TW_TARGET_STATE,
  TW_TERRAIN_MODIFIER,
  heatModifier,
  minimumRangeModifier,
  targetMovementModifier,
} from "../data/tw-attack-modifiers";
import { narrowHullOf } from "../data/narrow-hull";
import { arcLabel, attackDirection, vehicleAttackDirection, weaponCovers } from "./arcs";
import { armModifier, hitsOn, locationGone, mountLost } from "./critical";
import { armourLeft, groupings, isOut, strike } from "./damage";
import { hitByPlatoon, hitPlatoon } from "./infantry";
import { affects, plantsPlatoon, platoonVolley, platoonWeaponProblem } from "./platoon-fire";
import { levelOf, moveMode, waterMotive } from "./move";
import { pilotGunnery } from "./pilot";
import { TURRET_CITE, inTurret, turretSights, type TurretSight } from "./extendable-turret";
import { stabilizerHit, strikeVehicle, vehicleFireModifier, vehicleFireProblem, vehicleWeaponWorks } from "./vehicles";

export { armourLeft, isOut } from "./damage";

/** The ground of a hex with the rules in force, or null off the map or with no map. */
const groundOf = (map: MapFile | undefined, place: HexCoord, rules: PlayRules) => (map === undefined ? null : (groundAt(map, place.column, place.row, rules)?.rule ?? null));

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

/**
 * Whether a line between two hexes is clear, and what stops it when it is not. A clear line counts the woods that
 * intervene, and says `cover` when a hex next to the target on the line stands one level above the target's ground
 * (p. 102); `sightFor` decides whether the target takes it.
 */
export type LineOfSight = { clear: true; woods: number; cover?: true } | { clear: false; blocker: HexCoord; why: string };

/** Where a unit's eyes stand for line of sight (pp. 99-100), and whether it is under water (p. 102). */
export interface Eyes {
  level: number;
  under: boolean;
}

/** The depth of a water hex below its surface. Our reading: the board's plain water is deep, Depth 2. */
const SIGHT_DEPTH: Partial<Record<string, number>> = { "depth-1": 1, "depth-2": 2, water: 2 };

/**
 * A unit's eyes (pp. 99, 102): a standing 'Mech 2 levels above the level it stands at, a prone 'Mech 1, a vehicle,
 * infantry or a ProtoMech 1, and a hexapod 1 (data/hexapod.ts, rule A). A 'Mech in water stands on the bottom; a
 * hovercraft or a vessel rides the surface. Our reading: the board keeps no flight elevation, so a VTOL is taken at
 * Elevation 1, 2 levels above its hex. A unit whose eyes are no higher than the water's surface is under water. `lift`
 * adds levels (a raised extendable turret adds 1).
 */
export function eyesOf(map: MapFile, unit: Pick<BoardUnit, "column" | "row" | "role" | "vehicle"> & Partial<Pick<BoardUnit, "body" | "prone">>, lift = 0): Eyes {
  const hex = hexAt(map, unit.column, unit.row);
  const surface = hex?.elevation ?? 0;
  const rides = waterMotive(unit) === "surface" || waterMotive(unit) === "naval" || flyingMode(unit);
  const base = rides ? surface : levelOf(map, unit);
  const height = flyingMode(unit) ? 2 : unit.role !== "mech" ? 1 : unit.body === "hexapod" || unit.prone === true ? 1 : 2;
  const wet = (SIGHT_DEPTH[hex?.terrain ?? ""] ?? 0) > 0;
  return { level: base + height + lift, under: wet && !rides && base + height <= surface };
}

/** The hex as cube axes, for a line between two hexes. */
function cubeOf(place: HexCoord): [number, number, number] {
  const { q, r } = axial(place);
  return [q, -q - r, r];
}

/** The nearest hex to a point given in cube axes. */
function roundCube(x: number, y: number, z: number): HexCoord {
  let rx = Math.round(x);
  const ry = Math.round(y);
  let rz = Math.round(z);
  const dx = Math.abs(rx - x);
  const dy = Math.abs(ry - y);
  const dz = Math.abs(rz - z);
  if (dx > dy && dx > dz) rx = -ry - rz;
  else if (dy <= dz) rz = -rx - ry;
  return { column: rx, row: rz + (rx - (Math.abs(rx) % 2)) / 2 };
}

/**
 * The hexes a line between two hex middles passes through, ends left out, in order from `from`. `side` nudges the line a
 * hair to one side, so a line that runs exactly along a hexside gives the hexes on that side.
 */
function lineHexes(from: HexCoord, to: HexCoord, side: 1 | -1): HexCoord[] {
  const a = cubeOf(from);
  const b = cubeOf(to);
  const nudge: [number, number, number] = [1e-6 * side, 2e-6 * side, -3e-6 * side];
  const n = hexDistance(from, to);
  const out: HexCoord[] = [];
  for (let step = 1; step < n; step += 1) {
    const t = step / n;
    out.push(roundCube(a[0] + nudge[0] + (b[0] - a[0]) * t, a[1] + nudge[1] + (b[1] - a[1]) * t, a[2] + nudge[2] + (b[2] - a[2]) * t));
  }
  return out;
}

const spot = (place: HexCoord): string => `column ${String(place.column)}, row ${String(place.row)}`;

/** Reads one line of hexes with the units' eyes (p. 100). */
function traceLine(map: MapFile, path: HexCoord[], from: HexCoord, to: HexCoord, eyes: { from: Eyes; to: Eyes }, rules: PlayRules): LineOfSight {
  const shooter = eyes.from.level;
  const target = eyes.to.level;
  const bothUnder = eyes.from.under && eyes.to.under;
  const targetGround = levelOf(map, to);
  let woods = 0;
  let cover = false;
  for (const place of path) {
    const held = groundAt(map, place.column, place.row, rules);
    const hex = hexAt(map, place.column, place.row);
    if (held === null || hex === null) return { clear: false, blocker: place, why: "The line of sight runs off the map." };
    const nextToShooter = hexDistance(place, from) === 1;
    const nextToTarget = hexDistance(place, to) === 1;
    // Intervening (p. 100): as high as both units, or next to one and as high as that one.
    const intervenes = (top: number): boolean => (top >= shooter && top >= target) || (nextToShooter && top >= shooter) || (nextToTarget && top >= target);
    const kind = held.kind;
    const rule = held.rule;
    const depth = SIGHT_DEPTH[kind] ?? 0;
    const ground = hex.elevation - depth;
    // Our reading: a building hex's elevation is the level of its roof, at least 1; a cliff is a face of rock as high as
    // its elevation, at least 2; a cave's roof, and any ground the rules in force make a wall, always block.
    const wall = kind === "building" ? Math.max(hex.elevation, 1) : kind === "cliff" ? Math.max(hex.elevation, 2) : null;
    if (wall === null && rule.cover >= 2) return { clear: false, blocker: place, why: `${rule.label} at ${spot(place)} blocks the line of sight.` };
    if (wall !== null && intervenes(wall)) {
      return { clear: false, blocker: place, why: `${rule.label} at ${spot(place)} rises to level ${String(wall)} and blocks the line of sight (p. 100).` };
    }
    if (wall === null && intervenes(ground)) {
      return { clear: false, blocker: place, why: `The ground at ${spot(place)}, level ${String(ground)}, stands in the way and blocks the line of sight (p. 100).` };
    }
    // Water intervenes at its surface, and blocks unless both units are under water (p. 100).
    if (depth > 0 && !bothUnder && intervenes(hex.elevation)) {
      return { clear: false, blocker: place, why: `The water at ${spot(place)} blocks the line of sight (p. 100).` };
    }
    // Woods stand 2 levels above their ground; three that intervene block the line (p. 100).
    if (isWoods(rule.label) && intervenes(hex.elevation + 2)) {
      woods += 1;
      if (woods >= 3) return { clear: false, blocker: place, why: "Three hexes of woods on the way block the line of sight (p. 100)." };
    }
    // Partial cover (p. 102): a hill or building next to the target, one level above its ground; not woods, a bridge or water.
    const shield = wall ?? (depth > 0 || kind === "bridge" ? null : hex.elevation);
    if (nextToTarget && shield === targetGround + 1) cover = true;
  }
  return cover ? { clear: true, woods, cover: true } : { clear: true, woods };
}

/**
 * The line of sight between two hexes (pp. 99-102) with the units' eyes; without them, two standing 'Mechs. Adjacent
 * units always see each other unless one is under water and the other is not. A unit under water sees and is seen
 * only by another under water. When the line runs exactly along hexsides, the target's player picks the side (p. 99).
 * Our reading: the board picks for them the side that shelters the target most: blocked if either side is, else the
 * side with more woods and cover.
 */
export function lineOfSight(map: MapFile, from: HexCoord, to: HexCoord, rules: PlayRules = NO_RULES, eyes?: { from: Eyes; to: Eyes }): LineOfSight {
  const seen = eyes ?? { from: eyesOf(map, { ...from, role: "mech" }), to: eyesOf(map, { ...to, role: "mech" }) };
  if (seen.from.under !== seen.to.under) {
    const who = seen.from.under ? "The attacker" : "The target";
    return { clear: false, blocker: seen.from.under ? from : to, why: `${who} is under water, and nothing above the surface sees it or is seen from it (p. 102).` };
  }
  if (hexDistance(from, to) <= 1) return { clear: true, woods: 0 };
  const left = lineHexes(from, to, 1);
  const right = lineHexes(from, to, -1);
  const one = traceLine(map, left, from, to, seen, rules);
  if (left.every((place, at) => place.column === right[at]?.column && place.row === right[at]?.row)) return one;
  const other = traceLine(map, right, from, to, seen, rules);
  if (!one.clear) return one;
  if (!other.clear) return other;
  const weight = (line: { woods: number; cover?: true }): number => line.woods + (line.cover === true ? 1 : 0);
  return weight(other) > weight(one) ? other : one;
}

/** True for the board's woods. Our reading: the board's one kind of woods is light woods. */
const isWoods = (label: string): boolean => /woods/i.test(label);

/** True when the target can take partial cover from terrain (p. 102): a standing 'Mech, not a hexapod (data/hexapod.ts, rule A). */
const takesCover = (target: BoardUnit): boolean => target.role === "mech" && target.prone !== true && target.body !== "hexapod";

/**
 * How a shot sees its target: the plain line of sight, or, when that is blocked, the first way that is clear with a raised
 * extendable turret one level up at either end (maps/extendable-turret.ts). The line keeps `cover` only when the target
 * takes it: a standing 'Mech, and an attacker whose eyes are no higher than the target's, since firing downhill negates
 * it (p. 102).
 */
export function sightFor(map: MapFile, shooter: BoardUnit, target: BoardUnit, rules: PlayRules = NO_RULES): { seen: LineOfSight; turret: TurretSight | null } {
  const mine = eyesOf(map, shooter);
  const theirs = eyesOf(map, target);
  const plain = lineOfSight(map, shooter, target, rules, { from: mine, to: theirs });
  if (plain.clear) {
    const cover = plain.cover === true && takesCover(target) && mine.level <= theirs.level;
    return { seen: cover ? plain : { clear: true, woods: plain.woods }, turret: null };
  }
  for (const way of turretSights(shooter, target)) {
    const seen = lineOfSight(map, shooter, target, rules, { from: { ...mine, level: mine.level + way.shooterLift }, to: { ...theirs, level: theirs.level + way.targetLift } });
    if (seen.clear) return { seen: { clear: true, woods: seen.woods }, turret: way };
  }
  return { seen: plain, turret: null };
}

/**
 * The weapons this shot may use: only the shooter's turret weapons, when it sees its target over that turret alone (rule
 * D), and only those that can hurt the target. Our reading: a platoon keeps its field gun for armored targets while its
 * own weapons reach another platoon, since a gun takes a tenth of its damage in troopers.
 */
const shotFilter =
  (shooter: BoardUnit, target: BoardUnit, range: number, sight: TurretSight | null): ((weapon: BoardWeapon) => boolean) =>
  (weapon) => {
    if (sight?.turretWeaponsOnly === true && !inTurret(shooter, weapon)) return false;
    if (weapon.crew !== undefined && target.troopers !== undefined && (shooter.weapons ?? []).some((own) => own.troops !== undefined && own.long >= range && weaponWorks(shooter, own))) return false;
    return affects(weapon, target);
  };

/** A prone hexapod in a higher level than its attacker counts as in partial cover (data/hexapod.ts, rule M): +1, and a leg hit strikes the terrain. */
export function hexapodProneCover(map: MapFile | undefined, shooter: Pick<BoardUnit, "column" | "row">, target: Pick<BoardUnit, "column" | "row" | "prone" | "body">): number {
  if (map === undefined || target.body !== "hexapod" || target.prone !== true) return 0;
  return levelOf(map, target) > levelOf(map, shooter) ? TW_TERRAIN_MODIFIER.partialCover : 0;
}

/**
 * The partial cover modifier for the ground a target stands on (p. 107): +1 for a standing 'Mech in Depth 1 water, from
 * any attacker. Cover from a hill or building beside the target comes from the line of sight (`sightFor`).
 */
export function partialCoverOf(ground: { label: string } | null, target?: Pick<BoardUnit, "role" | "prone"> & { body?: BoardUnit["body"] }): number {
  if (target !== undefined && (target.role !== "mech" || target.prone === true)) return 0;
  // A hexapod is 1 level tall and never takes partial cover from terrain (data/hexapod.ts, rule A); rule M is in hexapodProneCover.
  if (target?.body === "hexapod") return 0;
  return ground !== null && /partial cover|depth 1|shallow water/i.test(ground.label) ? TW_TERRAIN_MODIFIER.partialCover : 0;
}

const inArm = (weapon: BoardWeapon): boolean => weapon.location === "LA" || weapon.location === "RA";

/**
 * True when a weapon can still fire: on a 'Mech, not knocked out by a critical hit (p. 128) nor in a destroyed location;
 * on a vehicle, not destroyed, jammed or stopped by an engine hit (p. 195).
 */
export function weaponWorks(unit: BoardUnit, weapon: BoardWeapon): boolean {
  if (unit.troopers !== undefined) return platoonWeaponProblem(unit, weapon) === null;
  if (unit.vehicle !== undefined && !onMechSheet(unit)) return vehicleWeaponWorks(unit, weapon);
  // A shoulder locked by an overhead swing stops its arm's weapons, and arms used up or at work on it fire nothing (maps/clubbing.ts).
  if (inArm(weapon) && (unit.frozen === weapon.location || unit.arms === "spent" || unit.arms === "thawing")) return false;
  if (weapon.mounts !== undefined && weapon.mounts.length > 0 && unit.slots !== undefined) return weapon.mounts.some((mount) => !mountLost(unit, mount));
  return weapon.location === undefined || unit.locations === undefined || !locationGone(unit, weapon.location);
}

/** The weapon a shooter would use at this distance against this target, or null when none reaches and covers it. The rules in force may lengthen a reach or bar a weapon. */
export function weaponAt(unit: BoardUnit, distance: number, target?: HexCoord, rules: PlayRules = NO_RULES, only?: (weapon: BoardWeapon) => boolean): BoardWeapon | null {
  return bestWeapon(unit.weapons ?? [], distance, (weapon) => weaponWorks(unit, weapon) && (only === undefined || only(weapon)) && (target === undefined || weaponCovers(unit, weapon, target)), rules, unit);
}

/** Why the unit cannot fire at all now, or null (pp. 41, 128, 160, 194-195). */
export function fireProblem(unit: BoardUnit): string | null {
  if (unit.shutdown === true) return `${unit.name} is shut down and cannot fire (p. 160).`;
  if (unit.unconscious === true) return `The warrior of ${unit.name} is unconscious, so it cannot fire (p. 41).`;
  if (mechRules(unit) && hitsOn(unit, "sensors") >= 2) return `${unit.name} has lost both sensors and cannot fire (p. 128).`;
  return vehicleFireProblem(unit);
}

/** Why a shot cannot be taken, in a sentence, or null when it can. The rules in force may lengthen a weapon's reach or bar a weapon. */
export function shotProblem(map: MapFile, _units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit, rules: PlayRules = NO_RULES): string | null {
  if (shooter.side === target.side) return `${target.name} is on your own side.`;
  if (isOut(shooter)) return `${shooter.name} is out of the fight and cannot fire.`;
  if (isOut(target)) return `${target.name} is already out of the fight.`;
  if (shooter.fired === true) return `${shooter.name} has fired this turn.`;
  const stopped = fireProblem(shooter);
  if (stopped !== null) return stopped;
  const weapons = (shooter.weapons ?? []).filter((weapon) => weaponWorks(shooter, weapon));
  const idle = (shooter.weapons ?? []).map((weapon) => platoonWeaponProblem(shooter, weapon)).find((why) => why !== null);
  if (weapons.length === 0 && idle !== undefined && idle !== null) return idle;
  if (weapons.length === 0 && (shooter.weapons ?? []).length > 0) return `Every weapon on ${shooter.name} is out of action.`;
  if (weapons.length === 0 && shooter.troopers !== undefined) return `${shooter.name} has no weapon on the board. Place it again from your library, or give it a weapon there.`;
  if (weapons.length === 0) return `${shooter.name} carries no weapon the board can read.`;
  if (!weapons.some((weapon) => affects(weapon, target))) return `The weapons of ${shooter.name} are Non-Penetrating, and affect only conventional infantry (p. 215).`;
  const range = hexDistance(shooter, target);
  if (bestWeapon(weapons, range, () => true, rules, shooter) === null) {
    const barred = weapons.map((weapon) => (bracketAt(weapon, range, rules, shooter) === null ? null : weaponBarredBy(weapon, shooter, rules))).find((why) => why !== null);
    if (barred !== undefined && barred !== null) return barred;
    const reach = Math.max(...weapons.map((weapon) => reachOf(weapon, rules, shooter)));
    return `${target.name} is ${String(range)} hexes away. The longest weapon on ${shooter.name} reaches ${String(reach)} hexes.`;
  }
  const sight = sightFor(map, shooter, target, rules);
  if (!sight.seen.clear) return sight.seen.why;
  if (weaponAt(shooter, range, target, rules, shotFilter(shooter, target, range, sight.turret)) === null) {
    if (sight.turret?.turretWeaponsOnly === true) return `Only the raised turret of ${shooter.name} sees ${target.name}, and no turret weapon reaches it in its arc (${TURRET_CITE}, rule D).`;
    return `${target.name} lies outside the firing arc of every weapon on ${shooter.name} that reaches it (pp. 105-106).`;
  }
  return null;
}

/** The targets a unit may fire at now, so the page can outline them. */
export function shotsOpen(map: MapFile, units: readonly BoardUnit[], shooter: BoardUnit, rules: PlayRules = NO_RULES): BoardUnit[] {
  return units.filter((unit) => shotProblem(map, units, shooter, unit, rules) === null);
}

/** How the shot leaves the target: its armour or troopers left, or that it is out. */
function endLine(target: BoardUnit, after: BoardUnit): string {
  if (isOut(after)) return `${target.name} is out of the fight.`;
  return after.troopers !== undefined ? `${target.name} has ${String(after.troopers.left)} troopers left.` : `${target.name} has ${String(armourLeft(after))} armour left.`;
}

/** The mark on the shooter that it has fired this turn, and the heat it built (p. 159). */
const spentShot = (units: readonly BoardUnit[], shooter: BoardUnit, heat: number, weapon: BoardWeapon): BoardUnit[] =>
  units.map((unit) =>
    unit.column === shooter.column && unit.row === shooter.row ? { ...unit, fired: true, heatBuilt: (unit.heatBuilt ?? 0) + heat, ...(inArm(weapon) && unit.role === "mech" ? { arms: "fired" as const } : {}), ...(plantsPlatoon(weapon) ? { planted: true as const } : {}) } : unit,
  );

/** One term of the to-hit number, with its page: a Total Warfare page number, or a rule's own cite in words. */
interface Term {
  label: string;
  value: number;
  page: number;
  cite?: string;
}

/** Where a term's figure comes from, as the shot's line writes it. */
const termCite = (term: Term): string => term.cite ?? `p. ${String(term.page)}`;

/** The bracket a shot falls in; a shot past every bracket is read at long range, which the board never fires. */
const bracketOf = (weapon: BoardWeapon, range: number, rules: PlayRules, shooter: BoardUnit): RangeBracket =>
  bracketAt(weapon, range, rules, shooter) ?? { id: "long", label: "long", upTo: weapon.long, modifier: TW_RANGE_MODIFIER.long, cite: "p. 118" };

/**
 * The terms of the to-hit number for this weapon at this target, in GATOR order (p. 106). Zero terms are left out but for
 * range. The rules in force add their own parts with the other modifiers, and may add range brackets past long range.
 */
export function toHitTerms(
  shooter: BoardUnit,
  target: BoardUnit,
  weapon: BoardWeapon,
  range: number,
  woodsBetween: number,
  map?: MapFile,
  rules: PlayRules = NO_RULES,
  turretOnly = false,
  hill = false,
): { gunnery: number; terms: Term[] } {
  const terms: Term[] = [];
  // A: the attacker's movement mode, not its MP or hexes (p. 106); none for infantry. Prone +2, not for a quad (p. 117).
  if (shooter.role !== "infantry") {
    const mode = moveMode(shooter);
    if (mode !== "stationary") terms.push({ label: mode, value: TW_ATTACKER_MOVEMENT[mode], page: 117 });
    // A stabilizer hit in the weapon's location doubles the attacker movement modifier (p. 195).
    if (mode !== "stationary" && stabilizerHit(shooter, weapon)) terms.push({ label: "stabilizer hit doubles it", value: TW_ATTACKER_MOVEMENT[mode], page: 195 });
    if (shooter.prone === true && !armlessBody(shooter.body)) terms.push({ label: "prone", value: TW_ATTACKER_MOVEMENT.prone, page: 117 });
  }
  // T: the hexes the target moved this turn, not its MP (p. 107), +1 more if it jumped (p. 117).
  const moved = targetMovementModifier(target.hexes ?? 0);
  if (moved !== 0) terms.push({ label: `target moved ${String(target.hexes ?? 0)} hexes`, value: moved, page: 117 });
  if (target.jumped === true) terms.push({ label: "target jumped", value: TW_TARGET_STATE.jumpedOrAirborne, page: 117 });
  // O: woods between and in the target's hex, partial cover, a prone or immobile target, heat, minimum range.
  if (woodsBetween > 0) terms.push({ label: `${String(woodsBetween)} woods between`, value: woodsBetween * TW_TERRAIN_MODIFIER.lightWoods, page: 117 });
  const ground = groundOf(map, target, rules);
  if (ground !== null && isWoods(ground.label)) terms.push({ label: "woods", value: TW_TERRAIN_MODIFIER.lightWoods, page: 117 });
  const cover = partialCoverOf(ground, target) || hexapodProneCover(map, shooter, target);
  if (cover !== 0) terms.push({ label: target.body === "hexapod" && target.prone === true ? "partial cover, prone above the attacker (6 Legged mechs, rule M)" : "partial cover", value: cover, page: 117 });
  // A hill or building one level above the target's ground, next to it on the line (p. 102).
  else if (hill) terms.push({ label: "partial cover, higher ground in front", value: TW_TERRAIN_MODIFIER.partialCover, page: 102 });
  // Only the target's raised turret is seen: partial cover (data/extendable-turret.ts, rule E).
  else if (turretOnly) terms.push({ label: "partial cover, only the raised turret seen", value: TW_TERRAIN_MODIFIER.partialCover, page: 0, cite: `${TURRET_CITE}, rule E` });
  if (target.prone === true) terms.push({ label: range <= 1 ? "prone target, adjacent" : "prone target", value: range <= 1 ? -2 : 1, page: 117 });
  if (isImmobile(target)) terms.push({ label: "immobile target", value: TW_TARGET_STATE.immobile, page: 117 });
  // A fan-made Narrow Hull: harder to hit from the front and the rear (data/narrow-hull.ts).
  const hull = narrowHullOf(target.hull);
  const arc = hull === undefined ? undefined : attackDirection(target, shooter);
  const slim = hull === undefined ? 0 : arc === "front" || arc === "rear" ? hull.frontRear : hull.side;
  if (slim !== 0 && arc !== undefined) terms.push({ label: `narrow hull, ${arcLabel(arc)}`, value: slim, page: 0, cite: "Narrow Hulls, Solaris7" });
  const heat = heatModifier(shooter.heat ?? 0);
  if (heat !== 0) terms.push({ label: `heat ${String(shooter.heat ?? 0)}`, value: heat, page: 118 });
  // Damage to the shooter: a sensor hit (+2, p. 128), arm actuators for an arm weapon (pp. 127-128), a vehicle's crew and sensors (pp. 195-198).
  if (mechRules(shooter) && hitsOn(shooter, "sensors") === 1) terms.push({ label: "sensor hit", value: 2, page: 128 });
  const arm = mechRules(shooter) ? armModifier(shooter, weapon.location) : 0;
  if (arm !== 0) terms.push({ label: arm === 4 ? "shoulder hit" : "arm actuators hit", value: arm, page: 128 });
  const crew = shooter.vehicle === undefined ? 0 : vehicleFireModifier(shooter.vehicle);
  if (crew !== 0) terms.push({ label: "crew and sensor hits", value: crew, page: 195 });
  if ((weapon.minimum ?? 0) > 0 && range <= (weapon.minimum ?? 0)) {
    terms.push({ label: `minimum range ${String(weapon.minimum ?? 0)}`, value: minimumRangeModifier(weapon.minimum ?? 0, range), page: 118 });
  }
  // What the rules in force add (recoil in low gravity, for one), each part with its own cite.
  const bracket = bracketOf(weapon, range, rules, shooter);
  for (const part of toHitParts({ shooter, target, weapon, bracket, distance: range, targetGround: ground }, rules)) {
    if (part.value !== 0) terms.push({ label: part.label, value: part.value, page: 0, cite: part.cite ?? "optional rule" });
  }
  // R: the range bracket: short, medium or long (p. 118), or one a rule adds past long range.
  terms.push({ label: `${bracket.label} range`, value: bracket.modifier, page: 118, ...(bracket.cite === "p. 118" ? {} : { cite: bracket.cite }) });
  return { gunnery: pilotGunnery(shooter), terms };
}

export interface Shot {
  units: BoardUnit[];
  /** The seed after the dice, so the next roll differs. */
  seed: number;
  /** The sentence the page reads out. */
  line: string;
}

/**
 * Fires the shooter's best weapon that reaches and covers the target. The caller checks `shotProblem` first.
 */
export function shoot(units: readonly BoardUnit[], shooter: BoardUnit, target: BoardUnit, seed: number, map?: MapFile, rules: PlayRules = NO_RULES): Shot {
  const range = hexDistance(shooter, target);
  const sight = map === undefined ? { seen: { clear: true as const, woods: 0 }, turret: null } : sightFor(map, shooter, target, rules);
  const weapon = weaponAt(shooter, range, target, rules, shotFilter(shooter, target, range, sight.turret));
  if (weapon === null) return { units: [...units], seed, line: `${shooter.name} has no weapon that reaches ${target.name} in its arc.` };
  const bracket = bracketOf(weapon, range, rules, shooter);
  // A hexapod takes the vehicle diagram (data/hexapod.ts, rule D).
  const direction = target.body === "hexapod" || (target.vehicle !== undefined && (!onMechSheet(target) || flyingMode(target))) ? vehicleAttackDirection(target, shooter) : attackDirection(target, shooter);
  const over = sight.turret === null ? "" : sight.turret.turretWeaponsOnly && sight.turret.targetTurretOnly ? ", turret to turret" : sight.turret.turretWeaponsOnly ? ", over its raised turret" : ", only its raised turret seen";
  const where = `${bracket.label} range, ${String(range)} hexes, ${arcLabel(direction)}${over}`;
  // A rack the table prints no column for stops the shot with a sentence, rather than a guess at the missiles that land.
  if (weapon.missiles !== undefined && weapon.streak !== true && clusterHits(7, weapon.missiles) === null) {
    return {
      units: [...units],
      seed,
      line: `${weapon.name} carries ${String(weapon.missiles)} tubes, and the Cluster Hits Table prints no column for that rack (p. ${String(TW_CLUSTER_PAGE)}). It prints 2 to 30, and 40.`,
    };
  }

  const seen = sight.seen;
  const turretOnly = sight.turret?.targetTurretOnly === true;
  const hill = seen.clear && seen.cover === true;
  const { gunnery, terms } = toHitTerms(shooter, target, weapon, range, seen.clear ? seen.woods : 0, map, rules, turretOnly, hill);
  const number = gunnery + terms.reduce((sum, term) => sum + term.value, 0);
  const attack = `Gunnery ${String(gunnery)}${terms.map((term) => ` ${term.value < 0 ? "-" : "+"} ${term.label} ${String(Math.abs(term.value))} (${termCite(term)})`).join("")} = ${String(number)}`;
  // Over 12 the shot misses without a roll, and the player may hold it (p. 106). The board holds it.
  if (number > 12) {
    return { units: [...units], seed, line: `${shooter.name} holds its ${weapon.name}: ${attack}, more than 12, so the shot cannot hit (p. 106).` };
  }
  const roll = rollDice(seed);
  const landed = number <= 2 || roll.total >= number;
  const heat = weapon.heat ?? 0;
  const facts = { shooter, target, weapon, bracket, distance: range, targetGround: groundOf(map, target, rules) };
  if (!landed) {
    // A Streak launcher that fails to lock does not fire, and builds no heat (p. 138).
    const built = weapon.streak === true ? 0 : heat;
    return {
      units: spentShot(units, shooter, built, weapon),
      seed: roll.seed,
      line: `${shooter.name} fires its ${weapon.name} at ${target.name} (${where}): ${attack}; rolled ${String(roll.total)}, a miss.${weapon.streak === true ? " The Streak does not lock on, so it does not fire (p. 138)." : ""}`,
    };
  }

  // A platoon takes the weapon's whole damage as troopers (pp. 215-217). Our reading: a rule's damage change is for
  // armour, so the platoon table is read as printed.
  if (target.troopers !== undefined) {
    const ground = facts.targetGround;
    const clear = ground === null || (!isWoods(ground.label) && partialCoverOf(ground) === 0 && !/building/i.test(ground.label));
    const volley = weapon.troops === undefined ? null : platoonVolley(shooter, roll.seed);
    const hit = volley === null ? hitPlatoon(target, weapon, roll.seed, clear) : hitByPlatoon(target, volley.points, weapon.troops?.burst === true, volley.seed, clear);
    const after = units.map((unit) => (unit.column === target.column && unit.row === target.row ? hit.unit : unit));
    return {
      units: spentShot(after, shooter, heat, weapon),
      seed: hit.seed,
      line: `${shooter.name} fires its ${weapon.name} at ${target.name} (${where}): ${attack}; rolled ${String(roll.total)}, a hit. ${volley === null ? "" : `${volley.line} `}${hit.line} ${endLine(target, hit.unit)}`,
    };
  }

  // The damage: a fresh 2D6 on the Cluster Hits Table for a launcher (p. 116), all missiles for a Streak (p. 138), then
  // its groupings (pp. 303-304), each on its own hit location (p. 120). A single weapon hits one location whole.
  let next = roll.seed;
  let points: number;
  let clusterNote = "";
  if (weapon.troops !== undefined) {
    const volley = platoonVolley(shooter, next);
    next = volley.seed;
    points = volley.points;
    clusterNote = ` ${volley.line}`;
  } else if (weapon.missiles !== undefined) {
    let hits = weapon.missiles;
    if (weapon.streak !== true) {
      const cluster = rollDice(next);
      next = cluster.seed;
      // A rule with a table of its own for this salvo (the extreme-range missile table) answers first; the Cluster Hits Table is the plain game's.
      const own = clusterFor({ ...facts, missiles: weapon.missiles, roll: cluster.total }, rules);
      hits = own?.hits ?? clusterHits(cluster.total, weapon.missiles) ?? 0;
      clusterNote = ` Cluster roll ${String(cluster.total)}: ${String(hits)} of ${String(weapon.missiles)} missiles hit (${own?.cite ?? `p. ${String(TW_CLUSTER_PAGE)}`}).`;
    } else {
      clusterNote = ` All ${String(hits)} Streak missiles hit (p. 138).`;
    }
    points = hits * weapon.damage;
  } else {
    points = weapon.damage;
  }
  // A rule may change the damage of the hit; each change says so in the line.
  const changed = damageFor({ ...facts, points }, rules);
  const changeNote = changed.notes.map((note) => ` ${note}`).join("");
  // Our reading: a launcher whose grouping is not entered puts each missile on a location of its own.
  const groups = changed.points <= 0 ? [] : weapon.troops !== undefined ? groupings(changed.points, 2) : weapon.missiles !== undefined ? groupings(changed.points, weapon.group ?? weapon.damage) : [changed.points];
  const cover = hill || partialCoverOf(facts.targetGround, target) > 0 || (map !== undefined && hexapodProneCover(map, shooter, target) > 0);
  const struck =
    target.vehicle !== undefined && onMechSheet(target) ? strikeOnSheet(target, groups, direction, next, cover) : target.vehicle !== undefined ? strikeVehicle(target, groups, direction, next, { kind: map === undefined ? null : (hexAt(map, target.column, target.row)?.terrain ?? null), rules }) : strike(target, groups, direction, next, cover, turretOnly ? target.extTurret?.location : undefined);
  next = struck.seed;
  const after = units.map((unit) => (unit.column === target.column && unit.row === target.row ? struck.unit : unit));
  const total = groups.reduce((sum, group) => sum + group, 0);
  clusterNote += changeNote;
  return {
    units: spentShot(after, shooter, heat, weapon),
    seed: next,
    line: `${shooter.name} fires its ${weapon.name} at ${target.name} (${where}): ${attack}; rolled ${String(roll.total)}, a hit.${clusterNote} ${groups.length === 0 ? "No damage." : `${String(total)} points: ${struck.places.join("; ")}.`}${struck.notes.length === 0 ? "" : ` ${struck.notes.join(" ")}`} ${endLine(target, struck.unit)}`,
  };
}
