// BattleTechnology's designs as units of an edition (data/battletechnology-designs.ts): an ordinary standard biped whose slots are the app's own
// (`placedMounts`), or a combat vehicle laid out as its stat block prints it, in the edition the player asks for. In a FASA-era book the unit is OFFICIAL as
// printed, naming the issue and its page (owner ruling 2026-12-11: the licensed magazine is canon there); in a later book it is a Licensed non-canon design
// with no OFFICIAL mark. The magazine prints no price and no year of manufacture, so the unit has no price and, in an undated book, no year.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { markOfficial, unmarkOfficial } from "./official";
import { mountIds, placedMounts, readyMadeMech } from "./ready-made-mech";
import { markVehicleOfficial } from "./vehicle/checks";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { rulesetOf } from "../data/rulesets";
import { MAGAZINE_DESIGNS, issueInUniverseYear, issueYear, magazineDesignId, magazineEditionsOf } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { battletechnologyBook } from "../data/battletechnology-books";

/** Apocryphal where the edition's book was printed after FASA's licence ended: Licensed non-canon, never OFFICIAL. */
const isApocryphalIn = (spec: { issue: string }, editionId: string): boolean => !magazineEditionsOf(issueYear(spec.issue)).canon.includes(editionId);

const mechRecord = (spec: MagazineMechSpec, editionId: string, catalog: Catalog): MechRecord => {
  const book = battletechnologyBook(spec.issue);
  const record = readyMadeMech({
    id: magazineDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    ...(spec.configuration === undefined ? {} : { configuration: spec.configuration }),
    tons: spec.tons,
    engine: { type: "standard", rating: spec.engine },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor,
    mounts: placedMounts({ model: spec.model, editionId, catalog, items: spec.mounts, jump: 0, heatSinks: spec.heatSinks, engine: spec.engine }),
    cite: { book, page: spec.page },
    official: { book, page: spec.page },
  });
  // What the sheet lists but gives no slot for stays on the record as a mount with no slot (the checks and the sheet show it as unplaced).
  const unplacedId = mountIds();
  for (const [equipmentId, location, count = 1, rear] of spec.unplaced ?? []) {
    for (let i = 0; i < count; i++) {
      record.mounts.push({
        id: `${unplacedId(equipmentId)}-unplaced`,
        equipmentId,
        name: catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId,
        techBase: "inner-sphere",
        location: location as MechRecord["mounts"][number]["location"],
        slot: null,
        ...(rear === true ? { rear: true as const } : {}),
      });
    }
  }
  // The mark names the design as it now stands, the unplaced mounts included.
  if (spec.unplaced !== undefined) markOfficial(record, book, spec.page);
  if (isApocryphalIn(spec, editionId)) {
    record.rulesLevel = "licensed-noncanon";
    unmarkOfficial(record);
    // A dated edition (the current books) asks a Licensed non-canon unit for a year: the masthead's, the date its stats are given as of.
    if (rulesetOf(editionId).dated) record.year = issueInUniverseYear(spec.issue);
  }
  return record;
};

/** A combat vehicle as the stat block prints it: the motive type, tonnage and cruising speed, the engine type, the armor of each facing and the items at their facings. The engine rating,
 * its weight, the controls, lift and structure are the rules' own, worked out from those (the sheet prints them too, and where they differ the design's slips say so). */
const vehicleRecord = (spec: MagazineVehicleSpec, editionId: string, catalog: Catalog): VehicleRecord => {
  const book = battletechnologyBook(spec.issue);
  const record = newVehicleRecord({
    id: magazineDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    motive: spec.motive,
    techBase: "inner-sphere",
    tons: spec.tons,
    cruise: spec.cruise,
    rulesLevel: "standard",
  });
  record.engine = { type: spec.engine };
  record.turret = spec.turret;
  record.armor = { type: "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { count: spec.heatSinks };
  const idOf = mountIds();
  record.mounts = spec.mounts.map(([equipmentId, location, tons]) => ({
    id: idOf(equipmentId),
    equipmentId,
    name: catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId,
    location,
    ...(tons === undefined ? {} : { amount: tons }),
  }));
  if (isApocryphalIn(spec, editionId)) {
    record.rulesLevel = "licensed-noncanon";
    if (rulesetOf(editionId).dated) record.year = issueInUniverseYear(spec.issue);
  } else markVehicleOfficial(record, book, spec.page);
  return record;
};

/** One of the magazine's designs, as a unit of `editionId`, found by the id the list offers. */
export function magazineDesignOf(designId: string, editionId: string, catalog: Catalog): MechRecord | VehicleRecord {
  const spec = MAGAZINE_DESIGNS.find((one) => magazineDesignId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the magazine's designs`);
  return spec.family === "vehicle" ? vehicleRecord(spec, editionId, catalog) : mechRecord(spec, editionId, catalog);
}
