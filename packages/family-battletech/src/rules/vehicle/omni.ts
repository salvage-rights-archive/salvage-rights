// OmniVehicles (TechManual pp. 95-109): one chassis holding the fixed part once (the base) and every configuration of pods (Prime, A, B...), on the shared model of
// rules/omni-core.ts. A configuration is turned into an ordinary VehicleRecord by `vehicleOmni.resolve`, and the vehicle checks, cost, Battle Value and sheet read that
// record exactly as they read any vehicle. The base holds the motive type, engine, armor, any fixed items, the heat sinks it carries and, with a turret, the turret's weight,
// which is set from the most equipment the designer wants in it and never changes (p. 108); a configuration holds only its pods and the heat sinks it adds beyond the
// base's (a ton each and no item, p. 104). Nothing here throws on a chassis it does not understand: an unknown configuration resolves to nothing.
//
// The checks that belong to an Omni record (`omniFindings`) live here and are run by rules/vehicle/checks.ts. These modules import each other, in a cycle used only
// at call time: the family object below wraps `check` in an arrow for that reason.
import { OMNI_TECHNOLOGY } from "../../data/chassis";
import type { RulesLevel } from "../../data/chassis";
import { DEFAULT_EDITION } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { OMNI_VEHICLE_FIGURES, motiveOf } from "../../data/vehicle";
import { podMountable } from "../catalog";
import type { Catalog } from "../catalog";
import { citeToEdition } from "../checks";
import type { Finding } from "../checks";
import { levelAtLeast } from "../levels";
import { BASE, chassisFindings, configurationTitle, isChassis, omniLinkOf } from "../omni-core";
import type { Allowed, ChassisCore, ConfigurationCore, OmniFamily, OmniLinkCore } from "../omni-core";
import { phaseIn, windowOf } from "../time";
import { tidy } from "../walk";
import type { Lack } from "../copy-edition";
import { checkVehicle } from "./checks";
import { vehicleLacks } from "./copy";
import { itemFacts, newVehicleRecord, rowOf, slotTally, turretTons, vehicleTally, withDefaults } from "./vehicle";
import type { NewVehicleFields, VehicleMount, VehicleRecord } from "./vehicle";

const FIGURES = OMNI_VEHICLE_FIGURES;
const tm = (page: number) => ({ book: "TechManual", page });

/** Everything fixed (TechManual p. 95): the chassis parts, the armor, the fixed items and, with a turret, its weight. No pod equipment; the base is not a legal unit. */
export type VehicleBase = Pick<VehicleRecord, "motive" | "cruise" | "engine" | "turret" | "armor" | "heatSinks" | "mounts"> & {
  /** The turret's fixed weight (p. 108); absent where the base has no turret. */
  turretTons?: number;
};

/** Only what a pod changes: its items, and the heat sinks it adds beyond the base's (p. 104). */
export interface VehicleConfiguration extends ConfigurationCore<VehicleMount> {
  heatSinks?: number;
}

export type VehicleChassis = ChassisCore<VehicleBase, VehicleConfiguration>;

const defaultId = () => crypto.randomUUID();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const stripPod = (m: VehicleMount): VehicleMount => {
  const plain = { ...m };
  delete plain.pod;
  return plain;
};

