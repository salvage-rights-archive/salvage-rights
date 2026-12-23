// The Combat Vehicle record (Classic BattleTech) and the pure functions over it: TechManual's six construction steps (printed pp. 96-109) as
// arithmetic on the figures in data/vehicle.ts. One record serves every motive type. A record is plain data; nothing here throws on a record it
// does not understand: a motive type, engine, armor type or location it does not know is kept as it is, and keys this version does not know are
// kept too, so a record written by a later version survives a round trip through this one.
import type { CustomQuirk, UnitQuirk } from "../../data/quirks";
import { isCustomQuirk, isUnitQuirks, isWeaponQuirks } from "../quirk-shape";
import { ARMOR, ENGINE_WEIGHTS, LARGE_ENGINE_WEIGHTS } from "../../data/chassis";
import type { RulesLevel } from "../../data/chassis";
import { LASER_INSULATOR_IDS } from "../../data/bv";
import { DEFAULT_EDITION } from "../../data/editions";
import type { EditionVehicleLevelThree, EditionVehicleRules } from "../../data/master-rules";
import { atLevelThree, rulesetOf } from "../../data/rulesets";
import { LARGE_VEHICLE_ENGINE, SUPER_HEAVY, VEHICLE_ARMOR, VEHICLE_ENGINES, VEHICLE_MOVEMENT, VEHICLE_RULES, motiveOf } from "../../data/vehicle";
import type { MotiveId, MotiveRow, VehicleEngineRow } from "../../data/vehicle";
import { ammoFamily, groupOf } from "../catalog";
import type { Catalog, EquipmentRow } from "../catalog";
import type { MechRecord, Mount, OfficialMark, TechBase } from "../mech";
import { engineTons } from "../mech";
import { own, stemOf, tidy } from "../walk";

export { SMALL_BIN, ammoIdOf } from "../vehicle-shared";

export type { MotiveId, MotiveRow };

/** One weapon, ammunition bin or other item on the vehicle. `location` is one of `mountLocations`; one the vehicle lacks is kept. */
export interface VehicleMount {
  id: string;
  /** The catalog row; null when the item is not in our table. */
  equipmentId: string | null;
  name: string;
  /** `f` front, `l` left side, `r` right side, `b` rear, `t` turret or `body` (an item with no arc). */
  location: string;
  /** The tons of an ammunition bin, or the size the player chose for an item sold by size. */
  amount?: number;
  /** A special munition's bin: the standard ammunition row it is loaded as (as `Mount.loadedAs` on a 'Mech, rules/mech.ts). */
  loadedAs?: string;
  /** The munition chosen for a mine dispenser or a grenade launcher: a catalog row id (rules/munitions.ts). Absent reads as the default type. */
  munition?: string;
  /** Design quirks of this weapon, by code (data/quirks.ts). Absent: none. */
  quirks?: string[];
  /** True for an item a configuration of an OmniVehicle carries as a pod; set only when a configuration is resolved (rules/vehicle/omni.ts). */
  pod?: true;
}

export interface VehicleRecord {
  schema: 1;
  id: string;
  /** The edition the unit is built under (Total Warfare or Core Rulebook, both with TechManual). */
  editionId: string;
  name: { chassis: string; model: string };
  /** A MotiveId; any other string is kept as it is and offers no locations. */
  motive: MotiveId | (string & {});
  techBase: TechBase | "mixed";
  year: number | null;
  era?: string;
  rulesLevel?: RulesLevel;
  tons: number;
  /** A fan-made convertible's second-mode sheet: the id of the record that is the unit's one build (its 'Mech). The
   * sheet keeps that build's armour, weapons and heat sinks for play; its weight is the build's, so it is not weighed on its own. */
  modeSheetOf?: string;
  /** Cruising MP; the engine rating, the flank MP and the weight follow from it. */
  cruise: number;
  /** The engine type id (ENGINE_TYPES in data/chassis.ts); the rating and weight are derived, or kept as printed from a shared-chassis design. */
  engine: { type: string; /** The engine weight a book prints, kept as printed where it is not the rules' (a design of the BattleTechnology magazine); absent: the weight follows from the rating. */ tons?: number; /** A shared-chassis rating that differs from the rating its own mode's cruise asks for (a VTOLAM or rotor-wing vehicle); absent: derived from cruise. */ rating?: number };
  /** Crew on a design whose class sets it (a LAM-style one-crewman transformable); absent: one for every 15 tons or part of 15. */
  crew?: number;
  turret: boolean;
  /** The weight of the turret, fixed: set on an OmniVehicle's base and its configurations, never worked out from what the turret holds (TechManual p. 108). Absent on every other vehicle. */
  turretTons?: number;
  /** The second (dual) turret's fixed weight, as `turretTons`: set on an OmniVehicle's base, absent on every other vehicle (TO:AUE p. 159 has it built as the first turret is). */
  turret2Tons?: number;
  /** `points` is keyed by the armor locations (`armorLocations`); a key the vehicle lacks is kept. */
  armor: { type: string; tons: number; points: Record<string, number> };
  /** The heat sinks on the unit, all of them: those the engine gives free are the first ten of a fusion engine. */
  heatSinks: { count: number };
  mounts: VehicleMount[];
  /** Design quirks of the whole unit (data/quirks.ts). Absent: none. */
  quirks?: UnitQuirk[];
  /** The definitions of the custom quirks this unit uses. Absent: none. */
  customQuirks?: CustomQuirk[];
  official?: OfficialMark;
  /** Fan-made house rule (docs/house-rule-solaris7-vehicles.md): the tons a design of someone else's may weigh over its tonnage, kept as its designer made it. The weight check then notes it. Absent: none. */
  overTons?: number;
  /** A wheeled or tracked flatbed: an unpowered trailer that carries its cargo outside (TO:AUE p. 63). Absent: not one. */
  flatbed?: boolean;
  omni?: unknown;
  /** What Maximum Tech, Revised (Level Three) adds to the vehicle, under the edition that has it (data/master-rules.ts `EditionVehicleLevelThree`): the turret options and the VTOL's rotor arrangement. The special additions are mounts. */
  levelThree?: VehicleLevelThree;
  notes: Record<string, string>;
  picture?: { dataUrl: string };
}

/** The Level Three choices of a vehicle that are no item: a second turret (p. 65), a pair of sponsons (p. 66), a VTOL's chin turret (p. 66) and its dual or co-axial rotors (p. 66). */
export interface VehicleLevelThree {
  turrets?: { second?: true; sponsons?: true; chin?: true };
  rotors?: "dual" | "co-axial";
  /** Reinforced internal structure (Maximum Tech p. 62). */
  reinforced?: true;
  /** Patchwork armor (p. 75): the armor type of each location that wears another than the vehicle's own `armor.type`, by location code. A location holds one type; the vehicle loses the slots of the type that takes most, and the armor weighs and costs by location. */
  patchwork?: Record<string, string>;
  /** Fractional accounting (Maximum Tech p. 57, "Level 3 'Mechs and vehicles"): no weight is rounded but to two decimals, and ammunition comes in any amount. */
  fractional?: true;
}

// ---- Locations ----------------------------------------------------------------------------------------------------------------
// TechManual p. 98 (internal structure locations: front, left, right, rear, and the optional turret; rotor on a VTOL) and p. 107 (the body).

export const VEHICLE_LOCATION_NAMES: Record<string, string> = { f: "Front", l: "Left Side", r: "Right Side", b: "Rear", fl: "Front-Left", fr: "Front-Right", bl: "Rear-Left", br: "Rear-Right", t: "Turret", rot: "Rotor", body: "Body", t2: "Second Turret", ch: "Chin Turret", sl: "Left Sponson", sr: "Right Sponson", motive: "Motive System" };

