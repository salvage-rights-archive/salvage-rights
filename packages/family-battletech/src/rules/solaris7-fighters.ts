// The players' own fighters and ships of the old Solaris7 armories (SOLARIS7_FIGHTERS in data/solaris7-units.ts), small craft to WarShips, as AeroTech records. Each was read from its archived
// page by hand. They were made with Heavy Metal Aero under AeroTech 2, so that is the book they open under, except where the page's own figures follow another.
// The records are in the Dig Digests, fetched when one is opened. A layout of an OmniFighter comes out of its chassis (rules/solaris7-omnis.ts).
import type { AeroRecord } from "./aero";
import { fighterOmni } from "./aero-omni";
import { FIGHTER_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import { solaris7OmniFighterOf } from "./solaris7-omnis";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { SOLARIS7_FIGHTERS } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";

const BY_ID = new Map(SOLARIS7_FIGHTERS.map((row) => [row[0], row]));
export const solaris7FighterRow = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

/** One of these as an unsaved record of the edition it was built for; undefined for any other id. */
export async function solaris7FighterOf(id: string, read: DigestReader): Promise<AeroRecord | undefined> {
  const row = solaris7FighterRow(id);
  if (row === undefined) return undefined;
  const omni = await solaris7OmniFighterOf(id, read);
  if (omni !== undefined) return fighterOmni.resolve(omni.chassis, id);
  const file = (await loadSheets(row, read, (sheets) => sheets.fighters?.[id] !== undefined)).fighters?.[id];
  if (file === undefined) return undefined;
  const record = structuredClone(file[6]);
  record.notes = { ...record.notes, notes: [solaris7Credit(row), solaris7Edition(file[5], record.editionId), solaris7Notes(file, FIGHTER_REMARKS, { over: record.asDesigned?.overTons ?? 0 })].join(" ") };
  return record;
}
