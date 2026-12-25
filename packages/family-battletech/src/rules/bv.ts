// Battle Value 2 of a 'Mech record: TechManual's method (the v4.1 replacement for pp. 302-314) with its tables (p. 315-317), and
// Interstellar Operations: Alternate Eras for the Land-Air 'Mech (p. 186) and the tripod (p. 188). The figures are in data/bv.ts.
// Nothing here throws: an item the book prints no BV for is left out of the total and listed in `unvalued`, and `complete`
// says so. The method is read as the book prints it; the places where the printed text is ambiguous are noted at the line.
import { coolantPacks } from "../data/coolant-pack";
import { narrowHullOf } from "../data/narrow-hull";
import { SOLARIS7_ARTICLE_MUNITIONS } from "../data/solaris7-mech-gear";
import { METALLIC_SMOKE_AMMO } from "../data/metallic-smoke";
import { SOLARIS7_MUNITIONS } from "../data/solaris7-weapon-figures";
import { COIL_IDS, coilMultiple } from "../data/video-game-weapons";
import {
  ADVANCED_BV_MODIFIERS,
  ARMOR_BV_MODIFIER,
  ARTEMIS_IDS,
  BV_METHOD,
  BV_RULE_ITEMS,
  CAPACITOR,
  CASE_ROWS,
  COOLANT_POD_IDS,
  DEAD_FIRE_AMMO_BV,
  DEFENSIVE_MUNITIONS,
  FACTORED_MUNITIONS,
  FLUID_MUNITIONS,
  ENGINE_BV_MODIFIER,
  EQUIPMENT_BV,
  GYRO_BV_MODIFIER,
  HEAT_EFFICIENCY_BONUS,
  HEAT_MULTIPLIER,
  IMPROVED_JUMP_JET_IDS,
  INDUSTRIAL_BV,
  INTERFACE_COCKPIT_BV,
  LAM_BV,
  LASER_INSULATOR_IDS,
  LAUNCHER_MUNITIONS,
  MUNITION_BV_MODIFIER,
  MACHINE_GUN_ARRAY_IDS,
  PHYSICAL_BV,
  RADICAL_HEAT_SINK,
  SKILL_MULTIPLIER,
  SPECIAL_MUNITIONS,
  SUPERHEAVY_ENGINE_BV_MODIFIER,
  SPEED_FACTOR,
  STRUCTURE_BV_MODIFIER,
  TARGET_MODIFIER,
  TARGETING_COMPUTER_IDS,
  TORSO_COCKPIT_BV,
  SKILL_MODIFIERS,
  UNFIXED,
  UNLISTED_IS_ZERO,
  MECHANICAL_JUMP_BOOSTER_BV,
  ONE_SHOT_BV,
  PROTOTYPE_IMPROVED_JUMP_JET,
  WEAPON_BV,
} from "../data/bv";
import { BV1_LEVEL_THREE } from "../data/bv1";
import { CONTROL_SYSTEM_BV_MULTIPLIERS } from "../data/control-systems";
import { oneShotId } from "../data/equipment/one-shot";
import { apocryphalIn } from "../data/rulesets";
import type { BvGroup, BvOptions } from "../data/bv";
import { QUAD_LAM } from "../data/quad-lam";
import { SPACE_LAM } from "../data/space-lam";
import { automaticCase } from "./case";
import { physicalDamage, talonsAddedDamage } from "./formulas";
import { arcLocation, armorTypeAt, armorTypesUsed, industrialRulesOf, mountParts, patchworkActive, superheavyOf, totalHeatSinks, walkMP } from "./mech";
import type { LocationCode, MechRecord, Mount } from "./mech";
import { launcherFamily } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { armorPoints, equipmentItems, heatSinkCapacity, jumpMP as jumpJets, mascOf, movementPenalty, own, roundHalfUp, stemOf, structureTotal, tidy, tsmOf } from "./walk";
import type { Item } from "./walk";
import { chosenMunition, dispenserBv } from "./munitions";
import { conversionGearBvFactor, conversionGearShareOf } from "./conversion-gear";

export interface PilotSkills {
  gunnery: number;
  piloting: number;
}
export interface Unvalued {
  mountId?: string;
  name: string;
  why: string;
}
export interface WeaponLine {
  mountId: string;
  name: string;
  unmodifiedBv: number;
  modifiedBv: number;
  heat: number;
  /** How it entered the Weapon Battle Rating: "full", "half" (past Heat Efficiency), "no heat", or (Battle Value 1 only) "rear half": a rear-firing weapon counted at half. */
  counted: "full" | "half" | "no heat" | "rear half";
  notes: string[];
  /** Set where the item is one an older edition lists and this one dropped: the rule its BV2 is worked by (our reading 2 of plan 1998). */
  derived?: DerivedBv;
}
/** A figure no current book prints for an item the current edition dropped, worked by a current rule and marked as derived. */
export interface DerivedBv {
  name: string;
  points: number;
  working: string;
  cites: { book: string; page: number }[];
}
export interface BvResult {
  /** Final Battle Value with the pilot's skills applied, rounded. */
  total: number;
  /** The Battle Value for a Gunnery 4, Piloting 5 pilot, rounded. */
  baseBv: number;
  pilot: PilotSkills;
  skillMultiplier: number;
  /** False when something on the record had no printed BV or a table did not know a key; the total leaves it out. */
  complete: boolean;
  defensive: {
    armor: number;
    structure: number;
    gyro: number;
    equipment: number;
    explosiveAmmo: number;
    subtotal: number;
    targetModifier: number;
    factor: number;
    rating: number;
    /** Battle Value 1 only: the 'Mech's tonnage, which that system adds to the Defensive Battle Rating (there `gyro` is 0). Absent under Battle Value 2. */
    tonnage?: number;
    /** Battle Value 1 only: the points taken off for heat the heat sinks cannot dissipate, (maximum potential heat - capacity) x 5, already out of `subtotal`. */
    heatSubtraction?: number;
  };
  offensive: {
    weapons: WeaponLine[];
    ammunition: number;
    equipment: number;
    tonnage: number;
    weaponRating: number;
    heatEfficiency: number;
    movementHeat: number;
    totalWeaponHeat: number;
    runMP: number;
    jumpMP: number;
    speedMP: number;
    speedFactor: number;
    rating: number;
    /** Battle Value 1 only: the targeting computer's BV, a share of its linked weapons' (already in `weaponRating`'s base). */
    targetingComputer?: number;
    /** Battle Value 1 only: the Base Weapon Battle Rating, before the heat adjustment; there `weaponRating` is the Modified Weapon Battle Rating that the Speed Factor multiplies. */
    baseWeaponRating?: number;
    /** Battle Value 1 only: the heat sink capacity the maximum potential heat is held against, and the heat stealth armor adds to that maximum in the heat adjustment (0 without it). */
    heatSinkCapacity?: number;
    stealthHeat?: number;
    /** Battle Value 1 only: the heat adjustment's X and Y and their sum, present when maximum potential heat exceeds the heat sink capacity. */
    heatAdjusted?: { x: number; y: number; rating: number };
  };
  /** `controlSystem`: the robotic or drone control system's multiplier on the whole BV (IO:AE p. 190), where the unit carries one; `conversionGear` is the fan-made conversion gear's multiplier on the base BV. */
  modifiers: { smallCockpit: boolean; torsoCockpit: boolean; tsm: boolean; industrialTsm: boolean; noFireControl: boolean; controlSystem?: number; conversionGear?: number };
  unvalued: Unvalued[];
  /** Items of the record that an older edition lists and this one dropped, each valued by a derived rule (plan 1998, reading 2). */
  derivedItems?: string[];
  derived?: DerivedBv[];
  /** Items counted as 0 because the books say equipment in none of their BV tables counts as 0 (TO:AUE p. 192); under Battle Value 1, the items the tables mark as having no BV of their own. */
  zeroByRule: Unvalued[];
  /** Battle Value 1 under an edition with Level Three rules, when one of them changes the figure: what the unit comes to at Level Two, and why that is the figure the book's unit tables print (Maximum Tech, Revised p. 6). */
  levelThreeNote?: string;
  /** The Level Two figure that note names. */
  levelTwoTotal?: number;
  /** Battle Value 1 only: what was added to the final BV beyond the two ratings (the C3 network share, the Arrow IV and TAG points). */
  additions?: { label: string; points: number }[];
  /** Battle Value 1 only: the book and pages the figure is worked from, for the calculator's cite line. Absent under Battle Value 2, whose cite line the panel keeps. */
  cite?: { book: string; firstPage: number; lastPage: number };
}

