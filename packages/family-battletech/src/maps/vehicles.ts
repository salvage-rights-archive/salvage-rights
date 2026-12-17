/**
 * Damage to a Combat Vehicle (Total Warfare pp. 192-198).
 *
 * A vehicle placed from its record carries armor and internal structure for each of its locations: front, left side,
 * right side, rear, a turret, a VTOL's rotor (TechManual p. 98; structure is a tenth of its tons, rounding up, in each).
 * A hit is read on the Ground Combat Vehicle Hit Location Table (p. 193) or the VTOL one (p. 196), in the column of the
 * attack direction: front and rear are each one hexside of the vehicle, the other four are its sides (p. 192). A hit
 * with no turret to strike strikes the side attacked (p. 193). Damage goes on the armor, then the structure; a vehicle
 * whose structure is gone in any one location is destroyed, and nothing transfers (p. 128). Damage to a VTOL's rotor is
 * a tenth of the grouping, rounding up, and takes 1 off its Cruising MP (p. 196).
 *
 * Some results call for a roll on the Motive System Damage Table (p. 193): 2D6, +1 from the rear, +2 from a side, +2 for
 * a wheeled vehicle, +3 hover or hydrofoil, +4 WiGE. 6-7 is +1 to Driving Skill Rolls, 8-9 -1 Cruising MP and +2, 10-11
 * half the Cruising MP (rounding up) and +3, 12 or more immobile; each driving modifier counts once.
 *
 * A roll of 2, a side hit of 8, a turret hit of 12, and every hit that damages internal structure each give a roll on
 * the Combat Vehicle Critical Hits Table (p. 194; VTOL p. 196): 2-5 nothing, 6-12 the result in the location's column. A
 * result that cannot happen moves down the column, from 12 back to 6, and a column used up is ignored (p. 194).
 *
 * Our readings: the board's vehicles carry no cargo or infantry, so a Cargo/Infantry Hit moves down the column; the
 * weapon a Weapon Destroyed or Weapon Malfunction result strikes is drawn at random; a vehicle with its crew killed is
 * out of the fight (p. 194 counts it destroyed for victory); a VTOL is always airborne, so Engine Damage over clear, paved,
 * rough or building ground is a Driving Skill Roll at +4 (pass: it lands, immobile; fail: destroyed) and over any other
 * ground destroys it (p. 196). The ground is the hex under it, read from the map; with no map it is open. The optional
 * Autorotation house rule (maps/options/autorotation.ts) may let it try woods, mud or water and give the crew a roll to
 * walk away. A VTOL's explosion when its structure is struck (p. 198) and a hover vehicle sinking in water (p. 193) are
 * not modeled.
 */
import { rollDice, rollValue } from "@salvage-rights/shared";
import {
  TW_GROUND_VEHICLE_CRITICALS,
  TW_GROUND_VEHICLE_HITS,
  TW_VTOL_CRITICALS,
  TW_VTOL_HITS,
  motiveEffect,
  motiveModifier,
  type VehicleHit,
} from "../data/tw-damage-tables";
import type { ShotArc } from "./arcs";
import { LOCATION_WORDS, type Strike } from "./damage";
import type { TerrainKind } from "./format";
import { pilotPiloting } from "./pilot";
import { NO_RULES, crewSurvivalWith, forcedLandingWith, type CrashCause, type PlayRules } from "./play-options";
import type { BoardUnit, LocationState, VehicleState } from "./units";
import type { BoardWeapon } from "./weapons";

/** The hit table column an attack direction reads. */
const columnOf = (direction: ShotArc): "front" | "rear" | "side" => (direction === "left" || direction === "right" ? "side" : direction);

/** The location code a hit table entry names on this vehicle. */
function codeOf(unit: BoardUnit, hit: VehicleHit, direction: ShotArc): string {
  const sideStruck = direction === "left" ? "l" : direction === "right" ? "r" : direction === "rear" ? "b" : "f";
  switch (hit.location) {
    case "front":
      return "f";
    case "rear":
      return "b";
    case "left":
      return "l";
    case "right":
      return "r";
    case "side":
      return sideStruck;
    case "turret":
      // No turret: the hit strikes the side attacked (p. 193).
      return unit.locations?.t !== undefined ? "t" : sideStruck;
    default:
      return unit.locations?.rot !== undefined ? "rot" : sideStruck;
  }
}

