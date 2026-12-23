// Copying a unit to another edition. The copy is a new unit under the target edition with everything the source had: no part or item is
// taken out, so one the target does not list stays and the rules check names it. What the copy leaves off is what the target has no use
// for: a year and an era where it names none, a level where it asks none, and the source's OFFICIAL mark and import baseline.
// `lacks` says all of it beforehand, from the same answers the checks use (the ruleset's lists and tech bases, `rowOffered`,
// `partListed`), so the screen can tell the player what the check will say before the copy is made.
import { ARMOR, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINKS, MYOMER, STRUCTURE_TYPES, SUPERHEAVY } from "../data/chassis";
import { DEFAULT_EDITION, EDITIONS, bvLabel, offeredEditions, editionName } from "../data/editions";
import type { Edition } from "../data/editions";
import { apocryphalAt, asksLevels, buildsUnitType, familyOffered, lendsStarLeague, levelReread, namesEras, onLadder, onlyEditionsAllow, partListed, rowOffered, rulesetOf, techBaseOffered } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { copyName, fitToEdition, unclaim } from "./edition-fit";
import { lowestLevelFor, levelAtLeast, levelRow } from "./levels";
import { ALTERNATIVE_RULES, REAR_ARMOR_OWN_MAXIMUM, alternativeRulesOf } from "../data/alternative-rules";
import { armorTypesUsed, configurationOf, maxArmor, maySplitRow, mechTypeOf, patchworkActive, splitOf } from "./mech";
import { setHeavierStructure } from "./part-mounts";
import type { MechRecord } from "./mech";
import { mechOmni, resolveAll, resolveBase } from "./omni";
import type { OmniChassis } from "./omni";
import { chassisImportLacks, copyChassisToEdition as copyChassisCore } from "./omni-core";
import { POWER_PACK_BOOK, hasPowerPacks, powerPacksInEdition } from "./power-packs";
import { own } from "./walk";

