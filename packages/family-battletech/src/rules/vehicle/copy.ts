// Copying a combat vehicle, or an OmniVehicle chassis, to another edition, built on the shared pieces: `copyTargets` says where a vehicle may go, `fitToEdition` leaves off the year, era and level the
// target has no use for, `copyChassisToEdition` (rules/omni-core.ts) copies a chassis with every configuration. Nothing is taken out of the copy: what the target does not have stays and its
// rules check names it. `vehicleLacks` says all of it beforehand, from the same answers the vehicle checks use (the ruleset's lists and tech bases, `rowOffered`, the book's motive, engine and
// armor lists, `vehicleAllowed`), so the dialog can tell the player what the check will say before the copy is made.
import { ARMOR, ENGINE_TYPES } from "../../data/chassis";
import type { RulesLevel } from "../../data/chassis";
import { DEFAULT_EDITION } from "../../data/editions";
import { asksLevels, lendsStarLeague, levelReread, onlyEditionsAllow, rowOffered, rulesetOf } from "../../data/rulesets";
import { motiveOf } from "../../data/vehicle";
import type { Catalog } from "../catalog";
import { mountableOn } from "../catalog";
import { copyName, datingLacks, fitToEdition, targetName, unclaim, yearLack } from "../copy-edition";
import type { Lack } from "../copy-edition";
import { levelAtLeast } from "../levels";
import { BASE, chassisImportLacks, copyChassisToEdition } from "../omni-core";
import { own } from "../walk";
import { armorPossible, enginePossible, equipmentOffered, partInBook } from "./availability";
import { vehicleAllowed, vehicleOmni } from "./omni";
import type { VehicleChassis } from "./omni";
import { rowOf } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

export interface VehicleCopy {
  record: VehicleRecord;
  lacks: Lack[];
}
export interface VehicleChassisCopy {
  chassis: VehicleChassis;
  lacks: Lack[];
}

/** What the edition an imported OmniVehicle chassis lands in lacks of it, as `vehicleLacks` says it for a plain vehicle import: the base and each configuration read as a current-rules design
 * (Total Warfare's lists, dates and levels) against the chassis's edition, each lack once. */
export function vehicleChassisImportLacks(chassis: VehicleChassis, catalog: Catalog): Lack[] {
  return chassisImportLacks(vehicleOmni, chassis, catalog, DEFAULT_EDITION);
}

/** What the edition an imported plain vehicle lands in lacks of it: the vehicle read as a current-rules design against that edition. */
export function vehicleImportLacks(record: VehicleRecord, catalog: Catalog): Lack[] {
  return record.editionId === DEFAULT_EDITION ? [] : vehicleLacks({ ...record, editionId: DEFAULT_EDITION }, record.editionId, catalog);
}

/** What `record` (a plain vehicle, or a configuration or base resolved from a chassis) carries that `targetEditionId` does not have: its motive type, tech base, Omni build, engine, armor and items. */
export function vehicleLacks(record: VehicleRecord, targetEditionId: string, catalog: Catalog): Lack[] {
  const target = rulesetOf(targetEditionId);
  const name = targetName(targetEditionId);
  const out: Lack[] = [];
  const add = (what: string, why?: string) => {
    if (!out.some((l) => l.what === what && l.why === why)) out.push(why === undefined ? { what } : { what, why });
  };
  // A Clan vehicle that took Inner Sphere Star League technology as its own loses it where the target's book keeps each base to its own.
  const lendingEnds = record.techBase === "clan" && lendsStarLeague(rulesetOf(record.editionId)) && !lendsStarLeague(target);
  const probe = { ...record, editionId: targetEditionId };

  // The motive type and the tech base.
  const motive = motiveOf(record.motive);
  const motiveLacks = motive !== undefined && !partInBook("motives", motive.id, probe);
  if (motive !== undefined && motiveLacks) add(`${motive.label} type`);
  if (!target.techBases.includes(record.techBase)) {
    const label = record.techBase === "mixed" ? "Mixed technology" : record.techBase;
    add(label, `Builds ${target.techBases.map((b) => (b === "clan" ? "Clan" : "Inner Sphere")).join(" or ")} only.`);
  }
  // An Omni build where the target has no OmniVehicle of the type (the motive type above says the type itself).
  if (record.omni !== undefined && !vehicleAllowed({ motive: record.motive, editionId: targetEditionId }).ok) add("OmniVehicle", `${name} has no OmniVehicle of this type.`);
  // What the copy leaves off: the year and era where the target names none, a level above Standard where it asks none.
  for (const lack of datingLacks(record, targetEditionId)) add(lack.what, lack.why);

  // The engine and the armor.
  const parts: [string, { name: string; techBase?: string } | undefined, boolean][] = [
    ["engine", own(ENGINE_TYPES.types, record.engine.type) ? ENGINE_TYPES.types[record.engine.type] : undefined, partInBook("engines", record.engine.type, probe)],
    ["armor", own(ARMOR.types, record.armor.type) ? ARMOR.types[record.armor.type] : undefined, partInBook("armor", record.armor.type, probe)],
  ];
  for (const [label, part, listed] of parts) {
    if (!part) continue;
    if (!listed) add(`${part.name} ${label}`);
    else if (lendingEnds && part.techBase === "inner-sphere") add(`${part.name} ${label}`, "No Inner Sphere technology for a Clan vehicle.");
  }

  // The equipment: what the edition does not list, what its book keeps from vehicles, and what a Clan vehicle may no longer borrow.
  for (const mount of record.mounts) {
    if (mount.equipmentId === null) continue;
    const row = catalog.byId(mount.equipmentId);
    if (!row) continue;
    const theirs = catalog.rowFor(row.id, targetEditionId) ?? row;
    if (!rowOffered(row, targetEditionId)) {
      add(row.name, row.onlyEditions !== undefined && !onlyEditionsAllow(row.onlyEditions, targetEditionId) ? `Only ${row.onlyEditions.map(targetName).join(" or ")} prints it.` : undefined);
    } else if (!mountableOn(theirs, "vehicle")) {
      add(row.name, `${name} does not put it on a vehicle.`);
    } else if (lendingEnds && row.techBase === "inner-sphere") {
      add(row.name, "No Inner Sphere equipment for a Clan vehicle.");
    }
  }
  return out;
}

