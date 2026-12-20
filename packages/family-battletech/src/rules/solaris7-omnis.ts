// The Omnis of the old Solaris7 armories (SOLARIS7_OMNIS in data/solaris7-units.ts): each is one unit, its base with every pod layout its page gives
// (owner's ruling, 2026-12-19). The pages print each layout as a unit of its own; the base is what all of them share. An Omni has
// one edition, the current rules where any of its layouts needs them, and the notes on the others say so. An Omni opens by its own id or by the id of any of its layouts.
import type { FighterChassis } from "./aero-omni";
import type { OmniChassis } from "./omni";
import type { AnyChassis, OmniNotes } from "./omni-core";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { FIGHTER_REMARKS, MECH_REMARKS, VEHICLE_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import type { Remark } from "./solaris7-notes";
import type { VehicleChassis } from "./vehicle/omni";
import { SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../data/solaris7-units";
import type { Solaris7OmniRow, Solaris7UnitRow } from "../data/solaris7-units";

const OMNI_OF = new Map<string, Solaris7OmniRow>(SOLARIS7_OMNIS.flatMap((row) => [row[0], ...row[2]].map((id) => [id, row] as const)));
/** The Omni with this id, or the one this layout belongs to. */
export const solaris7OmniRow = (id: string): Solaris7OmniRow | undefined => OMNI_OF.get(id);

/** One family's Omnis: the rows of its layouts, its name, its marks, and the note its sheet and editor show. */
interface Family {
  readonly rows: ReadonlyMap<string, Solaris7UnitRow>;
  readonly word: string;
  readonly remarks: readonly Remark[];
  readonly note: string;
}
const family = (rows: readonly Solaris7UnitRow[], word: string, remarks: readonly Remark[], note: string): Family => ({ rows: new Map(rows.map((row) => [row[0], row])), word, remarks, note });
const MECHS = family(SOLARIS7_UNITS, "OmniMech", MECH_REMARKS, "overview");
const VEHICLES = family(SOLARIS7_VEHICLES, "OmniVehicle", VEHICLE_REMARKS, "notes");
const FIGHTERS = family(SOLARIS7_FIGHTERS, "OmniFighter", FIGHTER_REMARKS, "notes");

export interface Solaris7Omni<Ch> {
  readonly chassis: Ch;
  /** The layout asked for by its own id; undefined where the Omni itself was. */
  readonly configurationId: string | undefined;
}

async function omniOf<Ch extends AnyChassis>(id: string, read: DigestReader, { rows, word, remarks, note }: Family): Promise<Solaris7Omni<Ch> | undefined> {
  const omni = solaris7OmniRow(id);
  const first = rows.get(omni?.[2][0] ?? "");
  if (omni === undefined || first === undefined) return undefined;
  // A copy kept on the device before the Omnis were in the digests has none: the reader then asks for the new one.
  const file = (await loadSheets(first, read, (sheets) => sheets.omnis?.[omni[0]] !== undefined)).omnis?.[omni[0]];
  if (file === undefined) return undefined;
  const chassis = structuredClone(file.doc) as unknown as Ch;
  const designed = (chassis as { asDesigned?: { kept?: string[] } }).asDesigned;
  for (const configuration of chassis.configurations) {
    const row = rows.get(configuration.id);
    const layout = file.layouts[configuration.id];
    if (row === undefined || layout === undefined) continue;
    const own = (configuration as { asDesigned?: { kept?: string[] } }).asDesigned;
    const kept = [...(designed?.kept ?? []), ...(own?.kept ?? [])];
    const notes: OmniNotes = { [note]: [solaris7Credit(row), solaris7Edition(layout[5], chassis.editionId), solaris7Notes(layout, remarks, { kept })].join(" ") };
    configuration.notes = notes;
  }
  chassis.notes = { [note]: `${solaris7Credit(first)} This is the base of the ${word}: what all its configurations share. We worked it out from them.` };
  return { chassis, configurationId: id === omni[0] ? undefined : id };
}

/** Each is undefined for an id that is not an Omni of its family. */
export const solaris7OmniMechOf = (id: string, read: DigestReader) => omniOf<OmniChassis>(id, read, MECHS);
export const solaris7OmniVehicleOf = (id: string, read: DigestReader) => omniOf<VehicleChassis>(id, read, VEHICLES);
export const solaris7OmniFighterOf = (id: string, read: DigestReader) => omniOf<FighterChassis>(id, read, FIGHTERS);
