// The players' own ProtoMechs of the old Solaris7 armories (SOLARIS7_PROTOS in data/solaris7-units.ts), as records of the current rules. Each was read
// from its archived page by hand. The records are in the Dig Digests, fetched when one is opened.
import type { ProtoRecord } from "./protomech/record";
import { PROTO_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { SOLARIS7_PROTOS } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";

const BY_ID = new Map(SOLARIS7_PROTOS.map((row) => [row[0], row]));
export const solaris7ProtoRow = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

/** One of these as an unsaved record; undefined for any other id. */
export async function solaris7ProtoOf(id: string, read: DigestReader): Promise<ProtoRecord | undefined> {
  const row = solaris7ProtoRow(id);
  if (row === undefined) return undefined;
  const file = (await loadSheets(row, read, (sheets) => sheets.protos?.[id] !== undefined)).protos?.[id];
  if (file === undefined) return undefined;
  const record = structuredClone(file[6]);
  record.notes = { ...record.notes, notes: [solaris7Credit(row), solaris7Edition(file[5], record.editionId), solaris7Notes(file, PROTO_REMARKS)].join(" ") };
  return record;
}
