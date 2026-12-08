// The Rules of Warfare's and CityTech's ready-made units as records: the figures of data/rules-of-warfare-ready-made.ts laid out as units of
// this edition, each OFFICIAL as printed with its page named (owner ruling 15) and its findings still showing. A plain 'Mech is an ordinary
// standard biped; an OmniMech is a chassis whose base holds its fixed items and whose Prime holds its pods; a vehicle is a combat vehicle of
// the motive type its sheet prints. CityTech prints no price, so its units carry none (design s.4 item 10); the Compendium's sheets print one,
// kept in `source` under the page that prints it. No design is dated and none carries a Battle Value (design s.5). Slots are placed in catalog
// order where a design's page prints a location and a count but no first slot: the page gives no slot numbers, and the app's own places are used.
import type { Catalog } from "./catalog";
import type { MechRecord, Mount } from "./mech";
import { RULES_OF_WARFARE_READY_MADE } from "../data/rules-of-warfare-ready-made";
import type { ReadyMadeSpec, ReadyPlace } from "../data/rules-of-warfare-ready-made";
import type { OmniChassis } from "./omni";
import { resolveBase, resolveConfiguration, splitRecord } from "./omni";
import { markOfficial } from "./official";
import { markVehicleOfficial } from "./vehicle/checks";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

export const READY_MADE_EDITION = "rules-of-warfare";
/** The configurations a ready-made OmniMech starts with: one Prime. */
const PRIME = "prime";