function build(chassis: VehicleChassis, configuration: VehicleConfiguration | undefined): VehicleRecord {
  const base = chassis.base;
  const fixed = base.mounts.map((m) => structuredClone(m));
  const pods = (configuration?.mounts ?? []).map((m): VehicleMount => ({ ...structuredClone(m), pod: true }));
  const link: OmniLinkCore = { chassisId: chassis.id, configurationId: configuration?.id ?? BASE, code: configuration?.code ?? "Base", baseHeatSinks: base.heatSinks.count, baseMountIds: fixed.map((m) => m.id) };
  if (!configuration) link.isBase = true;
  const record: VehicleRecord = {
    schema: 1,
    id: `${chassis.id}:${configuration?.id ?? BASE}`,
    editionId: chassis.editionId,
    name: { chassis: chassis.name.chassis, model: configuration ? configurationTitle(configuration) : "Base" },
    motive: base.motive,
    techBase: chassis.techBase,
    year: configuration && configuration.year !== undefined ? configuration.year : chassis.year,
    tons: chassis.tons,
    cruise: base.cruise,
    engine: structuredClone(base.engine),
    turret: base.turret,
    armor: structuredClone(base.armor),
    heatSinks: { ...structuredClone(base.heatSinks), count: base.heatSinks.count + (configuration?.heatSinks ?? 0) },
    mounts: [...fixed, ...pods],
    omni: link,
    notes: structuredClone(configuration?.notes ?? chassis.notes),
  };
  if (base.turretTons !== undefined) record.turretTons = base.turretTons;
  if (chassis.era !== undefined) record.era = chassis.era;
  const level = configuration?.rulesLevel ?? chassis.rulesLevel;
  if (level !== undefined) record.rulesLevel = level;
  const picture = configuration?.picture ?? chassis.picture;
  if (picture) record.picture = structuredClone(picture);
  const official = configuration ? configuration.official : chassis.official;
  if (official) record.official = structuredClone(official);
  return record;
}

/** One configuration as an ordinary vehicle record (the base's parts, the fixed items, then the pods); `BASE` resolves the base alone; undefined for an id the chassis lacks. */
function resolve(chassis: VehicleChassis, configurationId: string): VehicleRecord | undefined {
  if (configurationId === BASE) return build(chassis, undefined);
  const configuration = chassis.configurations.find((c) => c.id === configurationId);
  return configuration && build(chassis, configuration);
}

/**
 * Writes an edited configuration back: its pods, the heat sinks it adds beyond the base's, year, level, notes and picture go to the configuration. The motive type,
 * engine, armor, turret, fixed items and the base's heat sinks stay as the base has them (a configuration cannot change them; pp. 95-107), so whatever the edit did to them is dropped.
 */
function applyConfigurationEdit(chassis: VehicleChassis, configurationId: string, edited: VehicleRecord): VehicleChassis {
  const next = structuredClone(chassis);
  const configuration = next.configurations.find((c) => c.id === configurationId);
  if (!configuration) return chassis;
  const fixed = new Set(chassis.base.mounts.map((m) => m.id));
  configuration.mounts = edited.mounts.filter((m) => !fixed.has(m.id)).map(stripPod);
  const added = Math.max(0, edited.heatSinks.count - chassis.base.heatSinks.count);
  if (added > 0) configuration.heatSinks = added;
  else delete configuration.heatSinks;
  if (!same(edited.year, configuration.year !== undefined ? configuration.year : chassis.year)) configuration.year = edited.year;
  if (edited.rulesLevel !== (configuration.rulesLevel ?? chassis.rulesLevel)) {
    if (edited.rulesLevel === undefined || edited.rulesLevel === chassis.rulesLevel) delete configuration.rulesLevel;
    else configuration.rulesLevel = edited.rulesLevel;
  }
  if (!same(edited.notes, configuration.notes ?? chassis.notes)) configuration.notes = structuredClone(edited.notes);
  if (!same(edited.picture, configuration.picture ?? chassis.picture)) {
    if (edited.picture) configuration.picture = structuredClone(edited.picture);
    else delete configuration.picture;
  }
  if (edited.official) configuration.official = structuredClone(edited.official);
  else delete configuration.official;
  return next;
}

/**
 * Writes an edited base back: its chassis parts, armor, fixed items, heat sinks and turret weight, and the identity of the chassis (name, tonnage, tech base, year, era, level,
 * notes, picture). Pods are not touched. A fixed item new to the base whose id a configuration's pod already has gets a fresh id, so a resolved record never holds two mounts with one id.
 */
