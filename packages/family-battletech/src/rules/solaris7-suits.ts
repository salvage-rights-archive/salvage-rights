// The players' own battle armor of the old Solaris7 armories (SOLARIS7_SUITS in data/solaris7-units.ts), as records of the current rules. Most pages are printouts of
// Heavy Metal Battle Armor, whose weights are those of the current books. The records are in the Dig Digests, fetched when one is opened.
import type { BaRecord } from "./battlearmor/record";
import { SUIT_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { SOLARIS7_SUITS } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";

const BY_ID = new Map(SOLARIS7_SUITS.map((row) => [row[0], row]));
export const solaris7SuitRow = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

/** One of these as an unsaved record; undefined for any other id. */
export async function solaris7SuitOf(id: string, read: DigestReader): Promise<BaRecord | undefined> {
  const row = solaris7SuitRow(id);
  if (row === undefined) return undefined;
  const file = (await loadSheets(row, read, (sheets) => sheets.suits?.[id] !== undefined)).suits?.[id];
  if (file === undefined) return undefined;
  const record = structuredClone(file[6]);
  record.notes = { ...record.notes, notes: [solaris7Credit(row), solaris7Edition(file[5], record.editionId), solaris7Notes(file, SUIT_REMARKS)].join(" ") };
  return record;
}
