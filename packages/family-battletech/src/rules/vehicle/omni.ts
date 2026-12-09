// OmniVehicles (TechManual pp. 95-109): one chassis holding the fixed part once (the base) and every configuration of pods (Prime, A, B...), on the shared model of
// rules/omni-core.ts. A configuration is turned into an ordinary VehicleRecord by `vehicleOmni.resolve`, and the vehicle checks, cost, Battle Value and sheet read that
// record exactly as they read any vehicle. The base holds the motive type, engine, armor, any fixed items, the heat sinks it carries and, with a turret, the turret's weight,
// which is set from the most equipment the designer wants in it and never changes (p. 108); a configuration holds only its pods and the heat sinks it adds beyond the
// base's (a ton each and no item, p. 104). Nothing here throws on a chassis it does not understand: an unknown configuration resolves to nothing.
//
// The checks that belong to an Omni record (`omniFindings`) live here and are run by rules/vehicle/checks.ts. These modules import each other, in a cycle used only
// at call time: the family object below wraps `check` in an arrow for that reason.
import { rulesetOf } from "../../data/rulesets";
import { OMNI_VEHICLE_FIGURES, motiveOf } from "../../data/vehicle";
import { podMountable } from "../catalog";
import type { Catalog } from "../catalog";
import { citeToEdition } from "../checks";
import type { Finding } from "../checks";
import { BASE, chassisFindings, configurationTitle, definedNotes, fixedMountsAfter, identityOf, omniLinkOf, omniTechnologyMessage, overlayOf, readChassis, stripPod, writeConfigurationEdit, writeIdentity } from "../omni-core";
import type { Allowed, ChassisCore, ChassisReading, ConfigurationCore, OmniFamily, OmniLinkCore } from "../omni-core";
import { tidy } from "../walk";
import type { Lack } from "../copy-edition";
import { checkVehicle } from "./checks";
import { vehicleLacks } from "./copy";
import { armorLocations, extraTurretTons, itemFacts, newVehicleRecord, rowOf, slotTally, turretTons, vehicleTally, withDefaults } from "./vehicle";
import type { NewVehicleFields, VehicleMount, VehicleRecord } from "./vehicle";

const FIGURES = OMNI_VEHICLE_FIGURES;
const tm = (page: number) => ({ book: "TechManual", page });

/** Everything fixed (TechManual p. 95): the chassis parts, the armor, the fixed items and, with a turret, its weight. No pod equipment; the base is not a legal unit. */
export type VehicleBase = Pick<VehicleRecord, "motive" | "cruise" | "engine" | "turret" | "armor" | "heatSinks" | "mounts"> & {
  /** The turret's fixed weight (p. 108); absent where the base has no turret. */
  turretTons?: number;
  /** The second (dual) turret's fixed weight; absent where the base has none. */
  turret2Tons?: number;
  /** The Level Three construction options (Maximum Tech pp. 65-66): turrets and rotors are the chassis', so they are fixed with the base. */
  levelThree?: VehicleRecord["levelThree"];
};

/** Only what a pod changes: its items, and the heat sinks it adds beyond the base's (p. 104). */
export interface VehicleConfiguration extends ConfigurationCore<VehicleMount> {
  heatSinks?: number;
}

export type VehicleChassis = ChassisCore<VehicleBase, VehicleConfiguration>;

const defaultId = () => crypto.randomUUID();