/** A location's display name; a code we do not know prints as itself in quotes, never as "undefined". */
export function vehicleLocationName(code: string): string {
  return own(VEHICLE_LOCATION_NAMES, code) ? (VEHICLE_LOCATION_NAMES[code] ?? code) : `"${code}"`;
}

/** The turret items of the current rules (TO:AUE pp. 159-160), by catalog id stem: a vehicle that mounts one has that turret's locations. */
export const TURRET_ITEMS = { second: "dual-turret", sponsons: "sponson-turret", chin: "vtol-chin-turret" } as const;
const turretItemStems: readonly string[] = Object.values(TURRET_ITEMS);
/** Whether a mount is one of the turret mechanisms above (never weighed as a turret's contents). */
export const isTurretItem = (m: Pick<VehicleMount, "equipmentId">): boolean => turretItemStems.includes(stemOf(m.equipmentId ?? ""));

/** The extra turrets a record has. Under an edition with Level Three (Maximum Tech, Revised) they are the record's `levelThree` options; under any other, the turret
 * items it mounts (TO:AUE: a dual turret's second turret, p. 159; sponson turrets and a VTOL's chin turret, p. 160). */
export const turretOptions = (record: Partial<Pick<VehicleRecord, "editionId" | "levelThree" | "mounts">>): NonNullable<VehicleLevelThree["turrets"]> => {
  if (record.editionId !== undefined && levelThreeOf({ editionId: record.editionId }) !== undefined) return record.levelThree?.turrets ?? {};
  const stems = new Set((record.mounts ?? []).map((m) => stemOf(m.equipmentId ?? "")));
  return {
    ...(stems.has(TURRET_ITEMS.second) ? { second: true as const } : {}),
    ...(stems.has(TURRET_ITEMS.sponsons) ? { sponsons: true as const } : {}),
    ...(stems.has(TURRET_ITEMS.chin) ? { chin: true as const } : {}),
  };
};

/** The four sides, or a super-heavy vehicle's six facings (TO:AUE p. 190); a VTOL keeps four. */
const sidesOf = (record: Pick<VehicleRecord, "motive" | "tons"> & Partial<Pick<VehicleRecord, "editionId">>): string[] =>
  isSuperHeavy(record) && record.motive !== "vtol" ? ["f", "fl", "fr", "bl", "br", "b"] : ["f", "l", "r", "b"];

/** The locations that hold armor and structure, in the order the sheet draws them. A second turret (p. 65) and a chin turret (p. 66) are locations of their own, each with the standard structure and its own armor. */
export function armorLocations(record: Pick<VehicleRecord, "motive" | "turret"> & Partial<Pick<VehicleRecord, "editionId" | "levelThree" | "mounts" | "tons">>): string[] {
  const options = turretOptions(record);
  return [
    ...sidesOf({ motive: record.motive, tons: record.tons ?? 0, editionId: record.editionId }),
    ...(record.turret && record.motive !== "vtol" ? ["t"] : []),
    ...(record.turret && record.motive !== "vtol" && options.second === true ? ["t2"] : []),
    ...(record.motive === "vtol" ? ["rot"] : []),
    ...(record.motive === "vtol" && options.chin === true ? ["ch"] : []),
  ];
}

/** The locations an item may sit in: the four sides, the turrets where there are any, and the body. Never the rotor (TechManual p. 107). Under the edition with Level Three, a sponson's weapons (a side's, with their own
 * mounts, p. 66) and the motive system (p. 68) are places too. */
export function mountLocations(record: Pick<VehicleRecord, "motive" | "turret"> & Partial<Pick<VehicleRecord, "editionId" | "levelThree" | "mounts" | "tons">>): string[] {
  const options = turretOptions(record);
  const level3 = record.editionId !== undefined && levelThreeOf({ editionId: record.editionId }) !== undefined;
  return [
    ...sidesOf({ motive: record.motive, tons: record.tons ?? 0, editionId: record.editionId }),
    ...(record.turret && record.motive !== "vtol" ? ["t"] : []),
    ...(record.turret && record.motive !== "vtol" && options.second === true ? ["t2"] : []),
    ...(record.motive === "vtol" && options.chin === true ? ["ch"] : []),
    ...(options.sponsons === true ? ["sl", "sr"] : []),
    ...(level3 ? ["motive"] : []),
    "body",
  ];
}

// ---- New record -----------------------------------------------------------------------------------------------------------------

export interface NewVehicleFields {
  id?: string;
  chassis?: string;
  model?: string;
  motive: MotiveId;
  techBase?: TechBase | "mixed";
  year?: number | null;
  era?: string;
  rulesLevel?: RulesLevel;
  tons: number;
  cruise?: number;
  editionId?: string;
}

/** A bare vehicle: a standard fusion engine, no turret, no armor, no heat sinks beyond the free ones and no equipment. The rules check says what it lacks. */
export function newVehicleRecord(fields: NewVehicleFields): VehicleRecord {
  const record: VehicleRecord = {
    schema: 1,
    id: fields.id ?? crypto.randomUUID(),
    editionId: fields.editionId ?? DEFAULT_EDITION,
    name: { chassis: fields.chassis ?? "", model: fields.model ?? "" },
    motive: fields.motive,
    techBase: fields.techBase ?? "inner-sphere",
    year: fields.year ?? null,
    tons: fields.tons,
    cruise: fields.cruise ?? (motiveOf(fields.motive)?.minCruise ?? 3),
    engine: { type: "standard" },
    turret: false,
    armor: { type: "standard", tons: 0, points: {} },
    heatSinks: { count: VEHICLE_RULES.heat.freeWithFusion },
    mounts: [],
    notes: {},
  };
  if (fields.era !== undefined) record.era = fields.era;
  if (fields.rulesLevel !== undefined) record.rulesLevel = fields.rulesLevel;
  for (const loc of armorLocations(record)) record.armor.points[loc] = 0;
  return record;
}

// ---- Reading a record from storage, a file or an import -------------------------------------------------------------------------

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const str = (v: unknown, fallback: string) => (isString(v) ? v : fallback);
const num = (v: unknown, fallback: number) => (isNumber(v) ? v : fallback);
const unknownKeys = (v: Record<string, unknown>, known: readonly string[]): Record<string, unknown> => Object.fromEntries(Object.entries(v).filter(([k]) => !known.includes(k)));

function part<T>(v: unknown, known: readonly (keyof T & string)[], fill: (o: Record<string, unknown>) => T): T {
  const o = isObject(v) ? v : {};
  return { ...unknownKeys(o, known), ...fill(o) };
}

const MOUNT_KEYS = ["id", "equipmentId", "name", "location", "amount", "munition", "pod", "quirks"] as const;
/** A combat vehicle's environmental sealing is a chassis modification of its own (TO:AUE p. 115), not the IndustrialMech's item, which other tools and our older records name for it. */
export const vehicleItemId = (id: string): string => id.replace(/^environmental-sealing-(?=is$|clan$)/, "vacuum-sealing-");

function mountOf(v: Record<string, unknown>, index: number): VehicleMount {
  const mount: VehicleMount = { ...unknownKeys(v, MOUNT_KEYS), id: str(v.id, `mount-${String(index + 1)}`), equipmentId: isString(v.equipmentId) ? vehicleItemId(v.equipmentId) : null, name: str(v.name, ""), location: str(v.location, "body") };
  if (isNumber(v.amount)) mount.amount = v.amount;
  if (isString(v.munition)) mount.munition = v.munition;
  if (v.pod === true) mount.pod = true;
  if (isWeaponQuirks(v.quirks) && v.quirks !== undefined) mount.quirks = [...(v.quirks as string[])];
  return mount;
}

