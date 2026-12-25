/**
 * The checks a shared table makes on a unit a player places. The unit is built on that player's device from a saved
 * record the server never sees, so these are sanity checks: it must be fresh, and nothing on it may be more than the
 * construction rules could give a unit of its kind and tonnage. Both players then see both forces and accept them.
 */
import { HEDGEHOG_STRUCTURE, isHedgehogBody } from "../data/hedgehog";
import { narrowHullOf } from "../data/narrow-hull";
import { HEAD_MAX_ARMOR, HEAD_STRUCTURE, INTERNAL_STRUCTURE, SUPERHEAVY, type StructureRow } from "../data/chassis";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { LARGE_VEHICLE_ENGINE, MOTIVES, SUPER_HEAVY, VEHICLE_RULES } from "../data/vehicle";
import type { Scenario } from "../scenarios/types";
import type { SlotKind } from "./critical";
import type { WeaponRow } from "./weapon-rows";
import type { BoardWeapon } from "./weapons";
import { soundTroopRow, troopWeapon } from "./platoon-fire";
import { BEASTS, FIELD_GUN_RULES, MOTIVES as PLATOON_MOTIVES, SPECIALIZATIONS } from "../data/infantry-tables";
import { BODIES, ROLES, WEIGHT_CLASSES, armourFor, mechRules, type BoardUnit, type LocationState } from "./units";

/** The figures a weapon on a unit must share with a row of its name. */
const FIGURES = ["minimum", "short", "medium", "long", "damage", "heat", "missiles", "group", "streak", "type"] as const;

/** The most tons the board takes of each role: the heaviest a 'Mech or a vehicle of any kind is built. */
const MOST_TONS = { mech: 200, vehicle: 555, vtol: 60, artillery: 555, infantry: 0 } as const;
const LEAST_MECH_TONS = 5;

/** The most damage to allow for one trooper: more than any platoon's share with two support weapons a squad. */
const MOST_TROOPER_DAMAGE = 5;

/** The most movement points a platoon has, by any way of getting about or on any creature. */
const PLATOON_MOVE = Math.max(...PLATOON_MOTIVES.map((motive) => motive.mp), ...BEASTS.map((beast) => beast.mp), ...SPECIALIZATIONS.map((one) => one.mp ?? 0));

/** The slots of each location of a critical hit table: six on the head, on a leg and on a mounting, twelve elsewhere. A narrow hull and an armless tripod have more in the center torso, 24 at most. */
const SHORT_LOCATIONS = new Set(["HD", "LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL", "LM", "RM", "CM"]);
const SLOT_KINDS: ReadonlySet<string> = new Set<SlotKind>([
  "engine", "gyro", "cockpit", "sensors", "lifeSupport", "shoulder", "upperArm", "lowerArm", "hand", "hip", "upperLeg", "lowerLeg", "foot",
  "weapon", "ammo", "heatSink", "jumpJet", "equipment", "none",
]);

/** The largest engine a 'Mech takes (the Large Engine Weight Table stops at it). */
const LARGEST_RATING = LARGE_VEHICLE_ENGINE.maxRating;

/**
 * The most armor to allow where the book's maximum is `most`. Some designs are printed over it and are kept as printed
 * (the Brian BRN-1's side torsos, a 50-ton anti-air hover vehicle), so a fifth over passes.
 */
const printed = (most: number): number => Math.ceil((most * 6) / 5);

const some = (value: number | undefined): boolean => value !== undefined && value !== 0;

/** Every row of structure the tonnage has in any edition: an edition may print its own legs. */
function structureRows(tons: number): StructureRow[] {
  const shared = INTERNAL_STRUCTURE.rows[tons] ?? (tons > SUPERHEAVY.standardMaxTons ? SUPERHEAVY.structure.rows[tons] : undefined);
  const own = LEGACY_EDITIONS.flatMap((edition) => {
    const row = rulesetOf(edition.id).rules?.structure?.rows[tons];
    return row === undefined ? [] : [{ ...shared, ...row } as StructureRow];
  });
  return shared === undefined ? own : [shared, ...own];
}

const columnOf = (code: string): keyof StructureRow => (code === "CT" ? "ct" : code === "LT" || code === "RT" ? "side" : code === "LA" || code === "RA" || code === "LM" || code === "RM" || code === "CM" ? "arm" : "leg");

