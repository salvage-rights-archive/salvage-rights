// Copying a unit to another edition. The copy is a new unit under the target edition with everything the source had: nothing is taken
// out, so a part or item the target does not list stays and the rules check names it. `lacks` says so beforehand, from the same
// answers the checks use (the ruleset's lists and tech bases, `rowOffered`, `partListed`), so the screen can tell the player what
// the check will say before the copy is made.
import { ARMOR, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINKS, MYOMER, STRUCTURE_TYPES } from "../data/chassis";
import { offeredEditions, editionName } from "../data/editions";
import type { Edition } from "../data/editions";
import { asksLevels, lendsStarLeague, namesEras, partListed, rowOffered, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { lowestLevelFor, levelAtLeast } from "./levels";
import { armorTypesUsed, configurationOf, mechTypeOf, patchworkActive } from "./mech";
import type { MechRecord } from "./mech";
import { resolveAll, resolveBase } from "./omni";
import type { OmniChassis } from "./omni";
import { own } from "./walk";

/** One thing the target edition does not have: `what` names it, `why` says so in plain words. */
export interface Lack {
  what: string;
  why: string;
}
export interface EditionCopy {
  record: MechRecord;
  lacks: Lack[];
}
export interface ChassisCopy {
  chassis: OmniChassis;
  lacks: Lack[];
}

/** The editions a unit of `editionId` may be copied to: every offered edition but its own. */
export const copyTargets = (editionId: string): Edition[] => offeredEditions().filter((edition) => edition.id !== editionId);

/** How the target edition names itself in a sentence. */
const targetName = (targetEditionId: string): string => rulesetOf(targetEditionId).rules?.name ?? editionName(targetEditionId);

type PartTable = { types: Record<string, { name: string; techBase?: string }> };

/** What `record` (a plain record, or a configuration or base resolved from a chassis) carries that `targetEditionId` does not have. */
function lacksOf(record: MechRecord, targetEditionId: string, catalog: Catalog): Lack[] {
  const target = rulesetOf(targetEditionId);
  const name = targetName(targetEditionId);
  const out: Lack[] = [];
  const add = (what: string, why: string) => {
    if (!out.some((l) => l.what === what && l.why === why)) out.push({ what, why });
  };
  // A Clan 'Mech that took Inner Sphere Star League technology as its own loses it where the target's book keeps each base to its own.
  const lendingEnds = record.techBase === "clan" && lendsStarLeague(rulesetOf(record.editionId)) && !lendsStarLeague(target);

  // The unit type and tech base.
  const type = mechTypeOf(record);
  if (!target.unitTypes.includes(type.id)) add(type.label, `${name} has no ${type.label} rules.`);
  if (!target.techBases.includes(record.techBase)) {
    const label = record.techBase === "mixed" ? "Mixed technology" : record.techBase;
    add(label, `${name} builds ${target.techBases.map((b) => (b === "clan" ? "Clan" : "Inner Sphere")).join(" or ")} 'Mechs only.`);
  }
  // The body and the options.
  const body = configurationOf(record.configuration);
  if (body && !partListed("configuration", record.configuration, target)) add(`${body.name} body`, `${name} does not list it.`);
  if (patchworkActive(record) && !partListed("option", "patchwork", target)) add("Patchwork armor", `${name} does not list it.`);
  if (record.frankenmech !== undefined && !partListed("option", "frankenmech", target)) add("The FrankenMech option", `${name} does not list it.`);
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
    if (!partListed(kind, key, target)) add(what, `${name} does not list it.`);
    else if (lendingEnds && part.techBase === "inner-sphere") add(what, `${name} gives a Clan 'Mech no Inner Sphere technology.`);
  }
  // The equipment.
  for (const mount of record.mounts) {
    if (mount.part || mount.equipmentId === null) continue;
    const row = catalog.byId(mount.equipmentId);
    if (!row) continue;
    if (!rowOffered(row, targetEditionId)) {
      add(row.name, row.onlyEditions !== undefined && !row.onlyEditions.includes(targetEditionId) ? `Only ${row.onlyEditions.map(targetName).join(" or ")} prints it.` : `${name} does not list it.`);
    } else if (lendingEnds && row.techBase === "inner-sphere") {
      add(row.name, `${name} gives a Clan 'Mech no Inner Sphere equipment.`);
    }
  }
  return out;
}

