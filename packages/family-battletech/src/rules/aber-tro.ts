// The designs of the ABER TRO (data/aber-tro.ts) as Classic records under Master Rules, Revised, and its WarShip as one of AeroTech 2.
import { ABER_MECHS, ABER_SHIPS, ABER_TRO_DIGEST, ABER_TRO_URL, ABER_VEHICLES } from "../data/aber-tro";
import type { AberRow } from "../data/aber-tro";
import type { Solaris7VehicleBuild } from "../data/solaris7-vehicle-files";
import type { AeroRecord } from "./aero";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import type { DigestReader } from "./solaris7-sheets";
import { vehicleFromBuild } from "./solaris7-vehicles";
import { unitFileText } from "./unit-file";
import type { VehicleRecord } from "./vehicle/vehicle";

const EDITION = "master-rules-revised";
const find = (rows: readonly AberRow[], id: string): AberRow | undefined => rows.find((row) => row[0] === id);
export const isAberVehicle = (id: string): boolean => find(ABER_VEHICLES, id) !== undefined;
export const isAberShip = (id: string): boolean => find(ABER_SHIPS, id) !== undefined;
export const isAberMech = (id: string): boolean => find(ABER_MECHS, id) !== undefined;

export interface AberDigest {
  readonly vehicles: Readonly<Record<string, Solaris7VehicleBuild>>;
  /** Unit files, in the form of the Solaris7 ones (rules/unit-file.ts). */
  readonly mechs: Readonly<Record<string, string>>;
  readonly ships: Readonly<Record<string, AeroRecord>>;
}

const notesOf = ([, , , , remark]: AberRow, book = "Master Rules, Revised"): string =>
  [`From the ABER TRO of Cavalier Cavalry Productions. The book is still online, and its story and pictures are there: ${ABER_TRO_URL}`, `Built here under ${book}.`, ...(remark === undefined ? [] : [remark])].join(" ");

/** One of the book's vehicles as an unsaved record; undefined for any other id. */
export async function aberVehicleOf(id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> {
  const row = find(ABER_VEHICLES, id);
  if (row === undefined) return undefined;
  const build = (await read<AberDigest>(ABER_TRO_DIGEST)).vehicles[id];
  if (build === undefined) return undefined;
  const [, chassis, model, tons] = row;
  const record = vehicleFromBuild({ id, chassis, model, tons }, build, catalog, EDITION);
  record.notes = { ...record.notes, notes: notesOf(row) };
  return record;
}

/** The book's WarShip as an unsaved record; undefined for any other id. */
export async function aberShipOf(id: string, read: DigestReader): Promise<AeroRecord | undefined> {
  const row = find(ABER_SHIPS, id);
  const file = row === undefined ? undefined : (await read<AberDigest>(ABER_TRO_DIGEST)).ships[id];
  if (row === undefined || file === undefined) return undefined;
  const record = structuredClone(file);
  record.notes = { ...record.notes, notes: notesOf(row, "AeroTech 2") };
  return record;
}

/** The book's 'Mech as an unsaved record; undefined for any other id. */
export async function aberMechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = find(ABER_MECHS, id);
  if (row === undefined) return undefined;
  const file = (await read<AberDigest>(ABER_TRO_DIGEST)).mechs[id];
  if (file === undefined) return undefined;
  const result = fromMtf(unitFileText(row[1], row[2], file), catalog, EDITION, new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  record.notes = { ...record.notes, overview: notesOf(row) };
  return record;
}
