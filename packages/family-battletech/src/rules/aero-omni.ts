// OmniFighters (TechManual pp. 181-196; AeroTech 2 p. 46; AeroTech 2: Revised Edition pp. 55, 64): one chassis holding the fixed part once (the base) and every configuration of pods (Prime, A,
// B...), on the shared model of rules/omni-core.ts. A configuration is turned into an ordinary AeroRecord by `fighterOmni.resolve`, and the fighter checks, cost, Battle Value and sheet read that
// record exactly as they read any fighter. The base holds the chassis' tonnage, the engine and Safe Thrust, the fuel it carries, the armor and its allocation, the heat sinks it carries (their type
// and count may not be lowered, p. 193) and any fixed weapons (p. 196); a configuration holds only its pods, the heat sinks it adds of the same type, and, where the edition lets a pod carry fuel,
// the fuel it adds (TechManual p. 186; AeroTech 2: Revised p. 55). Only an aerospace fighter may be Omni, and only where the edition's book builds OmniFighters (`FIGHTER_FIGURES.omni`).
// Nothing here throws on a chassis it does not understand: an unknown configuration resolves to nothing.
//
// The checks that belong to an Omni record (`omniFindings`) live here and are run by rules/aero-checks.ts. These modules import each other, in a cycle used only at call time: the family object
// below wraps `check` in an arrow for that reason.
//
// Our readings, where the books are silent (listed in the plan's handoff): (1) AeroTech 2 says only that an aerospace fighter may be Omni "in the same way as OmniMechs"; we let its pods carry heat
// sinks as an OmniMech's do (AeroTech 2: Revised, p. 55, and TechManual p. 193 say so) and no fuel (its book names none). (2) A base's heat sinks and fuel are the base's; a configuration's own
// level is the highest of its base and pods. (3) CASE, ammunition and heat sinks take no weapon slot in an arc under the current rules (TechManual p. 196); how the older books count them is as `fighterArcs` has it.
import { OMNI_TECHNOLOGY } from "../data/chassis";
import type { RulesLevel } from "../data/chassis";
import { FIGHTER_FIGURES, aeroEditionName, figureOf, omniFighterCite, omniFighterOf } from "../data/aero";
import type { OmniFighterTopic } from "../data/aero";
import { aeroWeaponOffered, AERO_WEAPON_EDITIONS } from "../data/aero-weapons";
import { podMountable } from "./catalog";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { levelAtLeast } from "./levels";
import { BASE, chassisFindings, configurationTitle, isChassis, omniLinkOf } from "./omni-core";
import type { Allowed, ChassisCore, ConfigurationCore, OmniFamily, OmniLinkCore } from "./omni-core";
import { aeroLocationName, fighterArcs, fighterKind, fighterTally, locationsOf, withDefaults } from "./aero";
import type { AeroMount, AeroRecord, NewAeroFields } from "./aero";
import { newAeroRecord } from "./aero";
import { checkAero } from "./aero-checks";
import type { AeroFinding } from "./aero-checks";
import { phaseIn, windowOf } from "./time";
import { tidy } from "./walk";

/** Everything fixed (TechManual p. 181): the engine and its Thrust, the fuel, the armor, the heat sinks and any fixed weapons. No pod equipment; the base is not a legal unit. The tonnage is the chassis'. */
export type FighterBase = Pick<AeroRecord, "unitType" | "thrust" | "engine" | "fuelTons" | "armor" | "heatSinks" | "mounts">;

/** Only what a pod changes: its items, the heat sinks it adds beyond the base's (of the base's type, p. 193) and the fuel it adds (p. 186). */
export interface FighterConfiguration extends ConfigurationCore<AeroMount> {
  heatSinks?: number;
  fuelTons?: number;
}

export type FighterChassis = ChassisCore<FighterBase, FighterConfiguration>;

/** What a resolved fighter remembers of its base, beyond the shared link: the fuel and the heat sink type its configurations may not go below or change. */
export type FighterLink = OmniLinkCore & { baseFuelTons: number; baseHeatSinkType: string };