const RECORD_KEYS = ["schema", "id", "editionId", "name", "motive", "techBase", "year", "era", "rulesLevel", "tons", "cruise", "engine", "turret", "turretTons", "turret2Tons", "overTons", "armor", "heatSinks", "mounts", "official", "omni", "levelThree", "notes", "picture", "quirks", "customQuirks", "flatbed"] as const;

/** The Level Three choices of a stored record: only the shapes this version writes; anything else is dropped. */
function levelThreeOfRecord(value: unknown): VehicleLevelThree | undefined {
  if (!isObject(value)) return undefined;
  const out: VehicleLevelThree = {};
  if (isObject(value.turrets)) {
    const turrets: NonNullable<VehicleLevelThree["turrets"]> = {};
    if (value.turrets.second === true) turrets.second = true;
    if (value.turrets.sponsons === true) turrets.sponsons = true;
    if (value.turrets.chin === true) turrets.chin = true;
    if (Object.keys(turrets).length > 0) out.turrets = turrets;
  }
  if (value.rotors === "dual" || value.rotors === "co-axial") out.rotors = value.rotors;
  if (value.reinforced === true) out.reinforced = true;
  if (value.fractional === true) out.fractional = true;
  if (isObject(value.patchwork)) {
    const at: Record<string, string> = {};
    for (const [loc, type] of Object.entries(value.patchwork)) if (typeof type === "string") at[loc] = type;
    if (Object.keys(at).length > 0) out.patchwork = at;
  }
  return Object.keys(out).length === 0 ? undefined : out;
}

function officialOf(v: unknown): OfficialMark | undefined {
  if (!isObject(v) || (v.status !== "official" && v.status !== "not-official")) return undefined;
  const mark: OfficialMark = { status: v.status };
  if (isString(v.book)) mark.book = v.book;
  if (isNumber(v.page)) mark.page = v.page;
  if (isString(v.design)) mark.design = v.design;
  return mark;
}

/**
 * Reads a record from storage, a file or an import. Every field this version knows is filled with its default where it is missing or not of
 * its kind; motive types, locations and armor types are kept whatever they are; keys this version does not know are kept as they are.
 * Undefined only for what is not a record at all: not an object, or a schema other than 1 (a later version's record, which this version must
 * not rewrite). `fallbackId` is the id of a record that has none (its storage key, or a fresh one).
 */
export function withDefaults(value: unknown, fallbackId = ""): VehicleRecord | undefined {
  if (!isObject(value) || (value.schema !== undefined && value.schema !== 1)) return undefined;
  const v = value;
  const record: VehicleRecord = {
    ...unknownKeys(v, RECORD_KEYS),
    schema: 1,
    id: str(v.id, fallbackId),
    editionId: str(v.editionId, DEFAULT_EDITION),
    name: part<VehicleRecord["name"]>(v.name, ["chassis", "model"], (o) => ({ chassis: str(o.chassis, ""), model: str(o.model, "") })),
    motive: str(v.motive, "tracked"),
    techBase: isString(v.techBase) ? (v.techBase as VehicleRecord["techBase"]) : "inner-sphere",
    year: isNumber(v.year) ? v.year : null,
    tons: num(v.tons, 0),
    cruise: num(v.cruise, 0),
    engine: part<VehicleRecord["engine"]>(v.engine, ["type", "tons", "rating"], (o) => ({
      type: str(o.type, "standard"),
      ...(isNumber(o.tons) ? { tons: o.tons } : {}),
      ...(isNumber(o.rating) ? { rating: o.rating } : {}),
    })),
    turret: v.turret === true,
    armor: part<VehicleRecord["armor"]>(v.armor, ["type", "tons", "points"], (o) => ({
      type: str(o.type, "standard"),
      tons: num(o.tons, 0),
      points: isObject(o.points) ? (Object.fromEntries(Object.entries(o.points).filter(([, n]) => isNumber(n))) as Record<string, number>) : {},
    })),
    heatSinks: part<VehicleRecord["heatSinks"]>(v.heatSinks, ["count"], (o) => ({ count: num(o.count, 0) })),
    mounts: Array.isArray(v.mounts) ? v.mounts.filter(isObject).map(mountOf) : [],
    notes: isObject(v.notes) ? (Object.fromEntries(Object.entries(v.notes).filter(([, n]) => isString(n))) as Record<string, string>) : {},
  };
  if (isString(v.era)) record.era = v.era;
  if (isString(v.rulesLevel)) record.rulesLevel = v.rulesLevel as RulesLevel; // one this version does not know is kept, and read as Standard
  if (v.omni !== undefined) record.omni = v.omni;
  if (v.flatbed === true) record.flatbed = true;
  const levelThree = levelThreeOfRecord(v.levelThree);
  if (levelThree !== undefined) record.levelThree = levelThree;
  if (isNumber(v.turretTons)) record.turretTons = v.turretTons;
  if (isNumber(v.turret2Tons)) record.turret2Tons = v.turret2Tons;
  if (isNumber(v.overTons) && v.overTons > 0) record.overTons = v.overTons;
  if (isNumber(v.crew) && v.crew > 0) record.crew = v.crew;
  if (v.quirks !== undefined && isUnitQuirks(v.quirks)) record.quirks = structuredClone(v.quirks as UnitQuirk[]);
  const custom = Array.isArray(v.customQuirks) ? v.customQuirks.filter(isCustomQuirk) : [];
  if (custom.length > 0) record.customQuirks = structuredClone(custom as CustomQuirk[]);
  const official = officialOf(v.official);
  if (official) record.official = official;
  if (isObject(v.picture) && isString(v.picture.dataUrl)) record.picture = { dataUrl: v.picture.dataUrl };
  return record;
}

// ---- Chassis, engine, controls --------------------------------------------------------------------------------------------------

const ceilHalf = (x: number): number => Math.ceil(tidy(x * 2)) / 2;
/** Two decimal places, as Maximum Tech p. 57 has fractional accounting round. */
const hundredth = (x: number): number => Math.round(tidy(x * 100)) / 100;

/** How the record's edition builds a vehicle where its book differs from TechManual (data/master-rules.ts); undefined where the edition has no rules of its own, and every rule below then stays as it was. */
export const vehicleRulesOf = (record: Pick<VehicleRecord, "editionId">): EditionVehicleRules | undefined => rulesetOf(record.editionId).rules?.vehicle;

/** What Maximum Tech, Revised adds to a vehicle of the record's edition (Level Three); undefined where the edition has no such book, and every rule that reads it then stays as it was. */
export const levelThreeOf = (record: Pick<VehicleRecord, "editionId">): EditionVehicleLevelThree | undefined => vehicleRulesOf(record)?.levelThree;

/** The Level Three engine row of the record's engine (the Combined Engines Table, p. 58): its vehicle items, share of the weight and whether it is a large engine; undefined for an engine that is not one of those. */
/** What a record must say for fractional accounting to be read off it. */
type FractionFacts = Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "levelThree">>;
/** Whether the vehicle is built with fractional accounting (Maximum Tech p. 57): its edition has the book, its level reaches Level Three and the option is chosen. */
export const isFractional = (record: FractionFacts): boolean =>
  record.levelThree?.fractional === true && record.editionId !== undefined && levelThreeOf({ editionId: record.editionId }) !== undefined && atLevelThree(rulesetOf(record.editionId), record.rulesLevel);
/** A weight the book rounds up to the half ton: kept to the hundredth under fractional accounting. */
const rounded = (record: FractionFacts, x: number): number => (isFractional(record) ? hundredth(x) : ceilHalf(x));

const levelThreeEngine = (record: Partial<Pick<VehicleRecord, "editionId">> & Pick<VehicleRecord, "engine">) =>
  record.editionId === undefined ? undefined : own(levelThreeOf({ editionId: record.editionId })?.engines ?? {}, record.engine.type);