// ---------------------------------------------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------------------------------------------
interface Entry {
  id: string;
  bv: number;
  ammoBv?: number;
  options: BvOptions;
  cite: BvGroup["cite"];
  checked: BvGroup["checked"];
}
function indexOf(groups: BvGroup[]): Map<string, Entry> {
  const map = new Map<string, Entry>();
  for (const group of groups) {
    for (const [id, bv, ammoBv, options = {}] of group.rows) map.set(id, { id, bv, ammoBv, options, cite: group.cite, checked: group.checked });
  }
  return map;
}
const WEAPONS = indexOf(WEAPON_BV);
// A one-shot launcher's rows (the plain and the improved kind) carry the launcher's one-shot figure and a quarter of its heat.
for (const [launcher, bv] of Object.entries(ONE_SHOT_BV.rows)) {
  for (const tag of ONE_SHOT_BV.tags) {
    const id = oneShotId(launcher, tag);
    WEAPONS.set(id, { id, bv, options: { heat: "oneShot" }, cite: ONE_SHOT_BV.cite, checked: ONE_SHOT_BV.checked });
  }
}
const EQUIPMENT = indexOf(EQUIPMENT_BV);
/** Ammunition row id to the entry whose ammunition it is; the first claim on a row stands. */
const AMMO = new Map<string, Entry>();
for (const entry of [...WEAPONS.values(), ...EQUIPMENT.values()]) {
  if (entry.ammoBv === undefined) continue;
  for (const id of entry.options.ammo ?? [`ammo-${entry.id}`]) if (!AMMO.has(id)) AMMO.set(id, entry);
}

/** The printed BV entry of a catalog row (a weapon's, else an equipment item's), for the other unit kinds' Battle Value (rules/aero-bv.ts). */
export function bvEntryOf(id: string): { bv: number; ammoBv?: number; options: BvOptions; cite: BvGroup["cite"] } | undefined {
  return WEAPONS.get(id) ?? EQUIPMENT.get(id);
}
/** The entry whose ammunition a catalog ammunition row is. */
export function ammoBvEntryOf(id: string): { id: string; ammoBv?: number; options: BvOptions; cite: BvGroup["cite"] } | undefined {
  return AMMO.get(id);
}

/** The launcher ammunition a munition counts as: the ammunition entry of the missile launcher on the unit that the munition feeds. A reason, in
 * place of an entry, when the unit has no such launcher or has launchers whose ammunition is worth different amounts (so which one the bin
 * is for is not known). Launchers with the same ammunition BV give the same figure whichever is meant; the first one holds the bin. A bin that
 * says what it is loaded as (`loadedAs`, the standard ammunition row) is for that launcher. */
export function launcherAmmo(row: EquipmentRow, items: { row: EquipmentRow }[], loadedAs?: string): Entry | string {
  const named = loadedAs === undefined ? undefined : AMMO.get(loadedAs);
  if (named?.ammoBv !== undefined) return named;
  const found = new Map<string, Entry>();
  for (const { row: launcher } of items) {
    // An iATM fires the ATM's ER and HE rounds (IO:AE p. 59); they count as its own ammunition (p. 190).
    const feed = launcherFamily(launcher.id)?.feed;
    const family = feed === "ac" ? undefined : feed;
    const entry = WEAPONS.get(launcher.id);
    if (family && row.feeds?.includes(family) && entry?.ammoBv !== undefined) found.set(entry.id, entry);
  }
  const launchers = [...found.values()];
  if (launchers.length === 0) return "a munition with no launcher on the unit that it fits, so its BV is not known";
  if (new Set(launchers.map((e) => e.ammoBv)).size > 1) return "a munition that fits launchers whose ammunition is worth different amounts, so which it is for is not known";
  return launchers[0] as Entry;
}

/** Dead-Fire ammunition counts as the ammunition of the launcher size it is fired from (DEAD_FIRE_AMMO_BV, IO:AE p. 190): the launcher's entry carrying that figure a ton. A reason, in
 * place of an entry, when no launcher of its family is on the unit or the launchers on it are worth different amounts (which size the bin is for is not known); undefined
 * for any other row. An MML feeds both families, each in its own mode. */
function deadFireAmmo(row: EquipmentRow, items: { row: EquipmentRow }[]): Entry | string | undefined {
  const family = own(DEAD_FIRE_AMMO_BV.family, stemOf(row.id));
  if (family === undefined) return undefined;
  const found = new Map<string, Entry>();
  for (const { row: launcher } of items) {
    const parts = /^(lrm|srm|mml)-(\d+)-(is|clan)$/.exec(launcher.id);
    const entry = WEAPONS.get(launcher.id);
    const value = parts && (parts[1] === family || parts[1] === "mml") ? own(DEAD_FIRE_AMMO_BV.perTon, parts[1] === "mml" ? `mml-${family}` : family)?.[Number(parts[2])] : undefined;
    if (entry && value !== undefined) found.set(entry.id, { ...entry, ammoBv: value });
  }
  const launchers = [...found.values()];
  if (launchers.length === 0) return "a Dead-Fire munition with no launcher on the unit that it fits, so its BV is not known";
  if (new Set(launchers.map((e) => e.ammoBv)).size > 1) return "a Dead-Fire munition that fits launchers of different sizes, so which size the bin is for is not known";
  return launchers[0] as Entry;
}

/** A munition whose ammunition BV is its launcher's times a factor (FACTORED_MUNITIONS: the improved ATM munitions, the fuel-air shells): the entry of the launcher on the unit that fires it,
 * with the factor applied to the ammunition figure. A reason, in place of an entry, when the unit has no such launcher or has launchers whose ammunition is worth different amounts;
 * undefined for any other row. */
function factoredAmmo(row: EquipmentRow, items: { row: EquipmentRow }[]): Entry | string | undefined {
  const rule = own(FACTORED_MUNITIONS.rows, stemOf(row.id)) ?? (FLUID_MUNITIONS.stems.includes(stemOf(row.id)) ? { launcher: FLUID_MUNITIONS.launcher, factor: 1 } : undefined);
  if (rule === undefined) return undefined;
  const fires = new RegExp(rule.launcher);
  const found = new Map<string, Entry>();
  for (const { row: launcher } of items) {
    const entry = WEAPONS.get(launcher.id);
    if (entry?.ammoBv !== undefined && fires.test(launcher.id)) found.set(entry.id, { ...entry, ammoBv: entry.ammoBv * rule.factor });
  }
  const launchers = [...found.values()];
  if (launchers.length === 0) return "a munition with no launcher on the unit that fires it, so its BV is not known";
  if (new Set(launchers.map((e) => e.ammoBv)).size > 1) return "a munition that fits launchers whose ammunition is worth different amounts, so which it is for is not known";
  return launchers[0] as Entry;
}

/** The Alternative Munitions Table's modifier for a bin (MUNITION_BV_MODIFIER, TO:AUE p. 198): from the munition row the bin is, or from the munition word a Mordel file tags a standard
 * bin with ("[Tandem Charge]"). 0 for any other bin, and for a munition the edition's own book prints with no surcharge (the Core Rulebook's, errata v0.2 p. 1). */
export function munitionModifier(row: Pick<EquipmentRow, "id">, mountName: string, editionId: string): number {
  const exempt = own(MUNITION_BV_MODIFIER.noSurcharge, editionId) ?? [];
  const stem = stemOf(row.id);
  const byRow = own(MUNITION_BV_MODIFIER.rows, stem);
  if (byRow !== undefined) return exempt.includes(stem) ? 0 : byRow.modifier;
  const tag = /\[([^\]]+)\]\s*$/.exec(mountName)?.[1]?.toLowerCase().replace(/[^a-z]/g, "");
  if (tag === undefined) return 0;
  for (const [key, rule] of Object.entries(MUNITION_BV_MODIFIER.rows)) {
    // A tag on more than one row (the SRM and LRM kinds) carries the same modifier on each; the mortar's armor-piercing shell is the one tag limited to its ammunition.
    if (rule.tag !== tag || (rule.launcher !== undefined && !row.id.includes(rule.launcher))) continue;
    return exempt.includes(key) ? 0 : rule.modifier;
  }
  return 0;
}

