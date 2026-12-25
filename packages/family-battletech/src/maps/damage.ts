/**
 * Damage on the map board.
 *
 * A 'Mech placed from its record carries its own armor and internal structure, location by location (p. 121). A hit is
 * read on the 'Mech Hit Location Table (p. 119) in the column of the attack direction, and the damage goes on that
 * location: its armor first (its rear armor when the shot comes from behind and the location is a torso), then its
 * internal structure (pp. 122-123, Damage Resolution). Damage a location cannot hold transfers to the next location
 * inward: an arm or a leg to the torso on its side, a side torso to the center torso (p. 123, Transferring Damage). A
 * destroyed side torso blows off the arm on its side (p. 121). The 'Mech is destroyed when its head or its center
 * torso is, when its engine takes a third hit or when its warrior dies (p. 128). A hit on a leg of a 'Mech with partial
 * cover strikes the cover instead (p. 107).
 *
 * Each hit that damages internal structure gives a chance for a critical hit on that location, and so does a roll of 2
 * on the hit location table (p. 124; maps/critical.ts). An ammunition or Gauss explosion puts its damage on the internal
 * structure of its location and on inward; CASE there keeps it in the location (p. 125). Damage to the head hurts the
 * warrior (p. 41). A destroyed leg, a leg blown off and a destroyed gyro are automatic falls, and gyro, hip and leg
 * actuator hits call for piloting skill rolls; the board keeps them on the unit as `pending`, with the damage taken in
 * the phase, and resolves them at the end of the phase (maps/endphase.ts).
 *
 * Our reading: CASE stops the damage at the location's structure, and what is left over is lost.
 *
 * A Combat Vehicle takes damage in maps/vehicles.ts and a platoon in maps/infantry.ts. A unit without armor by
 * location (a board kept before) takes damage on a single pool of armour.
 */
import { blowoutPoints } from "../data/blowout-magazine";
import { hitLocation } from "../data/tw-tables";
import { hitColumn, type ShotArc } from "./arcs";
import { criticalChance, dropLimb, engineDestroyed, vented, type CritEffect } from "./critical";
import { armourFor, damageOf, onMechSheet, type BoardUnit, type LocationState, type PendingRoll } from "./units";
import { hurtWarrior, warriorDead } from "./warrior";
import { rollDice, rollValue } from "@salvage-rights/shared";
import { HEDGEHOG_INWARD, hedgehogHit, isHedgehogBody } from "../data/hedgehog";
import { HEXAPOD_SIDE_LEGS } from "../data/hexapod";

/** The location code a table entry names, for this body: "Right Arm (Right Front Leg)" is RA on a biped, FRL on a quad (and on a hexapod,
 * before its 1D6 leg roll). */
