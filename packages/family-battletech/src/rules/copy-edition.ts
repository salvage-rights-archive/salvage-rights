// Copying a unit to another edition. The copy is a new unit under the target edition with everything the source had: no part or item is
// taken out, so one the target does not list stays and the rules check names it. What the copy leaves off is what the target has no use
// for: a year and an era where it names none, a level where it asks none, and the source's OFFICIAL mark and import baseline.
// `lacks` says all of it beforehand, from the same answers the checks use (the ruleset's lists and tech bases, `rowOffered`,
// `partListed`), so the screen can tell the player what the check will say before the copy is made.
import { ARMOR, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINKS, MYOMER, STRUCTURE_TYPES, SUPERHEAVY } from "../data/chassis";
import { DEFAULT_EDITION, EDITIONS, offeredEditions, editionName } from "../data/editions";
import type { Edition } from "../data/editions";
import { asksLevels, buildsUnitType, familyOffered, lendsStarLeague, namesEras, partListed, rowOffered, rulesetOf } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { lowestLevelFor, levelAtLeast, levelRow } from "./levels";
import { armorTypesUsed, configurationOf, mechTypeOf, patchworkActive } from "./mech";
import type { MechRecord } from "./mech";
import { mechOmni, resolveAll, resolveBase } from "./omni";
import type { OmniChassis } from "./omni";
import { copyChassisToEdition as copyChassisCore } from "./omni-core";
import { own } from "./walk";

/** One thing the target edition does not have: `what` names it. `why` is there only where it says something the dialog's heading ("does not have the following") does not. */
export interface Lack {
  what: string;
  why?: string;
}
export interface EditionCopy {
  record: MechRecord;
  lacks: Lack[];
}
export interface ChassisCopy {
  chassis: OmniChassis;
  lacks: Lack[];
}

/** A name with "(copy)" after it: on its own where the name is empty or blank, so a name read with a space between its parts never shows a doubled or a trailing space. */
export const copyName = (name: string): string => (name.trim() === "" ? "(copy)" : `${name.trim()} (copy)`);

/** The editions a unit of `editionId` and of unit type `family` ("mech", "omnimech", "vehicle"...) may be copied to: every offered edition but its own that builds the family. */
export const copyTargets = (editionId: string, family: string): Edition[] => offeredEditions().filter((edition) => edition.id !== editionId && buildsUnitType(edition.id, family));

/** How the target edition names itself in a sentence. */
export const targetName = (targetEditionId: string): string => rulesetOf(targetEditionId).rules?.name ?? editionName(targetEditionId);

/** What a copy leaves off because the target has no use for it: the year and the era where it names none, and a level above Standard where it asks none. Any family's record. */
export function datingLacks(unit: { year?: number | null; era?: string; rulesLevel?: MechRecord["rulesLevel"] }, targetEditionId: string): Lack[] {
  const target = rulesetOf(targetEditionId);
  const name = targetName(targetEditionId);
  const out: Lack[] = [];
  if (!namesEras(target) && (unit.year != null || unit.era !== undefined)) {
    out.push({ what: unit.year != null && unit.era !== undefined ? "Year and era" : unit.year != null ? "Year" : "Era", why: `The copy leaves it off; ${name} dates nothing.` });
  }
  if (!asksLevels(target) && unit.rulesLevel !== undefined && levelAtLeast(unit.rulesLevel, "advanced")) {
    out.push({ what: `${levelRow(unit.rulesLevel).label} level`, why: `The copy is Standard; ${name} marks no rules levels.` });
  }
  return out;
}

type PartTable = { types: Record<string, { name: string; techBase?: string }> };