function applyBaseEdit(chassis: VehicleChassis, edited: VehicleRecord): VehicleChassis {
  const next = structuredClone(chassis);
  const before = new Set(chassis.base.mounts.map((m) => m.id));
  const podIds = new Set(chassis.configurations.flatMap((c) => c.mounts.map((m) => m.id)));
  const taken = new Set([...before, ...podIds, ...edited.mounts.map((m) => m.id)]);
  const renamed = new Map<string, string>();
  for (const m of edited.mounts) {
    if (before.has(m.id) || !podIds.has(m.id)) continue;
    let n = 1;
    while (taken.has(`${m.id}-base-${String(n)}`)) n += 1;
    renamed.set(m.id, `${m.id}-base-${String(n)}`);
    taken.add(`${m.id}-base-${String(n)}`);
  }
  next.base = {
    ...next.base,
    motive: edited.motive,
    cruise: edited.cruise,
    engine: structuredClone(edited.engine),
    turret: edited.turret,
    armor: structuredClone(edited.armor),
    heatSinks: structuredClone(edited.heatSinks),
    mounts: edited.mounts.map((m) => {
      const mount = stripPod(structuredClone(m));
      mount.id = renamed.get(mount.id) ?? mount.id;
      return mount;
    }),
  };
  if (edited.turretTons !== undefined && edited.turret) next.base.turretTons = edited.turretTons;
  else delete next.base.turretTons;
  next.name = { ...next.name, chassis: edited.name.chassis };
  next.techBase = edited.techBase;
  next.year = edited.year;
  if (edited.era === undefined) delete next.era;
  else next.era = edited.era;
  if (edited.rulesLevel === undefined) delete next.rulesLevel;
  else next.rulesLevel = edited.rulesLevel;
  next.tons = edited.tons;
  next.notes = structuredClone(edited.notes);
  if (edited.picture) next.picture = structuredClone(edited.picture);
  else delete next.picture;
  if (edited.official) next.official = structuredClone(edited.official);
  else delete next.official;
  return next;
}

/**
 * "Make Omni": a plain record becomes a chassis. The mounts named become the base's fixed items, every other mount a pod of one Prime that keeps the record's model as its name
 * (unless that is just "Prime"). The base keeps every heat sink the record has and the turret at its present weight (our reading of decision 3 of the design: the books call fixed
 * weapons unusual, pp. 107, so nothing but what the caller names is fixed). With a catalog the turret's present weight is worked out from what it holds; without one a weight
 * the record already carries is kept.
 */
function split(record: VehicleRecord, fixedMountIds: readonly string[], newId: () => string = defaultId, catalog?: Catalog): VehicleChassis {
  const fixed = new Set(fixedMountIds);
  const prime: VehicleConfiguration = { id: newId(), code: "Prime", mounts: record.mounts.filter((m) => !fixed.has(m.id)).map(stripPod) };
  const model = record.name.model.trim();
  if (model !== "" && model.toLowerCase() !== "prime") prime.name = model;
  const turret = record.turret && record.motive !== "vtol";
  const weight = !turret ? undefined : (record.turretTons ?? (catalog ? turretTons(record, catalog) : undefined));
  const chassis: VehicleChassis = {
    schema: 1,
    id: record.id,
    editionId: record.editionId,
    name: { chassis: record.name.chassis },
    techBase: record.techBase,
    year: record.year,
    tons: record.tons,
    base: {
      motive: record.motive,
      cruise: record.cruise,
      engine: structuredClone(record.engine),
      turret: record.turret,
      armor: structuredClone(record.armor),
      heatSinks: structuredClone(record.heatSinks),
      mounts: record.mounts.filter((m) => fixed.has(m.id)).map(stripPod),
      ...(weight === undefined ? {} : { turretTons: weight }),
    },
    configurations: [prime],
    primaryId: prime.id,
    notes: structuredClone(record.notes),
  };
  if (record.era !== undefined) chassis.era = record.era;
  if (record.rulesLevel !== undefined) chassis.rulesLevel = record.rulesLevel;
  if (record.picture) chassis.picture = structuredClone(record.picture);
  return chassis;
}

/** A new chassis: a standard fusion engine, no turret, no armor, the engine's ten free heat sinks, an empty base and one empty Prime. */
export function newVehicleChassis(options: NewVehicleFields, editionId: string, id: string, newId: () => string = defaultId): VehicleChassis {
  return split(newVehicleRecord({ ...options, id, editionId }), [], newId);
}

