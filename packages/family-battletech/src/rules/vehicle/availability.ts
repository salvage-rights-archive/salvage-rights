// What a vehicle's rules level, tech base, year and era offer it: the motive types, engines, armor and equipment. The Classic pieces do the
// work (rules/availability.ts and rules/levels.ts); a vehicle only says which unit type it is. Hide, do not mark: what the record does not
// reach is not listed, and a record already using one keeps it listed (the rules check reports it).
import { ARMOR, ENGINE_TYPES } from "../../data/chassis";
import type { RulesLevel } from "../../data/chassis";
import { MOTIVES, VEHICLE_ARMOR, VEHICLE_ENGINES } from "../../data/vehicle";
import type { MotiveRow } from "../../data/vehicle";
import { equipmentAvailable, partAvailable, partPhase, datedLabel, vehiclePart } from "../availability";
import type { Catalog, EquipmentRow } from "../catalog";
import { mountableOn } from "../catalog";
import { DEFAULT_LEVEL, levelAtLeast } from "../levels";
import { partPrototype, partSpans } from "../time";
import { own } from "../walk";
import type { MechRecord } from "../mech";
import { familyOffered, reachesListed, rulesetOf } from "../../data/rulesets";
import { vehicleRulesOf } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

/** A vehicle as the Classic availability functions read a record: the fields they look at, standing in for a BattleMech. */
export type Subject = Pick<MechRecord, "techBase" | "year" | "era" | "rulesLevel" | "unitType"> & { editionId: string };
export const subjectOf = (record: Pick<VehicleRecord, "techBase" | "year" | "era" | "rulesLevel" | "editionId">): Subject => ({
  techBase: record.techBase,
  year: record.year,
  era: record.era,
  rulesLevel: record.rulesLevel,
  unitType: "mech",
  editionId: record.editionId,
});

const level = (record: Pick<VehicleRecord, "rulesLevel">) => record.rulesLevel ?? DEFAULT_LEVEL;

/** The motive types the new-unit form offers under an edition: its own Vehicle Table's where the book prints one, else the motive types at or below the level. */
export function vehicleMotivesFor(editionId: string, rulesLevel: RulesLevel | undefined): MotiveRow[] {
  const ruleset = rulesetOf(editionId);
  return MOTIVES.filter((motive) => familyOffered(editionId, "vehicle") && (ruleset.rules?.vehicle ? ruleset.rules.vehicle.motives.includes(motive.id) : levelAtLeast(rulesLevel ?? DEFAULT_LEVEL, motive.level)));
}

/** An equipment row a vehicle may be offered: printed for vehicles, and at the record's level, tech base and time. `everything` lifts the tech base and time. */
export function equipmentOffered(row: EquipmentRow, record: VehicleRecord, catalog: Catalog, everything = false): boolean {
  // The row as the record's edition sees it: a book may give a row to vehicles, or keep it from them (data/equipment/master-rules.ts).
  // A munition choice is asked about as a copy with its choice mark taken off (`asEquipment`, rules/munitions.ts); the edition's own row of it still carries the mark, so the copy stands.
  const edition = catalog.rowFor(row.id, record.editionId);
  if (!mountableOn(edition === undefined || edition.choiceFor !== undefined ? row : edition, "vehicle")) return false;
  // The row as a BattleMech's: the unit check is ours (above); the rest is the one rule for every unit.
  return equipmentAvailable({ ...row, units: ["mech"] }, subjectOf(record), catalog, everything);
}

/** Whether the record's edition lets a vehicle have the part: always, unless its book lists the vehicle parts (`EditionVehicleRules`: motive types, engines, armor). */
export const partInBook = (list: "motives" | "engines" | "armor", key: string, record: Pick<VehicleRecord, "editionId"> & Partial<Pick<VehicleRecord, "rulesLevel">>): boolean => {
  const book = vehicleRulesOf(record);
  if (book === undefined || book[list].includes(key)) return true;
  // The engines and armor of the Combined Tables of Maximum Tech (pp. 58, 75), from Level Three on: a record below that level has the book's own parts, and one already using a part keeps it visible (the check says its level).
  const l3 = book.levelThree;
  const named = list === "engines" ? Object.keys(l3?.engines ?? {}) : list === "armor" ? (l3?.armor ?? []) : [];
  return named.includes(key) && reachesPart(list === "engines" ? "engine" : "armor", key, { editionId: record.editionId, rulesLevel: record.rulesLevel });
};

