// The players' own 'Mechs of the old Solaris7 armories (data/solaris7-units.ts) as Classic records. Each design was read from its archived page or from
// its designer's own builder file and laid out as a MegaMek unit file. What breaks a construction rule and cannot be put right stays as its designer made it, under our house rule (docs/house-rule-solaris7-mechs.md). Each opens under the book it was built for:
// the Battle Value its page prints, the program that made it and the checks say which. The unit files are in the Dig Digests, fetched when a design is opened.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import { loadSheets } from "./solaris7-sheets";
import type { DigestReader } from "./solaris7-sheets";
import { SOLARIS7_ARMORIES } from "../data/solaris7-armories";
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

/** Whose design it is, as far as the old site told. */
export function solaris7Credit([, , , , by, armories]: Solaris7UnitRow): string {
  const armory = SOLARIS7_ARMORIES.find((row) => row[0] === armories[0])?.[1];
  const where = armory === undefined ? "the old Solaris7 site" : `the armory "${armory}" of the old Solaris7 site`;
  return by === "" ? `From ${where}. The source does not name its designer.` : `Designed by ${by}. From ${where}.`;
}

const REMARKS: readonly (readonly [mark: string, text: string])[] = [
  ["l", "Master Rules, Revised has no Land-Air 'Mechs, so this one takes their rules from the BattleTech Compendium. The current rules bar parts it uses, such as an XL engine or armor and structure that take up slots."],
  ["o", "This is one configuration of an OmniMech, built as a 'Mech of its own."],
  ["v", "This is one of the variants on its page."],
  ["p", "The archived page lists what each location holds, not the slots, so the slots here are our choice."],
  ["a", "The page does not say which arm actuators it has. We left out the ones its equipment needs the room of."],
  ["f", "Read from its designer's own builder file, slots included."],
  ["t", "Corrected (ours): the design has one armor point more than its armor's weight buys under these rules. We took one point off the center torso's front."],
  ["y", "The source gives no year. The current rules need one: set it in the editor."],
  ["r", "The checks find a rules error in this design, such as equipment newer than its year. We kept it as its designer made it."],
];

/** "2005-07-09" as "9 July 2005". */
const dayText = (day: string): string => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** When a design was posted ("" where only its file was saved) and the rules it is built under here. */
export function solaris7Edition(posted: string, edition: string, fractional = false): string {
  const book = edition === "master-rules-revised" ? `Master Rules, Revised${fractional ? ", with Maximum Tech's fractional accounting" : ""}` : "the current rules";
  return posted === "" ? `Built here under ${book}.` : `Posted on ${dayText(posted)}, and built here under ${book}.`;
}

/** What the house rule keeps of a design, by the start of the check's message. */
const KEPT_WORDS: Readonly<Record<string, string>> = {
  "Actuator Enhancement System": "its Actuator Enhancement System",
  "CASE": "CASE where the book does not allow it",
  "Chameleon Light": "its Chameleon Light Polarization Shield",
  "Coolant Pod": "coolant pods outside the torsos",
  "Endo Steel": "endo steel with too few slots",
  "Ferro-Fibrous": "ferro-fibrous armor with too few slots",
  "HAG": "",
  "Heavy Gauss Rifle": "a heavy Gauss rifle laid over both side torsos",
  "Hyper": "a split hyper-assault Gauss rifle",
  "The Land-Air 'Mech body": "the Land-Air 'Mech body",
};
export interface Solaris7Designed {
  readonly over?: number;
  readonly kept?: readonly string[];
}
const listed = (parts: readonly string[]): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1) ?? ""}`);
/** What our "as designed" house rule allows this design, in the player's words; "" for a design that does not need it. */
export function solaris7Kept({ over = 0, kept = [] }: Solaris7Designed): string {
  const names = kept.map((name) => (name.includes("heat sinks are placed") ? "heat sinks with no slots left" : (KEPT_WORDS[name] ?? name))).filter((text) => text !== "");
  const parts = [...(over > 0 ? [`it weighs ${String(over)} ${over === 1 ? "ton" : "tons"} more than its tonnage`] : []), ...(names.length > 0 ? [`it has ${listed(names)}`] : [])];
  return parts.length === 0 ? "" : `Our "as designed" house rule keeps what its book does not allow: ${parts.join(", and ")}.`;
}

/** What the player should know about how it was built. */
export function solaris7Notes([marks, unused, doubts, url, capture]: readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, ...rest: readonly unknown[]], designed: Solaris7Designed = {}): string {
  return [
    ...REMARKS.filter(([mark]) => marks.includes(mark)).map(([, text]) => text),
    ...(unused > 0 ? [`The design leaves ${String(unused)} ${unused === 1 ? "ton" : "tons"} unused, as its page prints it.`] : []),
    ...[solaris7Kept(designed)].filter((text) => text !== ""),
    ...doubts,
    `Source: https://web.archive.org/web/${capture}/${url}`,
  ].join(" ");
}

/** One of these designs as an unsaved record of the edition it was built for; undefined for any other id. */
export async function solaris7MechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = solaris7UnitOf(id);
  if (row === undefined) return undefined;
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
  if (designed !== undefined || file[1] > 0) record.asDesigned = { ...(designed?.over ? { overTons: designed.over } : {}), ...(file[1] > 0 ? { unusedTons: file[1] } : {}), ...(designed?.kept ? { kept: [...designed.kept] } : {}) };
  if (fractional === 1) record.levelThree = { ...record.levelThree, fractional: true };
  record.notes = { ...record.notes, overview: `${solaris7Credit(row)} ${solaris7Edition(posted, edition, fractional === 1)} ${solaris7Notes(file, designed)}` };
  return record;
}
