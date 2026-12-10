// The Second Edition's ready-made units as records: the figures of data/second-edition-ready-made.ts laid out as units of this edition, each
// OFFICIAL as printed with its book and page named (owner ruling 15). Neither book prints a price, so no unit carries one; none is dated. A
// 'Mech is an ordinary standard biped (rules/ready-made-mech.ts) whose slots are the app's own (`placedMounts`); a vehicle is a combat vehicle
// of the motive type its sheet prints, with the sheet's turret and armor weights. A design whose printed figures do not add up keeps them and
// carries the slip on its list row (data/second-edition-ready-made.ts `slips`).
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { SECOND_EDITION_READY_MADE, readyMadeId } from "../data/second-edition-ready-made";
import type { MechSpec, SecondEditionSpec, VehicleSpec } from "../data/second-edition-ready-made";
import { mountIds, placedMounts, readyMadeMech } from "./ready-made-mech";
import { markVehicleOfficial } from "./vehicle/checks";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

export const READY_MADE_EDITION = "second-edition";

const mechRecord = (spec: MechSpec, catalog: Catalog): MechRecord =>
  readyMadeMech({
    id: readyMadeId(spec),
    editionId: READY_MADE_EDITION,
    chassis: spec.chassis,
    model: spec.model,
    techBase: "inner-sphere",
    tons: spec.tons,
    engine: { type: "standard", rating: spec.engine },
    heatSinks: { type: "single", count: spec.heatSinks },
    armor: spec.armor,
    mounts: placedMounts({ model: spec.model, editionId: READY_MADE_EDITION, catalog, items: spec.mounts, jump: spec.jump, heatSinks: spec.heatSinks, engine: spec.engine }),
    cite: { book: spec.book, page: spec.page },
    official: { book: spec.book, page: spec.page },
  });

const vehicleRecord = (spec: VehicleSpec, catalog: Catalog): VehicleRecord => {
  const record = newVehicleRecord({
    id: readyMadeId(spec),
    editionId: READY_MADE_EDITION,
    chassis: spec.name,
    model: "",
    motive: spec.motive as never,
    techBase: "inner-sphere",
    tons: spec.tons,
    cruise: spec.cruise,
    rulesLevel: "standard",
  });
  record.engine = { type: spec.engine };
  record.turret = spec.turretTons > 0;
  if (spec.turretTons > 0) record.turretTons = spec.turretTons;
  record.armor = { type: "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { count: spec.heatSinks };
  const idOf = mountIds();
  record.mounts = [];
  for (const [equipmentId, location, count = 1, tons] of spec.mounts) {
    const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
    for (let i = 0; i < count; i++) record.mounts.push({ id: idOf(equipmentId), equipmentId, name: row?.name ?? equipmentId, location, ...(tons === undefined ? {} : { amount: tons }) });
  }
  markVehicleOfficial(record, spec.book, spec.page);
  return record;
};

/** One design of the edition's list as the unit it is, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): MechRecord | VehicleRecord {
  const spec: SecondEditionSpec | undefined = SECOND_EDITION_READY_MADE.find((one) => readyMadeId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the edition's ready-made units`);
  return spec.family === "vehicle" ? vehicleRecord(spec, catalog) : mechRecord(spec, catalog);
}