/** The internal structure a location of this 'Mech may start with, the usual figure first. */
export function structureStandards(unit: BoardUnit, code: string): number[] {
  const superheavy = unit.tons > SUPERHEAVY.standardMaxTons;
  if (code === "HD") return [superheavy ? SUPERHEAVY.structure.headPoints : HEAD_STRUCTURE.points];
  const standard = structureRows(unit.tons).map((row) => row[columnOf(code)]);
  if (code === "CT" && isHedgehogBody(unit.locations) && unit.tons === HEDGEHOG_STRUCTURE.tons) standard.push(HEDGEHOG_STRUCTURE.CT);
  return standard;
}

/** A 'Mech's locations: each has the structure of its tonnage and no more armor than it holds (9 on the head, twice the structure elsewhere). */
function mechLocations(unit: BoardUnit, locations: Partial<Record<string, LocationState>>): string | null {
  const superheavy = unit.tons > SUPERHEAVY.standardMaxTons;
  for (const [code, place] of Object.entries(locations)) {
    if (place === undefined) continue;
    if (!structureStandards(unit, code).includes(place.structure)) return `the ${code} does not have the internal structure of its tonnage.`;
    const most = code === "HD" ? (superheavy ? SUPERHEAVY.structure.headMaxArmor : HEAD_MAX_ARMOR.points) : place.structure * 2;
    // An older book, or a rule in force, lets the rear of a torso take the location's maximum of its own.
    if (place.armor < 0 || place.armor > printed(most) || (place.rear ?? 0) < 0 || (place.rear ?? 0) > printed(most)) return `the ${code} carries more armor than it can hold.`;
  }
  return null;
}

/** The most Cruising MP the largest engine gives a vehicle of this motive type and tonnage, with its suspension. */
function mostCruise(motive: string, tons: number): number {
  const row = MOTIVES.find((one) => one.id === motive);
  const superHeavy = SUPER_HEAVY.motives[motive as keyof typeof SUPER_HEAVY.motives];
  const suspension = row?.suspension.find(([upTo]) => tons <= upTo)?.[1] ?? superHeavy?.suspension(tons) ?? 0;
  return Math.max(1, Math.floor((LARGEST_RATING + suspension) / tons));
}

function mostMove(unit: BoardUnit): number {
  if (unit.troopers !== undefined || unit.role === "infantry") return PLATOON_MOVE;
  if (unit.role === "mech") return Math.max(1, Math.floor(LARGEST_RATING / unit.tons));
  if (unit.vehicle !== undefined) return mostCruise(unit.vehicle.motive, unit.tons);
  // A vehicle whose record the board could not read in full: the lightest motive type allows the most.
  return Math.max(...MOTIVES.map((row) => mostCruise(row.id, unit.tons)));
}

/** What a scenario starts a unit of its roster with: the damage taken and the pilot. Nothing for any other unit. */
function rosterStart(unit: BoardUnit, scenario: Scenario | undefined): { lost: number; pilot: string } {
  const none = { lost: 0, pilot: "" };
  if (scenario === undefined) return none;
  const entry = scenario.sides.flatMap((side) => side.roster).find((one) => `scenario:${scenario.id}:${one.key}` === unit.id);
  if (entry === undefined) return none;
  const lost = (entry.start?.damage ?? []).reduce((total, hit) => total + (hit.armor ?? 0) + (hit.internal ?? 0), 0);
  return { lost, pilot: entry.pilot === undefined ? "" : pilotKey(entry.pilot) };
}

const pilotKey = (pilot: NonNullable<BoardUnit["pilot"]>): string => JSON.stringify([pilot.name ?? null, pilot.piloting ?? null, pilot.gunnery ?? null, pilot.rating ?? null]);

