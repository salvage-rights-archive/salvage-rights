// What the printed record sheet shows that is not a figure of the 'Mech itself: the heat effects, the damage tracks and the
// arrangement of the critical table. Plain data; nothing here runs. The arrangement follows the published record sheets
// (Record Sheets: Jihad, 2022), which players know; the drawing and the words are ours.

import type { LocationCode } from "../rules/mech";

/** The Heat Data table: what each heat level does to a 'Mech. Read from the Core Rulebook's Heat Data table (printed p. 103,
 * "Heat Data Table with color-coded effects overlay") and checked against the Heat Data block of the published record sheet
 * (Record Sheets: Jihad), whose wording this follows. The page number is the one in the text extract's page header: "text",
 * not settled against the page image. */
export const HEAT_EFFECTS: { cite: { book: string; page: number }; checked: "page" | "text"; rows: { level: number; effect: string }[] } = {
  cite: { book: "BattleTech Core Rulebook", page: 103 },
  checked: "text",
  rows: [
    { level: 30, effect: "Shutdown" },
    { level: 28, effect: "Ammo Exp. avoid on 8+" },
    { level: 26, effect: "Shutdown, avoid on 10+" },
    { level: 25, effect: "-5 Movement Points" },
    { level: 24, effect: "+4 Modifier to Fire" },
    { level: 23, effect: "Ammo Exp. avoid on 6+" },
    { level: 22, effect: "Shutdown, avoid on 8+" },
    { level: 20, effect: "-4 Movement Points" },
    { level: 19, effect: "Ammo Exp. avoid on 4+" },
    { level: 18, effect: "Shutdown, avoid on 6+" },
    { level: 17, effect: "+3 Modifier to Fire" },
    { level: 15, effect: "-3 Movement Points" },
    { level: 14, effect: "Shutdown, avoid on 4+" },
    { level: 13, effect: "+2 Modifier to Fire" },
    { level: 10, effect: "-2 Movement Points" },
    { level: 8, effect: "+1 Modifier to Fire" },
    { level: 5, effect: "-1 Movement Points" },
  ],
};

/** The heat scale runs from 0 to this level, with an Overflow box above it. */
export const HEAT_SCALE_TOP = 30;

/** A book's heat scale as its sheet prints it. */
export interface SheetHeat {
  /** The book the scale is read from, and its printed page. */
  cite: { book: string; page: number };
  /** The highest level the scale has a box for. */
  top: number;
  /** Whether the sheet draws an Overflow box above the top level: the Fourth Edition's scale stops at 30 (r.p32), so its does not. */
  overflow: boolean;
  rows: { level: number; effect: string }[];
  /** A line the sheet prints under the table where the book's own sheet and text disagree and the scale follows one. */
  note?: string;
}

/** The heat scale the current editions' sheets print: the Core Rulebook's, with an Overflow box above the top level. */
export const SHEET_HEAT: SheetHeat = { cite: HEAT_EFFECTS.cite, top: HEAT_SCALE_TOP, overflow: true, rows: HEAT_EFFECTS.rows };

/** How the sheet names a heat sink type and how much heat one sink takes away. Types not here print as they are named. */
export const SHEET_HEAT_SINKS: Record<string, { label: string; perSink: number }> = {
  single: { label: "Single", perSink: 1 },
  double: { label: "Double", perSink: 2 },
  "double-clan": { label: "Double", perSink: 2 },
  compact: { label: "Compact", perSink: 1 },
  laser: { label: "Laser", perSink: 2 },
  "double-prototype": { label: "Double (Prototype)", perSink: 2 },
  "double-recovered": { label: "Double (Prototype)", perSink: 2 },
};

/** The Hits Taken track: the Consciousness number needed after each hit, the last being death. */
export const CONSCIOUSNESS = ["3", "5", "7", "10", "11", "Dead"];

/** A book's own record sheet where it differs from the later sheets in more than its heat scale (Battledroids, FASA 1604, 1984; audit s. 8): how it
 * names and lays out the warrior block, the heat sink boxes and the critical chart. Every field is what the sheet draws, in our words. */
export interface SheetOwn {
  /** The heat sink boxes the sheet draws, a fixed grid whatever the droid holds (a design with more sinks than the grid has boxes gets more columns). */
  heatSinkGrid: { columns: number; rows: number };
  /** The warrior block: its title, the two skill lines and the line over the hit boxes. */
  warrior: { title: string; pilot: string; gunnery: string; hits: string };
  /** The marks over a location's groups of six slots: the first die of a critical roll picks the group (1 to 3 the first, 4 to 6 the second). */
  groupMarks: [string, string];
  /** The hit boxes under the center torso. */
  hitBoxes: { label: string; boxes: number }[];
}

/** The critical hit boxes under the center torso: what each hit counts. */
export const CRITICAL_BOXES: { label: string; boxes: number }[] = [
  { label: "Engine Hits", boxes: 3 },
  { label: "Gyro Hits", boxes: 2 },
  { label: "Sensor Hits", boxes: 2 },
  { label: "Life Support", boxes: 1 },
];