/** What `record` (a plain record, or a configuration or base resolved from a chassis) carries that `targetEditionId` does not have. */
export function lacksOf(record: MechRecord, targetEditionId: string, catalog: Catalog): Lack[] {
  const target = rulesetOf(targetEditionId);
  const name = targetName(targetEditionId);
  const out: Lack[] = [];
  const add = (what: string, why?: string) => {
    if (!out.some((l) => l.what === what && l.why === why)) out.push(why === undefined ? { what } : { what, why });
  };
  // A Clan 'Mech that took Inner Sphere Star League technology as its own loses it where the target's book keeps each base to its own.
  const lendingEnds = record.techBase === "clan" && lendsStarLeague(rulesetOf(record.editionId)) && !lendsStarLeague(target);

  // The unit type and tech base.
  const type = mechTypeOf(record);
  if (!buildsUnitType(targetEditionId, type.id)) add(type.label);
  if (!target.techBases.includes(record.techBase)) {
    const label = record.techBase === "mixed" ? "Mixed technology" : record.techBase;
    add(label, `Builds ${target.techBases.map((b) => (b === "clan" ? "Clan" : "Inner Sphere")).join(" or ")} only.`);
  }
  // The weight: the target's book may stop short of this one's heaviest 'Mechs (the superheavy band has no place in a book with its own rules).
  const limits = type.tonnage;
  const weighsIn = (rules: Ruleset["rules"]) =>
    (record.tons >= limits.min && record.tons <= limits.max && record.tons % limits.step === 0) ||
    (type.superheavy === true && rules === undefined && record.tons >= SUPERHEAVY.minTons && record.tons <= SUPERHEAVY.maxTons && record.tons % SUPERHEAVY.step === 0);
  // Only a weight the source allows is listed: a weight neither allows is the source's own finding, not a difference between the books.
  if (weighsIn(rulesetOf(record.editionId).rules) && !weighsIn(target.rules)) add(`${record.tons} tons`, `${name} builds ${type.label}s of ${limits.min} to ${limits.max} tons.`);
  // The body and the options.
  const body = configurationOf(record.configuration);
  if (body && !partListed("configuration", record.configuration, target)) add(`${body.name} body`);
  if (patchworkActive(record) && !partListed("option", "patchwork", target)) add("Patchwork armor");
  if (record.frankenmech !== undefined && !partListed("option", "frankenmech", target)) add("The FrankenMech option");
  // What the copy leaves off because the target has no use for it: the year and the era where it names none, and a level above Standard where it asks none.
  for (const lack of datingLacks(record, targetEditionId)) add(lack.what, lack.why);
  // The chassis parts (and every armor type a patchwork uses, and every heat sink group).
  const used: [string, PartTable, string, string][] = [
    ["structure", STRUCTURE_TYPES, "structure", record.chassis.structure],
    ["engine", ENGINE_TYPES, "engine", record.chassis.engine.type],
    ["cockpit", COCKPITS, "cockpit", record.chassis.cockpit],
    ["gyro", GYROS, "gyro", record.chassis.gyro],
    ["myomer", MYOMER, "myomer", record.chassis.myomer],
    ["heat sink", HEAT_SINKS, "heatSink", record.chassis.heatSinks.type],
    ...(record.chassis.heatSinks.extra ?? []).map((g): [string, PartTable, string, string] => ["heat sink", HEAT_SINKS, "heatSink", g.type]),
    ...armorTypesUsed(record).map((t): [string, PartTable, string, string] => ["armor", ARMOR, "armor", t]),
  ];
  for (const [label, table, kind, key] of used) {
    const part = own(table.types, key);
    if (!part) continue;
    const what = `${part.name} ${label}`;
    if (!partListed(kind, key, target)) add(what);
    else if (lendingEnds && part.techBase === "inner-sphere") add(what, "No Inner Sphere technology for a Clan 'Mech.");
  }
  // The equipment.
  for (const mount of record.mounts) {
    if (mount.part || mount.equipmentId === null) continue;
    const row = catalog.byId(mount.equipmentId);
    if (!row) continue;
    if (!rowOffered(row, targetEditionId)) {
      add(row.name, row.onlyEditions !== undefined && !row.onlyEditions.includes(targetEditionId) ? `Only ${row.onlyEditions.map(targetName).join(" or ")} prints it.` : undefined);
    } else if (lendingEnds && row.techBase === "inner-sphere") {
      add(row.name, "No Inner Sphere equipment for a Clan 'Mech.");
    }
  }
  return out;
}

type Dated = { year?: number | null; era?: string; rulesLevel?: MechRecord["rulesLevel"] };
/** A record of any family that is built under an edition: it has the edition's id and the fields the edition may leave off (a 'Mech, an OmniMech chassis with its configurations, a vehicle). */
type Fittable = Dated & { editionId: string; configurations?: Dated[] };

function fitOne(unit: Dated, ruleset: Ruleset, whole: boolean): void {
  if (!namesEras(ruleset)) {
    if (unit.year !== undefined) unit.year = null;
    delete unit.era;
  }
  if (!asksLevels(ruleset) && (whole || unit.rulesLevel !== undefined)) unit.rulesLevel = "standard";
}

/** A unit's year, era and level as its own edition reads them: where the edition names no eras it has no year and no era, and where the edition asks no levels it is Standard. A unit
 * the edition does not change is left as it is. An OmniMech chassis is read the same, each configuration with it. It changes the unit it is given and returns it. The copy to another
 * edition, every import and a new unit all pass through here, so no unit under such an edition carries a year, an era or a level it has no use for. */