const isVtol = (unit: BoardUnit): boolean => unit.role === "vtol" || unit.vehicle?.motive === "vtol";

/** The crits taken, with this one added. */
const withCrit = (vehicle: VehicleState, name: string): VehicleState => ({ ...vehicle, crits: [...(vehicle.crits ?? []), name] });

const has = (vehicle: VehicleState, name: string): boolean => (vehicle.crits ?? []).includes(name);

/** The weapons in a location still able to fire. */
const weaponsIn = (unit: BoardUnit, code: string): BoardWeapon[] =>
  (unit.weapons ?? []).filter((weapon) => weapon.location === code && (weapon.lost ?? 0) < (weapon.mounts?.length ?? 1));

/** The driving skill modifiers the vehicle carries (pp. 193-198): motive damage once each, driver, commander, pilot, stabilizer. */
export function drivingModifier(vehicle: VehicleState): number {
  const motive = new Set(vehicle.motiveHits ?? []);
  let total = (motive.has("minor") ? 1 : 0) + (motive.has("moderate") ? 2 : 0) + (motive.has("heavy") ? 3 : 0);
  if (has(vehicle, "Driver Hit") || has(vehicle, "Pilot Hit")) total += 2;
  if (has(vehicle, "Commander Hit")) total += 1;
  if (has(vehicle, "Flight Stabilizer Hit")) total += 3;
  return total;
}

/** The vehicle's own to-hit modifier from its crits (pp. 195-198): +1 a sensor hit, +1 commander, +1 co-pilot, +1 flight stabilizer. */
export function vehicleFireModifier(vehicle: VehicleState): number {
  const sensors = (vehicle.crits ?? []).filter((one) => one === "Sensors").length;
  return sensors + (has(vehicle, "Commander Hit") ? 1 : 0) + (has(vehicle, "Co-Pilot Hit") ? 1 : 0) + (has(vehicle, "Flight Stabilizer Hit") ? 1 : 0);
}

/** Why a vehicle cannot fire, or null (pp. 194-195): its crew stunned or killed, the fourth sensor hit, a turret jam being cleared. */
export function vehicleFireProblem(unit: BoardUnit): string | null {
  const vehicle = unit.vehicle;
  if (vehicle === undefined) return null;
  if (vehicle.stunned === true) return `The crew of ${unit.name} is stunned and cannot fire this turn (p. 195).`;
  if ((vehicle.crits ?? []).filter((one) => one === "Sensors").length >= 4) return `${unit.name} has lost its sensors and cannot fire (p. 195).`;
  if (has(vehicle, "Turret Jam")) return `The crew of ${unit.name} is clearing a turret jam and may not fire this turn (p. 195).`;
  return null;
}

/** True when a weapon of the vehicle can fire: not destroyed, not jammed, and not an energy or pulse weapon after an Engine Hit (p. 195). */
export function vehicleWeaponWorks(unit: BoardUnit, weapon: BoardWeapon): boolean {
  if ((weapon.lost ?? 0) >= (weapon.mounts?.length ?? 1) || weapon.jammed === true) return false;
  if (unit.vehicle !== undefined && has(unit.vehicle, "Engine Hit") && /\b(DE|P)\b/.test(weapon.type ?? "")) return false;
  return true;
}

/** True when a stabilizer hit in the weapon's location doubles the attacker movement modifier (p. 195). */
export const stabilizerHit = (unit: BoardUnit, weapon: BoardWeapon): boolean =>
  unit.vehicle !== undefined && weapon.location !== undefined && has(unit.vehicle, `Stabilizer:${weapon.location}`);

interface Step {
  unit: BoardUnit;
  seed: number;
  notes: string[];
}

