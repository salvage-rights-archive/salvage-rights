// What the app says of a design from the old Solaris7 armories: whose it is, when it was posted, the rules it is built under here, and what was read, chosen or kept.
import { SOLARIS7_ARMORIES } from "../data/solaris7-armories";
import { NUTS_AND_BOLTS } from "../data/solaris7-bays";
import type { Solaris7UnitRow } from "../data/solaris7-units";

/** Whose design it is, as far as the old site told. */
export function solaris7Credit([id, , , , by, armories]: Solaris7UnitRow): string {
  if (id.startsWith("solaris7-bay-nb-")) {
    const book = "Technical Readout: Nuts & Bolts, which collects the design contests of the Solaris7 forum";
    return by === NUTS_AND_BOLTS ? `From ${book}. The book names its writers together, not who designed which.` : `Designed by ${by}. From ${book}.`;
  }
  if (id.startsWith("solaris7-eo-")) return `Designed by ${by}, an author of the old Solaris7 site. From their own web site of the mercenary unit Executive Outcomes.`;
  if (/^solaris7-(?:(?:vehicle|fighter|bay|suit)-)?forum-/.test(id)) return `Designed by ${by}. From a thread of the old Solaris7 forum.`;
  if (/^solaris7-(?:vehicle|fighter)-story-/.test(id)) return `Designed by ${by}. From the story "Clan Moon Wyvern" on the old Solaris7 site.`;
  if (/^solaris7-(?:(?:vehicle|bay)-)?article-/.test(id)) return `Designed by ${by}. From an article on the old Solaris7 site.`;
  const armory = SOLARIS7_ARMORIES.find((row) => row[0] === armories[0])?.[1];
  const where = armory === undefined ? "the old Solaris7 site" : `the armory "${armory}" of the old Solaris7 site`;
  return by === "" ? `From ${where}. The source does not name its designer.` : `Designed by ${by}. From ${where}.`;
}

/** What a mark on a file stands for, in the player's words. */
export type Remark = readonly [mark: string, text: string];
export const MECH_REMARKS: readonly Remark[] = [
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

export const VEHICLE_REMARKS: readonly Remark[] = [
  ["o", "This is one configuration of an OmniVehicle, built as a vehicle of its own."],
  ["w", "The OmniVehicle's turret has a fixed weight, more than this configuration needs."],
  ["t", "Corrected (ours): Master Rules, Revised, by which its armor was counted, gives one armor point more for the weight than the current rules do. It needs the current rules for its newer equipment, so we took one point off the front."],
  ["y", "The source gives no year. Set one in the editor."],
  ["r", "The checks find a rules error in this design, such as more items than it has slots for. We kept it as its designer made it."],
];
export const FIGHTER_REMARKS: readonly Remark[] = [
  ["y", "The source gives no year. Set one in the editor."],
  ["r", "The checks find a rules error in this design, such as more armor or more bay doors than its book allows. We kept it as its designer made it."],
];
export const SUIT_REMARKS: readonly Remark[] = [
  ["r", "The checks find a rules error in this design, such as more items in an arm than it has slots for. We kept it as its designer made it."],
];
export const PROTO_REMARKS: readonly Remark[] = [
  ["y", "The source gives no year. Set one in the editor."],
  ["r", "The checks find a rules error in this design. We kept it as its designer made it."],
];

/** "2005-07-09" as "9 July 2005". */
const dayText = (day: string): string => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

const AERO_BOOKS: Readonly<Record<string, string>> = { aerotech2: "AeroTech 2", "aerotech2-revised": "AeroTech 2: Revised Edition" };
/** When a design was posted (none where only its file was saved, or its book does not say) and the rules it is built under here. */
export function solaris7Edition(posted: string | null, edition: string, fractional = false): string {
  const book = edition === "master-rules-revised" ? `Master Rules, Revised${fractional ? ", with Maximum Tech's fractional accounting" : ""}` : (AERO_BOOKS[edition] ?? "the current rules");
  return posted === null || posted === "" ? `Built here under ${book}.` : `Posted on ${dayText(posted)}, and built here under ${book}.`;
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
/** The kept fault of a design that gives every heat sink a slot, though its engine could hold some: the start of the check's message. */
const MORE_SINKS = /^\d+ heat sinks are placed and the engine can hold/;
const listed = (parts: readonly string[]): string => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1) ?? ""}`);
/** What our "as designed" house rule allows this design, in the player's words; "" for a design that does not need it. */
export function solaris7Kept({ over = 0, kept = [] }: Solaris7Designed): string {
  const names = kept.map((name) => (MORE_SINKS.test(name) ? "all its heat sinks in slots, where the engine could hold some" : name.includes("heat sinks are placed") ? "heat sinks with no slots left" : (KEPT_WORDS[name] ?? name))).filter((text) => text !== "");
  const parts = [...(over > 0 ? [`it weighs ${String(over)} ${over === 1 ? "ton" : "tons"} more than its tonnage`] : []), ...(names.length > 0 ? [`it has ${listed(names)}`] : [])];
  return parts.length === 0 ? "" : `Our "as designed" house rule keeps what its book does not allow: ${parts.join(", and ")}.`;
}

/** What the player should know about how it was built. */
export function solaris7Notes([marks, unused, doubts, url, capture]: readonly [marks: string, unused: number, doubts: readonly string[], url: string, capture: string, ...rest: readonly unknown[]], remarks: readonly Remark[], designed: Solaris7Designed = {}): string {
  return [
    ...remarks.filter(([mark]) => marks.includes(mark)).map(([, text]) => text),
    ...(unused > 0 ? [`The design leaves ${String(unused)} ${unused === 1 ? "ton" : "tons"} unused, as its ${marks.includes("f") ? "file has" : "page prints"} it.`] : []),
    ...[solaris7Kept(designed)].filter((text) => text !== ""),
    ...doubts,
    // A page nobody archived has its own address alone.
    `Source: ${capture === "" ? "" : `https://web.archive.org/web/${capture}/`}${url}`,
  ].join(" ");
}
