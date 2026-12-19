// Pleiades Mechworks' designs as units of the two current Classic editions (data/pleiades-designs.ts). The record is the
// sheet's: a standard biped (or the vehicle's own hull) with the printed armor, engine, heat sinks and mounts, at Fan-made
// level and never OFFICIAL, its source the post at page 1. The structure's and armor's critical slots are laid into what the
// sheet's items leave free, as BattleTechnology's designs do.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { layout } from "./mech";
import { defaultFixedMounts, resolveConfiguration, splitRecord } from "./omni";
import type { OmniChassis } from "./omni";
import { setPartType } from "./part-mounts";
import { unmarkOfficial } from "./official";
import { withSparePack } from "./power-packs";
import { mountIds, placedMounts, readyMadeMech } from "./ready-made-mech";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { offersPleiadesDesigns, pleiadesChassisId, pleiadesConfigurationId, pleiadesConfigurationsOf, pleiadesDesignId, pleiadesPacksOf, pleiadesSpecOf } from "../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../data/pleiades-designs";

/** A sheet's 'Mech. A reverse OmniMech's carries the pack of each of its other sheets on the shelf, the list in the same order whichever is installed. */
const mechRecord = (spec: PleiadesMechSpec, editionId: string, catalog: Catalog): MechRecord => {
  const own = sheetRecord(spec, editionId, catalog);
  const sheets = pleiadesPacksOf(spec);
  if (sheets === undefined) return own;
  return sheets.reduce<MechRecord>(
    (made, sheet) => (sheet === spec ? { ...made, powerPacks: [...(made.powerPacks ?? []), { id: sheet.model.toLowerCase(), name: sheet.pack ?? sheet.model }] } : withSparePack(made, sheet.pack ?? sheet.model, sheetRecord(sheet, editionId, catalog), sheet.model.toLowerCase())),
    own,
  );
};

/** The cells a sheet's split items fill, both parts of each, so the builder places nothing there. */
const reservedBySplits = (spec: PleiadesMechSpec, editionId: string, catalog: Catalog) =>
  (spec.splits ?? []).flatMap(([equipmentId, location, slot, second, secondSlot, slots]) => {
    const total = Number((catalog.rowFor(equipmentId, editionId) ?? catalog.byId(equipmentId))?.slots ?? slots);
    return [[location, slot, total - slots] as const, [second, secondSlot, slots] as const];
  });