const specOf = (designId: string): ReadyMadeSpec => {
  const spec = RULES_OF_WARFARE_READY_MADE.find((one) => one.id === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the edition's ready-made units`);
  return spec;
};

/** A place as a mount: the catalog's name and slots, at the next free slot of its location. A pod's heat sink is a heat sink of the 'Mech:
 * it is counted in the chassis's sink total, so it weighs once there and nothing again as pod equipment. */
function place(places: readonly ReadyPlace[], spec: ReadyMadeSpec, catalog: Catalog, pods: boolean): Mount[] {
  const next = new Map<string, number>();
  const made = new Map<string, number>();
  const mounts: Mount[] = [];
  for (const [equipmentId, location, count = 1, tons] of places) {
    const row = catalog.rowFor(equipmentId, READY_MADE_EDITION) ?? catalog.byId(equipmentId);
    for (let i = 0; i < count; i++) {
      const n = (made.get(equipmentId) ?? 0) + 1;
      made.set(equipmentId, n);
      const slot = next.get(location) ?? 0;
      next.set(location, slot + Math.max(1, Number(row?.slots ?? 1) || 1));
      mounts.push({
        id: `${equipmentId}-${String(n)}`,
        equipmentId,
        name: row?.name ?? equipmentId,
        techBase: spec.techBase === "clan" ? "clan" : "inner-sphere",
        location: location as Mount["location"],
        slot,
        ...(tons === undefined ? {} : { amount: tons }),
        ...(pods ? { pod: true as const } : {}),
      });
    }
  }
  return mounts;
}

const armorOf = (spec: ReadyMadeSpec): MechRecord["armor"] => {
  const armor: MechRecord["armor"] = {};
  for (const [location, points] of Object.entries(spec.armor)) {
    armor[location as keyof MechRecord["armor"]] = typeof points === "number" ? { front: points } : { front: points.front, ...(points.rear === undefined ? {} : { rear: points.rear }) };
  }
  return armor;
};

/** A plain 'Mech (or, with `pods`, the record a ready-made OmniMech is split from). */
function mechRecord(spec: ReadyMadeSpec, catalog: Catalog): MechRecord {
  const record: MechRecord = {
    schema: 1,
    id: spec.id,
    editionId: READY_MADE_EDITION,
    name: { chassis: spec.chassis, model: spec.model },
    techBase: spec.techBase,
    // Neither book dates these pages (ruling 29): the year is not a field of the design.
    year: null,
    rulesLevel: "standard",
    tons: spec.tons,
    configuration: "biped",
    chassis: {
      engine: { type: spec.engine.type, rating: spec.engine.rating },
      gyro: "standard",
      cockpit: "standard",
      structure: spec.structure,
      armorType: spec.armorType,
      myomer: "standard",
      heatSinks: { type: spec.heatSinks.type, count: spec.heatSinks.count },
    },
    armor: armorOf(spec),
    mounts: [...place(spec.mounts, spec, catalog, false), ...place(spec.pods ?? [], spec, catalog, true)],
    notes: {},
    source: { kind: "book", cite: { book: spec.book, page: spec.page }, values: {} },
  };
  if (spec.cost !== undefined && record.source !== undefined) record.source.values = { cost: spec.cost };
  markOfficial(record, spec.book, spec.page);
  return record;
}

/** A ready-made OmniMech: its fixed base and one Prime configuration, each marked OFFICIAL as the page prints it. */
function omniChassis(spec: ReadyMadeSpec, catalog: Catalog): OmniChassis {
  const record = mechRecord(spec, catalog);
  const fixed = record.mounts.filter((m) => m.pod !== true).map((m) => m.id);
  const chassis = splitRecord(record, fixed, () => PRIME);
  chassis.id = spec.id;
  // The chassis takes its name from its chassis alone; the Prime keeps the design's model where it has one.
  chassis.name = { chassis: spec.chassis };
  const base = resolveBase(chassis);
  markOfficial(base, spec.book, spec.page);
  chassis.official = base.official === undefined ? undefined : structuredClone(base.official);
  const prime = resolveConfiguration(chassis, PRIME);
  if (prime !== undefined) {
    markOfficial(prime, spec.book, spec.page);
    const configuration = chassis.configurations.find((one) => one.id === PRIME);
    if (configuration !== undefined) configuration.official = prime.official === undefined ? undefined : structuredClone(prime.official);
  }
  return chassis;
}

/** A vehicle of the motive type its page prints, its turret and armor the sheet's figures. */
function vehicleRecord(spec: ReadyMadeSpec, catalog: Catalog): VehicleRecord {
  const record = newVehicleRecord({
    id: spec.id,
    editionId: READY_MADE_EDITION,
    chassis: spec.chassis,
    model: spec.model,
    motive: (spec.motive ?? "tracked") as never,
    techBase: spec.techBase,
    tons: spec.tons,
    cruise: spec.cruise ?? 3,
    rulesLevel: "standard",
  });
  record.engine = { type: spec.engine.type };
  record.turret = spec.turret === true;
  if (spec.turret === true) record.turretTons = turretTonsOf(spec);
  record.armor = { type: spec.armorType, tons: 0, points: {} };
  for (const [location, points] of Object.entries(spec.armor)) record.armor.points[location] = typeof points === "number" ? points : points.front + (points.rear ?? 0);
  // The armor's tons are the points the sheet prints over the type's points a ton, rounded up to the half ton.
  const perTon = 16 * (spec.armorType === "ferro-fibrous-clan" ? 1.2 : spec.armorType === "ferro-fibrous" ? 1.12 : 1);
  record.armor.tons = Math.ceil((Object.values(record.armor.points).reduce((a, b) => a + b, 0) / perTon) * 2) / 2;
  record.heatSinks = { count: spec.heatSinks.count };
  record.mounts = place(spec.mounts, spec, catalog, false).map((m) => ({ id: m.id, equipmentId: m.equipmentId, name: m.name, location: m.location ?? "body", ...(m.amount === undefined ? {} : { amount: m.amount }) }));
  markVehicleOfficial(record, spec.book, spec.page);
  return record;
}

/** The turret's weight the sheet prints (the Vedette's printed 0.8 is the slip its notes record). */
const turretTonsOf = (spec: ReadyMadeSpec): number => spec.turretTons ?? Math.max(0.5, Math.round(spec.tons * 0.05 * 2) / 2);

export type ReadyMadeUnit = MechRecord | VehicleRecord | OmniChassis;

/** One design of the edition's list as the unit it is, found by the id the list offers (never by a place in the list). */
export function readyMadeOf(designId: string, catalog: Catalog): ReadyMadeUnit {
  const spec = specOf(designId);
  if (spec.family === "vehicle") return vehicleRecord(spec, catalog);
  if (spec.family === "omni") return omniChassis(spec, catalog);
  return mechRecord(spec, catalog);
}