// The three pieces every family's copy shares live in rules/edition-fit.ts; they are exported from here too, for the callers that always took them from this module.
export { copyName, fitToEdition, unclaim };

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
  if (!techBaseOffered(target, record.techBase)) {
    const label = record.techBase === "mixed" ? "Mixed technology" : record.techBase;
    add(label, `Builds ${target.techBases.map((b) => (b === "clan" ? "Clan" : "Inner Sphere")).join(" or ")} only.`);
  }
  // An OmniMech's tech base: a book that builds Omnis for Clan 'Mechs alone refuses an Inner Sphere one (the Rules of Warfare p. 99).
  const omniBases = target.rules?.omni?.techBases;
  if (type.id === "omnimech" && record.techBase === "inner-sphere" && omniBases !== undefined && !omniBases.includes("inner-sphere")) {
    add("Inner Sphere OmniMech", `Only a Clan 'Mech can be built as an OmniMech (${name}, p. ${String(target.rules?.omni?.techBasePage ?? target.rules?.omni?.page ?? 0)}).`);
  }
  // A rear mount in an arm needs a book that allows one (The BattleTech Compendium p. 23); every other book here keeps the arm's own arc.
  if (target.rules?.rearArms !== true) {
    for (const mount of record.mounts) {
      if (mount.rear !== true || (mount.location !== "LA" && mount.location !== "RA")) continue;
      const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
      add("Rear mount", `${row?.name ?? mount.name} may not fire to the rear in ${name}.`);
    }
  }
  // A mount split between two locations needs a book that allows the split of that item (The BattleTech Compendium p. 23 names six); a book that
  // prints no split rule keeps each mount in one location (The BattleTech Manual), and the copy says which mount it cannot keep split.
  for (const mount of record.mounts) {
    if (splitOf(mount) === undefined) continue;
    const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
    if (row !== undefined && maySplitRow(row, target.rules)) continue;
    add("Split mount", `${row?.name ?? mount.name} may not split its fire between two locations in ${name}.`);
  }
  // A book that prints no Battle Value of any kind does not carry one: a Combat Value line on its sheet with no method (the Rules of Warfare), or
  // nothing at all where it balances nothing (the Fourth and Third Editions, design s.8).
  if (bvLabel(targetEditionId, type.id) === undefined && bvLabel(record.editionId, type.id) !== undefined) {
    add(
      "Battle Value",
      target.rules?.balance?.kind === "combat-value"
        ? `The copy is not valued; ${name} prints a Combat Value on its sheet and no method for it.`
        : `The copy is not valued; ${name} prints no Battle Value.`,
    );
  }
  // The weight: the target's book may stop short of this one's heaviest 'Mechs (the superheavy band has no place in a book with its own rules).
  const limits = type.tonnage;
  // The weights a book builds: its own range where it prints one (the Fourth Edition's 10 to 100 tons, p. 40), else the 'Mech type's.
  const rangeOf = (rules: Ruleset["rules"]) => rules?.tonnage ?? limits;
  // A weight an older book printed counts only where the record's own level reaches the offer (Licensed non-canon): below it the copy reports the
  // weight the book does not build, and the player raises the level to keep it (design 8).
  const weighsIn = (rules: Ruleset["rules"], editionId: string, level: MechRecord["rulesLevel"]) => {
    const range = rangeOf(rules);
    return (
      (record.tons >= range.min && record.tons <= range.max && record.tons % range.step === 0) ||
      apocryphalAt(`weight:${String(record.tons)}`, editionId, level) !== undefined ||
      (type.superheavy === true && rules === undefined && record.tons >= SUPERHEAVY.minTons && record.tons <= SUPERHEAVY.maxTons && record.tons % SUPERHEAVY.step === 0)
    );
  };
  // Only a weight the source allows is listed: a weight neither allows is the source's own finding, not a difference between the books.
  if (weighsIn(rulesetOf(record.editionId).rules, record.editionId, record.rulesLevel) && !weighsIn(target.rules, targetEditionId, record.rulesLevel)) {
    const range = rangeOf(target.rules);
    add(`${record.tons} tons`, `${name} builds ${type.label}s of ${range.min} to ${range.max} tons.`);
  }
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
      // The book may print the item and keep it from the unit (the 1998 book's Clan-only targeting computer, p. 134).
      const unlisted = target.rules?.unlistedWhy?.[row.id.replace(/-(is|clan)$/, "")];
      add(row.name, unlisted !== undefined ? `${unlisted.why} (p. ${String(unlisted.page)}).` : row.onlyEditions !== undefined && !onlyEditionsAllow(row.onlyEditions, targetEditionId) ? `Only ${row.onlyEditions.map(targetName).join(" or ")} prints it.` : undefined);
    } else if (lendingEnds && row.techBase === "inner-sphere") {
      add(row.name, "No Inner Sphere equipment for a Clan 'Mech.");
    }
  }
  return out;
}

/** Whether the target dates its equipment, asks a year above Introductory, and the copy has none: said as a lack so the player sets one. */
export function yearLack(unit: { year: number | null; rulesLevel?: MechRecord["rulesLevel"] }, targetEditionId: string): Lack[] {
  const target = rulesetOf(targetEditionId);
  if (!target.dated || unit.year !== null || unit.rulesLevel === undefined || !levelAtLeast(unit.rulesLevel, "standard")) return [];
  return [{ what: "A year", why: `${targetName(targetEditionId)} dates its equipment, and this unit has no year; choose one in the editor.` }];
}

/** Whether a record built under a book that prints a rule uses what the rule allows: for the rear torso armor rule, a torso whose front and rear together pass the location's maximum. */
function leansOn(ruleId: string, record: MechRecord): boolean {
  if (ruleId !== REAR_ARMOR_OWN_MAXIMUM) return false;
  const max = maxArmor(record);
  return (["CT", "LT", "RT"] as const).some((loc) => (record.armor[loc]?.front ?? 0) + (record.armor[loc]?.rear ?? 0) > (max[loc] ?? Infinity));
}

/**
 * Sets the copy's alternative rules for the target edition and answers what to tell the player. A rule the source's book prints and the target's does not goes with the copy as an
 * alternative rule where a unit leans on it (rear torso armor past the shared maximum), and the copy says so; a rule the target's book prints needs no switch there, so the copy drops it.
 * `units` is the record copied, or a chassis's base and configurations.
 */