/** The motive type's row; undefined for one this version does not know. */
export const motiveRowOf = (record: Pick<VehicleRecord, "motive">): MotiveRow | undefined => motiveOf(record.motive);

/** Whether the vehicle is super-heavy: over its motive type's TechManual limit and within the super-heavy one (TO:AUE p. 190). Never under an older edition. */
export const isSuperHeavy = (record: Pick<VehicleRecord, "motive" | "tons"> & Partial<Pick<VehicleRecord, "editionId">>): boolean => {
  const row = motiveRowOf(record);
  const heavy = SUPER_HEAVY.motives[record.motive as MotiveId];
  return row !== undefined && heavy !== undefined && record.tons > row.maxTons && record.tons <= heavy.maxTons && (record.editionId === undefined || vehicleRulesOf({ editionId: record.editionId }) === undefined);
};

/** Internal structure weight: a tenth of the tons, up to the half ton (TechManual p. 98); a fifth for a super-heavy vehicle that is not naval (TO:AUE p. 190). */
export const structureTons = (record: Pick<VehicleRecord, "tons"> & Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "levelThree" | "motive">>): number => {
  // Reinforced structure weighs twice the standard (Maximum Tech p. 62), at Level Three.
  const book = record.editionId === undefined ? undefined : levelThreeOf({ editionId: record.editionId });
  const reinforced = book !== undefined && record.editionId !== undefined && record.levelThree?.reinforced === true && atLevelThree(rulesetOf(record.editionId), record.rulesLevel);
  const heavy = record.motive !== undefined && isSuperHeavy({ motive: record.motive, tons: record.tons, editionId: record.editionId }) && motiveRowOf({ motive: record.motive })?.naval !== true;
  return rounded(record, record.tons * (heavy ? SUPER_HEAVY.structureShare : VEHICLE_RULES.structure.share) * (reinforced ? (book?.reinforced.weight ?? 1) : 1));
};

/** Structure points in each location, the turret and rotor included: a tenth of the tons, up to the whole point (p. 98). */
export const structurePoints = (record: Pick<VehicleRecord, "tons">): number => Math.ceil(tidy(record.tons * VEHICLE_RULES.structure.share));

/** Item slots before the engine and armor take theirs: 5 plus 1 for every 5 tons, down (p. 98). */
export const baseSlots = (record: Pick<VehicleRecord, "tons">): number => VEHICLE_RULES.slots.base + Math.floor(tidy(record.tons / VEHICLE_RULES.slots.perTons));

/** The suspension factor for the unit's motive type and weight (p. 100); null where the book prints none (a weight over the motive type's greatest). */
export function suspensionFactor(record: Pick<VehicleRecord, "motive" | "tons"> & Partial<Pick<VehicleRecord, "editionId">>): number | null {
  const row = motiveRowOf(record);
  // A super-heavy vehicle's factor is the Super-Heavy Combat Vehicle Table's (TO:AUE p. 190).
  if (isSuperHeavy(record)) return SUPER_HEAVY.motives[record.motive as MotiveId]?.suspension(record.tons) ?? null;
  const band = row?.suspension.find(([upTo]) => record.tons <= upTo);
  return band === undefined ? null : band[1];
}

/** Engine Rating: tons x cruising MP less the suspension factor, up to a multiple of 5, held to 10..400 (p. 100). null where the suspension factor is not printed. */
export function engineRating(record: Pick<VehicleRecord, "motive" | "tons" | "cruise"> & Partial<Pick<VehicleRecord, "editionId" | "engine" | "mounts">>): number | null {
  if (unpowered(record)) return 0;
  if (typeof record.engine?.rating === "number" && Number.isFinite(record.engine.rating)) return record.engine.rating;
  const suspension = suspensionFactor(record);
  if (suspension === null) return null;
  const { min, max, step } = VEHICLE_RULES.engine;
  const rounded = Math.ceil(tidy((record.tons * record.cruise - suspension) / step)) * step;
  return Math.min(record.engine === undefined ? max : topRating({ editionId: record.editionId, engine: record.engine }), Math.max(min, rounded));
}

/** The highest rating the record's engine may have: 400, or 500 for a large engine (TO:AUE p. 120; Maximum Tech, Revised p. 58 under that edition's Level Three). */
export const topRating = (record: Pick<VehicleRecord, "engine"> & Partial<Pick<VehicleRecord, "editionId">>): number => {
  const level3 = levelThreeEngine(record);
  if (level3 !== undefined) return level3.large ? (levelThreeOf({ editionId: record.editionId ?? "" })?.largeMaxRating ?? VEHICLE_RULES.engine.max) : VEHICLE_RULES.engine.max;
  return vehicleEngineOf(record.engine.type)?.large === true && vehicleRulesOf({ editionId: record.editionId ?? "" }) === undefined ? LARGE_VEHICLE_ENGINE.maxRating : VEHICLE_RULES.engine.max;
};

/** The unrounded rating the formula gives, to say when the book's limits had to be applied. */
export const baseRating = (record: Pick<VehicleRecord, "motive" | "tons" | "cruise">): number | null => {
  const suspension = suspensionFactor(record);
  return suspension === null ? null : record.tons * record.cruise - suspension;
};

/** Flank MP: cruising x 1.5, up (p. 100). */
export const flankMP = (record: Pick<VehicleRecord, "cruise">): number => Math.ceil(tidy(record.cruise * VEHICLE_RULES.engine.flank));

/** How the vehicle moves in play: the Cruising and Flank MP, with what Maximum Tech's equipment does to them (Level Three: the dune buggy and snowmobile equipment each take 1 off the Cruising MP, pp. 68-69; a supercharger or VTOL jet booster
 * doubles the Cruising MP as MASC doubles the Walking MP, pp. 66 and 84, our reading), and the notes that say why. The design `cruise` is what the engine is sized for and stays as it is. */
export interface PlayMovement {
  cruise: number;
  flank: number;
  /** The greatest movement with a supercharger or jet booster engaged, and the page of the rule that gives it. */
  boosted?: { flank: number; cite: { book: string; page: number } };
  notes: string[];
}
export function playMovement(record: Pick<VehicleRecord, "cruise"> & Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "mounts">>): PlayMovement {
  const plain: PlayMovement = { cruise: record.cruise, flank: flankMP(record), notes: [] };
  if (record.editionId === undefined) return plain;
  const older = levelThreeOf({ editionId: record.editionId });
  // An older book without Level Three movement rules has none; the current rules' are Tactical Operations: Advanced Units and Equipment's.
  if (older === undefined ? vehicleRulesOf({ editionId: record.editionId }) !== undefined : !atLevelThree(rulesetOf(record.editionId), record.rulesLevel)) return plain;
  const book = older === undefined ? { book: VEHICLE_MOVEMENT.book, movement: { cruiseCut: VEHICLE_MOVEMENT.cruiseCut, boost: VEHICLE_MOVEMENT.boost, flankLimit: undefined } } : older;
  const stems = (record.mounts ?? []).map((m) => stemOf(m.equipmentId ?? ""));
  const cut = [...new Set(stems)].reduce((sum, stem) => sum + (own(book.movement.cruiseCut, stem)?.mp ?? 0), 0);
  const cruise = Math.max(0, record.cruise - cut);
  const out: PlayMovement = { cruise, flank: flankMP({ cruise }), notes: [] };
  for (const stem of new Set(stems)) {
    const rule = own(book.movement.cruiseCut, stem);
    if (rule !== undefined) out.notes.push(`Cruising MP ${String(rule.mp)} lower, and the Flank MP with it (${book.book}, p. ${String(rule.page)}).`);
  }
  if (book.movement.flankLimit !== undefined && stems.includes(book.movement.flankLimit.stem)) out.notes.push(`Flank speed only in deep snow or ice; elsewhere the most it moves is its Cruising MP (${book.book}, p. ${String(book.movement.flankLimit.page)}).`);
  const boosts = stems.map((stem) => own(book.movement.boost, stem)).filter((rule): rule is { factor: number; page: number } => rule !== undefined);
  const best = boosts.reduce<{ factor: number; page: number } | undefined>((most, rule) => (most === undefined || rule.factor > most.factor ? rule : most), undefined);
  if (best !== undefined) {
    out.boosted = { flank: Math.floor(cruise * best.factor), cite: { book: book.book, page: best.page } };
    out.notes.push(`Engaged, it moves ${String(out.boosted.flank)} MP (${book.book}, p. ${String(best.page)}).`);
  }
  return out;
}

