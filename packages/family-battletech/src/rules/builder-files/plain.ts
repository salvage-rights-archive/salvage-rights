// A design whose file has the kinds of its parts, its armor and what is in each location, but no slots (Btech, The Mech Editor, MechEd): it is written out as a typed sheet,
// and the reader of those (text-sheet.ts) finds the slots.
import type { Catalog } from "../catalog";
import type { BuilderMech, Tech } from "./mech";
import { readSheet } from "./text-sheet";

export type ArmorPlace = "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL" | "CTR" | "LTR" | "RTR";
export interface PlainItem {
  name: string;
  /** The place as a typed sheet has it: "RT", "RTR" at the back, "RTRA" for a split gun. */
  at: string;
  /** Whose it is, when it is not the design's own side's. */
  side?: Tech | undefined;
}
export interface PlainMech {
  tool: string;
  chassis: string;
  model: string;
  tons: number;
  walk: number;
  clan: boolean;
  body: "Biped" | "Quad" | "LAM";
  endo: boolean;
  xl: boolean;
  ferro: boolean;
  /** Those in the engine are in the number. */
  sinks: number;
  double: boolean;
  masc: boolean;
  myomer: boolean;
  /** A targeting computer, whose place is not in the file. */
  computer?: boolean;
  /** How far each arm goes, in the sheets' letters: "Sh+UA+LA+H". */
  arms?: { L: string; R: string };
  armor: Record<ArmorPlace, number>;
  /** "Jump Jet" is one of them. */
  items: readonly PlainItem[];
}

/** An arm's actuators below the shoulder, as the sheets write them. */
export const armOf = (lower: boolean, hand: boolean): string => (hand ? "Sh+UA+LA+H" : lower ? "Sh+UA+LA" : "Sh+UA");

/** These programs had one kind of autocannon or missile ammunition for the plain gun and its Ultra, LB-X or Streak kin: the load becomes that of the gun the design has. */
export function feeding(items: readonly PlainItem[]): PlainItem[] {
  const names = new Set(items.map((one) => one.name));
  return items.map((one) => {
    const [, kind, size] = /^(Autocannon\/|SRM )(\d+) Ammo$/.exec(one.name) ?? [];
    if (kind === undefined || size === undefined || names.has(`${kind}${size}`)) return one;
    const gun = (kind === "SRM " ? [`Streak SRM ${size}`] : [`Ultra AC/${size}`, `LB ${size}-X AC`]).find((name) => names.has(name));
    return gun ? { ...one, name: `${gun} Ammo` } : one;
  });
}

export function readPlain(plain: PlainMech, catalog: Catalog): BuilderMech {
  const { clan, armor, body, tons, walk } = plain;
  const jets = new Map<string, number>();
  const rows = plain.items.flatMap(({ name, at, side }) => {
    if (name === "Jump Jet") {
      jets.set(at, (jets.get(at) ?? 0) + 1);
      return [];
    }
    // A star marks an item of the other side.
    return [`${name}${side !== undefined && (side === "clan") !== clan ? " *" : ""} ${at} 1 1`];
  });
  const pair = (left: ArmorPlace, right: ArmorPlace): string => `${String(armor[left])}/${String(armor[right])}`;
  const quad = body === "Quad";
  const sheet = [
    `Tech: ${clan ? "Clan" : "Inner Sphere"}`,
    `Config: ${body} BattleMech`,
    `Mass: ${String(tons)} tons`,
    `Internal Structure: ${plain.endo ? "Endo Steel" : "Standard"}`,
    `Engine: ${String(tons * walk)}${plain.xl ? " XL" : ""}`,
    `Walking MP: ${String(walk)}${plain.masc ? ` [${String(walk * 2)}]` : ""}`,
    `Jumping MP: ${String([...jets.values()].reduce((sum, n) => sum + n, 0))}`,
    `Heat Sinks: ${String(plain.sinks)} ${plain.double ? "Double" : "Single"}`,
    ...(quad || !plain.arms ? [] : [`Actuators: L: ${plain.arms.L} R: ${plain.arms.R}`]),
    `Armor Factor: ${String(Object.values(armor).reduce((sum, n) => sum + n, 0))} pts ${plain.ferro ? "Ferro-Fibrous" : "Standard"}`,
    `Head: 3 ${String(armor.HD)}`,
    `Center Torso: 2 ${String(armor.CT)}`,
    `Center Torso (Rear): ${String(armor.CTR)}`,
    `L/R Side Torso: 2 ${pair("LT", "RT")}`,
    `L/R Side Torso (Rear): ${pair("LTR", "RTR")}`,
    ...(quad ? [`L/R Front Leg: 5 ${pair("LA", "RA")}`, `L/R Rear Leg: 5 ${pair("LL", "RL")}`] : [`L/R Arm: 4 ${pair("LA", "RA")}`, `L/R Leg: 5 ${pair("LL", "RL")}`]),
    "Weapons and Ammo Location Critical Tonnage",
    ...(jets.size > 0 ? [`(Jump Jet Loc: ${[...jets].map(([loc, n]) => `${String(n)} ${loc}`).join(", ")})`] : []),
    ...rows,
    ...(plain.myomer ? ["Triple-Strength Myomer"] : []),
    ...(plain.computer ? ["Targeting Computer 1 1"] : []),
    "",
  ].join("\n");
  const read = readSheet(sheet, catalog);
  return {
    ...read,
    tool: plain.tool,
    opening: `We read this from a file of ${plain.tool}. It is not saved until you save it. The file does not name its designer.`,
    chassis: plain.chassis,
    model: plain.model,
    notes: read.notes.filter((note) => !note.startsWith("The sheet's walking speed doubles")).map((note) => note.replace(/^(The sheet does not say where) \d+ of the heat sinks (?:is|are),/, "$1 the heat sinks outside the engine are,").replace(/\bthe sheet\b/g, "the file").replace(/\bThe sheet\b/g, "The file")),
  };
}
export const MASC_NOTE = "The file does not say where the MASC is, so we chose. Move it as you like in the editor.";