/** What "Make Omni" fixes by default: every item the books bar from pods (TO:AUE pp. 87, 142, 162 and the Blue Shield, p. 108). The player may change it. */
function defaultFixed(record: VehicleRecord, catalog: Catalog): string[] {
  return record.mounts.filter((m) => {
    const row = rowOf(m, record, catalog);
    return row !== undefined && !podMountable(row);
  }).map((m) => m.id);
}

/**
 * Whether a vehicle may be built Omni here: only a combat vehicle motive type (a support vehicle's is its own, later, plan). Under an edition whose book has vehicle rules of its own
 * (Master Rules, Revised) it is any of the types that book builds: p. 127 offers the choice of an OmniVehicle or a standard one for every type, and p. 129 applies the OmniMech pod rules.
 * The form, Make Omni and the check read this. Support vehicles keep the omni modification of their own record.
 */
export function vehicleAllowed(record: Pick<VehicleRecord, "motive" | "editionId">): Allowed {
  if (motiveOf(record.motive) === undefined) return { ok: false, why: "Only a combat vehicle can be built as an OmniVehicle here; this motive type is not one", cite: tm(FIGURES.pages.alternate) };
  const book = rulesetOf(record.editionId).rules;
  if (book?.vehicle !== undefined && !book.vehicle.motives.includes(record.motive)) return { ok: false, why: `${book.name} does not build this type of vehicle, so it has no OmniVehicle of it`, cite: { book: book.book, page: book.vehicle.checkPages["type"] ?? book.vehicle.omni.page } };
  return { ok: true };
}

export const vehicleOmni: OmniFamily<VehicleRecord, VehicleChassis, Lack> = {
  label: "OmniVehicle",
  resolve,
  applyBaseEdit,
  applyConfigurationEdit,
  split,
  defaultFixed,
  allowed: vehicleAllowed,
  // Wrapped, not passed by name: these modules import each other, so the bindings may not be ready when this object is made.
  check: (record, catalog) => checkVehicle(record, catalog),
  // Everything the target lacks: motive type, tech base, an Omni build, engine, armor and items (rules/vehicle/copy.ts).
  lacksOf: (record, target, catalog) => vehicleLacks(record, target, catalog),
  alternateCite: (editionId) => (rulesetOf(editionId).rules?.omni?.alternateRequired === false ? undefined : tm(FIGURES.pages.alternate)),
};

// ---------------------------------------------------------------------------------------------------------------
// Pod space and the turret
// ---------------------------------------------------------------------------------------------------------------

/** What a turret of a fixed weight holds, as a multiple of that weight, and whether ammunition counts against it: the edition's book says its own (Master Rules, Revised p. 129), else TechManual's (p. 108). */
export const turretFiguresOf = (editionId: string): { turretCapacity: number; turretCountsAmmo: boolean } => rulesetOf(editionId).rules?.vehicle?.omni ?? FIGURES;

/** What the equipment in a turret weighs, ammunition left out (p. 108), against what its fixed weight holds: ten times the turret. undefined without a turret or without a fixed weight. */
export function turretLoad(record: VehicleRecord, catalog: Catalog): { tons: number; capacity: number } | undefined {
  if (!record.turret || record.motive === "vtol" || record.turretTons === undefined) return undefined;
  const figures = turretFiguresOf(record.editionId);
  const countsAmmo: boolean = figures.turretCountsAmmo;
  const tons = record.mounts.reduce((sum, m) => {
    if (m.location !== "t") return sum;
    const facts = itemFacts(m, record, catalog);
    return facts.ammo && !countsAmmo ? sum : sum + (facts.tons ?? 0);
  }, 0);
  return { tons: tidy(tons), capacity: tidy(record.turretTons * figures.turretCapacity) };
}