/** The unit with a weapon in a location struck: Weapon Destroyed or Weapon Malfunction, at random among them (our reading). */
function strikeWeapon(unit: BoardUnit, code: string, seed: number, destroy: boolean): Step & { boom: number } {
  const candidates = weaponsIn(unit, code).filter((weapon) => destroy || weapon.jammed !== true);
  const pick = rollValue(seed, Math.max(1, candidates.length));
  const chosen = candidates[pick.value];
  if (chosen === undefined) return { unit, seed: pick.seed, notes: [], boom: 0 };
  const weapons = (unit.weapons ?? []).map((weapon) => (weapon === chosen ? (destroy ? { ...weapon, lost: (weapon.lost ?? 0) + 1 } : { ...weapon, jammed: true }) : weapon));
  const boom = destroy && /gauss/i.test(chosen.name) ? (/light gauss/i.test(chosen.name) ? 16 : /heavy gauss/i.test(chosen.name) ? 25 : /^gauss rifle/i.test(chosen.name) ? 20 : 0) : 0;
  return {
    unit: { ...unit, weapons },
    seed: pick.seed,
    notes: [destroy ? `the ${chosen.name} is destroyed (p. 195)` : `the ${chosen.name} malfunctions until the crew spends a turn clearing it (p. 195)`],
    boom,
  };
}

/** Damage straight onto a location's structure, as an explosion does; the vehicle is destroyed if it is gone (p. 128). */
function onStructure(unit: BoardUnit, code: string, points: number): BoardUnit {
  const locations = { ...(unit.locations ?? {}) };
  const state = locations[code];
  if (state === undefined) return unit;
  locations[code] = { ...state, structure: Math.max(0, state.structure - points) };
  return { ...unit, locations };
}

/** Whether a critical result can happen to this vehicle in this location now (p. 194: if not, move down the column). */
function applicable(unit: BoardUnit, vehicle: VehicleState, result: string, code: string): boolean {
  switch (result) {
    case "Cargo/Infantry Hit":
      return false;
    case "Weapon Malfunction":
      return weaponsIn(unit, code).some((weapon) => weapon.jammed !== true);
    case "Weapon Destroyed":
      return weaponsIn(unit, code).length > 0;
    case "Stabilizer":
      return !has(vehicle, `Stabilizer:${code}`);
    case "Turret Locks":
      return unit.locations?.t !== undefined && !has(vehicle, "Turret Locks");
    case "Turret Jam":
      return unit.locations?.t !== undefined && !has(vehicle, "Turret Locks");
    case "Flight Stabilizer Hit":
      return !has(vehicle, "Flight Stabilizer Hit");
    case "Engine Hit":
      return !has(vehicle, "Engine Hit");
    default:
      return true;
  }
}

/** What a VTOL is flying over when a hit brings it down: the ground of its hex (null with no map) and the rules in force. */
export interface FlightGround {
  kind: TerrainKind | null;
  rules: PlayRules;
}

const OPEN_GROUND: FlightGround = { kind: null, rules: NO_RULES };

/** The crew's roll to walk away from a crash, where a rule in force gives one: the clause for the line, and the seed. */
function crewRoll(unit: BoardUnit, cause: CrashCause, ground: FlightGround, seed: number): { note: string; seed: number } {
  const target = crewSurvivalWith(unit, cause, ground.rules);
  if (target === null) return { note: "", seed };
  const roll = rollDice(seed);
  const out = roll.total >= target ? "the crew walks away" : "the crew does not get out";
  return { note: `; crew survival roll ${String(roll.total)} against ${String(target)}: ${out} (Autorotation house rule)`, seed: roll.seed };
}

