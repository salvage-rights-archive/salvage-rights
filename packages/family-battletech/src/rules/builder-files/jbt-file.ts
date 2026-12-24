// The 'Mechs of a file of Jeff's BattleTech Tools or OmniMech Lab as records, for the library: the file is a list of designs, so they are saved at once like an exported library.
// Kept from ./index.ts, whose readers the home page loads with it: this one's table of tags is long and few players need it.
import type { Catalog } from "../catalog";
import type { MechRecord } from "../mech";
import { importOmniSet, importOmniSingle } from "../mordel";
import type { OmniChassis } from "../omni";
import { jbtLoadouts, jbtMechs, readJbt } from "./jbt";
import type { JbtMech } from "./jbt";
import { isOmniLabMech, omniLabUnits, readOmniLab } from "./omnilab";
import type { OmniLabMech } from "./omnilab";
import type { BuilderMech } from "./mech";
import { omniOf, recordOf } from "./index";
import type { BuilderImport } from "./index";

export { jbtMechs };

/** One design of the file: a 'Mech, an OmniMech with its configurations, or why it could not be read. */
export type JbtDesign = { name: string; notes: string[] } & ({ record: MechRecord } | { chassis: OmniChassis } | { failed: string });

/** Said once for the file and not for each design: every note of these kinds is the same for all of them. */
const COMMON = /^(?:We read this from a file of|The file gives no year)/;

const titled = (...parts: unknown[]): string => parts.filter((part) => typeof part === "string" && part.trim() !== "").join(" ") || "Unnamed 'Mech";

export const fromJbt = (save: JbtMech, catalog: Catalog, editionId: string, now: string, newId: () => string): JbtDesign =>
  designOf(titled(save.name, save.model), () => jbtLoadouts(save).length, (which) => readJbt(save, catalog, which), catalog, editionId, now, newId);

export function fromOmniLab(save: OmniLabMech, catalog: Catalog, editionId: string, now: string, newId: () => string): JbtDesign {
  const name = titled(save["chassis"], save["variant"]);
  if (!isOmniLabMech(save)) return { name, notes: [], failed: "It is not a 'Mech, and we read only OmniMech Lab's 'Mechs so far." };
  return designOf(name, () => 0, () => readOmniLab(save, catalog), catalog, editionId, now, newId);
}

/** The designs of a parsed file of either program, with what is said of the whole file; undefined for any other file. */
export function jsonDesigns(parsed: unknown): { said: string; read: ((catalog: Catalog, editionId: string, now: string, newId: () => string) => JbtDesign)[] } | undefined {
  const jbt = jbtMechs(parsed);
  if (jbt) return { said: "imported from Jeff's BattleTech Tools. Its files give no year, so set each design's year in the editor.", read: jbt.map((save) => (...rest) => fromJbt(save, ...rest)) };
  const lab = omniLabUnits(parsed);
  return lab && { said: "imported from OmniMech Lab.", read: lab.map((save) => (...rest) => fromOmniLab(save, ...rest)) };
}

function designOf(name: string, loadouts: () => number, read: (which?: number | "base") => BuilderMech, catalog: Catalog, editionId: string, now: string, newId: () => string): JbtDesign {
  let result: BuilderImport;
  try {
    const count = loadouts();
    result = count > 0 ? omniOf(read, count, catalog, editionId, now, newId) : recordOf(read(), catalog, editionId, now, newId);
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