function carryAlternativeRules(copy: { alternativeRules?: string[] }, sourceEditionId: string, targetEditionId: string, units: readonly MechRecord[]): Lack[] {
  const source = rulesetOf(sourceEditionId);
  const target = rulesetOf(targetEditionId);
  const out: Lack[] = [];
  for (const rule of ALTERNATIVE_RULES) {
    const had = copy.alternativeRules?.includes(rule.id) === true;
    if (rule.printed(target.rules) !== undefined) {
      if (had) copy.alternativeRules = copy.alternativeRules?.filter((id) => id !== rule.id);
    } else if (!had && rule.printed(source.rules) !== undefined && alternativeRulesOf(target).includes(rule) && units.some((unit) => leansOn(rule.id, unit))) {
      copy.alternativeRules = [...(copy.alternativeRules ?? []), rule.id];
      out.push({ what: rule.label, why: `${targetName(targetEditionId)} does not print this rule; the copy keeps it as an alternative rule (${rule.book}, p. ${String(rule.page)}), which needs ${levelRow(rule.level, target).label} level or higher.` });
    }
  }
  if (copy.alternativeRules?.length === 0) delete copy.alternativeRules;
  return out;
}

/** A copy of the record under another edition, with a new id and "(copy)" after its model; no part or item is removed. `lacks` names everything the target does not have or the copy leaves off. */
export function copyToEdition(record: MechRecord, targetEditionId: string, catalog: Catalog): EditionCopy {
  const copy: MechRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  unclaim(copy);
  fitToEdition(copy);
  // An edition that asks for levels gets the lowest that takes everything the copy carries (the source's own where the source asked for levels too).
  // A source whose book marks no levels keeps the level its player chose, read on the target's ladder: the box's Level One is the 1998 book's Level Two,
  // and its Licensed non-canon switch is the same switch there, so a 10- or 15-ton 'Mech stays at Level One and is told what that edition builds (design 8).
  const source = rulesetOf(record.editionId);
  const target = rulesetOf(targetEditionId);
  const dropped: Lack[] = [];
  dropped.push(...carryAlternativeRules(copy, record.editionId, targetEditionId, [record]));
  // The reverse OmniMech is the team's own rule for the current editions: a copy to any other keeps the installed pack, built in.
  if (hasPowerPacks(record) && !powerPacksInEdition(targetEditionId)) {
    delete copy.powerPacks;
    dropped.push({ what: "Swappable power packs", why: `The copy keeps the installed pack and leaves the others off; ${targetName(targetEditionId)} does not offer this rule (${POWER_PACK_BOOK}).` });
  }
  // Coalition's Heavier Internal Structure goes with a copy to any Classic edition at a Custom level; elsewhere the copy leaves it off, and the armor check says what no longer fits.
  if (record.heavierStructure !== undefined && target.game !== "classic") {
    setHeavierStructure(copy, 0);
    dropped.push({ what: "Heavier Internal Structure", why: `The copy leaves it off; ${targetName(targetEditionId)} does not offer this rule.` });
  }
  // A tier is the book of Battledroids and no other: a copy to an edition that grades no game leaves it behind.
  if (target.rules?.tiers === undefined) delete copy.tier;
  if (asksLevels(target) && (levelReread(source, target) || copy.rulesLevel === undefined)) {
    copy.rulesLevel = asksLevels(source) ? lowestLevelFor(copy, catalog) : onLadder(copy.rulesLevel ?? source.levels[0] ?? "standard", target);
  }
  // The typed Combat Value is the source book's own line: the copy leaves it off and says so (design s.5 and s.8).
  if (record.combatValue !== undefined && target.rules?.balance?.kind !== "combat-value") {
    delete copy.combatValue;
    dropped.push({ what: "Combat Value", why: `The copy leaves it off; ${targetName(targetEditionId)} prints none.` });
  }
  return { record: copy, lacks: [...dropped, ...lacksOf(record, targetEditionId, catalog), ...yearLack(copy, targetEditionId)] };
}

