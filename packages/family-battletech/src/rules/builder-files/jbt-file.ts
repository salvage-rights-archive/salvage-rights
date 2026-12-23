// The 'Mechs of a file of Jeff's BattleTech Tools as records, for the library: the file is a list of designs, so they are saved at once like an exported library.
// Kept from ./index.ts, whose readers the home page loads with it: this one's table of tags is long and few players need it.
import type { Catalog } from "../catalog";
import type { MechRecord } from "../mech";
import { importOmniSet, importOmniSingle } from "../mordel";
import type { OmniChassis } from "../omni";
import { jbtLoadouts, readJbt } from "./jbt";
import type { JbtMech } from "./jbt";
import { omniOf, recordOf } from "./index";
import type { BuilderImport } from "./index";

export { jbtMechs } from "./jbt";

/** One design of the file: a 'Mech, an OmniMech with its configurations, or why it could not be read. */
export type JbtDesign = { name: string; notes: string[] } & ({ record: MechRecord } | { chassis: OmniChassis } | { failed: string });

/** Said once for the file and not for each design: every note of these kinds is the same for all of them. */
const COMMON = /^(?:We read this from a file of|The file gives no year)/;

export function fromJbt(save: JbtMech, catalog: Catalog, editionId: string, now: string, newId: () => string): JbtDesign {
  const name = [save.name, save.model].filter((part) => typeof part === "string" && part.trim() !== "").join(" ") || "Unnamed 'Mech";
  let result: BuilderImport;
  try {
    const count = jbtLoadouts(save).length;
    result = count > 0 ? omniOf((which) => readJbt(save, catalog, which), count, catalog, editionId, now, newId) : recordOf(readJbt(save, catalog), catalog, editionId, now, newId);
  } catch {
    return { name, notes: [], failed: "It may be damaged." };
  }
  if (!result.ok) return { name, notes: [], failed: result.message };
  const own = (notes: string[]) => notes.filter((note) => !COMMON.test(note));
  if (!result.omni && result.fixedIds === undefined) return { name, notes: own(result.notes), record: result.record };
  // The arms are the file's own, so the note on Mordel's says nothing here.
  const set = result.omni ? importOmniSet(result.omni.base, result.omni.variants, newId) : importOmniSingle(result.record, catalog, newId, "We read one configuration.", result.fixedIds);
  return { name, notes: own([...set.notes.filter((note) => !note.startsWith("Mordel leaves out")), ...result.notes]), chassis: set.chassis };
}