/** The pod space of a base record: the tons its fixed parts leave, the item slots left, and how much of the tons the turret may take. */
export function spaceOfBase(base: VehicleRecord, catalog: Catalog): { tons: number; items: number; turretTons: number } {
  const tons = tidy(base.tons - vehicleTally(base, catalog).total);
  const slots = slotTally(base, catalog);
  const load = turretLoad(base, catalog);
  return { tons, items: slots.available - slots.used, turretTons: load === undefined ? 0 : Math.max(0, Math.min(tons, tidy(load.capacity - load.tons))) };
}

/** What the base leaves for pods (TechManual pp. 95, 108): tons, item slots, and of those tons how many the turret may take. */
export function vehiclePodSpace(chassis: VehicleChassis, catalog: Catalog): { tons: number; items: number; turretTons: number } {
  return spaceOfBase(build(chassis, undefined), catalog);
}

/** The base of a resolved configuration, worked out from its link: the fixed items and the base's heat sinks, nothing else. */
const baseOf = (record: VehicleRecord, link: OmniLinkCore): VehicleRecord => ({ ...record, mounts: record.mounts.filter((m) => link.baseMountIds.includes(m.id)), heatSinks: { ...record.heatSinks, count: link.baseHeatSinks } });

/** What a configuration's pods weigh and what the pod space is, for the weight check; undefined for a record on no chassis and for the base itself. */
export function omniWeights(record: VehicleRecord, catalog: Catalog): { podTons: number; space: number } | undefined {
  const link = omniLinkOf(record.omni);
  if (!link || link.isBase) return undefined;
  const fixed = vehicleTally(baseOf(record, link), catalog).total;
  return { podTons: tidy(vehicleTally(record, catalog).total - fixed), space: tidy(record.tons - fixed) };
}

/** The checks that belong to the chassis and not to one configuration (the Primary, the codes and ids, the years), cited to the chassis's edition. */
export const vehicleChassisFindings = (chassis: VehicleChassis): Finding[] => citeToEdition(chassisFindings(chassis, vehicleOmni), chassis.editionId, "vehicle");

// ---------------------------------------------------------------------------------------------------------------
// Reading a chassis from storage or a file
// ---------------------------------------------------------------------------------------------------------------
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const unknownKeys = (v: Record<string, unknown>, known: readonly string[]): Record<string, unknown> => Object.fromEntries(Object.entries(v).filter(([k]) => !known.includes(k)));

const CHASSIS_KEYS = ["schema", "id", "editionId", "name", "techBase", "year", "era", "rulesLevel", "tons", "base", "configurations", "primaryId", "notes", "imageUrl", "picture", "source", "official"] as const;
const BASE_KEYS = ["motive", "cruise", "engine", "turret", "turretTons", "armor", "heatSinks", "mounts"] as const;
const CONFIGURATION_KEYS = ["id", "code", "name", "year", "rulesLevel", "mounts", "heatSinks", "notes", "imageUrl", "picture", "source", "official"] as const;

/** The vehicle fields of a plain object, read as a record is, so a base and a configuration are as lenient as a vehicle. */
const asRecord = (v: Record<string, unknown>): VehicleRecord => withDefaults({ ...v, schema: 1, id: "" }, "") as VehicleRecord;

/**
 * Reads a chassis from storage or a file, leniently as a vehicle record is: every field this version knows is filled with its default where it is missing or of the wrong kind, and keys
 * this version does not know are kept, on the chassis, its base, each configuration and each item. Undefined for what is not a chassis (the shape `isChassis` names), or a schema other than 1.
 */