const sheetRecord = (spec: PleiadesMechSpec, editionId: string, catalog: Catalog): MechRecord => {
  const clan = spec.techBase === "mixed" || spec.techBase === "clan";
  const sinks = spec.heatSinkType === "double-clan" ? "double-heat-sink-clan" : spec.heatSinkType === "double" ? "double-heat-sink-is" : "heat-sink-is";
  // Where the sheet places the sinks and jets, they are items like any other and the builder has none left to place.
  const placed = (id: string, places: PleiadesMechSpec["sinksAt"]) => (places ?? []).map(([location, count]) => [id, location, count] as const);
  const items = [...spec.mounts, ...placed(spec.techBase === "clan" ? "jump-jet-clan" : "jump-jet-is", spec.jetsAt), ...placed(sinks, spec.sinksAt)];
  const arms = spec.arms === undefined ? {} : { arms: structuredClone(spec.arms) as NonNullable<MechRecord["arms"]> };
  const record = readyMadeMech({
    id: pleiadesDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    techBase: spec.techBase ?? "inner-sphere",
    tons: spec.tons,
    engine: { type: spec.engineType ?? "standard", rating: spec.engine },
    heatSinks: { type: spec.heatSinkType ?? "single", count: spec.heatSinks },
    ...(spec.structure === undefined ? {} : { structure: spec.structure }),
    ...(spec.armorType === undefined ? {} : { armorType: spec.armorType }),
    ...arms,
    armor: spec.armor,
    ...(spec.configuration === undefined ? {} : { configuration: spec.configuration }),
    mounts: placedMounts({
      model: spec.model === "" ? spec.chassis : spec.model, editionId, catalog, items, jump: spec.jetsAt === undefined ? spec.jump : 0,
      ...(spec.techBase === "clan" ? { jetId: "jump-jet-clan" } : {}), heatSinks: spec.sinksAt === undefined ? spec.heatSinks : 0, engine: spec.engine, sinkId: sinks,
      sideEngine: spec.engineType === "xl" ? 3 : spec.engineType === "xl-clan" ? 2 : 0, ...arms,
      ...(spec.cells === undefined ? {} : { cells: spec.cells }),
      ...(spec.overflow === undefined ? {} : { overflow: spec.overflow }),
      ...(spec.splits === undefined ? {} : { split: spec.splits.map(([equipmentId]) => equipmentId) }),
      ...(spec.configuration === "quad" ? { quad: true as const } : {}),
      ...(spec.splits === undefined ? {} : { reserve: reservedBySplits(spec, editionId, catalog) }),
    }),
    cite: { book: spec.book, page: 1 },
    official: { book: spec.book, page: 1 },
    cost: spec.cost,
  });
  // A homebrew design is never OFFICIAL: take off the mark the shared builder puts on, keep its source line and price.
  unmarkOfficial(record);
  record.rulesLevel = spec.rulesLevel ?? "fan-made";
  record.year = spec.year;
  if (spec.myomer !== undefined) record.chassis.myomer = spec.myomer;
  if (spec.cockpit !== undefined) record.chassis.cockpit = spec.cockpit;
  if (spec.unitType !== undefined) record.unitType = spec.unitType;
  if (spec.overview !== undefined) record.notes = { ...record.notes, overview: spec.overview };
  // A mixed-tech record carries each Clan row at the Clan tech base.
  if (clan) {
    for (const mount of record.mounts) {
      const row = mount.equipmentId ? (catalog.rowFor(mount.equipmentId, editionId) ?? catalog.byId(mount.equipmentId)) : undefined;
      if (row?.techBase === "clan") mount.techBase = "clan";
    }
  }
  // Slots the sheet prints where the builder's own placement would put them elsewhere (the hatchet's four cells, the improved jump jets).
  const used = new Set<string>();
  for (const [equipmentId, location, slot] of spec.printedSlots ?? []) {
    const mount = record.mounts.find((one) => one.equipmentId === equipmentId && !used.has(one.id));
    if (mount === undefined) continue;
    used.add(mount.id);
    mount.location = location;
    mount.slot = slot;
  }
  // An item laid over two locations: its first part where the sheet starts it, the rest in the next location.
  for (const [equipmentId, location, slot, second, secondSlot, slots] of spec.splits ?? []) {
    const mount = record.mounts.find((one) => one.equipmentId === equipmentId && !used.has(one.id));
    if (mount === undefined) continue;
    used.add(mount.id);
    mount.location = location;
    mount.slot = slot;
    mount.split = { location: second, slot: secondSlot, slots };
  }
  // The structure's and the armor's slots go into what the sheet's items leave free; what finds no slot stays unplaced.
  for (const [part, type, at] of [["structure", spec.structure, spec.structureAt], ["armor", spec.armorType, spec.armorAt]] as const) {
    if (type === undefined) continue;
    setPartType(record, part, type);
    const printed = (at ?? []).flatMap(([location, count]) => Array.from({ length: count }, () => location));
    for (const mount of record.mounts.filter((one) => one.part === part)) {
      const { slots } = layout(record, catalog.factsOf);
      const here = printed.shift();
      for (const [location, cells] of Object.entries(slots) as [NonNullable<MechRecord["mounts"][number]["location"]>, { kind: string }[]][]) {
        if (here !== undefined && location !== here) continue;
        const free = cells.findIndex((cell) => cell.kind === "empty");
        if (free < 0) continue;
        mount.location = location;
        mount.slot = free;
        break;
      }
    }
  }
  return record;
};