export function fitToEdition<T extends Fittable>(unit: T): T {
  const ruleset = rulesetOf(unit.editionId);
  fitOne(unit, ruleset, true);
  for (const configuration of unit.configurations ?? []) fitOne(configuration, ruleset, false);
  return unit;
}

/** What the copy does not carry of the source's own claims: the OFFICIAL mark is the player's statement about that design and does not follow a copy, and the import baseline (what
 * "changed since import" compares with) is the design as imported, which the copy no longer is. The source's own figures stay. */
export function unclaim(unit: { official?: unknown; source?: { baseline?: unknown } }): void {
  delete unit.official;
  if (unit.source) delete unit.source.baseline;
}

/** Whether the target dates its equipment, asks a year above Introductory, and the copy has none: said as a lack so the player sets one. */
export function yearLack(unit: { year: number | null; rulesLevel?: MechRecord["rulesLevel"] }, targetEditionId: string): Lack[] {
  const target = rulesetOf(targetEditionId);
  if (!target.dated || unit.year !== null || unit.rulesLevel === undefined || !levelAtLeast(unit.rulesLevel, "standard")) return [];
  return [{ what: "A year", why: `${targetName(targetEditionId)} dates its equipment, and this unit has no year; choose one in the editor.` }];
}

/** A copy of the record under another edition, with a new id and "(copy)" after its model; no part or item is removed. `lacks` names everything the target does not have or the copy leaves off. */
export function copyToEdition(record: MechRecord, targetEditionId: string, catalog: Catalog): EditionCopy {
  const copy: MechRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  unclaim(copy);
  fitToEdition(copy);
  // An edition that asks for levels gets the lowest that takes everything the copy carries (the source's own where the source asked for levels too).
  if (asksLevels(rulesetOf(targetEditionId)) && (!asksLevels(rulesetOf(record.editionId)) || copy.rulesLevel === undefined)) copy.rulesLevel = lowestLevelFor(copy, catalog);
  return { record: copy, lacks: [...lacksOf(record, targetEditionId, catalog), ...yearLack(copy, targetEditionId)] };
}

/** The same for an OmniMech: the whole chassis with every configuration, as Duplicate copies it. `lacks` is what the base or any configuration lacks, each once. */
export function copyChassisToEdition(chassis: OmniChassis, targetEditionId: string, catalog: Catalog): ChassisCopy {
  const { chassis: copy, lacks } = copyChassisCore(mechOmni, chassis, targetEditionId, catalog);
  const target = rulesetOf(targetEditionId);
  if (asksLevels(target)) {
    const sourceAsksLevels = asksLevels(rulesetOf(chassis.editionId));
    if (!sourceAsksLevels || copy.rulesLevel === undefined) {
      const levels = [resolveBase(copy), ...resolveAll(copy)].map((r) => lowestLevelFor(r, catalog));
      copy.rulesLevel = levels.reduce((a, b) => (levelAtLeast(a, b) ? a : b));
    }
    if (!sourceAsksLevels) for (const configuration of copy.configurations) delete configuration.rulesLevel;
  }
  for (const lack of yearLack(copy, targetEditionId)) lacks.push(lack);
  return { chassis: copy, lacks };
}

/** What the new editor is told when it opens a copy, in the shape the import page uses for its notes: that it is a copy, from which edition, and each thing the target lacks or the copy leaves off. */
export function copyState(sourceEditionId: string, targetEditionId: string, lacks: Lack[]): { notes: string[]; notesTitle: string; copied: true } {
  const notes = [`Copied from ${editionName(sourceEditionId)}.`, ...lacks.map((lack) => `Not in ${editionName(targetEditionId)}: ${lack.what}.${lack.why === undefined ? "" : ` ${lack.why}`}`)];
  return { notes, notesTitle: "Copy notes", copied: true };
}

/** The edition a unit of one family ("protomech", "industrialmech", "omnimech"...) is imported or made under: the stored edition, or, where that edition does not build the family, the
 * default edition, with a plain note that says so. */
export function importEdition(editionId: string, family: string): { editionId: string; note?: string } {
  if (familyOffered(editionId, family)) return { editionId };
  const label = EDITIONS.find((e) => e.id === DEFAULT_EDITION)?.unitTypes.find((u) => u.id === family)?.name ?? family;
  return { editionId: DEFAULT_EDITION, note: `${editionName(editionId)} does not build ${label}s, so this one is imported under ${editionName(DEFAULT_EDITION)}.` };
}
