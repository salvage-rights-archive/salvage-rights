/**
 * Damage on the map board.
 *
 * A 'Mech placed from its record carries its own armor and internal structure, location by location (p. 121). A hit is
 * read on the 'Mech Hit Location Table (p. 119) in the column of the attack direction, and the damage goes on that
 * location: its armor first (its rear armor when the shot comes from behind and the location is a torso), then its
 * internal structure (pp. 122-123, Damage Resolution). Damage a location cannot hold transfers to the next location
 * inward: an arm or a leg to the torso on its side, a side torso to the center torso (p. 123, Transferring Damage). A
 * destroyed side torso blows off the arm on its side (p. 121). The 'Mech is destroyed when its head or its center
 * torso is (p. 121, p. 123). A hit on a leg of a 'Mech with partial cover strikes the cover instead (p. 107).
 *
 * The board does not roll critical hits (p. 124), nor the piloting skill roll for 20 or more points in one phase (p. 60);
 * a sentence says so where a hit would call for one.
 *
 * A unit without armor by location (a vehicle, a platoon, a board kept before) takes damage on a single pool of armour:
 * our reading, as the board has not entered the vehicle and infantry damage tables (pp. 193, 212).
 */
import { hitLocation } from "../data/tw-tables";
import { hitColumn, type ShotArc } from "./arcs";
import { armourFor, damageOf, type BoardUnit, type LocationState } from "./units";
import { rollDice } from "@salvage-rights/shared";

/** The location code a table entry names, for this body: "Right Arm (Right Front Leg)" is RA on a biped, FRL on a quad. */
export function locationOf(entry: string, body: BoardUnit["body"]): string {
  const quad = body === "quad";
  if (/^Head/.test(entry)) return "HD";
  if (/^Center Torso/.test(entry)) return "CT";
  if (/^Left Torso/.test(entry)) return "LT";
  if (/^Right Torso/.test(entry)) return "RT";
  if (/^Left Arm/.test(entry)) return quad ? "FLL" : "LA";
  if (/^Right Arm/.test(entry)) return quad ? "FRL" : "RA";
  if (/^Left Leg/.test(entry)) return quad ? "RLL" : "LL";
  if (/^Right Leg/.test(entry)) return quad ? "RRL" : "RL";
  return "CT";
}

/** The words the board writes for a location code. */
export const LOCATION_WORDS: Record<string, string> = {
  HD: "head",
  CT: "center torso",
  LT: "left torso",
  RT: "right torso",
  LA: "left arm",
  RA: "right arm",
  LL: "left leg",
  RL: "right leg",
  CL: "center leg",
  FLL: "front left leg",
  FRL: "front right leg",
  RLL: "rear left leg",
  RRL: "rear right leg",
};

/** The next location inward (p. 123): a limb to the torso on its side, a side torso to the center torso, nothing past that. */
export function inward(code: string): string | null {
  switch (code) {
    case "LA":
    case "LL":
    case "FLL":
    case "RLL":
      return "LT";
    case "RA":
    case "RL":
    case "FRL":
    case "RRL":
      return "RT";
    case "CL":
    case "LT":
    case "RT":
      return "CT";
    default:
      return null;
  }
}

/** The arm (or front leg) a side torso carries, blown off when the torso is destroyed (p. 121). */
const LIMB_OF: Record<string, readonly string[]> = { LT: ["LA", "FLL"], RT: ["RA", "FRL"] };

const LEGS = new Set(["LL", "RL", "CL", "FLL", "FRL", "RLL", "RRL"]);
const HAS_REAR = new Set(["CT", "LT", "RT"]);

/** True when a location's internal structure is gone. */
const destroyed = (state: LocationState | undefined): boolean => state === undefined || state.structure <= 0;

/** True when the unit is out of the fight: a 'Mech with its head or center torso destroyed, or a pool unit whose damage reaches its armour. */
export function isOut(unit: BoardUnit): boolean {
  if (unit.locations !== undefined) return destroyed(unit.locations.HD) || destroyed(unit.locations.CT);
  return damageOf(unit) >= (unit.armour ?? armourFor(unit.tons));
}

/** The armour a unit has left: all its armor points front and rear, or its pool less the damage. */
export function armourLeft(unit: BoardUnit): number {
  if (unit.locations !== undefined) {
    return Object.values(unit.locations).reduce((sum, state) => sum + (state === undefined ? 0 : state.armor + (state.rear ?? 0)), 0);
  }
  return Math.max(0, (unit.armour ?? armourFor(unit.tons)) - damageOf(unit));
}

/** A location in words with what is left of it: "left arm 4 armor, 11 structure", or "left arm destroyed". */
export function locationLine(code: string, state: LocationState | undefined): string {
  const name = LOCATION_WORDS[code] ?? code;
  if (destroyed(state) || state === undefined) return `${name} destroyed`;
  return `${name} ${String(state.armor)}${state.rear === undefined ? "" : `/${String(state.rear)}`} armor, ${String(state.structure)} structure`;
}

export interface Hit {
  /** The unit after the hit. */
  unit: BoardUnit;
  /** What happened, in words. */
  line: string;
}

