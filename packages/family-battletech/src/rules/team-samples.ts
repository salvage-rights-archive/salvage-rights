// The Salvage Rights Archive Team's transformable samples as Classic records (data/team-samples.ts), and as converted
// Alpha Strike cards. The records carry the figures the Fan TROs page prints, are Fan-made level and never OFFICIAL.
import type { Catalog } from "./catalog";
import type { MechRecord, Mount } from "./mech";
import { placedMounts, readyMadeMech } from "./ready-made-mech";
import type { PlacedItem } from "./ready-made-mech";
import { unmarkOfficial } from "./official";
import { newAeroRecord } from "./aero";
import { aeroFiguresEdition } from "../data/aero";
import type { AeroRecord } from "./aero";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { conversionDraft } from "./as-convert";
import { convertClassicMech, convertClassicVehicle } from "./as-convert-all";
import { aeroConversionDraft, convertAero } from "./as-convert-aero";
import type { AsUnit } from "./as-unit";
import { CURRENT_EDITIONS, DEFAULT_EDITION } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { TEAM_SAMPLE_BOOK, TEAM_SAMPLE_CREDIT, offersTeamSample, teamSampleSpecOf } from "../data/team-samples";
import { AS_CONVERSION_GENERAL, TANDEM_ROTOR_RULE, THIN_AIR_RULE, TRANSFORMABLE_CLASSES, transformableClassOf, transformableModeOf } from "../data/as-conversion";
import { hasConversionGear } from "./as-convert-transformable";
import type { TeamAeroSpec, TeamMechSpec, TeamSampleBase, TeamSampleSpec, TeamVehicleSpec } from "../data/team-samples";

export type TeamSampleRecord = MechRecord | VehicleRecord | AeroRecord;

/** Older books name no years or eras, so a record built under them carries no year. */
const sampleYear = (spec: TeamSampleBase, editionId: string): number | null => (rulesetOf(editionId).dated ? spec.year : null);

const rowName = (catalog: Catalog, equipmentId: string, editionId: string): string => catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId;

/** 'Mech placement at the first slots the sheet prints: the superheavy and tripod samples place every item
 * around their fixed engine, gyro, cockpit and actuators. */
function locatedMechMounts(spec: TeamMechSpec, editionId: string, catalog: Catalog): Mount[] {
  const mounts: Mount[] = [];
  let seq = 0;
  for (const [equipmentId, location, count = 1, rear, amount, first] of spec.mounts) {
    if (first === undefined) throw new Error(`${spec.id}: ${equipmentId} has no slot`);
    const row = catalog.rowFor(equipmentId, editionId) ?? catalog.byId(equipmentId);
    const step = typeof row?.slots === "string" ? Math.max(1, Math.ceil(amount ?? 1)) : Math.max(1, Number(row?.slots ?? 1) || 1);
    for (let i = 0; i < count; i++) {
      seq += 1;
      // A tripod vehicle's conversion gear is one item in one slot of each of the three legs.
      const mount: Mount = {
        id: `team-${String(seq)}`,
        equipmentId,
        name: rowName(catalog, equipmentId, editionId),
        techBase: "inner-sphere",
        location: location as Mount["location"],
        slot: first + i * step,
        ...(rear === true ? { rear: true as const } : {}),
        ...(amount === undefined ? {} : { amount }),
      };
      if (equipmentId === "conversion-gear-is" && spec.configuration === "tripod") {
        mount.split = { location: "RL", slot: first, slots: 1 };
        mount.spread = [{ location: "CL", slot: first, slots: 1 }];
      }
      mounts.push(mount);
    }
  }
  return mounts;
}

/** Heat sinks a sample places itself, so their weight sits where it balances the unit in flight. */
const placedSinks = (spec: TeamMechSpec): number => spec.mounts.reduce((n, [id, , count = 1]) => n + (id === "heat-sink-is" ? count : 0), 0);