/**
 * A trailer that cannot move by itself: a tracked or wheeled vehicle with a trailer hitch and no Cruising MP (TechManual p. 99). It needs no engine, control systems or crew, unless it is to
 * use its weapons away from a tractor: one built with no engine (`NO_ENGINE`) has none of them; one that lists an engine has it at the least rating, with its controls and crew.
 */
export const isTrailer = (record: Partial<Pick<VehicleRecord, "cruise" | "motive" | "mounts">>): boolean =>
  record.cruise === 0 && (record.motive === "tracked" || record.motive === "wheeled") && (record.mounts ?? []).some((m) => (m.equipmentId ?? "").startsWith("trailer-hitch-"));
/** A trailer built with no engine: no engine, control systems or crew (TechManual p. 99). */
export const unpowered = (record: Partial<Pick<VehicleRecord, "cruise" | "motive" | "mounts" | "engine">>): boolean => record.engine?.type === NO_ENGINE && isTrailer(record);
export const TRAILER_CITE = { book: "TechManual", page: 99 } as const;
/** Flatbeds: the rail flat car rule, which the book lets wheeled and tracked Combat Vehicles use with all its restrictions. */
export const FLATBED_CITE = { book: "Tactical Operations: Advanced Units and Equipment", page: 63 } as const;
/** The vehicles that may be flatbeds: wheeled and tracked ones, under an edition built on the current rules. */
export const canBeFlatbed = (record: Pick<VehicleRecord, "motive" | "editionId">): boolean => (record.motive === "wheeled" || record.motive === "tracked") && vehicleRulesOf(record) === undefined;
export const isFlatbed = (record: Pick<VehicleRecord, "motive" | "editionId" | "flatbed">): boolean => record.flatbed === true && canBeFlatbed(record);
/** Makes the vehicle a flatbed (an unpowered trailer: no engine, no Cruising MP, a hitch), or a powered vehicle again. Changes `record`. */
export function setFlatbed(record: VehicleRecord, on: boolean): void {
  if (on) {
    record.flatbed = true;
    record.heatSinks.count = Math.max(0, record.heatSinks.count - freeHeatSinks(record));
    record.engine.type = NO_ENGINE;
    record.cruise = 0;
    if (!record.mounts.some((m) => m.equipmentId?.startsWith("trailer-hitch-"))) record.mounts.push({ id: crypto.randomUUID(), equipmentId: `trailer-hitch-${record.techBase === "clan" ? "clan" : "is"}`, name: "Trailer Hitch", location: "b" });
    return;
  }
  delete record.flatbed;
  if (record.engine.type !== NO_ENGINE) return;
  record.engine.type = "standard";
  record.cruise = motiveOf(record.motive)?.minCruise ?? 3;
  record.heatSinks.count += freeHeatSinks(record);
}
/** The weight a flatbed leaves unused, which comes off the weight of the cargo or units it carries, to nothing at least (TO:AUE p. 63). */
export const flatbedSpareTons = (record: VehicleRecord, catalog: Catalog): number => Math.max(0, tidy(record.tons - vehicleTally(record, catalog).total));
/** The engine type of a trailer with no engine (MegaMek's engine code 8). */
export const NO_ENGINE = "none";

/** The vehicle engine row of an engine type; undefined for one the tables do not list. */
export const vehicleEngineOf = (engineType: string): VehicleEngineRow | undefined => VEHICLE_ENGINES.find((e) => e.id === engineType);

/** A fusion engine: not internal combustion, fuel cell or fission. */
export const isFusion = (engineType: string): boolean => !["ice", "large-ice", "fuel-cell", "fission", NO_ENGINE].includes(engineType);

/** Whether energy weapons need power amplifiers: with an internal combustion or fuel cell engine (TechManual p. 107; TO:AUE p. 118). */
export const needsAmplifiers = (engineType: string): boolean => vehicleEngineOf(engineType)?.amplifiers ?? !isFusion(engineType);

/** A hover vehicle's least engine weight: the share of its tons that its edition's book prints (`hoverEngine` in the ruleset: CityTech p. 31, the Manual p. 80, the Compendium p. 124, the Rules of Warfare
 * p. 108, the Master Rules p. 118, the Revised p. 127), or TechManual's fifth (p. 101) for an edition with no vehicle rules of its own. A ruleset without the field has no minimum. */
export const hoverMinimum = (record: Pick<VehicleRecord, "tons"> & FractionFacts): number => {
  const book = record.editionId === undefined ? undefined : vehicleRulesOf({ editionId: record.editionId });
  const share = book === undefined ? VEHICLE_RULES.fusionShield.hoverMinShare : (book as Partial<EditionVehicleRules>).hoverEngine?.share;
  return share === undefined ? 0 : rounded(record, record.tons * share);
};

/** Engine weight: the Master Engine Table's, times 1.5 for a fusion engine (up to the half ton), and for a hover vehicle no less than a fifth of the tons (pp. 101-102). null for a rating or type the table lacks. */
export function engineWeight(record: Pick<VehicleRecord, "motive" | "tons" | "cruise" | "engine"> & Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "levelThree" | "mounts">>): number | null {
  if (unpowered(record)) return 0;
  if (typeof record.engine.tons === "number" && Number.isFinite(record.engine.tons)) return record.engine.tons;
  const rating = engineRating(record);
  // Maximum Tech, Revised p. 58, the Combined Engines Table: a large engine reads the Large Fusion Engine Table (ratings above 400), the XXL engine the standard table, and each weighs its share of that weight; a fusion engine is
  // shielded as the book's other vehicle engines are (x 1.5, p. 128), an internal combustion one is not (our reading of pp. 58 and 128).
  const level3 = levelThreeEngine(record);
  if (level3 !== undefined) {
    const table = rating === null ? undefined : own(level3.large ? LARGE_ENGINE_WEIGHTS : ENGINE_WEIGHTS.rows, String(rating));
    if (table === undefined) return null;
    const weight = rounded(record, level3.fusion ? table * VEHICLE_RULES.fusionShield.factor * level3.share : table * level3.share);
    return record.motive === "hover" ? Math.max(weight, hoverMinimum(record)) : weight;
  }
  // Master Rules, Revised p. 128, our reading: the book has the XL engine cut "the total weight of the engine plus shielding" in half and the Light engine's by three-quarters, so the weight is that share
  // of (the standard table weight x 1.5), rounded up to the half ton once. TechManual rounds the XL or Light engine to the half ton first and then shields it.
  const share = record.editionId === undefined ? undefined : own(vehicleRulesOf({ editionId: record.editionId })?.engineShare ?? {}, record.engine.type);
  const table = rating === null ? null : engineTons(share === undefined ? record.engine.type : "standard", rating, isFractional(record));
  if (table === null) return null;
  // Shielding: every fusion engine and the fission engine (TO:AUE p. 118), not an internal combustion or fuel cell one.
  const shield = vehicleEngineOf(record.engine.type)?.shielded ?? isFusion(record.engine.type);
  const shielded = share !== undefined ? rounded(record, table * VEHICLE_RULES.fusionShield.factor * share) : shield ? rounded(record, table * VEHICLE_RULES.fusionShield.factor) : table;
  return record.motive === "hover" ? Math.max(shielded, hoverMinimum(record)) : shielded;
}