/** The ammunition BV of a munition the Battle Value tables give by a rule (Dead-Fire by launcher size, the factored munitions), for the other unit kinds: the entry carrying that figure, a reason
 * in place of one, or undefined for any other row. `launchers` are the catalog rows of the weapons on the unit. */
export function munitionAmmoEntry(row: EquipmentRow, launchers: EquipmentRow[]): { id: string; ammoBv?: number; options: BvOptions } | string | undefined {
  const items = launchers.map((r) => ({ row: r }));
  return deadFireAmmo(row, items) ?? factoredAmmo(row, items);
}
/** The launcher ammunition a munition of LAUNCHER_MUNITIONS (Artemis-capable rounds and the like) counts as on a vehicle; undefined for any other row. */
export const launcherMunitionEntry = (row: EquipmentRow, launchers: EquipmentRow[], loadedAs?: string): Entry | string | undefined =>
  LAUNCHER_MUNITIONS.stems.includes(stemOf(row.id)) || METALLIC_SMOKE_AMMO.includes(stemOf(row.id)) || SOLARIS7_ARTICLE_MUNITIONS.includes(stemOf(row.id)) ? launcherAmmo(row, launchers.map((r) => ({ row: r })), loadedAs) : undefined;
/** What a bin of the munition adds to the unit's Defensive Battle Value for each ton, where the tables print that (Retro-Streak ammunition, IO:AE p. 190), else undefined. */
export const defensiveMunitionBv = (row: EquipmentRow): number | undefined => own(DEFENSIVE_MUNITIONS.rows, stemOf(row.id));
/** The most Retro-Streak ammunition may add: the BV of the Streak SRM launchers on the unit that can fire it, as ammunition BV is held to its weapons (book panel, IO:AE p. 187: the
 * "other appropriate rules" of the Battle Value method apply). `launchers` are the catalog rows of the unit's weapons. */
export const retroStreakCap = (launchers: EquipmentRow[]): number => launchers.reduce((sum, r) => sum + (/^streak-srm-\d+-(is|clan)$/.test(r.id) ? (WEAPONS.get(r.id)?.bv ?? 0) : 0), 0);

/** The bands of the Target Movement Modifier table. */
function movementModifier(hexes: number, jumped: boolean): number {
  const band = TARGET_MODIFIER.bands.find(([most]) => hexes <= most);
  return (band?.[1] ?? 0) + (jumped ? TARGET_MODIFIER.jumpBonus : 0);
}

/** Speed Factor: the table to 25, the book's formula beyond it, to two decimals. */
export function speedFactor(speedMP: number): number {
  const table = SPEED_FACTOR.table;
  if (speedMP < table.length) return table[Math.max(0, speedMP)] ?? 1;
  return Math.round((1 + (speedMP - 5) / 10) ** SPEED_FACTOR.exponent * 100) / 100;
}

/** BV Skill Multiplier; a skill outside 0 to 8 is held to the table's edge. */
export function skillMultiplier(pilot: PilotSkills): number {
  const clamp = (n: number) => Math.min(8, Math.max(0, Math.round(n)));
  return SKILL_MULTIPLIER.rows[clamp(pilot.gunnery)]?.[clamp(pilot.piloting)] ?? 1;
}

/** An extended fuel tank "is treated as an ammo bin in combat" (TechManual printed p.244), so each slot counts as explosive for the Defensive Battle Rating. */
const FUEL_TANK_IDS = ["extended-fuel-tank-is", "extended-fuel-tank-clan"];
const ARMS: LocationCode[] = ["LA", "RA"];
const INWARD: Partial<Record<LocationCode, LocationCode>> = { LA: "LT", RA: "RT" }; // Damage Transfer Diagram, Total Warfare p. 123
/** Where damage goes on from each location, the legs apart (TO:AUE p. 193: CASE II covers its own location and one out, excepting the legs). */
const TRANSFERS_TO: Partial<Record<LocationCode, LocationCode>> = { LA: "LT", RA: "RT", LT: "CT", RT: "CT" };
const PARTIAL_WING_IDS = ["partial-wing-is", "partial-wing-clan"];
const PARTIAL_WING_BV = { mediumMaxTons: 55, lightMedium: 2, heavyAssault: 1, heat: 3 };
const SUPERCHARGER_IDS = ["supercharger-is", "supercharger-clan"];
const CASE_II_IDS =["case-ii-is", "case-ii-clan"];