/** One critical result's effect (pp. 194-198). */
function critEffect(unit: BoardUnit, result: string, code: string, seed: number, ground: FlightGround = OPEN_GROUND): Step {
  let vehicle = unit.vehicle as VehicleState;
  let current = unit;
  let next = seed;
  const notes: string[] = [];
  const stun = (): void => {
    vehicle = { ...vehicle, stunned: true };
  };
  const kill = (why: string): void => {
    vehicle = { ...vehicle, destroyed: true, immobile: true };
    notes.push(why);
  };
  const crash = (why: string, cause: CrashCause): void => {
    const crew = crewRoll(unit, cause, ground, next);
    next = crew.seed;
    kill(`${why}${crew.note}`);
  };
  switch (result) {
    case "Ammunition": {
      const boom = vehicle.ammo ?? 0;
      if (boom <= 0) return critEffect(unit, "Weapon Destroyed", code, seed, ground);
      vehicle = { ...vehicle, ammo: 0 };
      if (vehicle.case === true) {
        const locations = { ...(current.locations ?? {}) };
        const rear = locations.b;
        if (rear !== undefined) locations.b = { ...rear, armor: Math.max(0, rear.armor - boom) };
        current = { ...current, locations };
        stun();
        notes.push(`the ammunition explodes for ${String(boom)}; CASE puts it on the rear armor and the crew is stunned (p. 194)`);
      } else {
        current = onStructure(current, code, boom);
        notes.push(`the ammunition explodes for ${String(boom)} on the ${LOCATION_WORDS[code] ?? code} structure (p. 194)`);
      }
      break;
    }
    case "Commander Hit":
      if (has(vehicle, "Commander Hit")) {
        notes.push("the commander is hit again: the crew is stunned (p. 194)");
      } else {
        vehicle = withCrit(vehicle, "Commander Hit");
        notes.push("the commander is hit: the crew is stunned, and +1 to fire and drive for the rest of the game (p. 194)");
      }
      stun();
      break;
    case "Crew Killed":
      kill("the crew is killed: the vehicle is out of the fight (p. 194)");
      break;
    case "Crew Stunned":
      stun();
      notes.push("the crew is stunned: next turn it moves no faster than cruise and does nothing else (p. 194)");
      break;
    case "Driver Hit":
    case "Pilot Hit":
      if (has(vehicle, result)) {
        if (result === "Pilot Hit") kill("the pilot is hit again: treated as Crew Killed (p. 198)");
        else {
          stun();
          notes.push("the driver is hit again: the crew is stunned (p. 195)");
        }
      } else {
        vehicle = withCrit(vehicle, result);
        notes.push(`${result === "Driver Hit" ? "the driver" : "the pilot"} is hit: +2 to Driving Skill Rolls (pp. 195, 198)`);
      }
      break;
    case "Co-Pilot Hit":
      if (has(vehicle, "Co-Pilot Hit")) kill("the co-pilot is hit again: treated as Crew Killed (p. 196)");
      else {
        vehicle = withCrit(vehicle, "Co-Pilot Hit");
        notes.push("the co-pilot is hit: +1 to fire for the rest of the game (p. 196)");
      }
      break;
    case "Engine Hit":
      vehicle = withCrit(withCrit(vehicle, "Engine Hit"), "Turret Locks");
      vehicle = { ...vehicle, immobile: true };
      notes.push("engine hit: it cannot move or turn, its energy and pulse weapons stop, and the turret locks (p. 195)");
      break;
    case "Fuel Tank":
      if (vehicle.fusion) return critEffect(unit, "Engine Hit", code, seed, ground);
      kill("the fuel tank is breached and the vehicle explodes (p. 195)");
      break;
    case "Sensors":
      vehicle = withCrit(vehicle, "Sensors");
      notes.push("sensor hit: +1 to fire (p. 195)");
      break;
    case "Stabilizer":
      vehicle = withCrit(vehicle, `Stabilizer:${code}`);
      notes.push(`stabilizer hit: the attacker movement modifier doubles for weapons in the ${LOCATION_WORDS[code] ?? code} (p. 195)`);
      break;
    case "Turret Blown Off":
      kill("the turret is blown off, which destroys the vehicle (p. 195)");
      break;
    case "Turret Jam":
      if (has(vehicle, "Turret Jam")) {
        vehicle = withCrit(vehicle, "Turret Locks");
        notes.push("the turret jams again and locks for good (p. 195)");
      } else {
        vehicle = withCrit(vehicle, "Turret Jam");
        notes.push("the turret jams: no fire while the crew clears it (p. 195)");
      }
      break;
    case "Turret Locks":
      vehicle = withCrit(vehicle, "Turret Locks");
      notes.push("the turret locks in its facing for the rest of the game (p. 195)");
      break;
    case "Weapon Destroyed":
    case "Weapon Malfunction": {
      const struck = strikeWeapon(current, code, next, result === "Weapon Destroyed");
      current = struck.unit;
      next = struck.seed;
      notes.push(...struck.notes);
      if (struck.boom > 0) {
        current = onStructure(current, code, struck.boom);
        notes.push(`it explodes for ${String(struck.boom)} on the ${LOCATION_WORDS[code] ?? code} structure (p. 195)`);
      }
      break;
    }
    case "Rotor Damage":
      vehicle = withCrit(vehicle, "Rotor Damage");
      current = { ...current, move: Math.max(0, current.move - 1) };
      notes.push("rotor damage: -1 Cruising MP (p. 198)");
      break;
    case "Rotors Destroyed":
      crash("the rotors are destroyed, and the VTOL with them (p. 198)", "rotor");
      break;
    case "Flight Stabilizer Hit":
      vehicle = withCrit(vehicle, "Flight Stabilizer Hit");
      notes.push("flight stabilizer hit: no faster than cruise, +3 to drive and +1 to fire (p. 198)");
      break;
    case "Engine Damage": {
      // Every VTOL on the board is airborne; the ground under it decides whether it may try to set down (p. 196).
      const landing = forcedLandingWith(unit, ground.kind, ground.rules);
      if (!landing.allowed) {
        crash(`engine damage ${landing.why}: it crashes and is destroyed`, "engine");
        break;
      }
      const target = pilotPiloting(unit) + landing.modifier + drivingModifier(vehicle);
      const roll = rollDice(next);
      next = roll.seed;
      const rolled = `engine damage ${landing.why}: Driving Skill Roll ${String(roll.total)} against ${String(target)}`;
      if (roll.total < target) crash(`${rolled}, and it crashes`, "engine");
      else if (landing.outcome === "ditch") crash(`${rolled}, and it ditches: the airframe rolls over and is lost`, "ditch");
      else {
        vehicle = { ...withCrit(vehicle, "Engine Damage"), immobile: true };
        notes.push(`${rolled}, and it lands, immobile`);
      }
      break;
    }
    default:
      break;
  }
  return { unit: { ...current, vehicle }, seed: next, notes };
}