/** Whether anything has happened to the unit: damage past `allowed`, heat, a hit slot, a roll waiting or part of a turn. */
function used(unit: BoardUnit, allowed: number): boolean {
  return (
    (unit.damage ?? 0) !== allowed ||
    [unit.spent, unit.heat, unit.hexes, unit.heatBuilt, unit.pilotHits, unit.phaseDamage, unit.twist].some(some) ||
    [unit.fired, unit.jumped, unit.prone, unit.armsFlipped, unit.unconscious, unit.shutdown, unit.immobile, unit.dispersed, unit.planted].some((flag) => flag === true) ||
    [unit.limbs, unit.club, unit.arms, unit.frozen, unit.riders, unit.foam, unit.dented, unit.salvage, unit.bailout, unit.headHits, unit.struck].some((left) => left !== undefined) ||
    (unit.pending?.length ?? 0) > 0 ||
    Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((slot) => slot.hit === true)) ||
    (unit.weapons ?? []).some((weapon) => weapon.jammed === true || (weapon.lost ?? 0) > 0) ||
    (unit.troopers !== undefined && (unit.troopers.left !== unit.troopers.full || unit.troopers.hurt === true)) ||
    (unit.vehicle !== undefined &&
      ((unit.vehicle.motiveHits?.length ?? 0) > 0 || (unit.vehicle.crits?.length ?? 0) > 0 || unit.vehicle.stunned === true || unit.vehicle.destroyed === true || unit.vehicle.immobile === true))
  );
}

/**
 * Play takes its critical hits from the unit's own table, so a 'Mech with armor by location brings a whole one: every
 * location it has, with no more slots than the location holds, an engine in the center torso and known contents.
 */
function soundSlots(unit: BoardUnit): boolean {
  if (unit.slots === undefined) return unit.locations === undefined;
  const tables = Object.entries(unit.slots);
  if (Object.keys(unit.locations ?? {}).some((code) => (unit.slots?.[code]?.length ?? 0) === 0)) return false;
  if (unit.locations !== undefined && !(unit.slots["CT"] ?? []).some((slot) => slot.kind === "engine")) return false;
  return tables.every(([code, list]) => {
    const most = SHORT_LOCATIONS.has(code) ? 6 : code === "CT" ? 24 : 12;
    return Array.isArray(list) && list.length <= most && list.every((slot) => SLOT_KINDS.has(slot.kind) && (slot.sinks === undefined || slot.sinks === 1 || slot.sinks === 2));
  });
}

/** What a 'Mech's record decides and play reads: heat sinks, the critical hit table, arm flipping and the turret. */
function parts(unit: BoardUnit): string | null {
  const mech = mechRules(unit);
  if (unit.sinks !== undefined) {
    // Sinks past the engine's own weigh a ton each, and a double sink takes away two points.
    const most = mech ? 2 * (10 + Math.floor(unit.tons / 2)) : 0;
    if (!mech || !Number.isInteger(unit.sinks) || unit.sinks < 0 || unit.sinks > most) return "it has more heat sinks than its tonnage can carry.";
  }
  if (mech && !soundSlots(unit)) return "its critical hit table is not one its record could have.";
  if (unit.canFlip === true) {
    const hands = ["LA", "RA"].some((code) => (unit.slots?.[code] ?? []).some((slot) => slot.kind === "lowerArm" || slot.kind === "hand"));
    if (!mech || unit.body !== undefined && unit.body !== "biped" || hands) return "its arms cannot flip.";
  }
  if (unit.turret !== undefined && (mech || unit.role === "infantry" || unit.troopers !== undefined)) return "it has no turret.";
  // An extendable turret (data/extendable-turret.ts): 2 slots of its own mount in its location, holding only weapons that fire from there; it starts lowered.
  const ext = unit.extTurret;
  if (ext !== undefined) {
    const own = (unit.slots?.[ext.location] ?? []).filter((slot) => slot.mount === ext.mount).length;
    const there = new Set((unit.weapons ?? []).filter((weapon) => weapon.location === ext.location).flatMap((weapon) => weapon.mounts ?? []));
    if (!mech || own !== 2 || !ext.weapons.every((id) => there.has(id))) return "its extendable turret is not one its record could have.";
    if (unit.turretRaised === true) return "its extendable turret starts the game lowered.";
  }
  return null;
}

/** A platoon's own weapons: a printed range row, the bands read from it, and the damage its troopers add up to. */
function soundTroopWeapon(unit: BoardUnit, weapon: BoardWeapon): boolean {
  const { troopers } = unit;
  const fire = weapon.troops;
  if (fire === undefined || troopers?.hit === undefined || typeof weapon.name !== "string" || !soundTroopRow(fire.mods)) return false;
  const made = troopWeapon(weapon.name, weapon.damage, fire);
  return (["short", "medium", "long", "heat"] as const).every((figure) => made[figure] === weapon[figure]) && weapon.crew === undefined && weapon.missiles === undefined && Math.abs(weapon.damage - troopers.full * troopers.hit) <= 1;
}