const defaultId = () => crypto.randomUUID();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const stripPod = (m: AeroMount): AeroMount => {
  const plain = { ...m };
  delete plain.pod;
  return plain;
};

/** The link of a resolved fighter, with the base's fuel and heat sink type; undefined for a record on no chassis. */
export function fighterLinkOf(value: unknown): FighterLink | undefined {
  const link = omniLinkOf(value);
  if (link === undefined) return undefined;
  const extra = link as unknown as Record<string, unknown>;
  return { ...link, baseFuelTons: typeof extra.baseFuelTons === "number" ? extra.baseFuelTons : 0, baseHeatSinkType: typeof extra.baseHeatSinkType === "string" ? extra.baseHeatSinkType : "" };
}

function build(chassis: FighterChassis, configuration: FighterConfiguration | undefined): AeroRecord {
  const base = chassis.base;
  const fixed = base.mounts.map((m) => structuredClone(m));
  const pods = (configuration?.mounts ?? []).map((m): AeroMount => ({ ...structuredClone(m), pod: true }));
  const link: FighterLink = {
    chassisId: chassis.id,
    configurationId: configuration?.id ?? BASE,
    code: configuration?.code ?? "Base",
    baseHeatSinks: base.heatSinks.count,
    baseMountIds: fixed.map((m) => m.id),
    baseFuelTons: base.fuelTons,
    baseHeatSinkType: base.heatSinks.type,
  };
  if (!configuration) link.isBase = true;
  const record: AeroRecord = {
    schema: 1,
    id: `${chassis.id}:${configuration?.id ?? BASE}`,
    editionId: chassis.editionId,
    name: { chassis: chassis.name.chassis, model: configuration ? configurationTitle(configuration) : "Base" },
    unitType: base.unitType,
    techBase: chassis.techBase,
    year: configuration && configuration.year !== undefined ? configuration.year : chassis.year,
    tons: chassis.tons,
    thrust: structuredClone(base.thrust),
    engine: structuredClone(base.engine),
    fuelTons: tidy(base.fuelTons + (configuration?.fuelTons ?? 0)),
    armor: structuredClone(base.armor),
    heatSinks: { ...structuredClone(base.heatSinks), count: base.heatSinks.count + (configuration?.heatSinks ?? 0) },
    mounts: [...fixed, ...pods],
    omni: link,
    notes: structuredClone(configuration?.notes ?? chassis.notes) as AeroRecord["notes"],
  };
  if (chassis.era !== undefined) record.era = chassis.era;
  const level = configuration?.rulesLevel ?? chassis.rulesLevel;
  if (level !== undefined) record.rulesLevel = level;
  const picture = configuration?.picture ?? chassis.picture;
  if (picture && "dataUrl" in picture) record.picture = structuredClone(picture) as AeroRecord["picture"];
  const official = configuration ? configuration.official : chassis.official;
  if (official) record.official = structuredClone(official);
  return record;
}

/** One configuration as an ordinary fighter record (the base's parts, the fixed items, then the pods); `BASE` resolves the base alone; undefined for an id the chassis lacks. */
function resolve(chassis: FighterChassis, configurationId: string): AeroRecord | undefined {
  if (configurationId === BASE) return build(chassis, undefined);
  const configuration = chassis.configurations.find((c) => c.id === configurationId);
  return configuration && build(chassis, configuration);
}

/**
 * Writes an edited configuration back: its pods, the heat sinks and fuel it adds beyond the base's, year, level, notes and picture go to the configuration. The engine, Thrust, armor, fixed items,
 * the base's heat sinks and their type, and the base's fuel stay as the base has them (a configuration cannot change them; TechManual pp. 184-193), so whatever the edit did to them is dropped.
 */