/**
 * One Damage Value grouping on one location (pp. 122-123): armor, then structure, then the next location inward. `rear`
 * when the shot came from behind, so a torso's rear armor takes it.
 */
export function damageLocation(unit: BoardUnit, start: string, points: number, rear: boolean): Hit {
  if (unit.locations === undefined) {
    return { unit: { ...unit, damage: damageOf(unit) + points }, line: `${String(points)} points` };
  }
  const locations: Partial<Record<string, LocationState>> = { ...unit.locations };
  const notes: string[] = [];
  let left = points;
  let code: string | null = start;
  let structureHit = false;
  while (left > 0 && code !== null) {
    const state: LocationState | undefined = locations[code];
    if (destroyed(state) || state === undefined) {
      // A location already gone passes the damage to the next one inward, to its rear armor for a shot from behind.
      code = inward(code);
      continue;
    }
    const next = { ...state };
    const facingRear = rear && HAS_REAR.has(code);
    const armor = facingRear ? (next.rear ?? 0) : next.armor;
    const onArmor = Math.min(armor, left);
    if (facingRear) next.rear = armor - onArmor;
    else next.armor = armor - onArmor;
    left -= onArmor;
    if (left > 0) {
      const onStructure = Math.min(next.structure, left);
      next.structure -= onStructure;
      left -= onStructure;
      if (onStructure > 0) structureHit = true;
    }
    locations[code] = next;
    if (next.structure <= 0) {
      // A destroyed location loses its armor too (p. 122, step 5); a side torso takes its arm with it (p. 121).
      locations[code] = { armor: 0, ...(next.rear === undefined ? {} : { rear: 0 }), structure: 0 };
      notes.push(`the ${LOCATION_WORDS[code] ?? code} is destroyed`);
      for (const limb of LIMB_OF[code] ?? []) {
        const held = locations[limb];
        if (held !== undefined && held.structure > 0) {
          locations[limb] = { armor: 0, structure: 0 };
          notes.push(`the ${LOCATION_WORDS[limb] ?? limb} is blown off`);
        }
      }
      if (code === "HD" || code === "CT") break;
      code = inward(code);
    }
  }
  const crit = structureHit ? " (internal structure struck: the board does not roll critical hits, p. 124)" : "";
  const after = notes.length === 0 ? "" : `, and ${notes.join(", ")}`;
  return { unit: { ...unit, locations }, line: `${String(points)} on the ${LOCATION_WORDS[start] ?? start}${rear && HAS_REAR.has(start) ? " (rear)" : ""}${crit}${after}` };
}

/** Splits damage into Damage Value groupings of at most `size`, the remainder its own grouping (p. 69, p. 120). */
export function groupings(total: number, size: number): number[] {
  const groups: number[] = [];
  for (let left = total; left > 0; left -= size) groups.push(Math.min(size, left));
  return groups;
}

export interface Strike {
  unit: BoardUnit;
  seed: number;
  /** One phrase for each grouping: "5 on the left arm", or "5 on the left leg, which strikes the cover". */
  places: string[];
}

/**
 * Puts damage on a target, one grouping at a time, each on its own roll of the 'Mech Hit Location Table in the column of
 * `direction`. `cover` when the target has partial cover, so a leg hit strikes the cover (p. 107). A unit without armor
 * by location takes it all on its pool.
 */
export function strike(target: BoardUnit, groups: readonly number[], direction: ShotArc, seed: number, cover: boolean): Strike {
  let unit = target;
  let next = seed;
  const places: string[] = [];
  for (const group of groups) {
    if (unit.locations === undefined) {
      unit = { ...unit, damage: damageOf(unit) + group };
      places.push(String(group));
      continue;
    }
    const pick = rollDice(next);
    next = pick.seed;
    const entry = hitLocation(pick.total, hitColumn(direction)) ?? "Center Torso";
    const code = locationOf(entry, unit.body);
    const critical = pick.total === 2 ? " (a roll of 2 may cause a critical hit, p. 119; the board does not roll it)" : "";
    if (cover && LEGS.has(code)) {
      places.push(`${String(group)} on the ${LOCATION_WORDS[code] ?? code}, which strikes the cover (p. 107)`);
      continue;
    }
    const hit = damageLocation(unit, code, group, direction === "rear");
    unit = hit.unit;
    places.push(`${hit.line}${critical}`);
  }
  return { unit, seed: next, places };
}

/**
 * A 'Mech's armor and structure by location, from its record's armor and the structure the table gives its tonnage. Null
 * when either is missing, so the unit falls back to the pool.
 */
export function locationsFrom(
  armor: Partial<Record<string, { front: number; rear?: number }>> | undefined,
  structure: Partial<Record<string, number>>,
): Partial<Record<string, LocationState>> | null {
  if (armor === undefined) return null;
  const codes = Object.keys(structure);
  if (codes.length === 0 || !codes.includes("CT") || !codes.includes("HD")) return null;
  const locations: Partial<Record<string, LocationState>> = {};
  for (const code of codes) {
    const points = structure[code] ?? 0;
    const plate = armor[code];
    locations[code] = {
      armor: plate?.front ?? 0,
      ...(HAS_REAR.has(code) ? { rear: plate?.rear ?? 0 } : {}),
      structure: points,
    };
  }
  return locations;
}