/** The critical table column of a location. */
function critColumn(unit: BoardUnit, code: string): readonly string[] {
  if (isVtol(unit)) {
    const table = TW_VTOL_CRITICALS;
    return code === "rot" ? table.rotor : code === "b" ? table.rear : code === "f" || code === "ch" ? table.front : table.side;
  }
  const table = TW_GROUND_VEHICLE_CRITICALS;
  return code === "t" || code === "t2" ? table.turret : code === "b" ? table.rear : code === "f" ? table.front : table.side;
}

/** One roll on the Critical Hits Table for a location (p. 194). */
export function vehicleCritical(unit: BoardUnit, code: string, seed: number, ground: FlightGround = OPEN_GROUND): Step {
  if (unit.vehicle === undefined) return { unit, seed, notes: [] };
  const roll = rollDice(seed);
  const where = LOCATION_WORDS[code] ?? code;
  if (roll.total <= 5) return { unit, seed: roll.seed, notes: [`Critical roll ${String(roll.total)} on the ${where}: no critical hit (p. 194).`] };
  const column = critColumn(unit, code);
  for (let step = 0; step < column.length; step += 1) {
    const result = column[(roll.total - 6 + step) % column.length] ?? "";
    if (!applicable(unit, unit.vehicle, result, code)) continue;
    const effect = critEffect(unit, result, code, roll.seed, ground);
    return { unit: effect.unit, seed: effect.seed, notes: [`Critical roll ${String(roll.total)} on the ${where}: ${result}${step === 0 ? "" : " (moved down the column)"}: ${effect.notes.join("; ")}.`] };
  }
  return { unit, seed: roll.seed, notes: [`Critical roll ${String(roll.total)} on the ${where}: the column has nothing left to strike (p. 194).`] };
}