/** The lowest level of the target's ladder that takes everything the vehicle carries: its motive type, engine, armor and items. The last level where none does. */
export function vehicleLowestLevel(record: VehicleRecord, catalog: Catalog): RulesLevel {
  return lowestLevelFor(record, catalog);
}
function lowestLevelFor(record: VehicleRecord, catalog: Catalog): RulesLevel {
  const ladder = rulesetOf(record.editionId).levels;
  const motive = motiveOf(record.motive);
  for (const level of ladder) {
    const trial: VehicleRecord = { ...record, rulesLevel: level };
    if (motive !== undefined && !levelAtLeast(level, motive.level)) continue;
    if (!enginePossible(trial.engine.type, trial) || !armorPossible(trial.armor.type, trial)) continue;
    const fits = trial.mounts.every((m) => {
      const row = rowOf(m, trial, catalog);
      return row === undefined || equipmentOffered(row, trial, catalog);
    });
    if (fits) return level;
  }
  return ladder[ladder.length - 1] ?? "standard";
}

/** A copy of the vehicle under another edition, with a new id and "(copy)" after its model; no part or item is removed. `lacks` names everything the target does not have or the copy leaves off. */
export function copyVehicleToEdition(record: VehicleRecord, targetEditionId: string, catalog: Catalog): VehicleCopy {
  const copy: VehicleRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  unclaim(copy);
  fitToEdition(copy);
  // An edition that asks for levels gets the lowest that takes everything the copy carries (the source's own where the source asked for levels too).
  if (asksLevels(rulesetOf(targetEditionId)) && (levelReread(rulesetOf(record.editionId), rulesetOf(targetEditionId)) || copy.rulesLevel === undefined)) copy.rulesLevel = lowestLevelFor(copy, catalog);
  return { record: copy, lacks: [...vehicleLacks(record, targetEditionId, catalog), ...yearLack(copy, targetEditionId)] };
}

/** The same for an OmniVehicle chassis: the whole chassis with every configuration, as Duplicate copies it. `lacks` is what the base or any configuration lacks, each once. */
export function copyVehicleChassisToEdition(chassis: VehicleChassis, targetEditionId: string, catalog: Catalog): VehicleChassisCopy {
  const { chassis: copy, lacks } = copyChassisToEdition(vehicleOmni, chassis, targetEditionId, catalog);
  if (asksLevels(rulesetOf(targetEditionId))) {
    const reread = levelReread(rulesetOf(chassis.editionId), rulesetOf(targetEditionId));
    if (reread || copy.rulesLevel === undefined) {
      const levels = [BASE, ...copy.configurations.map((c) => c.id)].flatMap((id) => {
        const resolved = vehicleOmni.resolve(copy, id);
        return resolved === undefined ? [] : [lowestLevelFor(resolved, catalog)];
      });
      copy.rulesLevel = levels.reduce((a, b) => (levelAtLeast(a, b) ? a : b), levels[0] ?? "standard");
    }
    if (reread) for (const configuration of copy.configurations) delete configuration.rulesLevel;
  }
  for (const lack of yearLack(copy, targetEditionId)) lacks.push(lack);
  return { chassis: copy, lacks };
}