// ---------------------------------------------------------------------------------------------------------------
// The calculation
// ---------------------------------------------------------------------------------------------------------------
export function battleValue(record: MechRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }): BvResult {
  const unvalued: Unvalued[] = [];
  const zeroByRule: Unvalued[] = [];
  // An older edition's items, which this one dropped (plan 1998, task 5): each is valued by a current rule and marked derived.
  const apocrypha = apocryphalIn(record.editionId);
  const derived: DerivedBv[] = [];
  const derivedItems: string[] = [];
  /** An item with no table line: 0 by the books' rule if it is equipment from TechManual or Tactical Operations, else reported
   * as unvalued. Ammunition is never 0 by that rule: a special munition carries its launcher's ammunition BV (TO:AUE p. 198). */
  const unlisted = (item: { mount: Mount; row: EquipmentRow }, why: string) => {
    const fixed = own(UNFIXED, item.row.id) ?? (SPECIAL_MUNITIONS.stems.includes(stemOf(item.row.id)) ? SPECIAL_MUNITIONS.why : undefined);
    if (fixed) unvalued.push({ mountId: item.mount.id, name: item.mount.name, why: fixed });
    else if (item.row.kind !== "ammunition" && UNLISTED_IS_ZERO.books.includes(item.row.cite.book)) zeroByRule.push({ mountId: item.mount.id, name: item.mount.name, why: "in none of the BV tables: counts as 0 (TO:AUE p. 192)" });
    else unvalued.push({ mountId: item.mount.id, name: item.mount.name, why });
  };
  const note = (mount: Mount | undefined, name: string, why: string) => unvalued.push({ mountId: mount?.id, name, why });
  const { chassis } = record;

  // Every mount once, with its catalog row; one the catalog does not know is reported.
  const { items, unknown } = equipmentItems(record, catalog);
  for (const mount of unknown) note(mount, mount.name, "not in our equipment table");
  const has = (ids: string[]) => items.some((i) => ids.includes(i.row.id));
  /** Tons of ammunition in a bin, for BV per ton; a bin whose weight is not known counts as a ton. */
  const binTons = (tons: number | undefined) => (tons !== undefined && tons > 0 ? tons : 1);
  // The fan-made quad Land-Air 'Mech has the three modes of a standard one (data/quad-lam.ts).
  const standardLam = record.configuration === "lam" || record.configuration === QUAD_LAM;
  const isLam = standardLam || record.configuration === "bimodal-lam" || record.configuration === SPACE_LAM; // the fan-made space one has a bimodal one's two forms (data/space-lam.ts)
  const patchwork = patchworkActive(record);
  const stealth = chassis.armorType === "stealth" && !patchwork; // stealth armor installed as patchwork gives no stealth modifiers (TO:AUE p.189)
  const tsm = tsmOf(record, items) !== undefined;
  // Industrial TSM follows the TSM rules but for its movement (Total Warfare p. 143), so it doubles physical weapon damage too.
  const industrialTsm = chassis.myomer === "industrial-tsm" || items.some((i) => i.row.id === "industrial-tsm-is");
  const mascFound = mascOf(record, items);
  const masc = mascFound.mounts.length > 0; // a chassis that only names MASC has no MASC to run on: the mount is what counts (the placement check asks for it)

  // ---- Movement -------------------------------------------------------------------------------------------------
  const penalty = movementPenalty(record, catalog);
  const walk = Math.max(0, (walkMP(record) ?? Math.max(0, Math.floor(chassis.engine.rating / Math.max(1, record.tons)))) - penalty.walk);
  // TSM adds 2 Walking MP from 9 heat (Total Warfare p. 143), where the heat scale has already taken 1 (p. 159): the most it
  // can legally generate is 1 more than its Walking MP.
  const walkMax = tsm ? walk + BV_METHOD.tsmWalkBonus : walk;
  // Shields take Walking MP away (Running follows from it, above) and hardened armor takes Running MP alone; the Defensive and Speed
  // Factors count the result (TO:AUE p. 192); a large shield's "no jumping" is not counted, the jump rating is used as normal (p. 193).
  // A Supercharger also doubles the Walking MP (the Triple-Strength Myomer bonus first), and with MASC the two give 2.5 times, rounded up; the Defensive and Speed Factors use that maximum (TO:AUE pp. 157, 194).
  const supercharger = has(SUPERCHARGER_IDS);
  const unpenalizedRun = masc && supercharger ? Math.ceil(walkMax * 2.5) : supercharger ? walkMax * 2 : masc ? walk * 2 : Math.ceil(walkMax * 1.5);
  const runMP = Math.max(0, unpenalizedRun - penalty.run); // MASC: double the Walking MP, Total Warfare p. 137; running: p. 53
  // A UMU is calculated as if it were a jump jet (TO:AUE p.192, the BattleMech UMU System entry); the highest of the two movements counts.
  const jumpBase = Math.max(jumpJets(items, record), items.filter((i) => BV_RULE_ITEMS.superCooledMyomer.umuIds.includes(i.row.id)).length);
  // A Partial Wing adds Jumping MP to a unit that can jump, counted at standard atmosphere: 2 for a light or medium Mech, 1 for a heavy or assault one (TO:AUE pp. 107, 194).
  const partialWing = has(PARTIAL_WING_IDS);
  const jetMP = jumpBase + (partialWing && jumpBase > 0 ? (record.tons <= PARTIAL_WING_BV.mediumMaxTons ? PARTIAL_WING_BV.lightMedium : PARTIAL_WING_BV.heavyAssault) : 0);
  // Mechanical Jump Boosters: the Jumping MP the designer chose (each leg's mount carries it); the longer of the two jumps counts (TO:AUE pp. 105, 192).
  const boosterMP = items.reduce((most, i) => (MECHANICAL_JUMP_BOOSTER_BV.ids.includes(i.row.id) ? Math.max(most, i.mount.amount ?? i.row.amount?.min ?? 0) : most), 0);
  // A coolant backpack rules out jumping altogether (Stardate Vol. 3 No. 2, p. 86); that a shield's does not count here is the shield rule's own.
  const jumpMP = coolantPacks(record) > 0 ? 0 : Math.max(jetMP, boosterMP);
  const improvedJets = has(IMPROVED_JUMP_JET_IDS);
  const prototypeJets = has(PROTOTYPE_IMPROVED_JUMP_JET.ids);
  const cruise = jumpMP * LAM_BV.cruisePerJumpMP;
  const flank = Math.ceil(cruise * LAM_BV.flankFactor);

  // ---- Defensive Battle Rating ----------------------------------------------------------------------------------
  const armorModOf = (type: string) => own(ARMOR_BV_MODIFIER.values, type) ?? own(ADVANCED_BV_MODIFIERS.armor, type)?.value;
  const armorMod = armorModOf(chassis.armorType);
  const structureMod = own(STRUCTURE_BV_MODIFIER.values, chassis.structure) ?? own(ADVANCED_BV_MODIFIERS.structure, chassis.structure)?.value;
  // A superheavy 'Mech has an engine table of its own (IO:AE printed p.188).
  const engineMod = (superheavyOf(record) ? own(SUPERHEAVY_ENGINE_BV_MODIFIER.values, chassis.engine.type) : undefined) ?? own(ENGINE_BV_MODIFIER.values, chassis.engine.type) ?? own(ADVANCED_BV_MODIFIERS.engine, chassis.engine.type)?.value;
  // An interface cockpit: a 'Mech with no gyro is counted as having a standard one (IO:AE p. 187).
  const interfaceCockpit = INTERFACE_COCKPIT_BV.cockpits.includes(chassis.cockpit);
  const gyroMod = own(GYRO_BV_MODIFIER.values, interfaceCockpit && chassis.gyro === "none" ? INTERFACE_COCKPIT_BV.gyrolessCountsAs : chassis.gyro);
  for (const [what, value, key] of [
    ...armorTypesUsed(record).map((type) => ["armor type", armorModOf(type), type] as const),
    ["internal structure type", structureMod, chassis.structure],
    ["engine type", engineMod, chassis.engine.type],
    ["gyro type", gyroMod, chassis.gyro],
  ] as const) {
    if (value === undefined) note(undefined, `${what} "${key}"`, "no printed Battle Value modifier; counted as 1.0");
  }
  const structure = structureTotal(record);
  // A torso-mounted cockpit doubles the center torso armor, front and rear together, before the armor modifier (TO:AUE p. 193).
  const torsoCockpit = chassis.cockpit === TORSO_COCKPIT_BV.cockpit;
  const centerTorso = record.armor.CT ? record.armor.CT.front + (record.armor.CT.rear ?? 0) : 0;
  // A Blue Shield adds to the armor and the structure modifier, on top of the type's own (TO:AUE pp. 192-193).
  const blueShield = has(BV_RULE_ITEMS.blueShield.ids);
  const saviour = BV_RULE_ITEMS.blueSaviour;
  const blueSaviour = has(saviour.ids);
  const shieldMod = (blueShield ? BV_RULE_ITEMS.blueShield.modifier : 0) + (blueSaviour ? saviour.modifier : 0);
  const armorTotal = armorPoints(record) + (torsoCockpit ? centerTorso * (TORSO_COCKPIT_BV.armorFactor - 1) : 0);
  // HarJel II and III multiply the armor BV of the location they are in, on top of the armor type (IO:AE p.185).
  const harjel = new Map<LocationCode, number>();
  for (const { mount, row } of items) {
    const multiplier = own(BV_RULE_ITEMS.harjel.multipliers, row.id);
    if (multiplier !== undefined && mount.location !== null) harjel.set(mount.location, (harjel.get(mount.location) ?? 1) * multiplier);
  }
  let harjelArmor = 0;
  for (const [loc, multiplier] of harjel) {
    const a = record.armor[loc];
    if (a) harjelArmor += (a.front + (a.rear ?? 0)) * (torsoCockpit && loc === "CT" ? TORSO_COCKPIT_BV.armorFactor : 1) * (multiplier - 1);
  }
  // Patchwork armor: the modified rating is worked out location by location and summed before the armor factor (TO:AUE p.194).
  const patchworkArmor = (): number => {
    let sum = 0;
    for (const [loc, a] of Object.entries(record.armor) as [LocationCode, { front: number; rear?: number } | undefined][]) {
      if (!a) continue;
      const points = a.front + (a.rear ?? 0);
      const cockpit = torsoCockpit && loc === "CT" ? TORSO_COCKPIT_BV.armorFactor : 1;
      sum += (points * cockpit + points * cockpit * ((harjel.get(loc) ?? 1) - 1)) * ((armorModOf(armorTypeAt(record, loc)) ?? 1) + shieldMod);
    }
    return sum * BV_METHOD.armorFactor;
  };
  const armor = patchwork ? patchworkArmor() : (armorTotal + harjelArmor) * BV_METHOD.armorFactor * ((armorMod ?? 1) + shieldMod);
  const structureBv = structure * BV_METHOD.structureFactor * ((structureMod ?? 1) + shieldMod) * (engineMod ?? 1);
  const gyro = record.tons * (gyroMod ?? 1);

  // Defensive equipment: the items marked with a dagger, and the anti-missile ammunition up to the systems' own BV.
  let defensiveEquipment = blueSaviour ? saviour.antiMissile : 0;
  let retroStreak = 0;
  const defensiveAmmo = new Map<string, { systems: number; ammo: number }>();
  for (const { row, tons } of items) {
    const entry = EQUIPMENT.get(row.id) ?? WEAPONS.get(row.id);
    if (entry?.options.defensive) {
      defensiveEquipment += entry.bv;
      if (entry.options.defensiveAmmo) defensiveAmmo.set(entry.id, { systems: (defensiveAmmo.get(entry.id)?.systems ?? 0) + entry.bv, ammo: defensiveAmmo.get(entry.id)?.ammo ?? 0 });
    }
    // Retro-Streak ammunition adds its figure to the Defensive Battle Value (IO:AE p. 190).
    const defensiveMunition = row.kind === "ammunition" ? defensiveMunitionBv(row) : undefined;
    if (defensiveMunition !== undefined) retroStreak += defensiveMunition * binTons(tons);
    const ammoEntry = row.kind === "ammunition" ? AMMO.get(row.id) : undefined;
    if (ammoEntry?.options.defensiveAmmo) {
      const seen = defensiveAmmo.get(ammoEntry.id) ?? { systems: 0, ammo: 0 };
      defensiveAmmo.set(ammoEntry.id, { ...seen, ammo: seen.ammo + (ammoEntry.ammoBv ?? 0) * binTons(tons) });
    }
  }
  // An armored component: 5 percent of the protected item's BV for each of its slots, or 5 points a slot if the item has none (TO:AUE p.192).
  const armoredRule = BV_RULE_ITEMS.armoredComponent;
  for (const { mount, row } of items) {
    if (!armoredRule.ids.includes(row.id)) continue;
    const host = items.find((i) => i.mount.id === mount.linkedTo);
    if (!host) {
      // Linked to no item at all: it armors slots of a fixed part, which has no BV of its own.
      // The gyro has a BV of its own in the defensive rating, so each slot is 5 percent of that; the other parts have none.
      if (mount.linkedTo === undefined) defensiveEquipment += Math.max(1, mount.amount ?? 1) * (/^gyro$/i.test(mount.armors ?? "") && gyro > 0 ? gyro * armoredRule.share : armoredRule.noBvPerSlot);
      continue;
    }
    const hostBv = (WEAPONS.get(host.row.id) ?? EQUIPMENT.get(host.row.id))?.bv ?? 0;
    defensiveEquipment += host.slots * (hostBv > 0 ? hostBv * armoredRule.share : armoredRule.noBvPerSlot);
  }
  for (const { systems, ammo } of defensiveAmmo.values()) defensiveEquipment += Math.min(systems, ammo);
  defensiveEquipment += Math.min(retroStreak, retroStreakCap(items.map((i) => i.row)));

  // Explosive ammunition and Gauss weapons: points per critical slot, by where the slot is.
  // A Clan 'Mech with an XXL engine loses points for explosive slots as an Inner Sphere XL does, and so does an Inner Sphere XXL (TO:AUE p. 193). The book says
  // "in any location" (TM p. 302); we take Mordel's and MegaMek's reading (Scott, discussion #3, 2026-12-19; owner ruling the same day): CASE in an arm, a Clan
  // 'Mech's automatic one too, stops the damage there, so only a slot whose damage can reach an engine of three or more side torso slots is exposed.
  // A large engine counts as its kind (TO:AUE p. 120: large engines play as their smaller equivalents).
  const xxl = ["xxl", "xxl-clan", "large-xxl", "large-xxl-clan"].includes(chassis.engine.type);
  const clanMech = automaticCase(record); // automatic CASE comes with a Clan internal structure, not a Clan engine (TM p.210); an explicit Clan CASE elsewhere protects only its own location
  const openTorsos = chassis.engine.type === "xl" || chassis.engine.type === "large-xl" || xxl;
  const caseAt = (loc: LocationCode | null): number | undefined => {
    const found = items.filter((i) => i.mount.location === loc && own(CASE_ROWS, i.row.id) !== undefined);
    return found.length === 0 ? undefined : Math.max(...found.map((i) => CASE_ROWS[i.row.id] ?? 0));
  };
  /** The fraction of the full penalty left on a slot in this location, as a multiplier (0 protected, 1 exposed); prototype CASE leaves 8 of 15. */
  const exposure = (loc: LocationCode | null): number => {
    if (loc === null) return 1;
    // CASE II: nothing is taken off for ammunition or Gauss weapons in its own location or one out (TO:AUE p. 193).
    const caseII = (at: LocationCode | undefined) => at !== undefined && items.some((i) => i.mount.location === at && CASE_II_IDS.includes(i.row.id));
    if (caseII(loc) || caseII(TRANSFERS_TO[loc])) return 0;
    if (openTorsos && !ARMS.includes(loc)) return 1;
    if (clanMech) return ["LT", "RT", "LA", "RA"].includes(loc) ? 0 : 1; // Clan 'Mechs are assumed to have CASE (the book's footnote)
    const own1 = caseAt(loc);
    const prototype = (v: number | undefined) => (v === undefined ? 1 : v === 0 ? 0 : v / BV_METHOD.explosiveAmmoPerSlot);
    if (ARMS.includes(loc)) {
      // The penalty falls on arm ammunition "not protected by CASE in its location, or in the next location inward": CASE in
      // either place protects it, the better of the two counting.
      return openTorsos ? prototype(own1) : Math.min(prototype(own1), prototype(caseAt(INWARD[loc] ?? null)));
    }
    if (loc === "LT" || loc === "RT") return prototype(own1);
    return 1; // center torso, head and every leg
  };
  // PPC capacitors, each with the PPC it is paired with: the one it is linked to, else an unpaired one in its location that
  // the pair table lists; undefined when there is none.
  const capacitors = new Map<Item, Item | undefined>();
  for (const cap of items.filter((i) => CAPACITOR.ids.includes(i.row.id))) {
    const taken = new Set(capacitors.values());
    const host = items.find((i) => i.mount.id === cap.mount.linkedTo) ?? items.find((i) => !taken.has(i) && i.mount.location === cap.mount.location && own(CAPACITOR.bv, i.row.id) !== undefined);
    capacitors.set(cap, host && own(CAPACITOR.bv, host.row.id) !== undefined ? host : undefined);
  }
  // A split Gauss weapon's slots count where each part lies (TechManual p.57): a part in a protected location adds nothing.
  const gaussPoints = (item: Item, slots: number) =>
    mountParts(item.mount, slots).reduce((sum, part) => sum + part.count * BV_METHOD.gaussPerSlot * (exposure(part.location) > 0 ? 1 : 0), 0);

  let explosive = 0;
  // A Blue Shield counts as a Gauss weapon with a slot in every location but the head, however its mounts are written (TO:AUE p. 193); the Blue Saviour has one in the head too.
  if (blueShield || blueSaviour) for (const loc of Object.keys(record.armor) as LocationCode[]) if ((loc !== "HD" || blueSaviour) && exposure(loc) > 0) explosive += BV_METHOD.gaussPerSlot;
  // A superheavy 'Mech's explosive slots count once each, however many rounds of ammunition share the cell (IO:AE printed p.188: "per slot").
  const packedCells = new Set<string>();
  // A PPC with its capacitor is treated as a Gauss weapon (the table's double dagger, TO:AUE p. 194): every slot of the pair.
  for (const [cap, host] of capacitors) if (host) explosive += gaussPoints(cap, cap.slots) + gaussPoints(host, host.slots);
  for (const item of items) {
    const { mount, row, slots } = item;
    const ammoEntry = row.kind === "ammunition" ? AMMO.get(row.id) : undefined;
    const fuel = (isLam && LAM_BV.fuelSlotIds.includes(row.id)) || FUEL_TANK_IDS.includes(row.id);
    if ((row.kind === "ammunition" && !ammoEntry?.options.inert && !FLUID_MUNITIONS.inert.includes(stemOf(row.id))) || fuel) {
      const cell = superheavyOf(record) && mount.location !== null && mount.slot !== null ? `${mount.location}:${mount.slot}` : undefined;
      if (cell === undefined || !packedCells.has(cell)) explosive += slots * BV_METHOD.explosiveAmmoPerSlot * exposure(mount.location);
      if (cell !== undefined) packedCells.add(cell);
    }
    const entry = WEAPONS.get(row.id) ?? EQUIPMENT.get(row.id);
    if (entry?.options.gauss || entry?.options.gaussSlots) explosive += gaussPoints(item, entry.options.gaussSlots ?? slots);
    if (COOLANT_POD_IDS.includes(row.id)) explosive += slots; // 1 point a slot (TO:AUE p. 193)
    if (PROTOTYPE_IMPROVED_JUMP_JET.ids.includes(row.id)) explosive += slots * PROTOTYPE_IMPROVED_JUMP_JET.explosivePerSlot; // IO errata v1.21
    if (own(BV_RULE_ITEMS.harjel.multipliers, row.id) !== undefined) explosive += slots * BV_RULE_ITEMS.harjel.perSlot; // 1 point a critical slot (IO:AE p. 185)
  }
  const defensiveSubtotal = Math.max(BV_METHOD.minimumDefensive, armor + structureBv + gyro + defensiveEquipment - explosive);

  // Target Movement Modifier: the highest the 'Mech can present (running or MASC, jumping, a standard LAM's AirMech flank, stealth armor).
  const modifiers = [movementModifier(runMP, false)];
  if (jumpMP > 0) modifiers.push(movementModifier(jumpMP, true));
  if (standardLam && jumpMP > 0) modifiers.push(movementModifier(flank, false) + LAM_BV.airborneModifier);
  // The Chameleon LPS and the Null-Signature System add the long-range modifier; the Void-Signature System raises it to +3, or adds 1 on a tie (TO:AUE pp. 193-194).
  const signature = BV_RULE_ITEMS.signature;
  // The two long-range systems are cumulative when both are fitted (TO:AUE pp. 112 and 148, owner ruling 2026-11-26): each adds its own modifier.
  const longRangeSystems = signature.longRangeIds.filter((id) => has([id])).length;
  let targetModifier = Math.max(...modifiers) + (stealth ? BV_METHOD.stealthTargetModifier : 0) + (narrowHullOf(record.configuration)?.bvModifier ?? 0) + longRangeSystems * signature.longRangeModifier;
  if (has(signature.voidIds)) targetModifier = Math.max(targetModifier, signature.voidModifier) + (targetModifier === signature.voidModifier ? 1 : 0);
  const factor = 1 + targetModifier / 10;
  const defensiveRating = defensiveSubtotal * factor;

  // ---- Offensive Battle Rating ----------------------------------------------------------------------------------
  const sinkCapacity = heatSinkCapacity(record);
  const sinks = sinkCapacity ?? totalHeatSinks(chassis.heatSinks);
  if (sinkCapacity === null) note(undefined, `heat sink type "${chassis.heatSinks.type}"`, "how much heat one dissipates is not known; counted as 1");
  const pods = items.filter((i) => COOLANT_POD_IDS.includes(i.row.id)).length;
  // Coolant pods: heat sinks x (pods / 5), rounded up, at most twice the heat sinks (TO:AUE p. 193).
  const sinkCount = totalHeatSinks(chassis.heatSinks);
  const coolant = pods === 0 ? 0 : Math.min(2 * sinkCount, Math.ceil((sinkCount * pods) / 5));
  // The wing's +3 heat modifier is our reading: the p. 194 BV entry names only the jump distance, and the heat bonus is on p. 107 (p. 106: it applies whether or not the unit can jump).
  const capacity = sinks + coolant + (partialWing ? PARTIAL_WING_BV.heat : 0) + items.reduce((sum, i) => sum + (own(HEAT_EFFICIENCY_BONUS, i.row.id) ?? 0), 0);
  // The wing's bonus MP makes no jump heat (TO:AUE p. 106). Prototype improved jets make 2 heat a hex, at least 6 (IO:AE p. 97).
  const hotEngine = BV_METHOD.hotEngines.types.includes(chassis.engine.type) ? BV_METHOD.hotEngines : undefined;
  const jumpHeat =
    jumpBase === 0
      ? 0
      : prototypeJets
        ? Math.max(PROTOTYPE_IMPROVED_JUMP_JET.minimumHeat, jumpBase * PROTOTYPE_IMPROVED_JUMP_JET.heatPerMP)
        : hotEngine && !improvedJets
          ? Math.max(hotEngine.jumpMinimum, jumpBase * hotEngine.jumpFactor)
          : Math.max(BV_METHOD.jumpHeatMinimum, improvedJets && !hotEngine ? Math.ceil(jumpBase / 2) : jumpBase);
  const airMechHeat = standardLam ? Math.round(flank / 3) : 0; // one heat per 3 MP, IO:AE p. 102
  // RISC super-cooled myomer: no movement heat for a unit with no jump jets or UMU (IO:AE p. 185).
  const cool = BV_RULE_ITEMS.superCooledMyomer;
  const noMovementHeat = (chassis.myomer === cool.myomer || has(cool.ids)) && jumpMP === 0 && !has(cool.umuIds);
  // An IndustrialMech with an internal combustion engine makes no heat by moving (v4.1, Determine Movement Heat Value).
  const industrialNoHeat = INDUSTRIAL_BV.noMovementHeatEngines.includes(chassis.engine.type);
  const movementHeat = industrialNoHeat ? 0 : (noMovementHeat ? 0 : Math.max(hotEngine?.running ?? BV_METHOD.runningHeat, jumpHeat, airMechHeat)) + (stealth ? BV_METHOD.stealthHeat : 0) + [...signature.longRangeIds, ...signature.voidIds].reduce((sum, id) => sum + (has([id]) ? (own(signature.heat, id) ?? 0) : 0), 0) + (blueSaviour ? saviour.heat : 0);
  const radical = has([RADICAL_HEAT_SINK.id]) ? totalHeatSinks(chassis.heatSinks) * RADICAL_HEAT_SINK.perSink : 0;
  const heatEfficiency = (isLam ? BV_METHOD.lamHeatEfficiency : BV_METHOD.baseHeatEfficiency) + capacity + radical - movementHeat;

  // Each weapon's unmodified BV, heat and place.
  interface W {
    item: Item;
    entry: Entry;
    heat: number;
    bv: number;
    rearHalf: boolean;
    mod: number;
    notes: string[];
    derived?: DerivedBv;
  }
  const weapons: W[] = [];
  for (const item of items) {
    const entry = WEAPONS.get(item.row.id);
    if (!entry) continue;
    const o = entry.options;
    const base = item.row.heat;
    const heat = typeof o.heat === "number" ? o.heat : base === undefined ? undefined : base * (o.heat ? HEAT_MULTIPLIER[o.heat] : 1);
    if (heat === undefined) {
      note(item.mount, item.mount.name, "its heat is not printed, so Heat Efficiency cannot be worked out");
      continue;
    }
    // A COIL (fan-made) hits harder and runs hotter the faster its 'Mech runs.
    const multiple = COIL_IDS.includes(item.row.id) ? coilMultiple(movementModifier(runMP, false)) : 1;
    weapons.push({ item, entry, heat: heat * multiple, bv: entry.bv * multiple, rearHalf: false, mod: entry.bv * multiple, notes: multiple === 1 ? [] : [`a COIL at a run of ${String(runMP)}: x${String(multiple)}, heat too`] });
  }

  // A PPC capacitor: the pair is worth the table's combined BV and runs 5 hotter.
  for (const [cap, hostItem] of capacitors) {
    const host = weapons.find((w) => w.item === hostItem);
    const pair = host && own(CAPACITOR.bv, host.item.row.id);
    if (host && pair !== undefined) {
      host.bv = pair;
      host.mod = pair;
      host.heat += CAPACITOR.heat;
      host.notes.push(CAPACITOR.notPrinted.includes(host.item.row.id) ? "PPC capacitor: pair BV, +5 heat (the pair's BV is not printed in any book; it matches Mordel and MegaMekLab)" : "PPC capacitor: pair BV, +5 heat");
    } else note(cap.mount, cap.mount.name, "not paired with a PPC the table lists, so its BV and heat are not counted");
  }

  // Rear-firing weapons in the torsos, legs and head count half; if the forward ones there are worth less, they are halved instead.
  const bodyMounted = (w: W) => !ARMS.includes(arcLocation(w.item.mount) as LocationCode); // split into an arm, a weapon takes the torso arc (TM p.57)
  const rearBv = weapons.filter((w) => w.item.mount.rear && bodyMounted(w)).reduce((s, w) => s + w.bv, 0);
  const frontBv = weapons.filter((w) => !w.item.mount.rear && bodyMounted(w)).reduce((s, w) => s + w.bv, 0);
  const halveForward = rearBv > 0 && frontBv < rearBv;
  for (const w of weapons) {
    if (!bodyMounted(w)) continue;
    if (halveForward ? !w.item.mount.rear : w.item.mount.rear) {
      w.rearHalf = true;
      w.notes.push(w.item.mount.rear ? "rear-firing: half" : "forward-firing, worth less than the rear weapons: half");
    }
  }

  // A laser insulator takes 1 off the heat of its laser; a RISC laser pulse module multiplies the BV of its laser by 1.15 (IO:AE p. 190).
  const laserOf = (mount: Mount) => weapons.find((w) => w.item.mount.id === mount.linkedTo) ?? weapons.find((w) => w.item.mount.location === mount.location && /\b(DE|P)\b/.test(w.item.row.type ?? ""));
  const pulseModule = BV_RULE_ITEMS.laserPulseModule;
  for (const { mount, row } of items) {
    const insulator = LASER_INSULATOR_IDS.includes(row.id);
    if (!insulator && !pulseModule.ids.includes(row.id)) continue;
    const host = laserOf(mount);
    if (!host) note(mount, mount.name, "not paired with a laser, so its effect is not counted");
    else if (insulator) host.heat = Math.max(0, host.heat - 1);
    else {
      host.mod *= pulseModule.multiplier;
      host.notes.push(`${row.name}: x${pulseModule.multiplier}`);
    }
  }

  // Artemis IV on a launcher (not its ammunition) and the targeting computer on direct-fire weapons.
  const artemisTaken = new Set<string>();
  for (const { mount, row } of items) {
    const multiplier = own(ARTEMIS_IDS, row.id);
    if (multiplier === undefined) continue;
    const host =
      weapons.find((w) => w.item.mount.id === mount.linkedTo) ??
      weapons.find((w) => !artemisTaken.has(w.item.mount.id) && w.item.mount.location === mount.location && (/\bM\b/.test(w.item.row.type ?? "") || w.item.row.id.startsWith("mrm-")));
    if (host) {
      artemisTaken.add(host.item.mount.id);
      host.mod *= multiplier;
      host.notes.push(`${row.name}: x${multiplier}`);
    } else note(mount, mount.name, "not linked to a launcher, so its bonus is not counted");
  }
  const tc = has(TARGETING_COMPUTER_IDS);
  // An older edition's targeting system (Maximum Tech, Revised p. 91): its share applies to the direct-fire weapons it links, as the targeting computer's does.
  const apoTargeting = items.find(({ row }) => apocrypha.has(row.id) && BV1_LEVEL_THREE.variableRange.ids.includes(row.id));
  const apoTargetingEntry = apoTargeting === undefined ? undefined : apocrypha.get(apoTargeting.row.id);
  // The Actuator Enhancement System: x1.25 on the weapons in its arm, physical weapons included, ammunition not (TO:AUE p. 192).
  const aes = BV_RULE_ITEMS.aes;
  const drone = has(BV_RULE_ITEMS.drone.ids);
  const aesArms = new Set(items.filter((i) => aes.armIds.includes(i.row.id)).map((i) => i.mount.location));
  const aesLimbs = new Set(items.filter((i) => aes.armIds.includes(i.row.id) || aes.legIds.includes(i.row.id)).map((i) => i.mount.location));
  for (const w of weapons) {
    if (aesArms.has(w.item.mount.location)) {
      w.mod *= aes.weaponFactor;
      w.notes.push(`actuator enhancement system: x${aes.weaponFactor}`);
    }
    if (drone) {
      w.mod *= BV_RULE_ITEMS.drone.weaponFactor;
      w.notes.push(`drone operating system: x${BV_RULE_ITEMS.drone.weaponFactor}`);
    }
    if (tc && w.item.row.directFire) {
      w.mod *= BV_METHOD.targetingComputer;
      w.notes.push("targeting computer: x1.25");
    }
    if (apoTargeting !== undefined && apoTargetingEntry !== undefined && w.item.row.directFire) {
      const factor = 1 + BV1_LEVEL_THREE.variableRange.share;
      w.mod *= factor;
      w.notes.push(`${apoTargeting.row.name}: x${factor}`);
      w.derived = { name: apoTargeting.row.name, points: 0, working: `${apoTargeting.row.name}: x${factor} on its direct-fire weapons (Maximum Tech, Revised p. 91)`, cites: [{ book: apoTargetingEntry.listed.book, page: apoTargetingEntry.listed.page }, { book: BV1_LEVEL_THREE.book, page: BV1_LEVEL_THREE.pages.mech }] };
      derivedItems.push(apoTargeting.row.name);
    }
    if (w.rearHalf) w.mod *= BV_METHOD.halved;
  }

  // Total Weapon Heat counts every offensive weapon, the rear-firing ones included.
  const totalHeat = weapons.reduce((s, w) => s + w.heat, 0);
  const lines = new Map<string, WeaponLine>();
  let weaponRating = 0;
  const hot = weapons.filter((w) => w.heat > 0).sort((a, b) => b.mod - a.mod || a.heat - b.heat);
  for (const w of weapons.filter((x) => x.heat === 0)) {
    weaponRating += w.mod;
    lines.set(w.item.mount.id, { mountId: w.item.mount.id, name: w.item.mount.name, unmodifiedBv: w.bv, modifiedBv: w.mod, heat: w.heat, counted: "no heat", notes: w.notes, ...(w.derived === undefined ? {} : { derived: w.derived }) });
  }
  let running = 0;
  let exceeded = false;
  for (const w of hot) {
    const half = totalHeat > heatEfficiency && exceeded;
    weaponRating += half ? w.mod * BV_METHOD.halved : w.mod;
    lines.set(w.item.mount.id, { mountId: w.item.mount.id, name: w.item.mount.name, unmodifiedBv: w.bv, modifiedBv: w.mod, heat: w.heat, counted: half ? "half" : "full", notes: w.notes, ...(w.derived === undefined ? {} : { derived: w.derived }) });
    if (totalHeat > heatEfficiency && !exceeded) {
      running += w.heat;
      if (running >= heatEfficiency) exceeded = true; // this weapon is still at full value
    }
  }

  // Ammunition: per weapon model, no more than the BV of the weapons themselves (an item with no weapon BV to cap it counts in full).
  const modelBv = new Map<string, number>();
  for (const w of weapons) modelBv.set(w.entry.id, (modelBv.get(w.entry.id) ?? 0) + w.bv);
  const ammoBv = new Map<string, number>();
  for (const { mount, row, tons } of items) {
    if (row.kind !== "ammunition" || defensiveMunitionBv(row) !== undefined) continue;
    const apo = apocrypha.get(row.id);
    const resolved = AMMO.get(row.id) ?? (apo !== undefined && row.feeds !== undefined ? launcherAmmo(row, items, mount.loadedAs) : (LAUNCHER_MUNITIONS.stems.includes(stemOf(row.id)) || SOLARIS7_MUNITIONS.includes(stemOf(row.id)) || METALLIC_SMOKE_AMMO.includes(stemOf(row.id)) || SOLARIS7_ARTICLE_MUNITIONS.includes(stemOf(row.id)) ? launcherAmmo(row, items, mount.loadedAs) : (deadFireAmmo(row, items) ?? factoredAmmo(row, items))));
    const entry = typeof resolved === "string" ? undefined : resolved;
    if (!entry) {
      unlisted({ mount, row }, typeof resolved === "string" ? resolved : "ammunition whose BV the books do not print");
      continue;
    }
    if (entry.options.defensiveAmmo) continue;
    // BV per ton, taken in proportion for a bin of other than a ton (the book prints the full-ton rule for 'Mechs only), with the Alternative Munitions Table's extra (TO:AUE p. 198).
    const points = (entry.ammoBv ?? 0) * binTons(tons) * (1 + munitionModifier(row, mount.name, record.editionId));
    ammoBv.set(entry.id, (ammoBv.get(entry.id) ?? 0) + points);
    if (apo !== undefined) {
      const launcher = catalog.byId(entry.id)?.name ?? entry.id;
      derived.push({ name: row.name, points, working: `valued as a ton of the standard ammunition of the ${launcher}`, cites: [{ book: apo.listed.book, page: apo.listed.page }, LAUNCHER_MUNITIONS.cite] });
      derivedItems.push(row.name);
    }
  }
  let ammunition = 0;
  for (const [id, bv] of ammoBv) ammunition += (WEAPONS.get(id)?.bv ?? 0) > 0 ? Math.min(bv, modelBv.get(id) ?? 0) : bv;

  // Other equipment, added in full. A targeting computer adds nothing here: its 25 percent is the x1.25 on its weapons above.
  let equipment = 0;
  const countedOnce = new Set<string>();
  for (const { mount, row } of items) {
    if (row.kind === "heat-sink" || row.kind === "jump-jet" || row.kind === "ammunition" || WEAPONS.has(row.id)) continue;
    const physical = own(PHYSICAL_BV.rows, row.id);
    const entry = EQUIPMENT.get(row.id);
    // A mine dispenser is worth a 10-point minefield of its mine (TO:AUE p. 195): the record names no mine type, so the standard mine it carries unless another is named (p. 175).
    const mine = entry ? undefined : dispenserBv(chosenMunition(row, undefined, catalog, record.editionId));
    if (physical) {
      const t = record.tons;
      const d = physical.damage;
      if (physical.once && countedOnce.has(row.id)) continue;
      if (physical.once) countedOnce.add(row.id);
      // Talons already count the Triple-Strength Myomer doubling inside the damage they add.
      const damage = d === "talons" ? talonsAddedDamage(t, tsm || industrialTsm) : typeof d === "number" ? d : physicalDamage(d, t);
      equipment += damage * ((tsm || industrialTsm) && !physical.fixed && d !== "talons" ? 2 : 1) * physical.factor * (aesArms.has(mount.location) ? aes.weaponFactor : 1);
    } else if (MACHINE_GUN_ARRAY_IDS.includes(row.id)) {
      const guns = weapons.filter((w) => /machine-gun-(is|clan)$/.test(w.item.row.id) && w.item.mount.location === mount.location);
      equipment += BV_METHOD.machineGunArray * guns.reduce((s, w) => s + w.bv, 0);
    }     else if (entry && !entry.options.defensive) equipment += entry.bv * (row.kind === "weapon" && aesArms.has(mount.location) ? aes.weaponFactor : 1);
    else if (mine !== undefined) equipment += mine;
    else if (apoTargeting?.row.id === row.id) continue; // counted on the weapons it links, above
    else if (apocrypha.has(row.id) && BV1_LEVEL_THREE.noRule.some((stem) => stemOf(row.id) === stem)) {
      // Maximum Tech's chapter gives these no Battle Value effect of their own (p. 90).
      derived.push({ name: row.name, points: 0, working: "no significant effect on Battle Value (Maximum Tech, Revised p. 90)", cites: [{ book: BV1_LEVEL_THREE.book, page: BV1_LEVEL_THREE.pages.general }] });
      derivedItems.push(row.name);
      continue;
    } else if (own(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(row.id)) !== undefined) continue; // no value of its own: it multiplies the total, below
    else if (!entry && !LAM_BV.fuelSlotIds.includes(row.id) && own(CASE_ROWS, row.id) === undefined) unlisted({ mount, row }, "the books print no Battle Value for it");
  }

  // Industrial TSM counts the tonnage 1.15 times (v4.1, Calculate Weapon Battle Rating, step 8); it is not TSM for movement or physical damage.
  // 10 percent of the tonnage for each limb with an Actuator Enhancement System (TO:AUE p. 192); with Triple-Strength Myomer the two are added.
  const tonnage = record.tons * ((tsm ? BV_METHOD.tsmTonnage : industrialTsm ? INDUSTRIAL_BV.tsmTonnage : 1) + aes.tonnageFactor * aesLimbs.size);
  weaponRating += ammunition + equipment + tonnage;

  const runForSpeed = runMP;
  const speedMP = standardLam ? runForSpeed + Math.round(flank / 2) : runForSpeed + Math.ceil(jumpMP / 2);
  const speed = speedFactor(speedMP);
  // An IndustrialMech without Advanced Fire Control multiplies its Offensive Battle Rating by 0.9 (v4.1, Determine Speed Factor).
  const noFireControl = industrialRulesOf(record) !== undefined && chassis.cockpit !== INDUSTRIAL_BV.fireControlCockpit && chassis.fireControl !== true;
  const offensiveRating = weaponRating * speed * (noFireControl ? INDUSTRIAL_BV.offensiveFactor : 1);

  // ---- Final ----------------------------------------------------------------------------------------------------
  const smallCockpit = chassis.cockpit === "small";
  // The Virtual Reality Piloting Pod is a torso-mounted cockpit by construction, but the book does not say whether the torso-mounted cockpit's armor and final factors
  // apply to it (the pod's own BV effect is its skill modifier, SKILL_MODIFIERS), so that part of its BV is left open.
  if (chassis.cockpit === "vrpp") note(undefined, "Virtual Reality Piloting Pod", "whether the torso-mounted cockpit's armor and final factors apply to it is not stated (IO:AE p. 190)");
  const kits = items.reduce((product, i) => product * (own(BV_RULE_ITEMS.finalMultiplier.multipliers, i.row.id) ?? 1), 1);
  // A drone operating system: the final BV is multiplied by 0.95 and no cockpit modifier applies (TO:AUE p. 193).
  // A robotic or drone control system multiplies the whole BV (IO:AE p. 190); one drives a unit, so the lowest of those it carries.
  const controlSystem = items.reduce((least, i) => Math.min(least, own(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(i.row.id)) ?? 1), 1);
  const gearFactor = conversionGearBvFactor(conversionGearShareOf(record.mounts, catalog));
  const sum = (defensiveRating + offensiveRating) * (drone ? BV_RULE_ITEMS.drone.finalFactor : (smallCockpit ? BV_METHOD.smallCockpit : 1) * (torsoCockpit ? TORSO_COCKPIT_BV.finalFactor : 1) * (interfaceCockpit ? INTERFACE_COCKPIT_BV.finalFactor : 1)) * kits * controlSystem * gearFactor;
  const baseBv = roundHalfUp(sum);
  // Pilot interfaces take steps off the skills for the lookup (once per unit), never below 0.
  const steps = [SKILL_MODIFIERS.cockpits[chassis.cockpit], ...[...new Set(items.map((i) => i.row.id))].map((id) => SKILL_MODIFIERS.items[id])].filter((x) => x !== undefined);
  const effective: PilotSkills = { gunnery: Math.max(0, pilot.gunnery - steps.reduce((n, x) => n + x.gunnery, 0)), piloting: Math.max(0, pilot.piloting - steps.reduce((n, x) => n + x.piloting, 0)) };
  const multiplier = skillMultiplier(effective);
  return {
    total: roundHalfUp(baseBv * multiplier),
    baseBv,
    pilot,
    skillMultiplier: multiplier,
    complete: unvalued.length === 0,
    defensive: {
      armor: tidy(armor),
      structure: tidy(structureBv),
      gyro: tidy(gyro),
      equipment: defensiveEquipment,
      explosiveAmmo: tidy(explosive),
      subtotal: tidy(defensiveSubtotal),
      targetModifier,
      factor,
      rating: tidy(defensiveRating),
    },
    offensive: {
      weapons: [...lines.values()],
      ammunition: tidy(ammunition),
      equipment: tidy(equipment),
      tonnage,
      weaponRating: tidy(weaponRating),
      heatEfficiency,
      movementHeat,
      totalWeaponHeat: tidy(totalHeat),
      runMP,
      jumpMP,
      speedMP,
      speedFactor: speed,
      rating: tidy(offensiveRating),
    },
    modifiers: { smallCockpit, torsoCockpit, tsm, industrialTsm, noFireControl, ...(controlSystem === 1 ? {} : { controlSystem }), ...(gearFactor === 1 ? {} : { conversionGear: gearFactor }) },
    unvalued,
    ...(derivedItems.length === 0 ? {} : { derivedItems, derived }),
    zeroByRule,
  };
}