function build(chassis: VehicleChassis, configuration: VehicleConfiguration | undefined): VehicleRecord {
  const base = chassis.base;
  const overlay = overlayOf(chassis, configuration);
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
    year: overlay.year,
    tons: chassis.tons,
    cruise: base.cruise,
    engine: structuredClone(base.engine),
    turret: base.turret,
    armor: structuredClone(base.armor),
    heatSinks: { ...structuredClone(base.heatSinks), count: base.heatSinks.count + (configuration?.heatSinks ?? 0) },
    mounts: [...fixed, ...pods],
    omni: link,
    notes: definedNotes(overlay.notes),
  };
  if (base.turretTons !== undefined) record.turretTons = base.turretTons;
  if (base.turret2Tons !== undefined) record.turret2Tons = base.turret2Tons;
  if (base.levelThree !== undefined) record.levelThree = structuredClone(base.levelThree);
  if (chassis.era !== undefined) record.era = chassis.era;
  if (chassis.quirks) record.quirks = structuredClone(chassis.quirks);
  if (chassis.customQuirks) record.customQuirks = structuredClone(chassis.customQuirks);
  if (overlay.rulesLevel !== undefined) record.rulesLevel = overlay.rulesLevel;
  if (overlay.picture) record.picture = overlay.picture;
  if (overlay.official) record.official = overlay.official;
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
  writeConfigurationEdit(chassis, configuration, edited);
  return next;
}

/**
 * Writes an edited base back: its chassis parts, armor, fixed items, heat sinks and turret weight, and the identity of the chassis (name, tonnage, tech base, year, era, level,
 * notes, picture). Pods are not touched. A fixed item new to the base whose id a configuration's pod already has gets a fresh id, so a resolved record never holds two mounts with one id.
 */