/** The hit boxes the critical table draws for a gyro type: a heavy-duty gyro survives two critical hits and is destroyed by the third
 * (Total Warfare p. 126); every other gyro is destroyed by the second. Total Warfare errata v11.01, p. 22 only changes what the first
 * heavy-duty hit does in play (no Piloting Skill Roll, +1 on later ones), not the box count. */
export const criticalBoxes = (gyro: string): { label: string; boxes: number }[] =>
  CRITICAL_BOXES.map((row) => (row.label === "Gyro Hits" && gyro === "heavy-duty" ? { ...row, boxes: 3 } : row));

/** A Land-Air Mech record sheet's hit boxes (IO:AE, the LAM Record Sheet): Avionics and Landing Gear added to the usual four, in the order the sheet prints them. */
export const lamCriticalBoxes = (gyro: string, quad = false): { label: string; boxes: number }[] => {
  const usual = criticalBoxes(gyro);
  // The fan-made four-legged one has one slot of conversion gear in their place (data/quad-lam.ts).
  if (quad) return [...usual, { label: "Conversion Gear", boxes: 1 }];
  const of = (label: string) => usual.find((row) => row.label === label) ?? { label, boxes: 1 };
  return [{ label: "Avionics", boxes: 3 }, of("Engine Hits"), of("Gyro Hits"), of("Sensor Hits"), { label: "Landing Gear", boxes: 1 }, of("Life Support")];
};

/** The critical table's columns, left to right and top to bottom, as the published sheet arranges them. A quad's four legs take the
 * arms' and legs' places. */
export const SHEET_COLUMNS: Record<string, LocationCode[][]> = {
  biped: [["LA", "LT", "LL"], ["HD", "CT"], ["RA", "RT", "RL"]],
  quad: [["FLL", "LT", "RLL"], ["HD", "CT"], ["FRL", "RT", "RRL"]],
  // A tripod has too much for three columns of a page, so its three legs stand together in a fourth.
  tripod: [["LA", "LT"], ["HD", "CT"], ["RA", "RT"], ["LL", "CL", "RL"]],
  "armless-tripod": [["LM", "LL"], ["HD", "CT"], ["RM", "RL"], ["CM", "CL"]],
  // The fan-made hexapod is laid out as a quad, with its middle legs in a fourth column.
  hexapod: [["FLL", "LT", "RLL"], ["HD", "CT"], ["FRL", "RT", "RRL"], ["MLL", "MRL"]],
};

/** The manufacturer each engine rating is listed under on the Fourth Edition's Fusion Engine Table (r.p41), which prints a manufacturer column the
 * Master Rules tables do not (audit 3.2; owner ruling 27, 2026-12-03). The ratings are the 79 of `ENGINE_WEIGHTS`, 10 to 400 by fives, as the page
 * prints them (its single "Vox" at 280 kept as it stands). */
export const ENGINE_MAKERS: Record<number, string> = {
  10: "Omni",
  15: "GM",
  20: "Pitban",
  25: "Omni",
  30: "Nissan",
  35: "VOX",
  40: "GM",
  45: "GM",
  50: "DAV",
  55: "VOX",
  60: "Leenex",
  65: "Nissan",
  70: "Omni",
  75: "GM",
  80: "VOX",
  85: "DAV",
  90: "DAV",
  95: "Nissan",
  100: "Hermes",
  105: "DAV",
  110: "GM",
  115: "GM",
  120: "GM",
  125: "Vlar",
  130: "Magna",
  135: "Hermes",
  140: "Leenex",
  145: "Omni",
  150: "GM",
  155: "GM",
  160: "LTV",
  165: "VOX",
  170: "DAV",
  175: "Omni",
  180: "GM",
  185: "GM",
  190: "DAV",
  195: "Nissan",
  200: "Nissan",
  205: "Vlar",
  210: "GM",
  215: "Core Tek",
  220: "DAV",
  225: "VOX",
  230: "Leenex",
  235: "GM",
  240: "Pitban",
  245: "Magna",
  250: "Magna",
  255: "Strand",
  260: "Magna",
  265: "Vlar",
  270: "GM",
  275: "Core Tek",
  280: "Vox",
  285: "Pitban",
  290: "Omni",
  295: "GM",
  300: "Vlar",
  305: "GM",
  310: "Magna",
  315: "GM",
  320: "Pitban",
  325: "VOX",
  330: "VOX",
  335: "Leenex",
  340: "VOX",
  345: "Vlar",
  350: "Magna",
  355: "LTV",
  360: "Hermes",
  365: "Hermes",
  370: "Magna",
  375: "GM",
  380: "GM",
  385: "LTV",
  390: "Magna",
  395: "Hermes",
  400: "LTV",
};

/** What an empty critical slot prints. */
export const EMPTY_SLOT = "Roll Again";

export const TECH_BASE_NAMES: Record<string, string> = { "inner-sphere": "Inner Sphere", clan: "Clan", mixed: "Mixed" };
