// The part of every Omni unit that does not care what the unit is (TechManual pp.19-20): a chassis holding the fixed part once (the base)
// and a list of configurations that hold only their pods. OmniMechs are the first family on it (rules/omni.ts); a family supplies an
// `OmniFamily` adapter that turns a configuration into its own ordinary record and writes an edited record back, and everything else
// here (the configuration list, the chassis findings, what a base edit breaks, the edit routing and the copy to another edition) is
// written once. Nothing here throws on a chassis it does not understand.
import type { RulesLevel } from "../data/chassis";
import { namesEras, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { copyName, fitToEdition, unclaim } from "./copy-edition";
import type { MechRecord, TechBase } from "./mech";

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
  notes?: MechRecord["notes"];
  imageUrl?: string;
  picture?: MechRecord["picture"];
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
  notes: MechRecord["notes"];
  imageUrl?: string;
  picture?: MechRecord["picture"];
  source?: NonNullable<MechRecord["source"]>;
  /** The OFFICIAL mark of the base chassis (rules/official.ts); each configuration has its own. */
  official?: MechRecord["official"];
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
  /** "Make Omni": a plain record becomes a chassis with one Prime, the mounts named being the base's. The catalog, where the family needs it to weigh what the record holds (a vehicle's turret), is given. */
  split(record: R, fixedMountIds: readonly string[], newId: () => string, catalog?: Catalog): Ch;
  defaultFixed(record: R, catalog: Catalog): string[];
  allowed(record: R): Allowed;
  /** Every check the family runs on a record. */
  check(record: R, catalog: Catalog): Finding[];
  /** What the target edition does not have of this record. */
  lacksOf(record: R, target: string, catalog: Catalog): L[];
  /** The page that asks for a Primary and an Alternate, or undefined where the edition's book asks for no Alternate. */
  alternateCite(editionId: string): { book: string; page: number } | undefined;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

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
// The edit routing and the copy
// ---------------------------------------------------------------------------------------------------------------

/**
 * Applies a change to what an editor shows: to a plain record as it is, or, for a chassis, to the selected configuration (or the base)
 * resolved to a record, and then written back into the base or that configuration. An id the chassis lacks edits the base.
 */
export function applyEditToDoc<R extends { id: string; editionId: string }, Ch extends AnyChassis, L>(family: OmniFamily<R, Ch, L>, doc: R | Ch, selected: string, change: (record: R) => R, catalog: Catalog): R | Ch {
  if (!isChassis(doc)) return change(doc as R);
  const chassis = doc as Ch;
  const current = family.resolve(chassis, selected) ?? family.resolve(chassis, BASE);
  if (!current) return chassis;
  const edited = change(current);
  return selected === BASE ? family.applyBaseEdit(chassis, edited, catalog) : family.applyConfigurationEdit(chassis, selected, edited);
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