/** The slots the engine type costs (a negative number is a slot gained), p. 101. 0 for a type the table does not list. */
export const engineSlots = (record: Pick<VehicleRecord, "engine"> & Partial<Pick<VehicleRecord, "editionId">>): number => levelThreeEngine(record)?.slots ?? VEHICLE_ENGINES.find((e) => e.id === record.engine.type)?.slots ?? 0;

/** Lift, dive or rotor weight: a tenth of the tons, up to the half ton; none for the other motive types (p. 102). */
export function liftTons(record: Pick<VehicleRecord, "motive" | "tons"> & FractionFacts): number {
  return motiveRowOf(record)?.lift === undefined ? 0 : rounded(record, record.tons * VEHICLE_RULES.lift.share);
}
export const LIFT_LABELS = { lift: "Lift equipment", dive: "Dive equipment", rotor: "Rotors" } as const;

/** Control systems: a twentieth of the tons, up to the half ton (p. 103); none for a trailer (p. 99). */
export const controlTons = (record: Pick<VehicleRecord, "tons"> & FractionFacts & Partial<Pick<VehicleRecord, "cruise" | "motive" | "mounts" | "engine">>): number => (unpowered(record) ? 0 : rounded(record, record.tons * VEHICLE_RULES.controls.share));

/** One crewman for every 15 tons or part of 15 (p. 103); none for a trailer (p. 99). */
export const crewOf = (record: Pick<VehicleRecord, "tons"> & Partial<Pick<VehicleRecord, "cruise" | "motive" | "mounts" | "engine" | "crew">>): number =>
  unpowered(record) ? 0 : typeof record.crew === "number" && Number.isFinite(record.crew) && record.crew > 0 ? record.crew : Math.ceil(tidy(record.tons / VEHICLE_RULES.crew.perTons));

// ---- Armor ----------------------------------------------------------------------------------------------------------------------

/** Armor points the tons give: 16 a ton times the type's multiplier, down. null for a type the table lacks. */
export function armorPointsFor(type: string, tons: number, editionId?: string): number | null {
  const row = own(ARMOR.types, type) ? ARMOR.types[type] : undefined;
  if (row === undefined) return null;
  const exact = tidy(tons * VEHICLE_RULES.armor.perTon * row.multiplier);
  // Master Rules, Revised p. 128 ("rounded normally") and p. 137 ("to the nearest whole number"): the nearest point, not a part point lost. The two pages differ only on a half point, which no half-ton
  // lot of either ferro-fibrous armor ever reaches (16 x 1.12 and 16 x 1.2 give hundredths that never end in .5), so the tie is not ruled on.
  return editionId !== undefined && rulesetOf(editionId).rules?.armorRounding === "nearest" ? Math.round(exact) : Math.floor(exact);
}

/** The most armor points a vehicle may mount: 3.5 x tons + 40, down (p. 105). Master Rules, Revised has no total cap (see `armorLimit`). */
export const maxArmorPoints = (record: Pick<VehicleRecord, "tons">): number => Math.floor(tidy(record.tons * VEHICLE_RULES.armor.maxFactor.perTon + VEHICLE_RULES.armor.maxFactor.add));

/** The total a vehicle's armor may not pass: null where the edition's book states none (Master Rules, Revised p. 128: only a VTOL's rotor is limited). */
export const armorLimit = (record: Pick<VehicleRecord, "tons" | "editionId">): number | null => (vehicleRulesOf(record)?.armorCap === false ? null : maxArmorPoints(record));

/** Slots the armor type costs; 0 for a type the table does not list. */
/** Whether the patchwork option is open to the record: the edition has Level Three and the vehicle's level reaches it. */
const patchworkOn = (record: Partial<Pick<VehicleRecord, "editionId" | "rulesLevel">>): boolean =>
  record.editionId !== undefined && levelThreeOf({ editionId: record.editionId }) !== undefined && atLevelThree(rulesetOf(record.editionId), record.rulesLevel);

type ArmorFacts = Pick<VehicleRecord, "armor" | "motive" | "turret"> & Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "levelThree">>;

/** The armor type a location wears: its patchwork choice where patchwork armor is open to the vehicle, else the vehicle's own (Maximum Tech p. 75). */
export function armorTypeAt(record: ArmorFacts, location: string): string {
  const chosen = patchworkOn(record) ? record.levelThree?.patchwork?.[location] : undefined;
  return chosen ?? record.armor.type;
}

/** Whether the armor is patchwork now: the option is open and some location the vehicle has wears a type other than its own. */
export const patchworkActive = (record: ArmorFacts): boolean => armorLocations(record).some((loc) => armorTypeAt(record, loc) !== record.armor.type);

/** The armor types the vehicle wears: its own, or with patchwork those of its locations. */
export function armorTypesWorn(record: ArmorFacts): string[] {
  if (!patchworkActive(record)) return [record.armor.type];
  return [...new Set(armorLocations(record).map((loc) => armorTypeAt(record, loc)))];
}

/** The item slots the armor takes; a patchwork vehicle takes those of the armor that needs the most for the whole vehicle (Maximum Tech p. 75). */
export const armorSlots = (record: ArmorFacts): number => Math.max(0, ...armorTypesWorn(record).map((t) => VEHICLE_ARMOR.find((a) => a.id === t)?.slots ?? 0));

/** The tons of armor of each type the vehicle wears. Without patchwork the record's own tons of its own type; with it each location is weighed on its own, its points over its type's points a ton, up to
 * the half ton (the Mech's patchwork does the same, Tactical Operations: AUE p. 189). A type with no figure is null. */
export function armorTonsByType(record: ArmorFacts): Record<string, number | null> {
  if (!patchworkActive(record)) return { [record.armor.type]: record.armor.tons };
  const out: Record<string, number | null> = {};
  for (const loc of armorLocations(record)) {
    const type = armorTypeAt(record, loc);
    const here = armorTonsFor(type, record.armor.points[loc] ?? 0, record.editionId, isFractional(record));
    const so = out[type];
    out[type] = here === null || so === null ? null : tidy((so ?? 0) + here);
  }
  return out;
}

/** The tons of armor the vehicle carries: the record's own figure, or with patchwork the sum over its locations (null where a type has no figure). */
export function armorTonsOf(record: ArmorFacts): number | null {
  const by = Object.values(armorTonsByType(record));
  return by.some((t) => t === null) ? null : tidy(by.reduce<number>((sum, t) => sum + (t ?? 0), 0));
}

/** The points assigned to the locations the vehicle has. */
export const assignedArmor = (record: Pick<VehicleRecord, "motive" | "turret" | "armor">): number => armorLocations(record).reduce((sum, loc) => sum + (record.armor.points[loc] ?? 0), 0);

/** The weight that gives `points` of the armor type, in half-ton lots (p. 105), or to the hundredth with fractional accounting (Maximum Tech p. 57); null for a type the table lacks. */
export function armorTonsFor(type: string, points: number, editionId?: string, fractional = false): number | null {
  const row = own(ARMOR.types, type) ? ARMOR.types[type] : undefined;
  if (row === undefined) return null;
  const perTon = VEHICLE_RULES.armor.perTon * row.multiplier;
  if (fractional) return hundredth(points / perTon);
  if (editionId === undefined || rulesetOf(editionId).rules?.armorRounding !== "nearest") return Math.ceil(tidy(points / perTon) * 2) / 2;
  // Points that round to the nearest: the smallest half ton whose points, rounded, reach the figure.
  if (points <= 0) return 0;
  let tons = ceilHalf((points - 0.5) / perTon);
  while (Math.round(tidy(tons * perTon)) < points) tons += 0.5;
  while (tons > 0 && Math.round(tidy((tons - 0.5) * perTon)) >= points) tons -= 0.5;
  return tons;
}