/** A roll on the Motive System Damage Table (p. 193) and its effect. */
function motiveRoll(unit: BoardUnit, direction: ShotArc, seed: number): Step {
  const vehicle = unit.vehicle as VehicleState;
  const roll = rollDice(seed);
  const modifier = motiveModifier(columnOf(direction), vehicle.motive);
  const total = roll.total + modifier;
  const effect = motiveEffect(total);
  const head = `Motive roll ${String(roll.total)}${modifier === 0 ? "" : ` + ${String(modifier)}`} = ${String(total)}`;
  if (effect === "none") return { unit, seed: roll.seed, notes: [`${head}: no effect (p. 193).`] };
  const hits = [...(vehicle.motiveHits ?? []), effect];
  let move = unit.move;
  let immobile = vehicle.immobile === true;
  let words: string;
  switch (effect) {
    case "minor":
      words = "minor damage, +1 to Driving Skill Rolls";
      break;
    case "moderate":
      move = Math.max(0, move - 1);
      words = "moderate damage, -1 Cruising MP and +2 to Driving Skill Rolls";
      break;
    case "heavy":
      move = Math.ceil(move / 2);
      words = "heavy damage, half its Cruising MP and +3 to Driving Skill Rolls";
      break;
    default:
      move = 0;
      immobile = true;
      words = "major damage: it is immobile";
  }
  return { unit: { ...unit, move, vehicle: { ...vehicle, motiveHits: hits, ...(immobile ? { immobile: true } : {}) } }, seed: roll.seed, notes: [`${head}: ${words} (p. 193).`] };
}

/**
 * Puts damage on a Combat Vehicle, one grouping at a time, each on its own roll of the vehicle's hit location table in the
 * column of `direction` (front, rear, left or right, by the vehicle's own arcs).
 */
export function strikeVehicle(target: BoardUnit, groups: readonly number[], direction: ShotArc, seed: number, ground: FlightGround = OPEN_GROUND): Strike {
  let unit = target;
  let next = seed;
  const places: string[] = [];
  const notes: string[] = [];
  const table = isVtol(unit) ? TW_VTOL_HITS : TW_GROUND_VEHICLE_HITS;
  for (const group of groups) {
    if (unit.locations === undefined || unit.vehicle === undefined) break;
    const pick = rollDice(next);
    next = pick.seed;
    const hit = table[columnOf(direction)][pick.total - 2] ?? { location: "front" };
    const code = codeOf(unit, hit, direction);
    const state: LocationState | undefined = unit.locations[code];
    if (state === undefined) continue;
    // Damage to a rotor is a tenth of the grouping, rounding up, and slows the VTOL (p. 196).
    const rotor = code === "rot";
    const points = rotor ? Math.ceil(group / 10) : group;
    const onArmor = Math.min(state.armor, points);
    const onInside = Math.min(state.structure, points - onArmor);
    const after: LocationState = { armor: state.armor - onArmor, structure: state.structure - onInside };
    unit = { ...unit, locations: { ...unit.locations, [code]: after }, ...(rotor ? { move: Math.max(0, unit.move - 1) } : {}) };
    const where = LOCATION_WORDS[code] ?? code;
    places.push(`${String(points)} on the ${where}${rotor ? ` (a tenth of ${String(group)}, and -1 Cruising MP, p. 196)` : ""}${after.structure <= 0 ? `, and the ${where} is destroyed, which destroys the vehicle (p. 128)` : ""}`);
    if (after.structure <= 0) {
      // A VTOL whose rotor is shot away falls; a rule in force may give its crew a roll to walk away.
      if (rotor) {
        const crew = crewRoll(unit, "rotor", ground, next);
        next = crew.seed;
        if (crew.note !== "") notes.push(`The rotor is gone and ${unit.name} falls${crew.note}.`);
      }
      break;
    }
    if (hit.motive === true && !isVtol(unit)) {
      const motive = motiveRoll(unit, direction, next);
      unit = motive.unit;
      next = motive.seed;
      notes.push(...motive.notes);
    }
    // A critical chance for the table's mark, and one for structure struck (pp. 193-194, 196).
    const chances = (hit.critical === true ? 1 : 0) + (onInside > 0 ? 1 : 0);
    for (let n = 0; n < chances; n += 1) {
      const crit = vehicleCritical(unit, code, next, ground);
      unit = crit.unit;
      next = crit.seed;
      notes.push(...crit.notes);
    }
  }
  return { unit, seed: next, places, notes };
}

/** Structure and armor by location for a vehicle record: its armor points, and a tenth of its tons, rounding up, of structure in each. */
export function vehicleLocations(codes: readonly string[], armor: Record<string, number>, structure: number): Partial<Record<string, LocationState>> {
  const locations: Partial<Record<string, LocationState>> = {};
  for (const code of codes) locations[code] = { armor: armor[code] ?? 0, structure };
  return locations;
}