export function vehicleChassisWithDefaults(value: unknown): VehicleChassis | undefined {
  if (!isChassis(value)) return undefined;
  const v = value as unknown as Record<string, unknown>;
  const baseIn = isObject(v.base) ? v.base : {};
  const read = asRecord(baseIn);
  const base: VehicleBase = { ...unknownKeys(baseIn, BASE_KEYS), motive: read.motive, cruise: read.cruise, engine: read.engine, turret: read.turret, armor: read.armor, heatSinks: read.heatSinks, mounts: read.mounts };
  if (isNumber(baseIn.turretTons)) base.turretTons = baseIn.turretTons;
  const nameIn = isObject(v.name) ? v.name : {};
  const configurations = (Array.isArray(v.configurations) ? v.configurations : []).filter(isObject).map((c, i): VehicleConfiguration => {
    const plain = asRecord(c);
    const configuration: VehicleConfiguration = { ...unknownKeys(c, CONFIGURATION_KEYS), id: isString(c.id) ? c.id : `configuration-${String(i + 1)}`, code: isString(c.code) ? c.code : "", mounts: plain.mounts };
    if (isString(c.name)) configuration.name = c.name;
    if (isNumber(c.year) || c.year === null) configuration.year = c.year;
    if (isString(c.rulesLevel)) configuration.rulesLevel = c.rulesLevel as RulesLevel;
    if (isNumber(c.heatSinks)) configuration.heatSinks = c.heatSinks;
    if (isObject(c.notes)) configuration.notes = plain.notes;
    if (plain.picture) configuration.picture = plain.picture;
    if (plain.official) configuration.official = plain.official;
    return configuration;
  });
  const top = asRecord({ notes: v.notes, picture: v.picture, official: v.official, techBase: v.techBase, tons: v.tons });
  const chassis: VehicleChassis = {
    ...unknownKeys(v, CHASSIS_KEYS),
    schema: 1,
    id: isString(v.id) ? v.id : "",
    editionId: isString(v.editionId) ? v.editionId : DEFAULT_EDITION,
    name: { ...unknownKeys(nameIn, ["chassis", "alternate"]), chassis: isString(nameIn.chassis) ? nameIn.chassis : "", ...(isString(nameIn.alternate) ? { alternate: nameIn.alternate } : {}) },
    techBase: top.techBase,
    year: isNumber(v.year) ? v.year : null,
    tons: top.tons,
    base,
    configurations,
    primaryId: isString(v.primaryId) ? v.primaryId : "",
    notes: top.notes,
  };
  if (isString(v.era)) chassis.era = v.era;
  if (isString(v.rulesLevel)) chassis.rulesLevel = v.rulesLevel as RulesLevel;
  if (top.picture) chassis.picture = top.picture;
  if (top.official) chassis.official = top.official;
  return chassis;
}

// ---------------------------------------------------------------------------------------------------------------
// The checks of an Omni record
// ---------------------------------------------------------------------------------------------------------------
const finding = (check: string, level: Finding["level"], message: string, extra: Omit<Finding, "check" | "level" | "message"> = {}): Finding => ({ check, level, message, ...extra });
const tonsText = (x: number): string => `${String(tidy(x))} ${tidy(x) === 1 ? "ton" : "tons"}`;
const slotsText = (n: number): string => `${String(n)} item slot${n === 1 ? "" : "s"}`;

/**
 * What is wrong, or worth saying, about a vehicle's Omni side. The cites are TechManual's; under an edition with a vehicle book of its own (Master Rules, Revised) the check runner puts that book's
 * page in their place (`EditionVehicleRules.checkPages`, p. 129), and the turret's capacity and what counts against it come from the edition's data (`turretLoad`). A record with no `omni` says only
 * that it carries a fixed turret weight when it has no chassis to give it one. A record marked Omni with no whole link is on no chassis. Every other check of the vehicle runs on the record as
 * it is: a configuration is an ordinary vehicle.
 */
