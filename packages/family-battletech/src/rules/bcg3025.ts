// The designs of BCG3025 (data/bcg3025.ts) as Classic records, under Master Rules, Revised: its pages follow the Level 1 rules of 3025, which that book has.
import { BCG3025_DIGEST, BCG3025_MECHS, BCG3025_VEHICLES, bcg3025Page } from "../data/bcg3025";
import type { Bcg3025Row } from "../data/bcg3025";
import type { Solaris7VehicleBuild } from "../data/solaris7-vehicle-files";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import type { DigestReader } from "./solaris7-sheets";
import { vehicleFromBuild } from "./solaris7-vehicles";
import { unitFileText } from "./unit-file";
import type { VehicleRecord } from "./vehicle/vehicle";

const EDITION = "master-rules-revised";
const MECHS = new Map(BCG3025_MECHS.map((row) => [row[0], row]));
const VEHICLES = new Map(BCG3025_VEHICLES.map((row) => [row[0], row]));
export const isBcg3025Mech = (id: string): boolean => MECHS.has(id);
export const isBcg3025Vehicle = (id: string): boolean => VEHICLES.has(id);

export interface Bcg3025Digest {
  /** Unit files, in the form of the Solaris7 ones (rules/unit-file.ts). */
  readonly mechs: Readonly<Record<string, string>>;
  readonly vehicles: Readonly<Record<string, Solaris7VehicleBuild>>;
}

const notesOf = ([, , , , page, by, printed, options]: Bcg3025Row, more: readonly string[]): string =>
  [
    `Designed by ${by}, for the Japanese site BCG3025. The site is still online, and its story is there: ${bcg3025Page(page)}`,
    `Its page calls it ${printed}. The name in our letters is our reading of that.`,
    "Built here under Master Rules, Revised.",
    ...more,
    ...(options?.remark === undefined ? [] : [options.remark]),
  ].join(" ");

/** One of its 'Mechs as an unsaved record; undefined for any other id. */
export async function bcg3025MechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = MECHS.get(id);
  const file = row === undefined ? undefined : (await read<Bcg3025Digest>(BCG3025_DIGEST)).mechs[id];
  if (row === undefined || file === undefined) return undefined;
  const result = fromMtf(unitFileText(row[1], row[2], file), catalog, EDITION, new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  const { kept, unused } = row[7] ?? {};
  if (kept !== undefined || unused !== undefined) record.asDesigned = { ...(unused === undefined ? {} : { unusedTons: unused }), ...(kept === undefined ? {} : { kept: [`${String(kept)} heat sinks are placed and the engine can hold`] }) };
  record.notes = {
    ...record.notes,
    overview: notesOf(row, [
      "The page says what a location holds, not in which slot, so the order of the slots is our choice, and so is the place of any heat sink it does not mention.",
      ...(kept === undefined ? [] : [`Heat sinks with a place on its page: ${String(kept)}. The engine could hold more of them. We kept that, by our "as designed" house rule.`]),
      ...(unused === undefined ? [] : [`Its page leaves ${String(unused)} tons unused.`]),
    ]),
  };
  return record;
}

/** One of its vehicles as an unsaved record; undefined for any other id. */
export async function bcg3025VehicleOf(id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> {
  const row = VEHICLES.get(id);
  const build = row === undefined ? undefined : (await read<Bcg3025Digest>(BCG3025_DIGEST)).vehicles[id];
  if (row === undefined || build === undefined) return undefined;
  const [, chassis, model, tons] = row;
  const record = vehicleFromBuild({ id, chassis, model, tons }, build, catalog, EDITION);
  record.notes = { ...record.notes, notes: notesOf(row, build[10] === undefined ? [] : ["Its parts are weighed to the kilogram, as on its page."]) };
  return record;
}