export function locationOf(entry: string, body: BoardUnit["body"]): string {
  const quad = body === "quad" || body === "hexapod";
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

/**
 * Which of a hexapod's three legs on a side a limb hit strikes (data/hexapod.ts, rule F): 1D6, 1-2 the front leg, 3-4 the middle, 5-6 the
 * rear, -1 when the attack comes from the front and +1 from the rear. `code` is the quad leg the table named, which gives the side.
 */
export function hexapodLegRoll(code: string, direction: ShotArc, seed: number): { code: string; seed: number; note: string } {
  const die = rollValue(seed, 6);
  const roll = die.value + 1;
  const shift = direction === "front" ? -1 : direction === "rear" ? 1 : 0;
  const total = roll + shift;
  const side = code === "FLL" || code === "MLL" || code === "RLL" || code === "LA" || code === "LL" ? HEXAPOD_SIDE_LEGS.left : HEXAPOD_SIDE_LEGS.right;
  const leg = total <= 2 ? side[0] : total <= 4 ? side[1] : side[2];
  const words = shift === 0 ? String(roll) : `${String(roll)} ${shift < 0 ? "- 1, front" : "+ 1, rear"} = ${String(total)}`;
  return { code: leg, seed: die.seed, note: `Hexapod leg roll ${words}: the ${LOCATION_WORDS[leg] ?? leg} (6 Legged mechs, rule F).` };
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
  MLL: "middle left leg",
  MRL: "middle right leg",
  RLL: "rear left leg",
  RRL: "rear right leg",
  LM: "left mount",
  RM: "right mount",
  CM: "center mount",
  f: "front",
  l: "left side",
  r: "right side",
  b: "rear",
  t: "turret",
  t2: "second turret",
  rot: "rotor",
  ch: "chin turret",
};

/** The next location inward (p. 123): a limb to the torso on its side, a side torso to the center torso, nothing past that. `places` are the unit's
 * locations: on an armless tripod a leg passes its damage to its own mounting (data/hedgehog.ts). */
export function inward(code: string, places?: Partial<Record<string, unknown>>): string | null {
  if (isHedgehogBody(places)) return HEDGEHOG_INWARD[code] ?? null;
  switch (code) {
    case "LA":
    case "LL":
    case "FLL":
    case "MLL":
    case "RLL":
      return "LT";
    case "RA":
    case "RL":
    case "FRL":
    case "MRL":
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

const LEGS = new Set(["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"]);
const HAS_REAR = new Set(["CT", "LT", "RT"]);

/** True when a location's internal structure is gone. */
const destroyed = (state: LocationState | undefined): boolean => state === undefined || state.structure <= 0;

/**
 * True when the unit is out of the fight: a 'Mech with its head or center torso destroyed, three engine hits or its
 * warrior dead (p. 128) or gone from it (maps/ejection.ts); a vehicle with one location's structure gone, or destroyed by a critical hit (p. 128); a
 * platoon with no troopers left (p. 128); a pool unit whose damage reaches its armour.
 */
export function isOut(unit: BoardUnit): boolean {
  if (unit.troopers !== undefined) return unit.troopers.left <= 0;
  if (unit.vehicle !== undefined && unit.locations !== undefined && !onMechSheet(unit)) {
    return unit.vehicle.destroyed === true || Object.values(unit.locations).some((state) => destroyed(state));
  }
  if (unit.locations !== undefined) return destroyed(unit.locations.HD) || destroyed(unit.locations.CT) || engineDestroyed(unit) || warriorDead(unit) || unit.bailout?.at !== undefined || unit.vehicle?.destroyed === true;
  return damageOf(unit) >= (unit.armour ?? armourFor(unit.tons));
}

/** The armour a unit has left: all its armor points front and rear, a platoon's troopers, or its pool less the damage. */
export function armourLeft(unit: BoardUnit): number {
  if (unit.troopers !== undefined) return unit.troopers.left;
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
  /** The locations whose internal structure took damage, each a chance for a critical hit (p. 124). */
  struck: string[];
  /** The locations destroyed by this hit, limbs blown off with their torso included. */
  destroyed: string[];
}

/** How a grouping goes on: `internal` skips the armor (an explosion, p. 125), `vents` stops it at the location (CASE). */
export interface DamageOptions {
  internal?: boolean;
  vents?: boolean;
}

/**
 * One Damage Value grouping on one location (pp. 122-123): armor, then structure, then the next location inward. `rear`
 * when the shot came from behind, so a torso's rear armor takes it.
 */
export function damageLocation(unit: BoardUnit, start: string, points: number, rear: boolean, options: DamageOptions = {}): Hit {
  if (unit.locations === undefined) {
    return { unit: { ...unit, damage: damageOf(unit) + points }, line: `${String(points)} points`, struck: [], destroyed: [] };
  }
  const locations: Partial<Record<string, LocationState>> = { ...unit.locations };
  const notes: string[] = [];
  const struck: string[] = [];
  const gone: string[] = [];
  const off: string[] = [];
  let left = points;
  let code: string | null = start;
  while (left > 0 && code !== null) {
    const state: LocationState | undefined = locations[code];
    if (destroyed(state) || state === undefined) {
      // A location already gone passes the damage to the next one inward, to its rear armor for a shot from behind.
      code = options.vents === true ? null : inward(code, locations);
      continue;
    }
    const next = { ...state };
    if (options.internal !== true) {
      const facingRear = rear && HAS_REAR.has(code);
      const armor = facingRear ? (next.rear ?? 0) : next.armor;
      const onArmor = Math.min(armor, left);
      if (facingRear) next.rear = armor - onArmor;
      else next.armor = armor - onArmor;
      left -= onArmor;
    }
    if (left > 0) {
      const onStructure = Math.min(next.structure, left);
      next.structure -= onStructure;
      left -= onStructure;
      if (onStructure > 0) struck.push(code);
    }
    locations[code] = next;
    if (next.structure <= 0) {
      // A destroyed location loses its armor too (p. 122, step 5); a side torso takes its arm with it (p. 121).
      locations[code] = { armor: 0, ...(next.rear === undefined ? {} : { rear: 0 }), structure: 0 };
      notes.push(`the ${LOCATION_WORDS[code] ?? code} is destroyed`);
      gone.push(code);
      for (const limb of LIMB_OF[code] ?? []) {
        const held = locations[limb];
        if (held !== undefined && held.structure > 0) {
          locations[limb] = { armor: 0, structure: 0 };
          notes.push(`the ${LOCATION_WORDS[limb] ?? limb} is blown off`);
          gone.push(limb);
          off.push(limb);
        }
      }
      if (code === "HD" || code === "CT" || options.vents === true) break;
      code = inward(code, locations);
    }
  }
  const vent = options.vents === true && left > 0 ? `, and CASE vents the other ${String(left)} (p. 125)` : "";
  const after = notes.length === 0 ? "" : `, and ${notes.join(", ")}`;
  return {
    unit: off.reduce(dropLimb, { ...unit, locations }),
    line: `${String(points)} on the ${LOCATION_WORDS[start] ?? start}${options.internal === true ? " structure" : ""}${rear && HAS_REAR.has(start) && options.internal !== true ? " (rear)" : ""}${after}${vent}`,
    struck,
    destroyed: gone,
  };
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
  /** What followed: critical hits, explosions, the warrior's damage, falls to come. One sentence each. */
  notes: string[];
}

/** The unit with a piloting skill roll or an automatic fall added for the end of the phase. */
const addPending = (unit: BoardUnit, roll: PendingRoll): BoardUnit => ({ ...unit, pending: [...(unit.pending ?? []), roll] });

/** The first location from `code` inward that still stands, for a critical chance in a destroyed location (p. 124). */
function standing(unit: BoardUnit, code: string): string | null {
  let at: string | null = code;
  while (at !== null && destroyed(unit.locations?.[at])) at = at === "HD" || at === "CT" ? null : inward(at, unit.locations);
  return at;
}

interface Applied {
  unit: BoardUnit;
  seed: number;
  notes: string[];
}

/** The unit less the armor a blowout magazine throws off its location: the rear armor first (ours: the panels face backward, as CASE's do), then the front. None of it goes on. */
function blowPanels(unit: BoardUnit, code: string, armor: number): { unit: BoardUnit; points: number } {
  const state = unit.locations?.[code];
  if (state === undefined) return { unit, points: 0 };
  const rear = Math.min(state.rear ?? 0, armor);
  const front = Math.min(state.armor, armor - rear);
  const left: LocationState = { ...state, armor: state.armor - front, ...(state.rear === undefined ? {} : { rear: state.rear - rear }) };
  return { unit: { ...unit, locations: { ...unit.locations, [code]: left } }, points: rear + front };
}

/** The effects a critical hit sets off (p. 125-128): explosions, damage to the warrior, rolls and falls for later. */
function applyEffects(unit: BoardUnit, effects: readonly CritEffect[], seed: number, depth: number): Applied {
  let current = unit;
  let next = seed;
  const notes: string[] = [];
  for (const effect of effects) {
    switch (effect.type) {
      case "explosion": {
        let points = effect.points;
        if (effect.blowout !== undefined) {
          const die = rollValue(next, 6);
          next = die.seed;
          points = blowoutPoints(die.value + 1, effect.blowout.perShot, effect.points);
          const lost = blowPanels(current, effect.code, effect.blowout.armor);
          current = lost.unit;
          notes.push(`The blowout magazine: a roll of ${String(die.value + 1)} makes the explosion ${String(points)} points, and ${String(lost.points)} armor is blown off.`);
        }
        const blast = applyDamage(current, effect.code, points, false, next, { internal: true, vents: vented(current, effect.code) }, depth + 1);
        current = blast.unit;
        next = blast.seed;
        notes.push(`The explosion: ${blast.line}.`, ...blast.notes);
        break;
      }
      case "pilot": {
        const hurt = hurtWarrior(current, effect.points, next, effect.label);
        current = hurt.unit;
        next = hurt.seed;
        if (hurt.line !== "") notes.push(hurt.line);
        break;
      }
      case "psr":
        if (current.prone !== true) current = addPending(current, { label: effect.label, modifier: effect.modifier });
        break;
      case "fall":
        if (current.prone !== true) current = addPending(current, { label: effect.label, modifier: 0, fall: true, pilotModifier: effect.pilotModifier });
        break;
      default:
        break;
    }
  }
  return { unit: current, seed: next, notes };
}

/**
 * One grouping on a 'Mech, with all that follows from it: the warrior's point for a head hit (p. 41), an automatic fall
 * for a leg destroyed (p. 122), a critical chance for each location whose structure it struck (p. 124) and their effects.
 */
function applyDamage(unit: BoardUnit, code: string, points: number, rear: boolean, seed: number, options: DamageOptions, depth = 0): Applied & { line: string } {
  const hit = damageLocation(unit, code, points, rear, options);
  let current: BoardUnit = { ...hit.unit, phaseDamage: (unit.phaseDamage ?? 0) + points };
  let next = seed;
  const notes: string[] = [];
  if (unit.locations === undefined || (unit.vehicle !== undefined && !onMechSheet(unit))) return { unit: current, seed: next, notes, line: hit.line };
  // A hit on the head hurts the warrior, even when the armor holds (p. 41).
  if (code === "HD" && options.internal !== true && !destroyed(unit.locations.HD)) {
    const hurt = hurtWarrior({ ...current, headHits: (current.headHits ?? 0) + 1 }, 1, next, "the hit to the head");
    current = hurt.unit;
    next = hurt.seed;
    if (hurt.line !== "") notes.push(hurt.line);
  }
  // A destroyed leg is an automatic fall (pp. 60, 122); its +5 to spare the warrior is the leg's own preexisting modifier.
  for (const gone of hit.destroyed) {
    if (LEGS.has(gone) && current.prone !== true) {
      current = addPending(current, { label: `the ${LOCATION_WORDS[gone] ?? gone} destroyed`, modifier: 0, fall: true, pilotModifier: 0 });
    }
  }
  // Explosions can set off more explosions; the bins run out long before this does.
  if (depth > 20) return { unit: current, seed: next, notes, line: hit.line };
  for (const place of hit.struck) {
    const crit = criticalChance(current, place, next);
    current = crit.unit;
    next = crit.seed;
    if (crit.lines.length > 0) notes.push(`${capital(crit.lines.join("; "))}.`);
    const after = applyEffects(current, crit.effects, next, depth);
    current = after.unit;
    next = after.seed;
    notes.push(...after.notes);
  }
  return { unit: current, seed: next, notes, line: hit.line };
}

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** One grouping on a named location of a 'Mech sheet, with all that follows (a transformable unit's other mode picks the location, maps/modes.ts). */
export function damageAt(unit: BoardUnit, code: string, points: number, rear: boolean, seed: number): Applied & { line: string } {
  return applyDamage(unit, code, points, rear, seed, {});
}

/** A critical chance on a location, outside a damage roll: the hit location roll of 2 (p. 119, p. 124). */
export function extraCritical(unit: BoardUnit, code: string, seed: number): Applied {
  const at = standing(unit, code) ?? code;
  const crit = criticalChance(unit, at, seed);
  const notes = crit.lines.length > 0 ? [`The hit location roll of 2: ${crit.lines.join("; ")}.`] : [];
  const after = applyEffects(crit.unit, crit.effects, crit.seed, 0);
  return { unit: after.unit, seed: after.seed, notes: [...notes, ...after.notes] };
}

/**
 * Puts damage on a 'Mech, one grouping at a time, each on its own roll of the 'Mech Hit Location Table in the column of
 * `direction`. `cover` when the target has partial cover, so a leg hit strikes the cover (p. 107). A unit without armor
 * by location takes it all on its pool.
 */
export function strike(target: BoardUnit, groups: readonly number[], direction: ShotArc, seed: number, cover: boolean, onlyAt?: string): Strike {
  let unit = target;
  let next = seed;
  const places: string[] = [];
  const notes: string[] = [];
  for (const group of groups) {
    if (unit.locations === undefined) {
      unit = { ...unit, damage: damageOf(unit) + group };
      places.push(String(group));
      continue;
    }
    const pick = rollDice(next);
    next = pick.seed;
    const entry = hitLocation(pick.total, hitColumn(direction)) ?? "Center Torso";
    // An armless tripod has a hit location table of its own (data/hedgehog.ts).
    let code = isHedgehogBody(unit.locations) ? hedgehogHit(pick.total, hitColumn(direction)) : locationOf(entry, unit.body);
    if (unit.body === "hexapod" && LEGS.has(code)) {
      // A hexapod's limb result is one of three legs on that side (data/hexapod.ts, rule F).
      const leg = hexapodLegRoll(code, direction, next);
      next = leg.seed;
      code = leg.code;
      notes.push(leg.note);
    }
    if (cover && LEGS.has(code)) {
      places.push(`${String(group)} on the ${LOCATION_WORDS[code] ?? code}, which strikes the cover (p. 107)`);
      continue;
    }
    // Only the raised turret is seen, so only its location can be hit (data/extendable-turret.ts, rule E).
    if (onlyAt !== undefined && code !== onlyAt) {
      places.push(`${String(group)} on the ${LOCATION_WORDS[code] ?? code}, which is out of sight behind the cover: only the raised turret can be hit (Extendable turret, rule E)`);
      continue;
    }
    const hit = applyDamage(unit, code, group, direction === "rear", next, {});
    unit = hit.unit;
    next = hit.seed;
    places.push(hit.line);
    notes.push(...hit.notes);
    if (pick.total === 2) {
      const extra = extraCritical(unit, code, next);
      unit = extra.unit;
      next = extra.seed;
      notes.push(...extra.notes);
    }
  }
  return { unit, seed: next, places, notes };
}

/**
 * Damage straight onto a location's internal structure, as an ammunition explosion does (p. 125): the heat phase's
 * explosions use it (p. 160).
 */
export function explode(unit: BoardUnit, effects: readonly CritEffect[], seed: number): Applied {
  return applyEffects(unit, effects, seed, 0);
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