function mechRecord(spec: TeamMechSpec, editionId: string, catalog: Catalog): MechRecord {
  const record = readyMadeMech({
    id: spec.id,
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    configuration: spec.configuration ?? "biped",
    engine: { type: spec.engineType ?? "standard", rating: spec.engine },
    heatSinks: { type: spec.heatSinkType ?? "single", count: spec.heatSinks },
    armor: spec.armor,
    mounts: spec.id === "team-ravelin-rvl-1-mech" || spec.id === "team-glacis-glc-1-mech"
      ? placedMounts({ model: spec.model, editionId, catalog, items: spec.mounts.map(([id, location, count, rear, amount]) => [id, location, count, rear, amount] as PlacedItem), jump: spec.jump, heatSinks: spec.heatSinks - placedSinks(spec), engine: spec.engine, sideEngine: spec.engineType === "xl" ? 3 : 0 })
      : locatedMechMounts(spec, editionId, catalog),
    cite: { book: TEAM_SAMPLE_BOOK, page: 1 },
    official: { book: TEAM_SAMPLE_BOOK, page: 1 },
  });
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  record.year = sampleYear(spec, editionId);
  if (spec.armorType !== undefined) record.chassis.armorType = spec.armorType;
  if (spec.gyro !== undefined) record.chassis.gyro = spec.gyro;
  if (spec.cockpit !== undefined) record.chassis.cockpit = spec.cockpit;
  if (spec.paperDoll !== undefined) record.paperDoll = spec.paperDoll;
  record.notes = {
    ...record.notes,
    overview: spec.mode === "" ? TEAM_SAMPLE_CREDIT : `${spec.mode}. ${TEAM_SAMPLE_CREDIT}`,
    ...(spec.sheetNote === undefined ? {} : { notes: spec.sheetNote }),
  };
  return record;
}

