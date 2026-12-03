// OmniMechs: one chassis holding the fixed part once (the base) and every configuration of pods (Prime, A, B...). Plain data like
// MechRecord; a configuration is turned into an ordinary MechRecord by `resolveConfiguration`, and cost, Battle Value, the checks, the
// layout and the sheet read that record exactly as they read any 'Mech (TechManual pp.19-20, 44-58, read against the page image).
// Nothing here throws on a chassis it does not understand: an unknown configuration id resolves to nothing, never an exception.
import type { RulesLevel } from "../data/chassis";
import { LAM } from "../data/chassis";
import { asksLevels, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { podMountable } from "./catalog";
import { citeToEdition, runChecks } from "./checks";
import type { Finding } from "./checks";
import { lacksOf } from "./copy-edition";
import type { Lack } from "./copy-edition";
import { levelItems, levelRow, lowestLevelFor } from "./levels";
import { armsOf, configurationOf, layout as buildLayout, mechTypeOf, mountParts, newRecord, slotsTaken, splitOf, weights } from "./mech";
import type { LocationCode, MechRecord, Mount, NewMechOptions, OmniLink } from "./mech";
import { BASE, brokenBy as brokenByCore, chassisFindings, nextCode as nextCodeOf, primaryFirst } from "./omni-core";
import type { Allowed, BrokenConfiguration, ChassisCore, ConfigurationCore, OmniFamily } from "./omni-core";
import { rowOf } from "./walk";

export type { OmniLink, BrokenConfiguration };
export { BASE, addConfiguration, copyConfiguration, deleteConfiguration, moveConfiguration, primaryOf, renameConfiguration } from "./omni-core";
export type MechSource = NonNullable<MechRecord["source"]>;

/** Everything fixed (TechManual pp.19-20): the chassis parts, the armor and the fixed mounts. No pod equipment; the base is not a legal unit. */
export interface OmniBase {
  chassis: MechRecord["chassis"];
  armor: MechRecord["armor"];
  /** Slot parts of the structure and armor types, fixed heat sinks beyond the engine's holding, base jump jets, MASC or TSM, and any fixed
   * weapon, ammunition or equipment. Each has a location and slot like any mount. */
  mounts: Mount[];
}

/** Only what a pod changes. */
export interface OmniConfiguration extends ConfigurationCore<Mount> {
  /** The lower arm and hand are pod items (TechManual p.45); absent means both are there. */
  arms?: MechRecord["arms"];
}

export interface OmniChassis extends ChassisCore<OmniBase, OmniConfiguration> {
  /** The body type, MechRecord.configuration ("biped", "quad", "tripod"); called `body` here so that "configuration" means a set of pods. */
  body: string;
}

const tidy = (x: number) => Math.round(x * 1000) / 1000;
const SINK = /^(?:double-|compact-|laser-)?heat-sink-(?:is|clan)$/;
/** How many heat sinks a mount stands for: one, two for a compact one (two to a slot), none for anything else. */
export const sinksIn = (mount: Pick<Mount, "equipmentId">): number => (mount.equipmentId !== null && SINK.test(mount.equipmentId) ? (mount.equipmentId.startsWith("compact-") ? 2 : 1) : 0);

/** The heat sinks a set of pod mounts adds, split between the chassis's main kind and each of its further kinds (a mixed chassis). */
function podSinkSplit(mounts: Pick<Mount, "equipmentId">[], extra: { type: string }[] | undefined): { main: number; extra: number[] } {
  const typeOf = (id: string | null) => (id?.startsWith("double-") ? (id.endsWith("-clan") ? "double-clan" : "double") : id?.startsWith("compact-") ? "compact" : id?.startsWith("laser-") ? "laser" : "single");
  const more = (extra ?? []).map((g) => mounts.reduce((n, m) => n + (typeOf(m.equipmentId) === g.type ? sinksIn(m) : 0), 0));
  return { main: mounts.reduce((n, m) => n + sinksIn(m), 0) - more.reduce((a, b) => a + b, 0), extra: more };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The model line of a configuration: its code, then its name. */
export const configurationTitle = (c: Pick<OmniConfiguration, "code" | "name">) => (c.name ? `${c.code} ${c.name}` : c.code);

function build(chassis: OmniChassis, configuration: OmniConfiguration | undefined): MechRecord {
  const pods = (configuration?.mounts ?? []).map((m): Mount => ({ ...structuredClone(m), pod: true }));
  const fixed = chassis.base.mounts.map((m) => structuredClone(m));
  const base = chassis.base.chassis;
  const podSinks = podSinkSplit(pods, base.heatSinks.extra);
  const heatSinks: MechRecord["chassis"]["heatSinks"] = { ...structuredClone(base.heatSinks), count: base.heatSinks.count + podSinks.main };
  heatSinks.extra?.forEach((g, i) => void (g.count += podSinks.extra[i] ?? 0));
  const record: MechRecord = {
    schema: 1,
    id: `${chassis.id}:${configuration?.id ?? BASE}`,
    editionId: chassis.editionId,
    name: { chassis: chassis.name.chassis, model: configuration ? configurationTitle(configuration) : "Base" },
    techBase: chassis.techBase,
    year: configuration && configuration.year !== undefined ? configuration.year : chassis.year,
    rulesLevel: configuration?.rulesLevel ?? chassis.rulesLevel,
    unitType: "omnimech",
    omni: { chassisId: chassis.id, configurationId: configuration?.id ?? BASE, code: configuration?.code ?? "Base", baseHeatSinks: base.heatSinks.count, ...(base.heatSinks.extra ? { baseExtraHeatSinks: base.heatSinks.extra.map((g) => g.count) } : {}), baseMountIds: fixed.map((m) => m.id) },
    tons: chassis.tons,
    configuration: chassis.body,
    chassis: { ...structuredClone(base), heatSinks },
    armor: structuredClone(chassis.base.armor),
    mounts: [...fixed, ...pods],
    notes: structuredClone(configuration?.notes ?? chassis.notes),
  };
  if (!configuration) record.omni = { ...(record.omni as OmniLink), isBase: true };
  if (chassis.era !== undefined) record.era = chassis.era;
  const arms = armsOf({ configuration: chassis.body, arms: configuration?.arms });
  if (arms) record.arms = structuredClone(arms);
  const imageUrl = configuration?.imageUrl ?? chassis.imageUrl;
  if (imageUrl !== undefined) record.imageUrl = imageUrl;
  const picture = configuration?.picture ?? chassis.picture;
  if (picture) record.picture = structuredClone(picture);
  const source = configuration?.source ?? chassis.source;
  if (source) record.source = structuredClone(source);
  const official = configuration ? configuration.official : chassis.official;
  if (official) record.official = structuredClone(official);
  return record;
}

/** The base alone, as an ordinary record: every fixed part and no pods. It is not a legal unit, so the editor shows no Battle Value for it. */
export const resolveBase = (chassis: OmniChassis): MechRecord => build(chassis, undefined);

/** One configuration as an ordinary record (the base chassis's parts, the fixed mounts, then the pods); undefined for an id the chassis lacks. */
export function resolveConfiguration(chassis: OmniChassis, configurationId: string): MechRecord | undefined {
  if (configurationId === BASE) return resolveBase(chassis);
  const configuration = chassis.configurations.find((c) => c.id === configurationId);
  return configuration && build(chassis, configuration);
}

/** Every configuration, the Primary first and the rest in display order. */
export function resolveAll(chassis: OmniChassis): MechRecord[] {
  return primaryFirst(chassis).map((c) => build(chassis, c));
}

// ---------------------------------------------------------------------------------------------------------------
// Pod space (TechManual pp.20, 58)
// ---------------------------------------------------------------------------------------------------------------
export interface PodSpace {
  /** What the base leaves: the tonnage less everything fixed; null when a fixed item's weight is not known. */
  tons: number | null;
  /** The open slots in each location of the base. */
  slots: Partial<Record<LocationCode, number>>;
  /** The slots of each arm's lower arm and hand: open slots too, once a configuration removes the actuators. */
  actuators: Partial<Record<"LA" | "RA", number>>;
}

export function podSpace(chassis: OmniChassis, catalog: Catalog): PodSpace {
  const base = resolveBase(chassis);
  const total = weights(base, catalog.factsOf).total;
  const layout = buildLayout(base, catalog.factsOf);
  const slots: PodSpace["slots"] = {};
  const actuators: PodSpace["actuators"] = {};
  for (const location of layout.locations) {
    const cells = layout.slots[location] ?? [];
    slots[location] = cells.filter((c) => c.kind === "empty").length;
    if (location === "LA" || location === "RA") {
      const count = cells.filter((c) => c.kind === "fixed" && (c.label === "Lower Arm Actuator" || c.label === "Hand Actuator")).length;
      if (count > 0) actuators[location] = count;
    }
  }
  return { tons: total === null ? null : tidy(chassis.tons - total), slots, actuators };
}

// ---------------------------------------------------------------------------------------------------------------
// Editing: a resolved record goes back into the chassis
// ---------------------------------------------------------------------------------------------------------------
const stripPod = (m: Mount): Mount => {
  const plain = { ...m };
  delete plain.pod;
  return plain;
};

/**
 * Writes an edited configuration back: its pod mounts, arms, year, level, notes and picture go to the configuration. Fixed mounts and
 * every chassis part stay as the base has them (a configuration cannot change them; TechManual pp.19-20), so whatever the edit did to
 * them is dropped. A configuration the chassis lacks leaves the chassis as it was.
 */
export function applyConfigurationEdit(chassis: OmniChassis, configurationId: string, edited: MechRecord): OmniChassis {
  const next = structuredClone(chassis);
  const configuration = next.configurations.find((c) => c.id === configurationId);
  if (!configuration) return chassis;
  const fixed = new Set(chassis.base.mounts.map((m) => m.id));
  configuration.mounts = edited.mounts.filter((m) => !fixed.has(m.id)).map(stripPod);
  if (edited.arms) configuration.arms = structuredClone(edited.arms);
  else delete configuration.arms;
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

/** The slots of each location of a base: true where nothing fixed sits. */
function openCells(chassis: OmniChassis, catalog: Catalog): Partial<Record<LocationCode, boolean[]>> {
  const laid = buildLayout(resolveBase(chassis), catalog.factsOf);
  const open: Partial<Record<LocationCode, boolean[]>> = {};
  for (const location of laid.locations) open[location] = (laid.slots[location] ?? []).map((c) => c.kind === "empty");
  return open;
}

/**
 * Recomputes where the pods may sit after the fixed equipment moved (TechManual p.83: pods use the slots the base leaves open). A pod
 * that lay on open slots before the edit and now lies over a slot the base fills is moved to the first run of open slots in its own
 * location that no other pod of the configuration holds. A pod with no room left stays where it is, so the layout check names the clash.
 * Pods the edit did not touch are never moved.
 */
function replacePods(before: OmniChassis, after: OmniChassis, catalog: Catalog): OmniChassis {
  const was = openCells(before, catalog);
  const now = openCells(after, catalog);
  const next = structuredClone(after);
  for (const configuration of next.configurations) {
    const record = resolveConfiguration(next, configuration.id);
    if (!record) continue;
    const size = (m: Mount) => Math.max(1, slotsTaken(m, record, catalog.factsOf));
    const covers = (open: boolean[] | undefined, m: Mount) => open !== undefined && m.slot !== null && Array.from({ length: size(m) }, (_, i) => open[(m.slot ?? 0) + i] === true).every(Boolean);
    const placed = configuration.mounts.filter((m) => m.location !== null && m.slot !== null);
    // A split pod (TechManual p.57) is not moved: its two parts stay, and the layout check names any clash.
    const moved = placed.filter((m) => !splitOf(m) && covers(was[m.location ?? "CT"], m) && !covers(now[m.location ?? "CT"], m));
    const held: Partial<Record<LocationCode, Set<number>>> = {};
    for (const m of placed) {
      if (moved.includes(m)) continue;
      for (const part of mountParts(m, size(m))) {
        if (part.location === null || part.slot === null) continue;
        const set = (held[part.location] ??= new Set());
        for (let i = 0; i < part.count; i++) set.add(part.slot + i);
      }
    }
    for (const m of moved) {
      const open = m.location === null ? undefined : now[m.location];
      if (m.location === null || !open) continue;
      const taken = (held[m.location] ??= new Set());
      const run = size(m);
      for (let start = 0; start + run <= open.length; start++) {
        if (Array.from({ length: run }, (_, i) => open[start + i] === true && !taken.has(start + i)).every(Boolean)) {
          m.slot = start;
          for (let i = 0; i < run; i++) taken.add(start + i);
          break;
        }
      }
    }
  }
  return next;
}

/**
 * Writes an edited base back: its chassis parts, armor and fixed mounts, and the identity of the chassis (name, tonnage, body, tech base,
 * year, era, level, notes, picture). Pods are not touched, except that with a catalog a pod the moved fixed equipment now covers is moved
 * to the open slots the base leaves (`replacePods`). A fixed mount new to the base whose id a configuration's pod already has gets a
 * fresh id, so a resolved record never holds two mounts with one id.
 */
export function applyBaseEdit(chassis: OmniChassis, edited: MechRecord, catalog?: Catalog): OmniChassis {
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
    chassis: structuredClone(edited.chassis),
    armor: structuredClone(edited.armor),
    mounts: edited.mounts.map((m) => {
      const mount = stripPod(structuredClone(m));
      mount.id = renamed.get(mount.id) ?? mount.id;
      if (mount.linkedTo !== undefined) mount.linkedTo = renamed.get(mount.linkedTo) ?? mount.linkedTo;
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
  next.body = edited.configuration;
  if (armsOf({ configuration: next.body, arms: {} }) === undefined) for (const c of next.configurations) delete c.arms;
  next.notes = structuredClone(edited.notes);
  if (edited.imageUrl === undefined) delete next.imageUrl;
  else next.imageUrl = edited.imageUrl;
  if (edited.picture) next.picture = structuredClone(edited.picture);
  else delete next.picture;
  if (edited.official) next.official = structuredClone(edited.official);
  else delete next.official;
  return catalog ? replacePods(chassis, next, catalog) : next;
}

const defaultId = () => crypto.randomUUID();

/** The code a new configuration takes: the first letter A to Z no configuration uses; past Z, the source code and a number. */
export const nextCode = (chassis: OmniChassis, from = "A"): string => nextCodeOf(chassis.configurations, from);

// ---------------------------------------------------------------------------------------------------------------
// Making and splitting chassis
// ---------------------------------------------------------------------------------------------------------------

/** A new chassis: standard parts, the ten heat sinks every 'Mech starts with, no armor, an empty base and one empty Prime. */
export function newOmniChassis(options: Omit<NewMechOptions, "unitType">, editionId: string, id: string, newId: () => string = defaultId): OmniChassis {
  const record = newRecord({ ...options, unitType: "omnimech" }, editionId, id);
  return splitRecord(record, record.mounts.map((m) => m.id), newId);
}

/** The mounts "Make Omni" fixes by default: the structure and armor slots, every heat sink, every jump jet and every item the books bar from pods
 * (MASC, Triple-Strength Myomer and the rest); weapons, ammunition and the other equipment become the Prime's pods. The player may change it. */
export function defaultFixedMounts(record: MechRecord, catalog: Catalog): string[] {
  return record.mounts
    .filter((m) => {
      const row = rowOf(catalog, record, m);
      return m.part !== undefined || sinksIn(m) > 0 || (row !== undefined && (row.kind === "jump-jet" || !podMountable(row)));
    })
    .map((m) => m.id);
}

/** What a configuration's pods weigh: its weight less the base's alone; null when a weight is not known. */
export function podTonsUsed(chassis: OmniChassis, record: MechRecord, catalog: Catalog): number | null {
  const all = weights(record, catalog.factsOf).total;
  const own = weights(resolveBase(chassis), catalog.factsOf).total;
  return all === null || own === null ? null : tidy(all - own);
}

/**
 * "Make Omni": a plain record becomes a chassis. The mounts named (and every structure and armor slot part) become the base's fixed
 * equipment, every other mount a pod of one Prime configuration that keeps the record's model as its name. The heat sinks the pods carry
 * come off the base's count, since a configuration's sinks are counted with it.
 */
export function splitRecord(record: MechRecord, fixedMountIds: string[], newId: () => string = defaultId): OmniChassis {
  const fixed = new Set(fixedMountIds);
  const isFixed = (m: Mount) => m.part !== undefined || fixed.has(m.id);
  const pods = record.mounts.filter((m) => !isFixed(m));
  const podSinks = podSinkSplit(pods, record.chassis.heatSinks.extra);
  const baseSinks: MechRecord["chassis"]["heatSinks"] = { ...structuredClone(record.chassis.heatSinks), count: Math.max(0, record.chassis.heatSinks.count - podSinks.main) };
  baseSinks.extra?.forEach((g, i) => void (g.count = Math.max(0, g.count - (podSinks.extra[i] ?? 0))));
  const prime: OmniConfiguration = { id: newId(), code: "Prime", mounts: pods.map(stripPod) };
  if (record.name.model.trim()) prime.name = record.name.model.trim();
  if (record.arms) prime.arms = structuredClone(record.arms);
  const chassis: OmniChassis = {
    schema: 1,
    id: record.id,
    editionId: record.editionId,
    name: { chassis: record.name.chassis },
    techBase: record.techBase,
    year: record.year,
    rulesLevel: record.rulesLevel,
    tons: record.tons,
    body: record.configuration,
    base: {
      chassis: { ...structuredClone(record.chassis), heatSinks: baseSinks },
      armor: structuredClone(record.armor),
      mounts: record.mounts.filter(isFixed).map(stripPod),
    },
    configurations: [prime],
    primaryId: prime.id,
    notes: structuredClone(record.notes),
  };
  if (record.era !== undefined) chassis.era = record.era;
  if (record.imageUrl !== undefined) chassis.imageUrl = record.imageUrl;
  if (record.picture) chassis.picture = structuredClone(record.picture);
  if (chassis.rulesLevel === undefined) delete chassis.rulesLevel;
  return chassis;
}

// ---------------------------------------------------------------------------------------------------------------
// Checks on the chassis itself, and what a base edit breaks
// ---------------------------------------------------------------------------------------------------------------
const tm = (page: number) => ({ book: "TechManual", page });

/** The rules level of a configuration: the highest among the base and its pods, never below Standard (the OmniMech type is Standard; no
 * book prints a level for Omni technology itself, and the record sheets print each configuration's level from its contents). */
export const configurationLevel = (record: MechRecord, catalog: Catalog): RulesLevel => lowestLevelFor(record, catalog);

/** The checks that belong to the chassis and not to one configuration: the Primary and the configurations, their codes, ids and years (the shared `chassisFindings`), and the base's level. */
export function omniChassisFindings(chassis: OmniChassis, catalog: Catalog): Finding[] {
  const ruleset = rulesetOf(chassis.editionId);
  // An edition with a book of its own says what that book asks: Master Rules, Revised (p. 129) asks for no Alternate, so one configuration is not remarked on there.
  const out = chassisFindings(chassis, "OmniMech", ruleset.rules);
  const base = resolveBase(chassis);
  const level = asksLevels(ruleset) ? lowestLevelFor(base, catalog) : "standard";
  if (level !== "introductory" && level !== "standard") {
    const holds = levelItems(base, catalog).find((i) => i.what !== "type" && i.level === level);
    if (holds) out.push({ check: "omni-base-level", level: "note", message: `The base holds ${holds.name}, which is ${levelRow(level).label} level; every configuration is at least that level.`, cite: holds.cite, where: undefined });
  }
  return citeToEdition(out, chassis.editionId);
}

/** What an edit to the base (or anything else) broke: for each configuration, the errors after that were not there before. Nothing is changed. */
export const brokenBy = (before: OmniChassis, after: OmniChassis, catalog: Catalog): BrokenConfiguration[] => brokenByCore(mechOmni, before, after, catalog);

// ---------------------------------------------------------------------------------------------------------------
// The OmniMech as the first family on the shared core (rules/omni-core.ts)
// ---------------------------------------------------------------------------------------------------------------

/**
 * Whether a 'Mech may be built Omni: not an IndustrialMech (TechManual p.64), and only a body the books allow, so not a Land-Air 'Mech (IO:AE p.108); a body this
 * tool does not know is refused too. The Configuration list, Make Omni and the `omni-unit-type` check all read this.
 */
function mechAllowed(record: Pick<MechRecord, "unitType" | "configuration">): Allowed {
  if (mechTypeOf(record).industrial) return { ok: false, why: "An IndustrialMech cannot be built as an OmniMech", cite: tm(64) };
  const rules = mechTypeOf({ unitType: "omnimech" }).omni;
  if (!rules || rules.bodies.includes(record.configuration)) return { ok: true };
  const body = configurationOf(record.configuration);
  const name = body ? `${/^[AEIOU]/i.test(body.name) ? "An" : "A"} ${body.name}` : `A ${record.configuration} 'Mech`;
  return { ok: false, why: `${name} cannot be built as an OmniMech`, cite: Object.hasOwn(LAM.conversionPercent, record.configuration) ? LAM.cite : rules.bodyCite };
}

export const mechOmni: OmniFamily<MechRecord, OmniChassis, Lack> = {
  label: "OmniMech",
  resolve: resolveConfiguration,
  applyBaseEdit,
  applyConfigurationEdit,
  split: (record, fixedMountIds, newId) => splitRecord(record, [...fixedMountIds], newId),
  defaultFixed: defaultFixedMounts,
  allowed: mechAllowed,
  // Wrapped, not passed by name: these modules import this one, so the bindings may not be ready when this object is made.
  check: (record, catalog) => runChecks(record, catalog),
  lacksOf: (record, target, catalog) => lacksOf(record, target, catalog),
  alternateCite: (editionId) => (rulesetOf(editionId).rules?.omni?.alternateRequired === false ? undefined : tm(20)),
};