function applyConfigurationEdit(chassis: FighterChassis, configurationId: string, edited: AeroRecord): FighterChassis {
  const next = structuredClone(chassis);
  const configuration = next.configurations.find((c) => c.id === configurationId);
  if (!configuration) return chassis;
  const fixed = new Set(chassis.base.mounts.map((m) => m.id));
  configuration.mounts = edited.mounts.filter((m) => !fixed.has(m.id)).map(stripPod);
  const sinks = Math.max(0, edited.heatSinks.count - chassis.base.heatSinks.count);
  if (sinks > 0) configuration.heatSinks = sinks;
  else delete configuration.heatSinks;
  const fuel = Math.max(0, tidy(edited.fuelTons - chassis.base.fuelTons));
  if (fuel > 0) configuration.fuelTons = fuel;
  else delete configuration.fuelTons;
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
 * Writes an edited base back: its engine, Thrust, fuel, armor, fixed items and heat sinks, and the identity of the chassis (name, tonnage, tech base, year, era, level, notes, picture). Pods are not
 * touched. A fixed item new to the base whose id a configuration's pod already has gets a fresh id, so a resolved record never holds two mounts with one id.
 */
function applyBaseEdit(chassis: FighterChassis, edited: AeroRecord): FighterChassis {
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
    unitType: edited.unitType,
    thrust: structuredClone(edited.thrust),
    engine: structuredClone(edited.engine),
    fuelTons: edited.fuelTons,
    armor: structuredClone(edited.armor),
    heatSinks: structuredClone(edited.heatSinks),
    mounts: edited.mounts.map((m) => {
      const mount = stripPod(structuredClone(m));
      mount.id = renamed.get(mount.id) ?? mount.id;
      return mount;
    }),
  };
  next.name = { ...next.name, chassis: edited.name.chassis };
  next.techBase = edited.techBase;
  next.year = edited.year;
  if (edited.era === undefined) delete next.era;
  else next.era = edited.era;
  if (edited.rulesLevel === undefined) delete next.rulesLevel;
  else next.rulesLevel = edited.rulesLevel;
  next.tons = edited.tons;
  next.notes = structuredClone(edited.notes) as FighterChassis["notes"];
  if (edited.picture) next.picture = structuredClone(edited.picture) as FighterChassis["picture"];
  else delete next.picture;
  if (edited.official) next.official = structuredClone(edited.official);
  else delete next.official;
  return next;
}

/**
 * "Make Omni": a plain fighter becomes a chassis. The mounts named become the base's fixed items, every other mount a pod of one Prime that keeps the record's model as its name (unless that is just
 * "Prime"). The base keeps every heat sink the record has and all its fuel (our reading of decision 3 of the design: the books call fixed weapons unusual, p. 196, so nothing but what the caller
 * names is fixed).
 */
function split(record: AeroRecord, fixedMountIds: readonly string[], newId: () => string = defaultId): FighterChassis {
  const fixed = new Set(fixedMountIds);
  const prime: FighterConfiguration = { id: newId(), code: "Prime", mounts: record.mounts.filter((m) => !fixed.has(m.id)).map(stripPod) };
  const model = record.name.model.trim();
  if (model !== "" && model.toLowerCase() !== "prime") prime.name = model;
  const chassis: FighterChassis = {
    schema: 1,
    id: record.id,
    editionId: record.editionId,
    name: { chassis: record.name.chassis },
    techBase: record.techBase,
    year: record.year,
    tons: record.tons,
    base: {
      unitType: record.unitType,
      thrust: structuredClone(record.thrust),
      engine: structuredClone(record.engine),
      fuelTons: record.fuelTons,
      armor: structuredClone(record.armor),
      heatSinks: structuredClone(record.heatSinks),
      mounts: record.mounts.filter((m) => fixed.has(m.id)).map(stripPod),
    },
    configurations: [prime],
    primaryId: prime.id,
    notes: structuredClone(record.notes) as FighterChassis["notes"],
  };
  if (record.era !== undefined) chassis.era = record.era;
  if (record.rulesLevel !== undefined) chassis.rulesLevel = record.rulesLevel;
  if (record.picture) chassis.picture = structuredClone(record.picture) as FighterChassis["picture"];
  return chassis;
}