/** Whether the record's level reaches the book list that holds an engine or armor type of Maximum Tech (Level Three); always for the book's own parts. */
const reachesPart = (kind: "engine" | "armor", key: string, record: Pick<VehicleRecord, "editionId"> & Partial<Pick<VehicleRecord, "rulesLevel">>): boolean => reachesListed("part", `${kind}:${kind === "engine" ? (vehicleRulesOf(record)?.levelThree?.engines[key]?.listedAs ?? key) : key}`, rulesetOf(record.editionId), record.rulesLevel);

/** Whether the engine is one a vehicle may have in some book of the edition: a vehicle engine of the tables, or one of Maximum Tech's Combined Engines Table. */
export const engineKnown = (key: string, record: Pick<VehicleRecord, "editionId">): boolean => VEHICLE_ENGINES.some((e) => e.id === key) || Object.hasOwn(vehicleRulesOf(record)?.levelThree?.engines ?? {}, key);

/** A part in the vehicle's tables: an ICE engine has no dates (TechManual p. 101 allows it to every vehicle), the rest follow the Classic part rules. */
export function enginePossible(key: string, record: VehicleRecord, everything = false): boolean {
  if (!engineKnown(key, record) || !partInBook("engines", key, record)) return false;
  // The large internal combustion engine has no part of its own in the edition list: it is offered where the large engine is (Maximum Tech p. 58, the same table).
  return key === "ice" || partAvailable("engine", vehicleRulesOf(record)?.levelThree?.engines[key]?.listedAs ?? key, subjectOf(record), everything, "vehicle");
}
export function armorPossible(key: string, record: VehicleRecord, everything = false): boolean {
  if (!VEHICLE_ARMOR.some((a) => a.id === key) || !partInBook("armor", key, record)) return false;
  return partAvailable("armor", key, subjectOf(record), everything, "vehicle");
}

/** What a part's choice reads: its name, with its dates where the edition dates its parts (Master Rules, Revised prints none). */
const partLabel = (record: VehicleRecord, name: string, dated: () => string): string => (rulesetOf(record.editionId).dated ? dated() : name);

/** Select options: the engines the record may use, and its own even when it may not. */
export function engineChoices(record: VehicleRecord): [string, string][] {
  const ids = [...VEHICLE_ENGINES.map((e) => e.id), ...Object.keys(vehicleRulesOf(record)?.levelThree?.engines ?? {})];
  return ids.flatMap((id): [string, string][] => {
    const table = own(ENGINE_TYPES.types, id) ? ENGINE_TYPES.types[id] : undefined;
    const row = table === undefined ? undefined : vehiclePart(table);
    if (!row || !(enginePossible(id, record) || id === record.engine.type)) return [];
    const phase = id === "ice" ? "production" : partPhase(row, record);
    return [[id, id === "ice" ? row.name : partLabel(record, row.name, () => datedLabel(row.name, partPrototype(row, record.techBase), partSpans(row, record.techBase)?.[0]?.from, phase))]];
  });
}
export function armorChoices(record: VehicleRecord): [string, string][] {
  return VEHICLE_ARMOR.flatMap(({ id }): [string, string][] => {
    const row = own(ARMOR.types, id) ? ARMOR.types[id] : undefined;
    if (!row || !(armorPossible(id, record) || id === record.armor.type)) return [];
    return [[id, partLabel(record, row.name, () => datedLabel(row.name, partPrototype(row, record.techBase), partSpans(row, record.techBase)?.[0]?.from, partPhase(row, record)))]];
  });
}

/** The motive types the record's rules level offers, and its own; an edition with its own Vehicle Table offers the types on it (and no level asks anything). */
export function motiveChoices(record: Pick<VehicleRecord, "rulesLevel" | "motive"> & Partial<Pick<VehicleRecord, "editionId">>): [string, string][] {
  const book = record.editionId === undefined ? undefined : vehicleRulesOf({ editionId: record.editionId });
  return MOTIVES.filter((m) => m.id === record.motive || (book ? book.motives.includes(m.id) : levelAtLeast(level(record), m.level))).map((m): [string, string] => [m.id, m.label]);
}