export function omniFindings(record: VehicleRecord, catalog: Catalog): Finding[] {
  const out: Finding[] = [];
  const link = omniLinkOf(record.omni);
  if (link === undefined && record.turretTons !== undefined) {
    out.push(finding("omni-turret-fixed", "error", "A fixed turret weight belongs to an OmniVehicle's base; a vehicle on no chassis weighs its turret from what it holds.", { where: { field: "turret" }, cite: tm(FIGURES.pages.turret) }));
  }
  if (record.omni === undefined) return out;
  // The one shared answer the form and Make Omni read. A unit the books do not allow is said so and nothing more: it cannot be made Omni, so there is no base to talk of, and the editor offers to remove the mark.
  const allowed = vehicleAllowed(record);
  if (!allowed.ok) {
    out.push(finding("omni-unit-type", "error", `${allowed.why}. Use "Remove the Omni mark" to clear it.`, { where: { field: "motive" }, ...(allowed.cite === undefined ? {} : { cite: allowed.cite }) }));
    return out;
  }
  if (link === undefined) {
    const factor = rulesetOf(record.editionId).rules?.vehicle?.omni.costFactor ?? true;
    out.push(finding("omni-detached", "note", `This vehicle is marked Omni but is not on a chassis, so it has no base and no pods. Make Omni splits it into a base and a Prime${factor ? "; its cost keeps the Omni factor either way" : ""}.`, { where: { field: "omni" }, cite: tm(FIGURES.pages.base) }));
    return out;
  }
  if (record.heatSinks.count < link.baseHeatSinks) {
    out.push(finding("omni-heat-sinks", "error", `This configuration has ${String(record.heatSinks.count)} heat sinks and its base ${String(link.baseHeatSinks)}; a configuration never has fewer than its base.`, { where: { field: "heatSinks" }, cite: tm(FIGURES.pages.heatSinks) }));
  }
  for (const m of record.mounts) {
    const row = m.pod === true ? rowOf(m, record, catalog) : undefined;
    if (row !== undefined && !podMountable(row)) {
      out.push(finding("omni-pod-forbidden", "error", `${m.name} cannot be a pod; an OmniVehicle can carry it only as fixed equipment of the base.`, { where: { mountId: m.id }, cite: row.podCite ?? row.cite }));
    }
  }
  const turret = record.turret && record.motive !== "vtol";
  if (turret && record.turretTons === undefined) {
    out.push(finding("omni-turret-weight", "error", "The turret has no fixed weight; set the turret capacity on the base.", { where: { field: "turret" }, cite: tm(FIGURES.pages.structure) }));
  }
  const load = turretLoad(record, catalog);
  if (load !== undefined && load.tons > load.capacity) {
    out.push(finding("omni-turret-capacity", "error", `The turret holds ${tonsText(load.tons)} of equipment, ammunition left out; its fixed weight of ${tonsText(record.turretTons ?? 0)} holds at most ${tonsText(load.capacity)}.`, { where: { field: "turret" }, cite: tm(FIGURES.pages.turret) }));
  }
  if (link.isBase) {
    const space = spaceOfBase(record, catalog);
    out.push(finding("omni-pod-space", "note", `Pod space: ${tonsText(space.tons)}, ${slotsText(space.items)}${turret && load !== undefined ? `, with up to ${tonsText(space.turretTons)} of it in the turret` : ""}.`, { cite: tm(FIGURES.pages.turret) }));
  }
  // Omni technology is one row for every Omni unit: Inner Sphere 3052, Clan 2856 (production), prototypes about 2854 (TechManual p. 292; Interstellar Operations: Alternate Eras p. 45).
  // An edition with a book of its own names no year (Master Rules, Revised), so there is nothing to date.
  if (rulesetOf(record.editionId).rules?.vehicle !== undefined) return out;
  const clan = record.techBase === "clan";
  const phase = phaseIn(clan ? OMNI_TECHNOLOGY.clanAvailability : OMNI_TECHNOLOGY.availability, clan ? OMNI_TECHNOLOGY.clanPrototypeYear : undefined, windowOf(record));
  const dates = clan ? `Clan ${String(OMNI_TECHNOLOGY.clanAvailability[0]?.from)}, prototypes about ${String(OMNI_TECHNOLOGY.clanPrototypeYear)}` : `Inner Sphere ${String(OMNI_TECHNOLOGY.availability[0]?.from)}`;
  if (phase === null) out.push(finding("omni-technology", "warning", `Omni technology is not available in this year (${dates}).`, { where: { field: "year" }, cite: tm(292) }));
  else if (phase === "prototype" && !levelAtLeast(record.rulesLevel ?? "standard", "experimental")) out.push(finding("omni-technology", "warning", `Before production Omni technology is a prototype, which needs Experimental rules (${dates}).`, { where: { field: "year" }, cite: tm(292) }));
  return out;
}