/** A new chassis: a standard fusion engine, standard armor at no points, no fuel, no heat sinks beyond the engine's, an empty base and one empty Prime. */
export function newFighterChassis(options: NewAeroFields, editionId: string, id: string, newId: () => string = defaultId): FighterChassis {
  return split(newAeroRecord({ ...options, id }, editionId), [], newId);
}

/** What "Make Omni" fixes by default: every item the books bar from pods (TO:AUE p. 108 and the like). The player may change it. */
function defaultFixed(record: AeroRecord, catalog: Catalog): string[] {
  return record.mounts.filter((m) => {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    return row !== undefined && !podMountable(row);
  }).map((m) => m.id);
}

const cited = (cite: { book: string; page: number } | undefined): string | undefined => (cite === undefined ? undefined : `${cite.book}, p. ${String(cite.page)}`);
const stepCite = (editionId: string, topic: OmniFighterTopic): string | undefined => cited(omniFighterCite(editionId, topic));

/**
 * Whether a fighter may be built Omni here: only an aerospace fighter (conventional fighters, Small Craft and DropShips may not, TechManual pp. 181, 183) and only in an edition whose book builds
 * OmniFighters (`FIGHTER_FIGURES.omni`: AeroTech 2, its Revised Edition and the current rules). The form, Make Omni and the check read this.
 */
export function fighterAllowed(record: Pick<AeroRecord, "unitType" | "editionId">): Allowed {
  const omni = omniFighterOf(record.editionId);
  if (omni === undefined) return { ok: false, why: `${aeroEditionName(record.editionId)} has no rules for OmniFighters.` };
  if (fighterKind(record) !== "aerospace") return { ok: false, why: "Only an aerospace fighter can be built as an OmniFighter; conventional fighters, Small Craft and DropShips cannot.", cite: { book: omni.book, page: omni.page } };
  return { ok: true };
}

/** What the target edition does not have of a fighter: the weapons its weapon list leaves out. (Aerospace has Duplicate and no copy between editions; this is the part a chassis needs.) */
function lacksOf(record: AeroRecord, target: string, catalog: Catalog): string[] {
  const listed = (Object.values(AERO_WEAPON_EDITIONS) as string[]).includes(target);
  const names: string[] = [];
  for (const m of record.mounts) {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (listed && row?.kind === "weapon" && !aeroWeaponOffered(target, row.id)) names.push(row.name);
  }
  return [...new Set(names)];
}

/** A fighter finding as the shared core reads it: its cite as a book and page, its arc dropped. */
function asFinding(f: AeroFinding): Finding {
  const match = f.cite === undefined ? null : /^(.*?), pp?\. (\d+)/.exec(f.cite);
  const where = f.where === undefined ? undefined : { ...(f.where.field === undefined ? {} : { field: f.where.field }), ...(f.where.mountId === undefined ? {} : { mountId: f.where.mountId }) };
  return { check: f.check, level: f.level, message: f.message, ...(where === undefined ? {} : { where }), ...(match === null ? {} : { cite: { book: match[1] ?? "", page: Number(match[2]) } }) };
}

export const fighterOmni: OmniFamily<AeroRecord, FighterChassis> = {
  label: "OmniFighter",
  resolve,
  applyBaseEdit,
  applyConfigurationEdit,
  split,
  defaultFixed,
  allowed: fighterAllowed,
  // Wrapped, not passed by name: these modules import each other, so the bindings may not be ready when this object is made.
  check: (record, catalog) => checkAero(record, catalog).map(asFinding),
  lacksOf: (record, target, catalog) => lacksOf(record, target, catalog),
  alternateCite: (editionId) => (omniFighterOf(editionId)?.alternateRequired === true ? omniFighterCite(editionId, "alternate") : undefined),
};