function fault(unit: BoardUnit, weapons: ReadonlyMap<string, readonly WeaponRow[]>, scenario: Scenario | undefined): string | null {
  if (!ROLES.includes(unit.role) || (unit.weight !== undefined && !WEIGHT_CLASSES.includes(unit.weight)) || (unit.body !== undefined && !BODIES.includes(unit.body)) || (unit.hull !== undefined && narrowHullOf(unit.hull) === undefined)) {
    return "the board does not know this kind of unit.";
  }
  const { tons } = unit;
  const platoon = unit.role === "infantry" || unit.troopers !== undefined;
  if (!Number.isFinite(tons) || (platoon ? tons !== 0 : tons < (unit.role === "mech" ? LEAST_MECH_TONS : 1) || tons > MOST_TONS[unit.role])) {
    return "its tonnage is outside what the board takes.";
  }
  const hit = unit.troopers?.hit;
  if (hit !== undefined && !(hit >= 0 && hit <= MOST_TROOPER_DAMAGE)) return "its troopers do more damage than any weapon they could carry.";
  const start = rosterStart(unit, scenario);
  if (used(unit, start.lost)) return "it is not fresh: it carries damage, heat or part of a turn already played.";
  if ((unit.pilot === undefined ? "" : pilotKey(unit.pilot)) !== start.pilot) return "its pilot is not the one a scenario gives it.";

  if ((unit.armour ?? 0) > armourFor(tons)) return "it carries more armor than its tonnage allows.";
  if (unit.locations !== undefined) {
    if (mechRules(unit)) {
      const found = mechLocations(unit, unit.locations);
      if (found !== null) return found;
    } else {
      const places = Object.values(unit.locations).filter((place) => place !== undefined);
      const structure = Math.ceil(Math.round(tons * VEHICLE_RULES.structure.share * 1e6) / 1e6);
      if (places.some((place) => place.structure !== structure)) return "it does not have the internal structure of its tonnage.";
      const armor = places.reduce((total, place) => total + place.armor, 0);
      const most = Math.floor(tons * VEHICLE_RULES.armor.maxFactor.perTon + VEHICLE_RULES.armor.maxFactor.add);
      if (places.some((place) => place.armor < 0) || armor > printed(most)) return "it carries more armor than its tonnage allows.";
    }
  }

  if (!Number.isInteger(unit.move) || unit.move < 0 || unit.move > mostMove(unit)) return "it moves faster than a unit of its kind and tonnage can.";
  // Improved jump jets, and a design or two as printed, jump farther than the unit walks, but never past its running speed.
  if (some(unit.jump) && !(Number.isInteger(unit.jump) && (unit.jump ?? 0) > 0 && (unit.jump ?? 0) <= Math.ceil(unit.move * 1.5))) return "it jumps farther than it can.";

  const part = parts(unit);
  if (part !== null) return part;

  for (const weapon of unit.weapons ?? []) {
    if (weapon.troops !== undefined) {
      if (!soundTroopWeapon(unit, weapon)) return `its ${String(weapon.name)} is not one a platoon of its size could carry.`;
      continue;
    }
    if (weapon.crew !== undefined && !(platoon && Number.isInteger(weapon.crew) && weapon.crew >= FIELD_GUN_RULES.minCrew)) return `its ${String(weapon.name)} has no crew.`;
    const match = (weapons.get(weapon.name) ?? []).some((row) => FIGURES.every((figure) => row[figure] === weapon[figure]));
    if (!match) return `its ${String(weapon.name)} does not match the equipment table.`;
  }
  return null;
}

/** Why a shared table refuses this unit, in one sentence, or null when it is sound. */
export function checkUnit(unit: BoardUnit, weapons: ReadonlyMap<string, readonly WeaponRow[]>, scenario?: Scenario): string | null {
  const why = fault(unit, weapons, scenario);
  return why === null ? null : `${unit.name}: ${why}`;
}