const vehicleRecord = (spec: PleiadesVehicleSpec, editionId: string, catalog: Catalog): VehicleRecord => {
  const record = newVehicleRecord({
    id: pleiadesDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    motive: spec.motive,
    techBase: "inner-sphere",
    tons: spec.tons,
    cruise: spec.cruise,
    rulesLevel: "fan-made",
    ...(spec.year === undefined ? {} : { year: spec.year }),
  });
  record.engine = { type: spec.engine };
  record.turret = spec.turret;
  record.armor = { type: spec.armorType ?? "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { count: spec.heatSinks };
  const idOf = mountIds();
  record.mounts = spec.mounts.map(([equipmentId, location, tons]) => ({
    id: idOf(equipmentId),
    equipmentId,
    name: catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId,
    location,
    ...(tons === undefined ? {} : { amount: tons }),
  }));
  return record;
};

/** Any homebrew design kept in a Pleiades-style spec (Pleiades Mechworks' own, Sampson Mechanized Industries') as a unit of `editionId`. */
export const homebrewRecordOf = (spec: PleiadesMechSpec | PleiadesVehicleSpec, editionId: string, catalog: Catalog): MechRecord | VehicleRecord =>
  spec.family === "vehicle" ? vehicleRecord(spec, editionId, catalog) : mechRecord(spec, editionId, catalog);

/** An OmniMech's chassis: the base is what its first sheet fixes, and each sheet's other items are the pods of one configuration. */
const omniChassis = (specs: readonly PleiadesMechSpec[], editionId: string, catalog: Catalog): OmniChassis => {
  const made = specs.map((spec) => {
    const record = mechRecord(spec, editionId, catalog);
    const chassis = splitRecord(record, defaultFixedMounts(record, catalog), () => pleiadesConfigurationId(spec));
    for (const configuration of chassis.configurations) {
      configuration.code = spec.model;
      delete configuration.name;
      configuration.year = spec.year;
      configuration.notes = structuredClone(record.notes);
      if (record.source !== undefined) configuration.source = structuredClone(record.source);
    }
    return { spec, chassis };
  });
  const first = made[0];
  if (first === undefined) throw new Error("an OmniMech with no configuration");
  return {
    ...first.chassis,
    id: pleiadesChassisId(first.spec),
    // The base has the post as its source too, but no price: a sheet's price is one configuration's.
    source: { kind: "book", cite: { book: first.spec.book, page: 1 }, values: {} },
    configurations: made.flatMap(({ chassis }) => chassis.configurations),
  };
};

/** The OmniMech a design id names (its chassis or one of its configurations), with the configuration to show; undefined for any other design. */
export function pleiadesOmniOf(designId: string, editionId: string, catalog: Catalog): { chassis: OmniChassis; configurationId: string } | undefined {
  const spec = pleiadesSpecOf(designId);
  const specs = spec === undefined ? undefined : pleiadesConfigurationsOf(spec);
  if (spec?.family !== "mech" || specs === undefined) return undefined;
  return { chassis: omniChassis(specs, editionId, catalog), configurationId: pleiadesConfigurationId(spec) };
}

/** One of Pleiades Mechworks' designs as a unit of `editionId`, found by its design id; a configuration of an OmniMech is resolved on its chassis. */
export function pleiadesDesignOf(designId: string, editionId: string, catalog: Catalog): MechRecord | VehicleRecord {
  const spec = pleiadesSpecOf(designId);
  if (spec === undefined) throw new Error(`${designId}: not one of Pleiades Mechworks' designs`);
  if (!offersPleiadesDesigns(editionId)) throw new Error(`${designId}: ${editionId} does not offer Pleiades Mechworks' designs`);
  const omni = pleiadesOmniOf(designId, editionId, catalog);
  const configuration = omni && resolveConfiguration(omni.chassis, omni.configurationId);
  if (configuration !== undefined) return configuration;
  return spec.family === "vehicle" ? vehicleRecord(spec, editionId, catalog) : mechRecord(spec, editionId, catalog);
}