// ---- Equipment ------------------------------------------------------------------------------------------------------------------

export interface ItemFacts {
  row: EquipmentRow | undefined;
  /** Weight in tons; null where we cannot weigh the item (not in our table, or a weight that depends on more than we know here). */
  tons: number | null;
  /** Slots the item takes: one unless the catalog row says otherwise for a vehicle (`by.vehicle`). */
  slots: number;
  heat: number;
  /** An energy weapon: the weight an ICE engine's power amplifiers are a share of. */
  energy: boolean;
  ammo: boolean;
  weapon: boolean;
}

/** The catalog row as a vehicle of this edition sees it. */
export const rowOf = (mount: Pick<VehicleMount, "equipmentId">, record: Pick<VehicleRecord, "editionId">, catalog: Catalog): EquipmentRow | undefined =>
  mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);

function pseudoMount(mount: VehicleMount, row: EquipmentRow): Mount {
  return { id: mount.id, equipmentId: row.id, name: mount.name, techBase: row.techBase, location: null, slot: null, ...(mount.amount === undefined ? {} : { amount: mount.amount }) };
}

/** What the unit's own figures stand in for a `MechRecord` when a catalog formula (a share of the tons, the targeting computer) is worked out. */
function pseudoRecord(record: VehicleRecord, row: EquipmentRow, catalog: Catalog): MechRecord {
  const mounts = record.mounts.flatMap((m) => {
    const r = rowOf(m, record, catalog);
    return r === undefined ? [] : [pseudoMount(m, r)];
  });
  return { editionId: record.editionId, tons: record.tons, configuration: "biped", mounts, chassis: { engine: { type: record.engine.type, rating: engineRating(record) ?? 0 } }, id: row.id } as unknown as MechRecord;
}

/** Weight, slots and heat of one mount, for a vehicle. A bin of ammunition weighs what the player chose (a ton to start). */
export function itemFacts(mount: VehicleMount, record: VehicleRecord, catalog: Catalog): ItemFacts {
  const row = rowOf(mount, record, catalog);
  if (row === undefined) return { row, tons: null, slots: 1, heat: 0, energy: false, ammo: false, weapon: false };
  const by = row.by?.vehicle;
  const ammo = row.kind === "ammunition";
  let tons: number | null;
  if (ammo) tons = mount.amount ?? VEHICLE_RULES.ammo.minTons;
  else if (row.tons === "vtol-booster-tons") tons = rounded(record, (engineWeight(record) ?? 0) / 10); // a tenth of this vehicle's own engine weight (TO:AUE p. 162)
  // The supercharger of Maximum Tech, Revised (p. 84) weighs a tenth of the engine's weight, up to the half ton, and a vehicle's engine weighs its shielded weight (p. 128): the vehicle's own engine, not a 'Mech's.
  else if (row.tons === "supercharger" && levelThreeOf(record) !== undefined) tons = rounded(record, (engineWeight(record) ?? 0) / 10);
  else if (row.tons === "tenth-tons" && isFractional(record)) tons = hundredth(record.tons / 10); // the drone's remote equipment (Maximum Tech p. 71)
  else if (typeof by?.tons === "number") tons = by.tons;
  else if (typeof row.tons === "number") tons = row.tons;
  // A turret item of the current rules weighs a tenth of what its turret holds, up to the half ton (TO:AUE p. 158); the sponsons together.
  else if (levelThreeOf(record) === undefined && isTurretItem(mount)) {
    const stem = stemOf(row.id);
    tons = stem === TURRET_ITEMS.sponsons ? sponsonTons(record, catalog) : extraTurretTons(record, catalog, stem === TURRET_ITEMS.chin ? "ch" : "t2");
  }
  else tons = catalog.factsOf(pseudoMount(mount, row), pseudoRecord(record, row, catalog))?.tons ?? null;
  // Neither Level Three table prints a vehicle item count (audit A, open point 1), so a weapon or piece of equipment the Maximum Tech list gives a vehicle counts one item, as every weapon and special item does in
  // the Master Rules book (p. 126): our reading. The special additions have their own counts (pp. 67-71).
  const level3 = levelThreeOf(record);
  const oneItem = level3 !== undefined && row.levelCite?.book === level3.book && typeof by?.slots !== "number" && !ammo && !level3.additions.some((a) => a.stems.includes(stemOf(row.id)));
  // The current rules count the whole MASH as one item, the core unit's (TechManual p. 228).
  const addedTheater = level3 === undefined && vehicleRulesOf(record) === undefined && row.id.startsWith("mash-added-theater-");
  // A book that gives a vehicle's Artemis IV an item of its own (the Rules of Warfare, owner ruling 33) overrides the catalog's "not a separate item".
  const artemisItem = vehicleRulesOf(record)?.artemisAsItem === true && /^artemis-iv-/.test(row.id);
  const slots = addedTheater ? 0 : artemisItem ? 1 : typeof by?.slots === "number" ? by.slots : oneItem ? 1 : typeof row.slots === "number" ? row.slots : 1;
  const weapon = row.kind === "weapon";
  const ballistic = vehicleRulesOf(record)?.ballistic.includes(stemOf(row.id)) === true; // the vehicle flamer, in a book that counts it ballistic (Master Rules, Revised p. 137)
  return { row, tons, slots, heat: by?.heat ?? row.heat ?? 0, energy: row.heavyEnergy === true || (weapon && !ballistic && groupOf(row).id === "energy"), ammo, weapon };
}

/** Heat of every energy weapon fired together: the number of heat sinks the unit needs (p. 104). */
export function energyHeat(record: VehicleRecord, catalog: Catalog): number {
  // A laser insulator takes 1 off its laser's heat, to a minimum of 1, and a second on the same laser does nothing (TO:AUE p. 134). A vehicle's mount names no host, so each insulator
  // is mated to a laser in its own location that has none yet.
  const insulators = new Map<string, number>();
  for (const m of record.mounts) if (LASER_INSULATOR_IDS.includes(m.equipmentId ?? "")) insulators.set(m.location, (insulators.get(m.location) ?? 0) + 1);
  return record.mounts.reduce((sum, m) => {
    const facts = itemFacts(m, record, catalog);
    // A vehicle does not track heat, so the Nova CEWS's heat is held against its heat sinks like an energy weapon's (IO errata v1.21, p. 66).
    if (VEHICLE_RULES.heatCarriers.stems.includes(stemOf(m.equipmentId ?? ""))) return sum + facts.heat;
    if (!facts.energy || sinkFree(m)) return sum;
    const spare = insulators.get(m.location) ?? 0;
    if (spare > 0 && facts.heat > 1 && /laser/.test(m.equipmentId ?? "")) {
      insulators.set(m.location, spare - 1);
      return sum + facts.heat - 1;
    }
    return sum + facts.heat;
  }, 0);
}

/** A weapon that needs no heat sinks and no power amplifiers though it is an energy weapon in play: the vehicle flamer (TechManual p. 218). */
const sinkFree = (m: Pick<VehicleMount, "equipmentId">): boolean => VEHICLE_RULES.sinkFree.stems.includes(stemOf(m.equipmentId ?? ""));

/** The heat sinks the engine gives at no weight: 10 with fusion, none with internal combustion (TechManual p. 104), 5 with fission and 1 with a fuel cell (TO:AUE p. 120). */
export const freeHeatSinks = (record: Pick<VehicleRecord, "engine">): number => vehicleEngineOf(record.engine.type)?.freeSinks ?? (isFusion(record.engine.type) ? VEHICLE_RULES.heat.freeWithFusion : 0);