/** The record's year, era and level as the target edition reads them: an edition that names no eras has none; one that asks for levels gets the lowest
 * that takes everything the copy carries (the source's own level where the source asked for levels too). */
function retarget<T extends { year: number | null; era?: string; rulesLevel?: MechRecord["rulesLevel"] }>(unit: T, targetEditionId: string, sourceAsksLevels: boolean, lowest: () => MechRecord["rulesLevel"]): void {
  const target = rulesetOf(targetEditionId);
  if (!namesEras(target)) {
    unit.year = null;
    delete unit.era;
  }
  if (!asksLevels(target)) unit.rulesLevel = "standard";
  else if (!sourceAsksLevels || unit.rulesLevel === undefined) unit.rulesLevel = lowest();
}

/** Whether the target dates its equipment, asks a year above Introductory, and the copy has none: said as a lack so the player sets one. */
function yearLack(unit: { year: number | null; rulesLevel?: MechRecord["rulesLevel"] }, targetEditionId: string): Lack[] {
  const target = rulesetOf(targetEditionId);
  if (!target.dated || unit.year !== null || unit.rulesLevel === undefined || !levelAtLeast(unit.rulesLevel, "standard")) return [];
  return [{ what: "A year", why: `${targetName(targetEditionId)} dates its equipment, and this unit has no year; choose one in the editor.` }];
}

/** A copy of the record under another edition, with a new id and "(copy)" after its model; nothing is removed. `lacks` names every item, part, body or option the target does not have. */
export function copyToEdition(record: MechRecord, targetEditionId: string, catalog: Catalog): EditionCopy {
  const record2: MechRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: `${record.name.model} (copy)` } };
  const sourceAsksLevels = asksLevels(rulesetOf(record.editionId));
  retarget(record2, targetEditionId, sourceAsksLevels, () => lowestLevelFor(record2, catalog));
  return { record: record2, lacks: [...lacksOf(record, targetEditionId, catalog), ...yearLack(record2, targetEditionId)] };
}

/** The same for an OmniMech: the whole chassis with every configuration, as Duplicate copies it. `lacks` is what the base or any configuration lacks, each once. */
export function copyChassisToEdition(chassis: OmniChassis, targetEditionId: string, catalog: Catalog): ChassisCopy {
  const copy: OmniChassis = { ...structuredClone(chassis), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...chassis.name, chassis: `${chassis.name.chassis} (copy)` } };
  const sourceAsksLevels = asksLevels(rulesetOf(chassis.editionId));
  const lowest = () => {
    const levels = [resolveBase(copy), ...resolveAll(copy)].map((r) => lowestLevelFor(r, catalog));
    return levels.reduce((a, b) => (levelAtLeast(a, b) ? a : b));
  };
  retarget(copy, targetEditionId, sourceAsksLevels, lowest);
  for (const configuration of copy.configurations) {
    if (!namesEras(rulesetOf(targetEditionId)) && configuration.year != null) configuration.year = null;
    if (configuration.rulesLevel !== undefined) {
      if (!asksLevels(rulesetOf(targetEditionId))) configuration.rulesLevel = "standard";
      else if (!sourceAsksLevels) delete configuration.rulesLevel;
    }
  }
  const lacks: Lack[] = [];
  for (const record of [resolveBase(chassis), ...resolveAll(chassis)]) {
    for (const lack of lacksOf(record, targetEditionId, catalog)) if (!lacks.some((l) => l.what === lack.what && l.why === lack.why)) lacks.push(lack);
  }
  for (const lack of yearLack(copy, targetEditionId)) lacks.push(lack);
  return { chassis: copy, lacks };
}