// ---------------------------------------------------------------------------------------------------------------
// Pod space
// ---------------------------------------------------------------------------------------------------------------

/** The pod space of a base record: the tons its fixed parts leave, and each arc's open weapon slots (its limit, less the armor's slots, less the fixed items in it). */
export function spaceOfBase(base: AeroRecord, catalog: Catalog): { tons: number; arcs: Record<string, number> } {
  return { tons: tidy(base.tons - fighterTally(base, catalog).total), arcs: Object.fromEntries(fighterArcs(base, catalog).map((a) => [a.arc, a.limit - a.items])) };
}

/** What the base leaves for pods (TechManual pp. 181, 196): tons, and the open weapon slots of each arc. */
export function fighterPodSpace(chassis: FighterChassis, catalog: Catalog): { tons: number; arcs: Record<string, number> } {
  return spaceOfBase(build(chassis, undefined), catalog);
}

/** The base of a resolved configuration, worked out from its link: the fixed items, the base's heat sinks and the base's fuel, nothing else. */
const baseOf = (record: AeroRecord, link: FighterLink): AeroRecord => ({ ...record, mounts: record.mounts.filter((m) => link.baseMountIds.includes(m.id)), fuelTons: link.baseFuelTons, heatSinks: { ...record.heatSinks, count: link.baseHeatSinks } });

/** What a configuration's pods weigh and what the pod space is, for the weight check; undefined for a record on no chassis and for the base itself. */
export function omniWeights(record: AeroRecord, catalog: Catalog): { podTons: number; space: number } | undefined {
  const link = fighterLinkOf(record.omni);
  if (!link || link.isBase) return undefined;
  const fixed = fighterTally(baseOf(record, link), catalog).total;
  return { podTons: tidy(fighterTally(record, catalog).total - fixed), space: tidy(record.tons - fixed) };
}

/** The checks that belong to the chassis and not to one configuration (the Primary, the codes and ids, the years). Cited to the book only where it has the rule: the AeroTech 2 books print neither an Alternate nor Omni dates. */
export function fighterChassisFindings(chassis: FighterChassis): AeroFinding[] {
  const book = omniFighterOf(chassis.editionId);
  return chassisFindings(chassis, fighterOmni).map((f) => ({
    check: f.check,
    level: f.level,
    message: f.message,
    ...(f.where === undefined ? {} : { where: { ...(f.where.field === undefined ? {} : { field: f.where.field }), ...(f.where.mountId === undefined ? {} : { mountId: f.where.mountId }) } }),
    ...(f.cite !== undefined && book?.stepPages === true ? { cite: cited(f.cite) as string } : {}),
  }));
}

// ---------------------------------------------------------------------------------------------------------------
// Reading a chassis from storage or a file
// ---------------------------------------------------------------------------------------------------------------
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const unknownKeys = (v: Record<string, unknown>, known: readonly string[]): Record<string, unknown> => Object.fromEntries(Object.entries(v).filter(([k]) => !known.includes(k)));

const CHASSIS_KEYS = ["schema", "id", "editionId", "name", "techBase", "year", "era", "rulesLevel", "tons", "base", "configurations", "primaryId", "notes", "imageUrl", "picture", "source", "official"] as const;
const BASE_KEYS = ["unitType", "thrust", "engine", "fuelTons", "armor", "heatSinks", "mounts"] as const;
const CONFIGURATION_KEYS = ["id", "code", "name", "year", "rulesLevel", "mounts", "heatSinks", "fuelTons", "notes", "imageUrl", "picture", "source", "official"] as const;

/** The fighter fields of a plain object, read as a record is, so a base and a configuration are as lenient as a fighter. */
const asRecord = (v: Record<string, unknown>): AeroRecord => withDefaults({ ...v, schema: 1, id: "" }, "") as AeroRecord;

/**
 * Reads a chassis from storage or a file, leniently as a fighter record is: every field this version knows is filled with its default where it is missing or of the wrong kind, and keys this version
 * does not know are kept, on the chassis, its base, each configuration and each item. Undefined for what is not a chassis (the shape `isChassis` names), or a schema other than 1.
 */