/** The weight of the turret: a tenth of what is mounted in it, ammunition left out, up to the half ton; nothing without a turret (p. 107). An OmniVehicle's is the fixed weight its base gave it (p. 108). */
export function turretTons(record: VehicleRecord, catalog: Catalog): number {
  if (!record.turret || record.motive === "vtol") return 0;
  // An OmniVehicle's turret has the weight its base gave it, whatever it holds (TechManual p. 108).
  if (record.turretTons !== undefined) return record.turretTons;
  // Master Rules, Revised p. 128: a tenth of "the tonnage of the mounted weapons", so the other equipment in the turret adds nothing there.
  const weaponsOnly = vehicleRulesOf(record)?.turretCounts === "weapons";
  const held = record.mounts.reduce((sum, m) => {
    if (m.location !== "t") return sum;
    const facts = itemFacts(m, record, catalog);
    return facts.ammo || (weaponsOnly && !facts.weapon) ? sum : sum + (facts.tons ?? 0);
  }, 0);
  return rounded(record, held * VEHICLE_RULES.turret.share);
}

/** What is mounted in the given locations, ammunition left out, and the other equipment too where the edition counts only weapons (as `turretTons`). */
export function heldIn(record: VehicleRecord, catalog: Catalog, places: readonly string[], everything = false): number {
  const weaponsOnly = !everything && vehicleRulesOf(record)?.turretCounts === "weapons";
  return record.mounts.reduce((sum, m) => {
    if (!places.includes(m.location) || isTurretItem(m)) return sum;
    const facts = itemFacts(m, record, catalog);
    return facts.ammo || (weaponsOnly && !facts.weapon) ? sum : sum + (facts.tons ?? 0);
  }, 0);
}

/** The second turret's weight (Maximum Tech, Revised p. 66): a tenth of what it holds, up to the half ton, as the first turret's; the chin turret's (p. 66) the same. Zero where the vehicle has none. */
export function extraTurretTons(record: VehicleRecord, catalog: Catalog, place: "t2" | "ch"): number {
  // An OmniVehicle's second turret has the weight its base gave it, as the first turret does (TechManual p. 108).
  if (place === "t2" && record.turret2Tons !== undefined && armorLocations(record).includes(place)) return record.turret2Tons;
  return armorLocations(record).includes(place) ? rounded(record, heldIn(record, catalog, [place]) * VEHICLE_RULES.turret.share) : 0;
}

/** A pair of sponsons' weight (p. 66): a tenth of the contents of both, weapons and other equipment (the check that the two hold the same counts the same), up to the half ton. Zero without sponsons. */
export function sponsonTons(record: VehicleRecord, catalog: Catalog): number {
  return turretOptions(record).sponsons === true ? rounded(record, heldIn(record, catalog, ["sl", "sr"], true) * VEHICLE_RULES.turret.share) : 0;
}

/** Power amplifiers: an ICE or fuel cell engine's weight share of the energy weapons, up to the half ton (p. 107; TO:AUE p. 118). */
export function amplifierTons(record: VehicleRecord, catalog: Catalog): number {
  if (!needsAmplifiers(record.engine.type)) return 0;
  const energy = record.mounts.reduce((sum, m) => {
    const facts = itemFacts(m, record, catalog);
    return facts.energy && !sinkFree(m) ? sum + (facts.tons ?? 0) : sum;
  }, 0);
  if (energy === 0) return 0;
  // Master Rules, Revised p. 128: rounded up to the tenth of a ton, where TechManual rounds up to the half ton.
  if (isFractional(record)) return hundredth(energy * VEHICLE_RULES.amplifiers.share);
  const step = vehicleRulesOf(record)?.amplifierStep;
  if (step === undefined) return ceilHalf(energy * VEHICLE_RULES.amplifiers.share);
  const perTon = Math.round(1 / step);
  return Math.ceil(tidy(energy * VEHICLE_RULES.amplifiers.share * perTon)) / perTon;
}

// ---- Weight and slots -----------------------------------------------------------------------------------------------------------

export interface TallyLine {
  label: string;
  tons: number;
}
export interface VehicleTally {
  lines: TallyLine[];
  total: number;
  /** Names of items the tally could not weigh: they are left out of `total`. */
  unknown: string[];
}

export function vehicleTally(record: VehicleRecord, catalog: Catalog): VehicleTally {
  const unknown: string[] = [];
  let equipment = 0;
  let ammunition = 0;
  for (const m of record.mounts) {
    const facts = itemFacts(m, record, catalog);
    if (facts.tons === null) {
      unknown.push(m.name || "an unnamed item");
      continue;
    }
    if (facts.ammo) ammunition += facts.tons;
    else equipment += facts.tons;
  }
  const row = motiveRowOf(record);
  const engine = engineWeight(record);
  if (engine === null) unknown.push("the engine");
  const armorTons = armorTonsOf(record);
  if (armorTons === null) unknown.push("the armor");
  const lift = liftTons(record);
  const sinks = Math.max(0, record.heatSinks.count - freeHeatSinks(record));
  const lines: TallyLine[] = [
    { label: "Internal structure", tons: structureTons(record) },
    { label: "Engine", tons: engine ?? 0 },
    ...(lift > 0 && row?.lift !== undefined ? [{ label: LIFT_LABELS[row.lift], tons: lift }] : []),
    { label: "Control systems", tons: controlTons(record) },
    { label: "Heat sinks", tons: sinks },
    { label: "Armor", tons: armorTons ?? 0 },
    { label: "Turret", tons: turretTons(record, catalog) },
    // Under the current rules these are turret items, weighed with the equipment (itemFacts); under Level Three they are options of the vehicle.
    ...(levelThreeOf(record) === undefined
      ? []
      : [
          { label: "Second turret", tons: extraTurretTons(record, catalog, "t2") },
          { label: "Chin turret", tons: extraTurretTons(record, catalog, "ch") },
          { label: "Sponson turrets", tons: sponsonTons(record, catalog) },
        ]),
    { label: "Power amplifiers", tons: amplifierTons(record, catalog) },
    { label: "Weapons and equipment", tons: equipment },
    { label: "Ammunition", tons: ammunition },
  ].filter((line) => line.tons !== 0 || line.label === "Armor");
  return { lines, total: tidy(lines.reduce((sum, l) => sum + l.tons, 0)), unknown };
}

export interface SlotTally {
  available: number;
  used: number;
  /** What took slots before the equipment did: the engine and the armor. */
  lost: { label: string; slots: number }[];
}

/** Item slots: 5 plus 1 for every 5 tons, less what the engine and the armor cost (more with a compact engine), against the items mounted (pp. 98, 101, 105, 107). */
export function slotTally(record: VehicleRecord, catalog: Catalog): SlotTally {
  const lost = [
    { label: "engine", slots: engineSlots(record) },
    { label: "armor", slots: armorSlots(record) },
  ].filter((l) => l.slots !== 0);
  const available = baseSlots(record) - lost.reduce((sum, l) => sum + l.slots, 0);
  // Master Rules, Revised p. 126: all the ammunition carried for one class of launcher or weapon (LRM-10, AC/5...) is one item, however many bins or tons. Our reading of "class": ammunition of one weapon
  // is the bins whose row ids agree once the munition's own word is left off (`ammoFamily`), and a round that names no one launcher (it `feeds` several) is a class of its own.
  const perClass = vehicleRulesOf(record)?.ammoItems === "per-class";
  const classes = new Set<string>();
  const used = record.mounts.reduce((sum, m) => {
    const facts = itemFacts(m, record, catalog);
    if (perClass && facts.ammo && facts.row !== undefined) {
      classes.add(facts.row.feeds === undefined ? ammoFamily(facts.row.id).replace("-half", "") : facts.row.id);
      return sum;
    }
    return sum + facts.slots;
  }, 0);
  return { available, used: used + classes.size, lost };
}