/** The same for an OmniMech: the whole chassis with every configuration, as Duplicate copies it. `lacks` is what the base or any configuration lacks, each once. */
export function copyChassisToEdition(chassis: OmniChassis, targetEditionId: string, catalog: Catalog): ChassisCopy {
  const { chassis: copy, lacks } = copyChassisCore(mechOmni, chassis, targetEditionId, catalog);
  const target = rulesetOf(targetEditionId);
  lacks.unshift(...carryAlternativeRules(copy, chassis.editionId, targetEditionId, [resolveBase(chassis), ...resolveAll(chassis)]));
  if (asksLevels(target)) {
    const reread = levelReread(rulesetOf(chassis.editionId), target);
    if (reread || copy.rulesLevel === undefined) {
      const levels = [resolveBase(copy), ...resolveAll(copy)].map((r) => lowestLevelFor(r, catalog));
      copy.rulesLevel = levels.reduce((a, b) => (levelAtLeast(a, b) ? a : b));
    }
    if (reread) for (const configuration of copy.configurations) delete configuration.rulesLevel;
  }
  for (const lack of yearLack(copy, targetEditionId)) lacks.push(lack);
  return { chassis: copy, lacks };
}

/** What a copy or an import says of what the edition lacks, in its own words: "Not in <edition>: <what>." with the reason beside it where there is one. */
export const lackNotes = (targetEditionId: string, lacks: readonly Lack[], nameOf: (id: string) => string = editionName): string[] => lacks.map((lack) => `Not in ${nameOf(targetEditionId)}: ${lack.what}.${lack.why === undefined ? "" : ` ${lack.why}`}`);

/** What the new editor is told when it opens a copy, in the shape the import page uses for its notes: that it is a copy, from which edition, and each thing the target lacks or the copy leaves off. */
export function copyState(sourceEditionId: string, targetEditionId: string, lacks: Lack[], nameOf: (id: string) => string = editionName): { notes: string[]; notesTitle: string; copied: true } {
  const notes = [`Copied from ${nameOf(sourceEditionId)}.`, ...lackNotes(targetEditionId, lacks, nameOf)];
  return { notes, notesTitle: "Copy notes", copied: true };
}

/** What the edition an imported unit lands in lacks of it, as the copy says it: the unit read as a current-rules design (Total Warfare's lists, dates and levels) against the edition it landed in. */
export function importLacks(record: MechRecord, catalog: Catalog): Lack[] {
  return lacksOf({ ...record, editionId: DEFAULT_EDITION }, record.editionId, catalog);
}

/** The same for an imported OmniMech chassis: its base and every configuration, each lack once. */
export function omniImportLacks(chassis: OmniChassis, catalog: Catalog): Lack[] {
  return chassisImportLacks(mechOmni, chassis, catalog, DEFAULT_EDITION);
}

/** The edition a unit of one family ("protomech", "industrialmech", "omnimech"...) is imported or made under: the stored edition, or, where that edition does not build the family, the
 * default edition, with a plain note that says so. */
export function importEdition(editionId: string, family: string): { editionId: string; note?: string } {
  if (familyOffered(editionId, family)) return { editionId };
  const label = own(FAMILY_PLURALS, family) ?? `${EDITIONS.find((e) => e.id === DEFAULT_EDITION)?.unitTypes.find((u) => u.id === family)?.name ?? family}s`;
  return { editionId: DEFAULT_EDITION, note: `${editionName(editionId)} does not build ${label}, so this one is imported under ${editionName(DEFAULT_EDITION)}.` };
}

/** A family as a sentence names it, where its id or its form label would read wrong ("support-vehicles", "Vehicles" mid-sentence). */
const FAMILY_PLURALS: Record<string, string> = {
  vehicle: "combat vehicles",
  "support-vehicle": "Support Vehicles",
  lam: "Land-Air 'Mechs",
  quadvee: "QuadVees",
  protomech: "ProtoMechs",
  industrialmech: "IndustrialMechs",
  omnimech: "OmniMechs",
};
