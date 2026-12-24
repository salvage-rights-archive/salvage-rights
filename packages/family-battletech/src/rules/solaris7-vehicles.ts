// The players' own vehicles of the old Solaris7 armories (data/solaris7-units.ts, SOLARIS7_VEHICLES) as Classic records. Each was read from its archived
// page and kept only where it came to what it should weigh. Each opens under the book it was built for: nearly all of them were posted while Master Rules, Revised was the
// rulebook, or with a builder that still followed it, and its rounding is what makes them weigh what their pages say. What each is made of is in the Dig Digests, fetched when one is opened.
import type { Catalog } from "./catalog";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { VEHICLE_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import { solaris7OmniVehicleOf } from "./solaris7-omnis";
import { vehicleOmni } from "./vehicle/omni";
import { armorTonsFor, isFractional, newVehicleRecord } from "./vehicle/vehicle";
import type { MotiveId, VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { SOLARIS7_VEHICLES } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";
import type { Solaris7VehicleBuild } from "../data/solaris7-vehicle-files";

const BY_ID = new Map(SOLARIS7_VEHICLES.map((row) => [row[0], row]));
export const solaris7VehicleRow = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

/** A vehicle as the Dig Digests keep it, as an unsaved fan-made record without notes. */
export function vehicleFromBuild({ id, chassis, model, tons }: { readonly id: string; readonly chassis: string; readonly model: string; readonly tons: number }, build: Solaris7VehicleBuild, catalog: Catalog, edition: string): VehicleRecord {
  const [motive, techBase, year, cruise, engine, turret, armor, points, sinks, items, special = {}] = build;
  const record = newVehicleRecord({ id, chassis, model, motive: motive as MotiveId, techBase: techBase as VehicleRecord["techBase"], year, tons, cruise, editionId: edition, rulesLevel: "fan-made" });
  record.engine = { type: engine };
  record.turret = turret === 1;
  if (special.fractional !== undefined || special.rotors !== undefined) record.levelThree = { ...(special.fractional ? { fractional: true } : {}), ...(special.rotors ? { rotors: special.rotors } : {}) };
  if (special.over !== undefined) record.overTons = special.over;
  record.armor = { type: armor, points: { ...points }, tons: armorTonsFor(armor, Object.values(points).reduce((sum, n) => sum + n, 0), edition, isFractional(record)) ?? 0 };
  record.heatSinks = { count: sinks };
  record.mounts = items.flatMap(([equipmentId, location, count, amount], i): VehicleMount[] => {
    const name = catalog.byId(equipmentId)?.name;
    if (name === undefined) throw new Error(`${id}: no item ${equipmentId}`);
    return Array.from({ length: count }, (_, n) => ({ id: `m${String(i + 1)}-${String(n + 1)}`, equipmentId, name, location, ...(amount === undefined ? {} : { amount }) }));
  });
  return record;
}

/** One of these vehicles as an unsaved record of the edition it was built for, or of `editionId`; undefined for any other id. */
export async function solaris7VehicleOf(id: string, catalog: Catalog, read: DigestReader, editionId?: string): Promise<VehicleRecord | undefined> {
  const row = solaris7VehicleRow(id);
  if (row === undefined) return undefined;
  // A layout of an OmniVehicle comes out of its chassis, which has one edition.
  const omni = editionId === undefined ? await solaris7OmniVehicleOf(id, read) : undefined;
  if (omni !== undefined) return vehicleOmni.resolve(omni.chassis, id);
  const file = (await loadSheets(row, read)).vehicles[id];
  if (file === undefined) return undefined;
  const [marks, unused, doubts, url, capture, posted, home, build] = file;
  const edition = editionId ?? home;
  const [, chassis, model, tons] = row;
  const record = vehicleFromBuild({ id, chassis, model, tons }, build, catalog, edition);
  // "notes" is what the record sheet prints and the editor shows.
  record.notes = { ...record.notes, notes: [solaris7Credit(row), solaris7Edition(posted, home), solaris7Notes([marks, unused, doubts, url, capture], VEHICLE_REMARKS)].join(" ") };
  return record;
}
