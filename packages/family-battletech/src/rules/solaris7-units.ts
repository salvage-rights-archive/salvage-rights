// The players' own 'Mechs of the old Solaris7 armories (data/solaris7-units.ts) as Classic records. Each design was read from its archived page or from
// its designer's own builder file, laid out as a MegaMek unit file, and kept only where it came to what it should weigh. The unit files are a large
// chunk of their own, loaded when one design is opened.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import { SOLARIS7_ARMORIES } from "../data/solaris7-armories";
import { SOLARIS7_UNITS } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";
import type { Solaris7UnitFile } from "../data/solaris7-unit-files";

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

/** Whose design it is, as far as the old site told. */
export function solaris7Credit([, , , , by, armories]: Solaris7UnitRow): string {
  const armory = SOLARIS7_ARMORIES.find((row) => row[0] === armories[0])?.[1];
  const where = armory === undefined ? "the old Solaris7 site" : `the armory "${armory}" of the old Solaris7 site`;
  return by === "" ? `From ${where}. The source does not name its designer.` : `Designed by ${by}. From ${where}.`;
}

const REMARKS: readonly (readonly [mark: string, text: string])[] = [
  ["o", "This is one configuration of an OmniMech, built as a 'Mech of its own."],
  ["p", "The archived page lists what each location holds, not the slots, so the slots here are our choice."],
  ["a", "The page does not say which arm actuators it has. We left out the ones its equipment needs the room of."],
  ["f", "Read from its designer's own builder file, slots included."],
  ["t", "Corrected (ours): the design has one armor point more than its armor's weight buys, as the old builders rounded up. We took one point off the center torso's front."],
  ["y", "The source gives no year. Set one in the editor: until then the checks report it as an error."],
  ["r", "The checks find a rules error in this design, such as equipment newer than its year. We kept it as its designer made it."],
];

/** What the player should know about how it was built. */
export function solaris7Notes([marks, unused, doubts, url, capture]: Solaris7UnitFile): string {
  return [
    ...REMARKS.filter(([mark]) => marks.includes(mark)).map(([, text]) => text),
    ...(unused > 0 ? [`The design leaves ${String(unused)} ${unused === 1 ? "ton" : "tons"} unused, as its page prints it.`] : []),
    ...doubts,
    `Source: https://web.archive.org/web/${capture}/${url}`,
  ].join(" ");
}

/** One of these designs as an unsaved record of `editionId`; undefined for any other id. */
export async function solaris7MechOf(id: string, editionId: string, catalog: Catalog): Promise<MechRecord | undefined> {
  const row = solaris7UnitOf(id);
  if (row === undefined) return undefined;
  const { SOLARIS7_UNIT_FILES } = await import("../data/solaris7-unit-files");
  const file = SOLARIS7_UNIT_FILES[id];
  if (file === undefined) return undefined;
  const result = fromMtf(unitFileText(row, file[5]), catalog, editionId, new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  record.notes = { ...record.notes, overview: `${solaris7Credit(row)} ${solaris7Notes(file)}` };
  return record;
}