export function fighterChassisWithDefaults(value: unknown): FighterChassis | undefined {
  if (!isChassis(value)) return undefined;
  const v = value as unknown as Record<string, unknown>;
  const baseIn = isObject(v.base) ? v.base : {};
  const read = asRecord(baseIn);
  const base: FighterBase = { ...unknownKeys(baseIn, BASE_KEYS), unitType: read.unitType, thrust: read.thrust, engine: read.engine, fuelTons: read.fuelTons, armor: read.armor, heatSinks: read.heatSinks, mounts: read.mounts };
  const nameIn = isObject(v.name) ? v.name : {};
  const configurations = (Array.isArray(v.configurations) ? v.configurations : []).filter(isObject).map((c, i): FighterConfiguration => {
    const plain = asRecord(c);
    const configuration: FighterConfiguration = { ...unknownKeys(c, CONFIGURATION_KEYS), id: isString(c.id) ? c.id : `configuration-${String(i + 1)}`, code: isString(c.code) ? c.code : "", mounts: plain.mounts };
    if (isString(c.name)) configuration.name = c.name;
    if (isNumber(c.year) || c.year === null) configuration.year = c.year;
    if (isString(c.rulesLevel)) configuration.rulesLevel = c.rulesLevel as RulesLevel;
    if (isNumber(c.heatSinks)) configuration.heatSinks = c.heatSinks;
    if (isNumber(c.fuelTons)) configuration.fuelTons = c.fuelTons;
    if (isObject(c.notes)) configuration.notes = plain.notes;
    if (plain.picture) configuration.picture = plain.picture;
    if (plain.official) configuration.official = plain.official;
    return configuration;
  });
  const top = asRecord({ notes: v.notes, picture: v.picture, official: v.official, techBase: v.techBase, tons: v.tons, editionId: v.editionId });
  const chassis: FighterChassis = {
    ...unknownKeys(v, CHASSIS_KEYS),
    schema: 1,
    id: isString(v.id) ? v.id : "",
    editionId: top.editionId,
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
const note = (check: string, level: AeroFinding["level"], message: string, extra: Omit<AeroFinding, "check" | "level" | "message"> = {}): AeroFinding => ({ check, level, message, ...extra });
const withCite = (cite: string | undefined): { cite?: string } => (cite === undefined ? {} : { cite });
const tonsText = (x: number): string => `${String(tidy(x))} ${tidy(x) === 1 ? "ton" : "tons"}`;

/**
 * What is wrong, or worth saying, about a fighter's Omni side. A record that is not marked Omni says nothing. A record marked Omni that the books do not allow (a conventional fighter, or an edition
 * with no OmniFighters) is an error; one marked with no whole link is on no chassis. Every other check of the fighter runs on the record as it is: a configuration is an ordinary fighter.
 */
export function omniFindings(record: AeroRecord, catalog: Catalog): AeroFinding[] {
  const out: AeroFinding[] = [];
  if (record.omni === undefined) return out;
  const allowed = fighterAllowed(record);
  if (!allowed.ok) out.push(note("omni-unit-type", "error", `${allowed.why}${fighterKind(record) === "conventional" ? " Its cost takes no Omni factor." : ""}`, { where: { field: "omni" }, ...withCite(cited(allowed.cite)) }));
  const link = fighterLinkOf(record.omni);
  if (link === undefined) {
    out.push(note("omni-detached", "note", "This fighter is marked Omni but is not on a chassis, so it has no base and no pods. Make Omni splits it into a base and a Prime; its cost keeps the Omni factor either way.", { where: { field: "omni" }, ...withCite(stepCite(record.editionId, "base")) }));
    return out;
  }
  const edition = record.editionId;
  if (record.heatSinks.count < link.baseHeatSinks) {
    out.push(note("omni-heat-sinks", "error", `This configuration has ${String(record.heatSinks.count)} added heat sinks and its base ${String(link.baseHeatSinks)}; a configuration never has fewer than its base.`, { where: { field: "heatSinks" }, ...withCite(stepCite(edition, "heatSinks")) }));
  }
  if (link.baseHeatSinkType !== "" && record.heatSinks.type !== link.baseHeatSinkType) {
    out.push(note("omni-heat-sink-type", "error", `The base has ${link.baseHeatSinkType} heat sinks and this configuration ${record.heatSinks.type}; a configuration may add only sinks of the base's type.`, { where: { field: "heatSinks" }, ...withCite(stepCite(edition, "heatSinks")) }));
  }
  if (record.fuelTons < link.baseFuelTons) {
    out.push(note("omni-fuel", "error", `This configuration carries ${tonsText(record.fuelTons)} of fuel and its base ${tonsText(link.baseFuelTons)}; the base's internal fuel cannot be lowered.`, { where: { field: "fuelTons" }, ...withCite(stepCite(edition, "fuel")) }));
  } else if (record.fuelTons > link.baseFuelTons && figureOf(FIGHTER_FIGURES.podFuel, edition) === undefined) {
    out.push(note("omni-pod-fuel", "warning", `This configuration carries ${tonsText(tidy(record.fuelTons - link.baseFuelTons))} of fuel in pods; ${aeroEditionName(edition)} names no pod fuel, so all the fuel belongs in the base.`, { where: { field: "fuelTons" }, ...withCite(stepCite(edition, "fuel")) }));
  }
  for (const m of record.mounts) {
    const row = m.pod === true && m.equipmentId !== null ? catalog.byId(m.equipmentId) : undefined;
    if (row !== undefined && !podMountable(row)) {
      out.push(note("omni-pod-forbidden", "error", `${m.name} cannot be a pod; an OmniFighter can carry it only as fixed equipment of the base.`, { where: { mountId: m.id }, ...withCite(row.podCite === undefined ? stepCite(edition, "weapons") : cited(row.podCite)) }));
    }
  }
  if (link.isBase) {
    const space = spaceOfBase(record, catalog);
    const arcs = locationsOf(record).arcs.filter((arc) => Object.hasOwn(space.arcs, arc));
    out.push(note("omni-pod-space", "note", `Pod space: ${tonsText(space.tons)}; open weapon slots: ${arcs.map((arc) => `${aeroLocationName(arc)} ${String(space.arcs[arc])}`).join(", ")}.`, { ...withCite(stepCite(edition, "base")) }));
  }
  // Omni technology is one row for every Omni unit: Inner Sphere 3052, Clan 2856 (production), prototypes about 2854 (TechManual p. 292; Interstellar Operations: Alternate Eras p. 45). Only the current rules date it.
  if (omniFighterOf(edition)?.dated === true) {
    const clan = record.techBase === "clan";
    const phase = phaseIn(clan ? OMNI_TECHNOLOGY.clanAvailability : OMNI_TECHNOLOGY.availability, clan ? OMNI_TECHNOLOGY.clanPrototypeYear : undefined, windowOf(record));
    const dates = clan ? `Clan ${String(OMNI_TECHNOLOGY.clanAvailability[0]?.from)}, prototypes about ${String(OMNI_TECHNOLOGY.clanPrototypeYear)}` : `Inner Sphere ${String(OMNI_TECHNOLOGY.availability[0]?.from)}`;
    const cite = cited(omniFighterCite(edition, "technology"));
    if (phase === null) out.push(note("omni-technology", "warning", `Omni technology is not available in this year (${dates}).`, { where: { field: "year" }, ...withCite(cite) }));
    else if (phase === "prototype" && !levelAtLeast(record.rulesLevel ?? "standard", "experimental")) out.push(note("omni-technology", "warning", `Before production Omni technology is a prototype, which needs Experimental rules (${dates}).`, { where: { field: "year" }, ...withCite(cite) }));
  }
  return out;
}