function applyBaseEdit(chassis: VehicleChassis, edited: VehicleRecord): VehicleChassis {
  const next = structuredClone(chassis);
  next.base = {
    ...next.base,
    motive: edited.motive,
    cruise: edited.cruise,
    engine: structuredClone(edited.engine),
    turret: edited.turret,
    armor: structuredClone(edited.armor),
    heatSinks: structuredClone(edited.heatSinks),
    mounts: fixedMountsAfter(chassis, edited.mounts),
  };
  if (edited.turretTons !== undefined && edited.turret) next.base.turretTons = edited.turretTons;
  else delete next.base.turretTons;
  if (edited.turret2Tons !== undefined) next.base.turret2Tons = edited.turret2Tons;
  else delete next.base.turret2Tons;
  if (edited.levelThree !== undefined) next.base.levelThree = structuredClone(edited.levelThree);
  else delete next.base.levelThree;
  writeIdentity(next, edited);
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
  const weight2 = !armorLocations(record).includes("t2") ? undefined : (record.turret2Tons ?? (catalog ? extraTurretTons(record, catalog, "t2") : undefined));
  const chassis: VehicleChassis = {
    ...identityOf(record),
    schema: 1,
    base: {
      motive: record.motive,
      cruise: record.cruise,
      engine: structuredClone(record.engine),
      turret: record.turret,
      armor: structuredClone(record.armor),
      heatSinks: structuredClone(record.heatSinks),
      mounts: record.mounts.filter((m) => fixed.has(m.id)).map(stripPod),
      ...(weight === undefined ? {} : { turretTons: weight }),
      ...(weight2 === undefined ? {} : { turret2Tons: weight2 }),
      ...(record.levelThree === undefined ? {} : { levelThree: structuredClone(record.levelThree) }),
    },
    configurations: [prime],
    primaryId: prime.id,
  };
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
  if (motiveOf(record.motive) === undefined) return { ok: false, why: "Only a combat vehicle can be built as an OmniVehicle here; this motive type is not one", cite: tm(FIGURES.pages.allowed) };
  const book = rulesetOf(record.editionId).rules;
  // A book with vehicle rules and no OmniVehicle rules (the Rules of Warfare) builds every vehicle as a standard one.
  if (book?.vehicle !== undefined && book.vehicle.omni === undefined) return { ok: false, why: `${book.name} has no OmniVehicle rules; a vehicle is built as a standard one`, cite: { book: book.book, page: book.vehicle.checkPages["type"] ?? 0 } };
  if (book?.vehicle !== undefined && !book.vehicle.motives.includes(record.motive)) return { ok: false, why: `${book.name} does not build this type of vehicle, so it has no OmniVehicle of it`, cite: { book: book.book, page: book.vehicle.checkPages["type"] ?? book.vehicle.omni?.page ?? 0 } };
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

/** What a base leaves for pods: the tons, the item slots, and of those tons how many the turret may take (absent where the base has no turret or sets no weight for it). */
export interface VehiclePodSpace {
  tons: number;
  items: number;
  turretTons?: number;
}

/** The pod space of a base record: the tons its fixed parts leave, the item slots left, and how much of the tons the turret may take. */
export function spaceOfBase(base: VehicleRecord, catalog: Catalog): VehiclePodSpace {
  const tons = tidy(base.tons - vehicleTally(base, catalog).total);
  const slots = slotTally(base, catalog);
  const load = turretLoad(base, catalog);
  return { tons, items: slots.available - slots.used, ...(load === undefined ? {} : { turretTons: Math.max(0, Math.min(tons, tidy(load.capacity - load.tons))) }) };
}

/** What the base leaves for pods (TechManual pp. 95, 108): tons, item slots, and of those tons how many the turret may take. */
export function vehiclePodSpace(chassis: VehicleChassis, catalog: Catalog): VehiclePodSpace {
  return spaceOfBase(build(chassis, undefined), catalog);
}

/** The pod space as one sentence, for the finding and the screen alike (the finding adds its full stop): the tons, the item slots and, where the base weighs its turret, how much of the tons the turret may take. */
export const vehiclePodSpaceText = (space: VehiclePodSpace): string => `Pod space: ${tonsText(space.tons)}, ${slotsText(space.items)}${space.turretTons === undefined ? "" : `, with up to ${tonsText(space.turretTons)} of it in the turret`}`;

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
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** What a vehicle tells the shared reading of a stored chassis (rules/omni-core.ts `readChassis`): its lenient record reader and the fields of its base and its configurations. */
const READING: ChassisReading<VehicleBase, VehicleConfiguration, VehicleRecord> = {
  asRecord: (v) => withDefaults({ ...v, schema: 1, id: "" }, "") as VehicleRecord,
  baseKeys: ["motive", "cruise", "engine", "turret", "turretTons", "turret2Tons", "armor", "heatSinks", "mounts", "levelThree"],
  base: (read, stored) => ({ motive: read.motive, cruise: read.cruise, engine: read.engine, turret: read.turret, armor: read.armor, heatSinks: read.heatSinks, mounts: read.mounts, ...(isNumber(stored.turretTons) ? { turretTons: stored.turretTons } : {}), ...(isNumber(stored.turret2Tons) ? { turret2Tons: stored.turret2Tons } : {}), ...(read.levelThree === undefined ? {} : { levelThree: read.levelThree }) }),
  configurationExtraKeys: ["heatSinks"],
  configuration: (stored, into) => {
    if (isNumber(stored.heatSinks)) into.heatSinks = stored.heatSinks;
  },
};

/**
 * Reads a chassis from storage or a file, leniently as a vehicle record is: every field this version knows is filled with its default where it is missing or of the wrong kind, and keys
 * this version does not know are kept, on the chassis, its base, each configuration and each item. Undefined for what is not a chassis (the shape `isChassis` names), or a schema other than 1.
 */
export const vehicleChassisWithDefaults = (value: unknown): VehicleChassis | undefined => readChassis(value, READING);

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
    const factor = rulesetOf(record.editionId).rules?.vehicle?.omni?.costFactor ?? true;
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
    out.push(finding("omni-pod-space", "note", `${vehiclePodSpaceText(space)}.`, { cite: tm(FIGURES.pages.turret) }));
  }
  // Omni technology is one row for every Omni unit (rules/omni-core.ts). An edition with a book of its own names no year (Master Rules, Revised), so there is nothing to date.
  if (rulesetOf(record.editionId).rules?.vehicle !== undefined) return out;
  const dated = omniTechnologyMessage(record);
  if (dated !== undefined) out.push(finding("omni-technology", "warning", dated, { where: { field: "year" }, cite: tm(292) }));
  return out;
}
