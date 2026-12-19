// The players' own vehicles of the old Solaris7 armories (data/solaris7-units.ts, SOLARIS7_VEHICLES) as Classic records. Each was read from its archived
// page and kept only where it came to what it should weigh. Each opens under the book it was built for: nearly all of them were posted while Master Rules, Revised was the
// rulebook, or with a builder that still followed it, and its rounding is what makes them weigh what their pages say. What each is made of is a chunk of its own, loaded when one is opened.
import type { Catalog } from "./catalog";
import { solaris7Credit, solaris7Notes } from "./solaris7-units";
import { armorTonsFor, isFractional, newVehicleRecord } from "./vehicle/vehicle";
import type { MotiveId, VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { SOLARIS7_VEHICLES } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";

const BY_ID = new Map(SOLARIS7_VEHICLES.map((row) => [row[0], row]));
export const solaris7VehicleRow = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

const REMARKS: readonly (readonly [mark: string, text: string])[] = [
  ["o", "This is one configuration of an OmniVehicle, built as a vehicle of its own."],
  ["w", "The OmniVehicle's turret has a fixed weight, more than this configuration needs."],
  ["t", "Corrected (ours): Master Rules, Revised, by which its armor was counted, gives one armor point more for the weight than the current rules do. It needs the current rules for its newer equipment, so we took one point off the front."],
  ["y", "The source gives no year. Set one in the editor."],
  ["r", "The checks find a rules error in this design, such as more items than it has slots for. We kept it as its designer made it."],
];

/** "2005-07-09" as "9 July 2005". */
const dayText = (day: string): string => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** One of these vehicles as an unsaved record of the edition it was built for, or of `editionId`; undefined for any other id. */
export async function solaris7VehicleOf(id: string, catalog: Catalog, editionId?: string): Promise<VehicleRecord | undefined> {
  const row = solaris7VehicleRow(id);
  if (row === undefined) return undefined;
  const { SOLARIS7_VEHICLE_FILES } = await import("../data/solaris7-vehicle-files");
  const file = SOLARIS7_VEHICLE_FILES[id];
  if (file === undefined) return undefined;
  const [marks, unused, doubts, url, capture, posted, home, [motive, techBase, year, cruise, engine, turret, armor, points, sinks, items, special = {}]] = file;
  const edition = editionId ?? home;
  const [, chassis, model, tons] = row;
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
  const remarks = REMARKS.filter(([mark]) => marks.includes(mark)).map(([, text]) => text);
  // The marks are the vehicles' own, so the shared note is asked for with none.
  // "notes" is what the record sheet prints and the editor shows.
  record.notes = { ...record.notes, notes: [solaris7Credit(row), `Posted on ${dayText(posted)}, and built here under ${home === "master-rules-revised" ? "Master Rules, Revised" : "the current rules"}.`, ...remarks, solaris7Notes(["", unused, doubts, url, capture, ""])].join(" ") };
  return record;
}
