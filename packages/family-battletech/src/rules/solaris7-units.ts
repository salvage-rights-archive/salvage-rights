// The players' own 'Mechs of the old Solaris7 armories (data/solaris7-units.ts) as Classic records. Each design was read from its archived page or from
// its designer's own builder file and laid out as a MegaMek unit file. What breaks a construction rule and cannot be put right stays as its designer made it, under our house rule (docs/house-rule-solaris7-mechs.md). Each opens under the book it was built for:
// the Battle Value its page prints, the program that made it and the checks say which. The unit files are in the Dig Digests, fetched when a design is opened.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import { resolveConfiguration } from "./omni";
import { MECH_REMARKS, solaris7Credit, solaris7Edition, solaris7Notes } from "./solaris7-notes";
import { solaris7OmniMechOf } from "./solaris7-omnis";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { SOLARIS7_UNITS } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";

const BY_ID = new Map(SOLARIS7_UNITS.map((row) => [row[0], row]));
export const solaris7UnitOf = (id: string): Solaris7UnitRow | undefined => BY_ID.get(id);

/** The unit file as MegaMek writes it: "Line*3" is three equal lines, "-" an empty slot. */
export function unitFileText([, chassis, model]: Solaris7UnitRow, file: string): string {
  const lines = file.split("\n").flatMap((line) => {
    const run = /^(.+)\*(\d+)$/.exec(line);
    const one = run?.[1] ?? line;
    return Array.from({ length: run ? Number(run[2]) : 1 }, () => (one === "-" ? "-Empty-" : one));
  });
  return `chassis:${chassis}\nmodel:${model}\n\n${lines.join("\n")}\n`;
}

/** One of these designs as an unsaved record of the edition it was built for (a layout of an OmniMech on its base); undefined for any other id. */
export async function solaris7MechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = solaris7UnitOf(id);
  if (row === undefined) return undefined;
  const omni = await solaris7OmniMechOf(id, read);
  if (omni !== undefined) return resolveConfiguration(omni.chassis, id);
  const file = (await loadSheets(row, read)).mechs[id];
  if (file === undefined) return undefined;
  const [, , , , , text, posted, edition, fractional, designed] = file;
  const result = fromMtf(unitFileText(row, text), catalog, edition, new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  // Under Master Rules, Revised a combustion engine in a 'Mech is Maximum Tech's low-tech one (p. 64), which the file's words do not tell apart.
  if (edition === "master-rules-revised" && record.chassis.engine.type === "ice") record.chassis.engine.type = "ice-low-tech";
  if (designed !== undefined || file[1] > 0) record.asDesigned = { ...(designed?.over ? { overTons: designed.over } : {}), ...(file[1] > 0 ? { unusedTons: file[1] } : {}), ...(designed?.kept ? { kept: [...designed.kept] } : {}) };
  if (fractional === 1) record.levelThree = { ...record.levelThree, fractional: true };
  record.notes = { ...record.notes, overview: `${solaris7Credit(row)} ${solaris7Edition(posted, edition, fractional === 1)} ${solaris7Notes(file, MECH_REMARKS, designed)}` };
  return record;
}