function vehicleRecord(spec: TeamVehicleSpec, editionId: string, catalog: Catalog): VehicleRecord {
  const record = newVehicleRecord({
    id: spec.id,
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    motive: spec.motive,
    techBase: "inner-sphere",
    tons: spec.tons,
    cruise: spec.cruise,
    year: sampleYear(spec, editionId),
    rulesLevel: "fan-made",
  });
  if (spec.modeSheetOf !== undefined) record.modeSheetOf = spec.modeSheetOf;
  record.engine = { type: spec.engine, ...(spec.engineRating === undefined ? {} : { rating: spec.engineRating }) };
  record.turret = spec.turret;
  if (spec.armorTons > 0) record.armor = { type: spec.armorType ?? "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { count: spec.heatSinks ?? 10 };
  if (spec.crew !== undefined) record.crew = spec.crew;
  record.mounts = spec.mounts.map(([equipmentId, location, amount], i) => ({
    id: `team-v${String(i + 1)}`,
    equipmentId,
    name: rowName(catalog, equipmentId, editionId),
    location,
    ...(amount === undefined ? {} : { amount }),
  }));
  // The older engine table rounds the Gabion's 320 XL engine to 17 tons, half a ton less than the current table. The older
  // record carries that half ton as cargo, so the sample still weighs its full 80 tons under the older book's exact-weight rule.
  if (spec.id === "team-gabion-gbn-2s" && !CURRENT_EDITIONS.includes(editionId)) {
    record.mounts.push({ id: "team-v-cargo", equipmentId: "cargo-standard-is", name: rowName(catalog, "cargo-standard-is", editionId), location: "body", amount: 0.5 });
  }
  record.notes = {
    ...record.notes,
    overview: spec.mode === "" ? TEAM_SAMPLE_CREDIT : `${spec.mode}. ${TEAM_SAMPLE_CREDIT}`,
    ...(spec.sheetNote === undefined ? {} : { notes: spec.sheetNote }),
  };
  return record;
}

function aeroRecord(spec: TeamAeroSpec, editionId: string, catalog: Catalog): AeroRecord {
  const record = newAeroRecord({
    id: spec.id,
    chassis: spec.chassis,
    model: spec.model,
    unitType: spec.unitType,
    ...(spec.shape === undefined ? {} : { shape: spec.shape }),
    use: spec.use,
    techBase: "inner-sphere",
    year: sampleYear(spec, aeroFiguresEdition(editionId)),
    rulesLevel: "fan-made",
    tons: spec.tons,
    safeThrust: spec.safeThrust,
  }, editionId);
  if (spec.modeSheetOf !== undefined) record.modeSheetOf = spec.modeSheetOf;
  record.si = spec.si;
  record.fuelTons = spec.fuelTons;
  record.armor = { type: "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { type: "single", count: spec.heatSinks ?? 10 };
  record.crew = spec.crew ?? 3;
  if (spec.bays !== undefined) record.bays = spec.bays.map((bay) => ({ ...bay }));
  if (spec.quarters !== undefined) record.quarters = { ...spec.quarters };
  record.mounts = spec.mounts.map(([arc, equipmentId, amount], i) => ({
    id: `team-a${String(i + 1)}`,
    equipmentId,
    name: rowName(catalog, equipmentId, editionId),
    arc,
    ...(amount === undefined ? {} : { amount }),
  }));
  record.notes = {
    ...record.notes,
    overview: spec.mode === "" ? TEAM_SAMPLE_CREDIT : `${spec.mode}. ${TEAM_SAMPLE_CREDIT}`,
    ...(spec.sheetNote === undefined ? {} : { notes: spec.sheetNote }),
  };
  return record;
}

function build(spec: TeamSampleSpec, editionId: string, catalog: Catalog): TeamSampleRecord {
  if (spec.family === "mech") return mechRecord(spec, editionId, catalog);
  if (spec.family === "vehicle") return vehicleRecord(spec, editionId, catalog);
  return aeroRecord(spec, aeroFiguresEdition(editionId), catalog);
}

/** One of the team's transformable samples as a Classic record of `editionId`, found by its id. */
export function teamSampleRecordOf(id: string, editionId: string, catalog: Catalog): TeamSampleRecord {
  const spec = teamSampleSpecOf(id);
  if (spec === undefined) throw new Error(`${id}: not one of the Salvage Rights Archive Team's samples`);
  if (!offersTeamSample(id, editionId)) throw new Error(`${id}: ${editionId} does not offer ${spec.name}`);
  return build(spec, editionId, catalog);
}

/** One of the team's samples as a converted Alpha Strike card draft, for the unit page (never saved until Save). */
export function teamSampleCardOf(id: string, catalog: Catalog, editionId: string = DEFAULT_EDITION): AsUnit {
  const spec = teamSampleSpecOf(id);
  if (spec === undefined) throw new Error(`${id}: not one of the Salvage Rights Archive Team's samples`);
  const record = build(spec, editionId, catalog);
  const now = new Date().toISOString();
  const draft = spec.family === "aero"
    ? aeroConversionDraft(record as AeroRecord, convertAero(record as AeroRecord, catalog), spec.id, now)
    : spec.family === "vehicle"
      ? conversionDraft(record as VehicleRecord, convertClassicVehicle(record as VehicleRecord, catalog), spec.id, now)
      : conversionDraft(record as MechRecord, convertClassicMech(record as MechRecord, catalog), spec.id, now);
  const gear = hasConversionGear(record);
  const mode = transformableModeOf(spec.unitId, spec.mode);
  const classId = transformableClassOf(spec.unitId);
  const classRule = classId === undefined ? undefined : TRANSFORMABLE_CLASSES[classId];
  // Every card that can fly on rotors carries the thin-air house rule: a VTOL, or a VTOLAM's 'Mech mode.
  const flies = (spec.family === "vehicle" && spec.motive === "vtol") || classId === "vtolam";
  const tandem = record.mounts.some((mount) => mount.equipmentId === "tandem-rotor-is");
  const note = [
    mode === "" ? "" : `${mode}.`,
    "Fan-made Salvage Rights Archive Team sample (UNOFFICIAL).",
    spec.inspiredBy?.text ?? "",
    classRule === undefined ? "" : `${classRule.name} rule: ${classRule.summary}`,
    gear ? AS_CONVERSION_GENERAL : "",
    flies ? `${THIN_AIR_RULE.name}: ${THIN_AIR_RULE.summary}` : "",
    tandem ? `${TANDEM_ROTOR_RULE.name}: ${TANDEM_ROTOR_RULE.summary}` : "",
  ].filter((part) => part !== "").join(" ");
  return {
    ...draft,
    ...(mode === "" ? {} : { mode }),
    rulesLevel: "fan-made",
    notes: draft.notes === undefined || draft.notes === "" ? note : `${draft.notes} ${note}`,
  };
}
