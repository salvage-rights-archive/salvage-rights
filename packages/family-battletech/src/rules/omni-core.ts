// The part of every Omni unit that does not care what the unit is (TechManual pp.19-20): a chassis holding the fixed part once (the base)
// and a list of configurations that hold only their pods. OmniMechs are the first family on it (rules/omni.ts); a family supplies an
// `OmniFamily` adapter that turns a configuration into its own ordinary record and writes an edited record back, and everything else
// here (the configuration list, the chassis findings, what a base edit breaks, the edit routing and the copy to another edition) is
// written once. Nothing here throws on a chassis it does not understand.
//
// What the core loads: the shared copy helpers (rules/edition-fit.ts), the Omni technology row and the date helpers. It does not load the 'Mech's copy, Omni or check modules;
// the 'Mech's types are imported for their shapes only.
import type { CustomQuirk, UnitQuirk } from "../data/quirks";
import { pruneCustomQuirks } from "./quirks";
import { isCustomQuirks, isUnitQuirks } from "./quirk-shape";
import { readPilotSpas } from "./co-spas";
import type { PilotSpa } from "../data/co-spas";
import { readUnitPilot } from "./unit-pilot";
import type { UnitPilot } from "./unit-pilot";
import { OMNI_TECHNOLOGY } from "../data/chassis";
import type { RulesLevel } from "../data/chassis";
import { namesEras, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { copyName, fitToEdition, unclaim } from "./edition-fit";
import { levelAtLeast } from "./levels";
import type { MechRecord, TechBase } from "./mech";
import { phaseIn, windowOf } from "./time";

/** The id the editor and `OmniFamily.resolve` use for the unloaded base. */
export const BASE = "base";

/** What a resolved configuration remembers of its chassis, so cost, Battle Value, the checks and the sheet read it as any record of its family. */
export interface OmniLinkCore {
  chassisId: string;
  configurationId: string;
  /** The configuration's code ("Prime", "A", "MS1-OA"). */
  code: string;
  /** True for the unloaded base: it is not a legal unit, so it has no Battle Value. */
  isBase?: true;
  /** Which mounts are fixed equipment of the base; every other mount is a pod item. */
  baseMountIds: string[];
  /** The heat sinks the base carries. */
  baseHeatSinks: number;
}

/** Notes as the core keeps them: named paragraphs of text. Every family's record has them, whatever names it gives them. */
export type OmniNotes = { [name: string]: string | undefined };
/** A picture as the core keeps it: the picture's data URL. */
export interface OmniPicture {
  dataUrl: string;
}
/** What the core needs to know of a mount in any family: its id, the pod mark (set only when a configuration is resolved) and, where the family links one item to another, the item it points at. */
export interface OmniMount {
  id: string;
  pod?: true;
  linkedTo?: string;
}

/** Only what a pod changes. `M` is the family's mount. */
export interface ConfigurationCore<M> {
  /** Stable, never reused. */
  id: string;
  /** "Prime", "A", "B" or the producer's own ("MS1-OA"): free text, shown after the chassis name. */
  code: string;
  name?: string;
  year?: number | null;
  rulesLevel?: RulesLevel;
  /** Pod items only. */
  mounts: M[];
  notes?: OmniNotes;
  imageUrl?: string;
  picture?: OmniPicture;
  source?: NonNullable<MechRecord["source"]>;
  /** The OFFICIAL mark of this configuration alone (rules/official.ts); the base has its own on the chassis. */
  official?: MechRecord["official"];
}

/** `B` is the family's base, `C` its configuration. */
export interface ChassisCore<B, C extends ConfigurationCore<unknown>> {
  schema: 1;
  /** A resolved record's id is `${id}:${configuration.id}`. */
  id: string;
  editionId: string;
  name: { chassis: string; alternate?: string };
  techBase: TechBase | "mixed";
  year: number | null;
  era?: string;
  rulesLevel?: RulesLevel;
  tons: number;
  base: B;
  /** Display order. */
  configurations: C[];
  /** The Primary configuration (the book's word; "Prime" is the conventional code); it names one of `configurations`. */
  primaryId: string;
  notes: OmniNotes;
  imageUrl?: string;
  picture?: OmniPicture;
  source?: NonNullable<MechRecord["source"]>;
  /** The OFFICIAL mark of the base chassis (rules/official.ts); each configuration has its own. */
  official?: MechRecord["official"];
  /** Design quirks of the whole unit, shared by every configuration; a pod weapon's own are on its mount. */
  quirks?: UnitQuirk[];
  /** The definitions of the custom quirks the base or any configuration uses. */
  customQuirks?: CustomQuirk[];
  /** The alternative rules switched on for the whole unit (data/alternative-rules.ts): the base and every configuration are built by them. */
  alternativeRules?: string[];
  /** The pilot's Campaign Operations abilities (data/co-spas.ts), shared by every configuration. */
  pilotSpas?: PilotSpa[];
  /** The pilot given to the unit (rules/unit-pilot.ts), shared by every configuration. */
  pilot?: UnitPilot;
}
export type AnyChassis = ChassisCore<unknown, ConfigurationCore<unknown>>;

/** Whether a unit may be built Omni: the one answer the form, Make Omni and the check all read. */
export type Allowed = { ok: true } | { ok: false; why: string; cite?: { book: string; page: number } };

/**
 * What a family supplies. `R` is its ordinary record, `Ch` its chassis, `L` what it says a target edition lacks (a plain string unless the
 * family says more, as the 'Mech's `Lack` does).
 */
export interface OmniFamily<R extends { id: string; editionId: string }, Ch extends AnyChassis, L = string> {
  label: "OmniMech" | "OmniVehicle" | "OmniFighter";
  /** One configuration as an ordinary record; `BASE` resolves the base; undefined for an id the chassis lacks. */
  resolve(chassis: Ch, configurationId: string): R | undefined;
  applyBaseEdit(chassis: Ch, edited: R, catalog?: Catalog): Ch;
  applyConfigurationEdit(chassis: Ch, configurationId: string, edited: R): Ch;
  /** "Make Omni": a plain record becomes a chassis with one Prime, the mounts named being the base's. The catalog is given for a family that needs it to weigh what the record holds (a vehicle's turret). */
  split(record: R, fixedMountIds: readonly string[], newId: () => string, catalog: Catalog): Ch;
  defaultFixed(record: R, catalog: Catalog): string[];
  allowed(record: R): Allowed;
  /** Every check the family runs on a record. */
  check(record: R, catalog: Catalog): Finding[];
  /** What the target edition does not have of this record. */
  lacksOf(record: R, target: string, catalog: Catalog): L[];
  /** The page that asks for a Primary and an Alternate, or undefined where the edition's book asks for no Alternate. */
  alternateCite(editionId: string): { book: string; page: number } | undefined;
}

export const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
/** Whether two plain values are equal by value (what an edit changed, for notes and pictures). */
export const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** A mount without its pod mark (a resolved configuration marks its pods; what is stored does not). The mount given is not changed. */
export function stripPod<M extends { pod?: true }>(mount: M): M {
  const plain = { ...mount };
  delete plain.pod;
  return plain;
}

/** Whether a document is a chassis (any family's) and not a plain record: the shape `ChassisCore` names, nothing deeper. */
export function isChassis(doc: unknown): doc is AnyChassis {
  return isObject(doc) && doc.schema === 1 && typeof doc.id === "string" && typeof doc.primaryId === "string" && isObject(doc.base) && Array.isArray(doc.configurations);
}

/** A record's `omni` link when it is a whole one, else undefined: a record marked Omni with no link reads as not on a chassis. */
export function omniLinkOf(value: unknown): OmniLinkCore | undefined {
  if (!isObject(value)) return undefined;
  const ok =
    typeof value.chassisId === "string" &&
    typeof value.configurationId === "string" &&
    typeof value.code === "string" &&
    typeof value.baseHeatSinks === "number" &&
    Array.isArray(value.baseMountIds) &&
    value.baseMountIds.every((id) => typeof id === "string");
  return ok ? (value as unknown as OmniLinkCore) : undefined;
}

/** Whether a record carries an Omni mark that the family's books do not allow for it: the case where the editor offers "Remove the Omni mark" (and Make Omni is hidden). */
export const omniMarkRefused = <R extends { omni?: unknown }>(allowed: (record: R) => Allowed, record: R): boolean => record.omni !== undefined && !allowed(record).ok;

const defaultId = () => crypto.randomUUID();

/** The model line of a configuration: its code, then its name. */
export const configurationTitle = (c: Pick<ConfigurationCore<unknown>, "code" | "name">): string => (c.name ? `${c.code} ${c.name}` : c.code);

/** The configuration shown first: the Primary, else the first. */
export const primaryOf = <Ch extends AnyChassis>(chassis: Ch): Ch["configurations"][number] | undefined => chassis.configurations.find((c) => c.id === chassis.primaryId) ?? chassis.configurations[0];

/** Every configuration, the Primary first and the rest in display order. */
export const primaryFirst = <Ch extends AnyChassis>(chassis: Ch): Ch["configurations"] => [...chassis.configurations].sort((a, b) => Number(b.id === chassis.primaryId) - Number(a.id === chassis.primaryId));

// ---------------------------------------------------------------------------------------------------------------
// Configurations: add, copy, rename, delete, reorder
// ---------------------------------------------------------------------------------------------------------------

/** The code a new configuration takes: the first letter A to Z no configuration uses; past Z, the source code and a number. */
export function nextCode(configurations: readonly Pick<ConfigurationCore<unknown>, "code">[], from = "A"): string {
  const used = new Set(configurations.map((c) => c.code));
  for (let i = 0; i < 26; i += 1) {
    const letter = String.fromCharCode(65 + i);
    if (!used.has(letter)) return letter;
  }
  for (let n = 2; ; n += 1) if (!used.has(`${from} ${String(n)}`)) return `${from} ${String(n)}`;
}

/** A copy of a configuration added at the end: its pods, arms and notes under a new id, the next free code, " (copy)" after its name, and
 * no Mordel source (the copy is not Mordel's). Mount ids are kept: they only need to be unique inside one resolved record. */
export function copyConfiguration<Ch extends AnyChassis>(chassis: Ch, configurationId: string, newId: () => string = defaultId): Ch {
  const from = chassis.configurations.find((c) => c.id === configurationId);
  if (!from) return chassis;
  const copy: Ch["configurations"][number] = { ...structuredClone(from), id: newId(), code: nextCode(chassis.configurations, from.code), name: `${from.name ?? ""} (copy)`.trim() };
  delete copy.source;
  return { ...chassis, configurations: [...chassis.configurations, copy] };
}

/** A new, empty configuration (an open frame with every pod ton unused) added at the end. */
export function addConfiguration<Ch extends AnyChassis>(chassis: Ch, newId: () => string = defaultId): Ch {
  return { ...chassis, configurations: [...chassis.configurations, { id: newId(), code: nextCode(chassis.configurations), mounts: [] }] };
}

export function renameConfiguration<Ch extends AnyChassis>(chassis: Ch, configurationId: string, change: { code?: string; name?: string }): Ch {
  return {
    ...chassis,
    configurations: chassis.configurations.map((c) => {
      if (c.id !== configurationId) return c;
      const next = { ...c, ...(change.code === undefined ? {} : { code: change.code }) };
      if (change.name !== undefined) {
        if (change.name === "") delete next.name;
        else next.name = change.name;
      }
      return next;
    }),
  };
}

/** Deletes a configuration unless it is the last. Deleting the Primary hands that place to `newPrimaryId`, else to the first left. */
export function deleteConfiguration<Ch extends AnyChassis>(chassis: Ch, configurationId: string, newPrimaryId?: string): Ch {
  if (chassis.configurations.length <= 1 || !chassis.configurations.some((c) => c.id === configurationId)) return chassis;
  const configurations = chassis.configurations.filter((c) => c.id !== configurationId);
  const primaryId = chassis.primaryId !== configurationId ? chassis.primaryId : (configurations.find((c) => c.id === newPrimaryId) ?? (configurations[0] as ConfigurationCore<unknown>)).id;
  return { ...chassis, configurations, primaryId };
}

/** Moves a configuration one place earlier (-1) or later (1) in the display order. */
export function moveConfiguration<Ch extends AnyChassis>(chassis: Ch, configurationId: string, step: -1 | 1): Ch {
  const at = chassis.configurations.findIndex((c) => c.id === configurationId);
  const to = at + step;
  if (at < 0 || to < 0 || to >= chassis.configurations.length) return chassis;
  const configurations = [...chassis.configurations];
  const [moved] = configurations.splice(at, 1);
  configurations.splice(to, 0, moved as ConfigurationCore<unknown>);
  return { ...chassis, configurations };
}

// ---------------------------------------------------------------------------------------------------------------
// Checks on the chassis itself, and what a base edit breaks
// ---------------------------------------------------------------------------------------------------------------
const tm = (page: number) => ({ book: "TechManual", page });

/**
 * The checks that belong to the chassis and not to one configuration: the Primary and the configurations, their codes, ids and years. The page
 * that asks for a Primary and an Alternate is the family's (`alternateCite`): where its edition's book asks for no Alternate (Master Rules, Revised
 * p.129) it names none, and one configuration is not remarked on. The findings are not yet cited to the edition (`citeToEdition`), and the base's
 * level note, which needs the family's own levels, is the family's to add.
 */
export function chassisFindings(chassis: AnyChassis, family: Pick<OmniFamily<never, never, unknown>, "label" | "alternateCite">): Finding[] {
  const label = family.label;
  const out: Finding[] = [];
  const add = (check: string, level: Finding["level"], message: string, cite?: Finding["cite"], where?: Finding["where"]) => out.push({ check, level, message, cite, where });
  const ruleset = rulesetOf(chassis.editionId);
  const count = chassis.configurations.length;
  const alternate = family.alternateCite(chassis.editionId);
  if (count === 0) add("omni-configurations", "error", `This ${label} has no configuration; there is nothing to build.`, tm(20));
  else if (count === 1 && alternate !== undefined) add("omni-configurations", "note", `This ${label} has one configuration; an ${label} has a Primary configuration and at least one Alternate.`, alternate);
  if (count > 0 && !chassis.configurations.some((c) => c.id === chassis.primaryId)) add("omni-primary", "error", "No configuration is marked as the Primary.", tm(20));
  const seen = new Set<string>();
  const codes = new Set<string>();
  for (const c of chassis.configurations) {
    if (seen.has(c.id)) add("omni-dup-id", "error", `Two configurations share the id ${c.id}.`);
    seen.add(c.id);
    if (codes.has(c.code)) add("omni-primary", "error", `Two configurations are both named ${c.code}.`, tm(20));
    codes.add(c.code);
    if (namesEras(ruleset) && c.year != null && chassis.year !== null && c.year < chassis.year) {
      add("omni-era", "error", `${c.code} is dated ${c.year}, before the chassis year ${chassis.year}; a configuration is on or after its chassis.`, tm(292));
    }
  }
  return out;
}

export interface BrokenConfiguration {
  id: string;
  code: string;
  /** The errors the edit added to this configuration, in the checks' own words. */
  added: Finding[];
}

const keyOf = (f: Finding) => `${f.check}|${f.message}|${f.where?.mountId ?? ""}|${f.where?.field ?? ""}`;

/** What an edit to the base (or anything else) broke: for each configuration, the errors after that were not there before. Nothing is changed. */
export function brokenBy<R extends { id: string; editionId: string }, Ch extends AnyChassis, L>(family: OmniFamily<R, Ch, L>, before: Ch, after: Ch, catalog: Catalog): BrokenConfiguration[] {
  const broken: BrokenConfiguration[] = [];
  for (const c of after.configurations) {
    const was = family.resolve(before, c.id) ?? family.resolve(before, BASE);
    const wasKeys = new Set((was ? family.check(was, catalog) : []).filter((f) => f.level === "error").map(keyOf));
    const record = family.resolve(after, c.id);
    const added = record ? family.check(record, catalog).filter((f) => f.level === "error" && !wasKeys.has(keyOf(f))) : [];
    if (added.length > 0) broken.push({ id: c.id, code: c.code, added });
  }
  return broken;
}

// ---------------------------------------------------------------------------------------------------------------
// What every adapter does the same: resolving a configuration's own year, level, notes and picture, writing an edit back, reading a stored chassis, the Omni dates
// ---------------------------------------------------------------------------------------------------------------

/** What a configuration (or the base, where there is none) has of its own beyond the pods: its year, level, notes, picture and mark, each its own where it has one and else the chassis's. */
export interface Overlay {
  year: number | null;
  rulesLevel?: RulesLevel;
  notes: OmniNotes;
  imageUrl?: string;
  picture?: OmniPicture;
  source?: NonNullable<MechRecord["source"]>;
  official?: MechRecord["official"];
}

/**
 * The year, level, notes, picture, image, source and OFFICIAL mark a resolved record takes: the configuration's own where it has one, else the chassis's. The mark is the exception: a configuration's
 * is its own alone and the base has the chassis's, so one never shows on the other. What is returned is a copy, and a key is present only where there is a value.
 */
export function overlayOf(chassis: AnyChassis, configuration?: ConfigurationCore<unknown>): Overlay {
  const rulesLevel = configuration?.rulesLevel ?? chassis.rulesLevel;
  const imageUrl = configuration?.imageUrl ?? chassis.imageUrl;
  const picture = configuration?.picture ?? chassis.picture;
  const source = configuration?.source ?? chassis.source;
  const official = configuration ? configuration.official : chassis.official;
  return {
    year: configuration && configuration.year !== undefined ? configuration.year : chassis.year,
    ...(rulesLevel === undefined ? {} : { rulesLevel }),
    notes: structuredClone(configuration?.notes ?? chassis.notes),
    ...(imageUrl === undefined ? {} : { imageUrl }),
    ...(picture ? { picture: structuredClone(picture) } : {}),
    ...(source ? { source: structuredClone(source) } : {}),
    ...(official ? { official: structuredClone(official) } : {}),
  };
}

/** Notes without the entries that have no text: what a family's record keeps (its notes are all strings). */
export const definedNotes = (notes: OmniNotes): Record<string, string> => Object.fromEntries(Object.entries(notes).filter((entry): entry is [string, string] => typeof entry[1] === "string"));

/** What an edited record says of the fields a configuration may have of its own. */
export interface EditedOverlay {
  year: number | null;
  rulesLevel?: RulesLevel | undefined;
  notes: OmniNotes;
  picture?: OmniPicture | undefined;
  official?: MechRecord["official"] | undefined;
}

/**
 * Writes an edited record's year, level, notes, picture and OFFICIAL mark into a configuration (a clone of the chassis's, which the caller owns), keeping each only where it differs from what the
 * chassis would give the configuration anyway, so one that agrees keeps none of its own. The mark is the configuration's alone. The pods and whatever the family adds are the family's to write.
 */
export function writeConfigurationEdit(chassis: AnyChassis, configuration: ConfigurationCore<unknown>, edited: EditedOverlay): void {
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
}

/** The fields of a record that are the chassis's own: what Make Omni reads off the record, and what an edit of the base writes back. The image address is the 'Mech's alone and is not here. */
export interface IdentitySource {
  id: string;
  editionId: string;
  name: { chassis: string };
  techBase: ChassisCore<unknown, ConfigurationCore<unknown>>["techBase"];
  year: number | null;
  era?: string | undefined;
  rulesLevel?: RulesLevel | undefined;
  tons: number;
  notes: OmniNotes;
  picture?: OmniPicture | undefined;
  official?: MechRecord["official"] | undefined;
  quirks?: UnitQuirk[] | undefined;
  customQuirks?: CustomQuirk[] | undefined;
  alternativeRules?: string[] | undefined;
  pilotSpas?: PilotSpa[] | undefined;
  pilot?: UnitPilot | undefined;
}
type Identity = Pick<AnyChassis, "id" | "editionId" | "name" | "techBase" | "year" | "tons" | "notes"> & Partial<Pick<AnyChassis, "era" | "rulesLevel" | "picture" | "quirks" | "customQuirks" | "alternativeRules" | "pilotSpas" | "pilot">>;

/** The identity of a chassis made from a record: id, edition, chassis name, tech base, year, tonnage and notes, and the era, level and picture where the record has them. (The OFFICIAL mark stays with the record.) */
export function identityOf(record: IdentitySource): Identity {
  return {
    id: record.id,
    editionId: record.editionId,
    name: { chassis: record.name.chassis },
    techBase: record.techBase,
    year: record.year,
    tons: record.tons,
    notes: structuredClone(record.notes),
    ...(record.era === undefined ? {} : { era: record.era }),
    ...(record.rulesLevel === undefined ? {} : { rulesLevel: record.rulesLevel }),
    ...(record.picture ? { picture: structuredClone(record.picture) } : {}),
    ...(record.quirks ? { quirks: structuredClone(record.quirks) } : {}),
    ...(record.customQuirks ? { customQuirks: structuredClone(record.customQuirks) } : {}),
    ...(record.alternativeRules ? { alternativeRules: [...record.alternativeRules] } : {}),
    ...(record.pilotSpas ? { pilotSpas: structuredClone(record.pilotSpas) } : {}),
    ...(record.pilot ? { pilot: structuredClone(record.pilot) } : {}),
  };
}

/** Writes an edited base's identity into the chassis (the caller's clone): the chassis name (its other name part stays), tech base, year, era, level, tonnage, notes, picture and OFFICIAL mark; what the record no longer has is deleted. */
export function writeIdentity(next: AnyChassis, edited: IdentitySource): void {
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
  if (edited.quirks) next.quirks = structuredClone(edited.quirks);
  else delete next.quirks;
  if (edited.customQuirks) next.customQuirks = structuredClone(edited.customQuirks);
  else delete next.customQuirks;
  if (edited.alternativeRules) next.alternativeRules = [...edited.alternativeRules];
  else delete next.alternativeRules;
  if (edited.pilotSpas) next.pilotSpas = structuredClone(edited.pilotSpas);
  else delete next.pilotSpas;
  if (edited.pilot) next.pilot = structuredClone(edited.pilot);
  else delete next.pilot;
}

/**
 * The fixed mounts a base edit leaves: the edited record's mounts as the base holds them (no pod mark). A fixed mount new to the base whose id a configuration's pod already has gets a fresh id
 * (`-base-1`, `-base-2`...), and a mount linked to it follows, so a resolved record never holds two mounts with one id. The edited mounts themselves are not changed.
 */
export function fixedMountsAfter<M extends OmniMount>(chassis: ChassisCore<{ mounts: M[] }, ConfigurationCore<M>>, edited: readonly M[]): M[] {
  const before = new Set(chassis.base.mounts.map((m) => m.id));
  const podIds = new Set(chassis.configurations.flatMap((c) => c.mounts.map((m) => m.id)));
  const taken = new Set([...before, ...podIds, ...edited.map((m) => m.id)]);
  const renamed = new Map<string, string>();
  for (const m of edited) {
    if (before.has(m.id) || !podIds.has(m.id)) continue;
    let n = 1;
    while (taken.has(`${m.id}-base-${String(n)}`)) n += 1;
    renamed.set(m.id, `${m.id}-base-${String(n)}`);
    taken.add(`${m.id}-base-${String(n)}`);
  }
  return edited.map((m) => {
    const mount = stripPod(structuredClone(m));
    mount.id = renamed.get(mount.id) ?? mount.id;
    if (mount.linkedTo !== undefined) mount.linkedTo = renamed.get(mount.linkedTo) ?? mount.linkedTo;
    return mount;
  });
}

const isString = (v: unknown): v is string => typeof v === "string";
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const unknownKeys = (v: Record<string, unknown>, known: readonly string[]): Record<string, unknown> => Object.fromEntries(Object.entries(v).filter(([k]) => !known.includes(k)));

const CHASSIS_KEYS = ["schema", "id", "editionId", "name", "techBase", "year", "era", "rulesLevel", "tons", "base", "configurations", "primaryId", "notes", "imageUrl", "picture", "source", "official", "quirks", "customQuirks", "alternativeRules", "pilotSpas", "pilot"] as const;
const CONFIGURATION_KEYS = ["id", "code", "name", "year", "rulesLevel", "mounts", "notes", "imageUrl", "picture", "source", "official"] as const;

/** The record a family reads out of a plain object: the fields the shared reading takes from it. */
export interface ReadableRecord<M> {
  editionId: string;
  techBase: AnyChassis["techBase"];
  tons: number;
  notes: OmniNotes;
  mounts: M[];
  picture?: OmniPicture | undefined;
  official?: MechRecord["official"] | undefined;
}

/** What a family tells the shared reading of a stored chassis (`readChassis`): its own lenient record reader, the keys of its base and of a configuration beyond the shared ones, and how to build them. */
export interface ChassisReading<B extends { mounts: unknown[] }, C extends ConfigurationCore<unknown>, R extends ReadableRecord<C["mounts"][number]>> {
  /** The family's lenient reader of a plain object as one of its records (a base, a configuration or the chassis's own top-level fields). */
  asRecord(value: Record<string, unknown>): R;
  /** The keys the family's base holds; every other key of a stored base is kept as it was. */
  baseKeys: readonly string[];
  /** The family's base, from the record read out of the stored base and the stored base itself (for fields the record does not have, a vehicle's turret weight). */
  base(read: R, stored: Record<string, unknown>): B;
  /** The keys a configuration of the family holds beyond the shared ones (pod heat sinks, pod fuel). */
  configurationExtraKeys: readonly string[];
  /** Reads what the family adds to a configuration (its pod heat sinks, its pod fuel) from the stored one. */
  configuration(stored: Record<string, unknown>, into: C): void;
}

/**
 * Reads a chassis from storage or a file, leniently as a unit record is: every field this version knows is filled with its default where it is missing or of the wrong kind, and keys this version
 * does not know are kept, on the chassis, its name, its base, each configuration and each item. Undefined for what is not a chassis (the shape `isChassis` names). The family supplies its record
 * reader and what it adds; the chassis shell, the configuration list and the keys kept are read here once for every family.
 */
export function readChassis<B extends { mounts: unknown[] }, C extends ConfigurationCore<unknown>, R extends ReadableRecord<C["mounts"][number]>>(value: unknown, reading: ChassisReading<B, C, R>): ChassisCore<B, C> | undefined {
  if (!isChassis(value)) return undefined;
  const v = value as unknown as Record<string, unknown>;
  const baseIn = isObject(v.base) ? v.base : {};
  const base: B = { ...unknownKeys(baseIn, reading.baseKeys), ...reading.base(reading.asRecord(baseIn), baseIn) };
  const nameIn = isObject(v.name) ? v.name : {};
  const known = [...CONFIGURATION_KEYS, ...reading.configurationExtraKeys];
  const configurations = (Array.isArray(v.configurations) ? v.configurations : []).filter(isObject).map((c, i): C => {
    const plain = reading.asRecord(c);
    const configuration = { ...unknownKeys(c, known), id: isString(c.id) ? c.id : `configuration-${String(i + 1)}`, code: isString(c.code) ? c.code : "", mounts: plain.mounts } as C;
    if (isString(c.name)) configuration.name = c.name;
    if (isNumber(c.year) || c.year === null) configuration.year = c.year;
    if (isString(c.rulesLevel)) configuration.rulesLevel = c.rulesLevel as RulesLevel;
    reading.configuration(c, configuration);
    if (isObject(c.notes)) configuration.notes = plain.notes;
    if (plain.picture) configuration.picture = plain.picture;
    if (plain.official) configuration.official = plain.official;
    return configuration;
  });
  const top = reading.asRecord({ notes: v.notes, picture: v.picture, official: v.official, techBase: v.techBase, tons: v.tons, editionId: v.editionId });
  const chassis: ChassisCore<B, C> = {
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
  if (v.quirks !== undefined && isUnitQuirks(v.quirks)) chassis.quirks = structuredClone(v.quirks as UnitQuirk[]);
  if (v.customQuirks !== undefined && isCustomQuirks(v.customQuirks)) chassis.customQuirks = structuredClone(v.customQuirks as CustomQuirk[]);
  if (Array.isArray(v.alternativeRules) && v.alternativeRules.length > 0) chassis.alternativeRules = v.alternativeRules.filter(isString);
  const spas = readPilotSpas(v.pilotSpas);
  if (spas.length > 0) chassis.pilotSpas = spas;
  const pilot = readUnitPilot(v.pilot);
  if (pilot) chassis.pilot = pilot;
  return chassis;
}

/**
 * What the Omni technology dates say of a unit's year (TechManual p. 292, one row for every Omni unit: Inner Sphere 3052, Clan 2856 in production and about 2854 as a prototype;
 * Interstellar Operations: Alternate Eras p. 45), or undefined when they say nothing: it is on or after the production year, the prototype's year needs only a rules level the unit has, or no year
 * is set. The caller decides whether its edition dates Omni technology at all and gives the message its finding's level and cite.
 */
export function omniTechnologyMessage(record: { editionId: string; techBase: string; year: number | null; era?: string | undefined; rulesLevel?: RulesLevel | undefined }): string | undefined {
  const clan = record.techBase === "clan";
  const phase = phaseIn(clan ? OMNI_TECHNOLOGY.clanAvailability : OMNI_TECHNOLOGY.availability, clan ? OMNI_TECHNOLOGY.clanPrototypeYear : undefined, windowOf(record));
  const dates = clan ? `Clan ${String(OMNI_TECHNOLOGY.clanAvailability[0]?.from)}, prototypes about ${String(OMNI_TECHNOLOGY.clanPrototypeYear)}` : `Inner Sphere ${String(OMNI_TECHNOLOGY.availability[0]?.from)}`;
  if (phase === null) return `Omni technology is not available in this year (${dates}).`;
  if (phase === "prototype" && !levelAtLeast(record.rulesLevel ?? "standard", "experimental")) return `Before production Omni technology is a prototype, which needs Experimental rules (${dates}).`;
  return undefined;
}

// ---------------------------------------------------------------------------------------------------------------
// The edit routing and the copy
// ---------------------------------------------------------------------------------------------------------------

/**
 * Applies a change to what an editor shows: to a plain record as it is, or, for a chassis, to the selected configuration (or the base)
 * resolved to a record, and then written back into the base or that configuration. An id the chassis lacks edits the base.
 */
export function applyEditToDoc<R extends { id: string; editionId: string; quirks?: UnitQuirk[]; customQuirks?: CustomQuirk[]; pilotSpas?: PilotSpa[]; pilot?: UnitPilot },Ch extends AnyChassis, L>(family: OmniFamily<R, Ch, L>, doc: R | Ch, selected: string, change: (record: R) => R, catalog: Catalog): R | Ch {
  // A custom quirk's definition goes once nothing on the unit names it, in whatever configuration.
  if (!isChassis(doc)) return pruneCustomQuirks(change(doc as R));
  const chassis = doc as Ch;
  const current = family.resolve(chassis, selected) ?? family.resolve(chassis, BASE);
  if (!current) return chassis;
  const edited = change(current);
  if (selected === BASE) return pruneCustomQuirks(family.applyBaseEdit(chassis, edited, catalog));
  const next = family.applyConfigurationEdit(chassis, selected, edited);
  // Design quirks and custom definitions are the chassis's, so a change to them made with a configuration shown is a change to the chassis.
  if (next === chassis) return next;
  const same = (a: unknown[] | undefined, b: unknown[] | undefined) => JSON.stringify(a ?? []) === JSON.stringify(b ?? []);
  if (same(edited.quirks, current.quirks) && same(edited.customQuirks, current.customQuirks) && same(edited.pilotSpas, current.pilotSpas) && JSON.stringify(edited.pilot ?? null) === JSON.stringify(current.pilot ?? null)) return pruneCustomQuirks(next);
  const out = structuredClone(next);
  if (edited.quirks && edited.quirks.length > 0) out.quirks = structuredClone(edited.quirks);
  else delete out.quirks;
  if (edited.customQuirks && edited.customQuirks.length > 0) out.customQuirks = structuredClone(edited.customQuirks);
  else delete out.customQuirks;
  if (edited.pilotSpas && edited.pilotSpas.length > 0) out.pilotSpas = structuredClone(edited.pilotSpas);
  else delete out.pilotSpas;
  if (edited.pilot) out.pilot = structuredClone(edited.pilot);
  else delete out.pilot;
  return pruneCustomQuirks(out);
}

/** A copy of a chassis in the same edition: a new id and "(copy)" after its name; everything else, the OFFICIAL marks too, is as it was. */
export function duplicateChassis<Ch extends AnyChassis>(chassis: Ch, newId: () => string = defaultId): Ch {
  return { ...structuredClone(chassis), id: newId(), name: { ...chassis.name, chassis: copyName(chassis.name.chassis) } };
}

/**
 * A copy of a chassis under another edition: a new id, "(copy)" after its name, no OFFICIAL mark or import baseline on the chassis or any
 * configuration, and the year, era and level the target has no use for left off (`fitToEdition`). `lacks` is what the base or any configuration
 * lacks there, each once. Setting the copy's level and saying a missing year are the family's, which knows its levels.
 */
export function copyChassisToEdition<R extends { id: string; editionId: string }, Ch extends AnyChassis, L = string>(
  family: OmniFamily<R, Ch, L>,
  chassis: Ch,
  target: string,
  catalog: Catalog,
  newId: () => string = defaultId,
): { chassis: Ch; lacks: L[] } {
  const copy: Ch = { ...structuredClone(chassis), id: newId(), editionId: target, name: { ...chassis.name, chassis: copyName(chassis.name.chassis) } };
  unclaim(copy);
  for (const configuration of copy.configurations) unclaim(configuration);
  fitToEdition(copy);
  const lacks: L[] = [];
  const seen = new Set<string>();
  for (const record of [family.resolve(chassis, BASE), ...primaryFirst(chassis).map((c) => family.resolve(chassis, c.id))]) {
    if (!record) continue;
    for (const lack of family.lacksOf(record, target, catalog)) {
      const key = JSON.stringify(lack);
      if (seen.has(key)) continue;
      seen.add(key);
      lacks.push(lack);
    }
  }
  return { chassis: copy, lacks };
}

/**
 * What the edition an imported chassis lands in lacks of it, as an import of a single unit says it: the base and every configuration read as a
 * design of the current rules (`currentEditionId`: their lists, dates and levels) against the chassis's own edition, each lack once. A chassis
 * under the current rules lacks nothing.
 */
export function chassisImportLacks<R extends { id: string; editionId: string }, Ch extends AnyChassis, L = string>(
  family: OmniFamily<R, Ch, L>,
  chassis: Ch,
  catalog: Catalog,
  currentEditionId: string,
): L[] {
  if (chassis.editionId === currentEditionId) return [];
  const asCurrent: Ch = { ...chassis, editionId: currentEditionId };
  const lacks: L[] = [];
  const seen = new Set<string>();
  for (const record of [family.resolve(asCurrent, BASE), ...primaryFirst(asCurrent).map((c) => family.resolve(asCurrent, c.id))]) {
    if (!record) continue;
    for (const lack of family.lacksOf(record, chassis.editionId, catalog)) {
      const key = JSON.stringify(lack);
      if (seen.has(key)) continue;
      seen.add(key);
      lacks.push(lack);
    }
  }
  return lacks;
}
