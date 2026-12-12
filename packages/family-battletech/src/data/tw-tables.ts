// Total Warfare tables, read on the page images and kept as plain data: the Cluster Hits Table (printed p. 116), the
// 'Mech Hit Location Table (printed p. 119), the Facing After Fall Table (printed p. 68) and the Damage Value groupings
// of the missile weapons (the Weapons and Equipment Tables, printed pp. 303-304, with the rule on p. 114).
//
// The cluster table prints a column for every weapon size from 2 to 30, and 40. A rack of any other size is refused
// with a sentence naming the sizes the page prints, rather than guessed at.
//
// The hit location rows are the three arcs the page prints, in the page's own words, for a biped (four-legged in brackets).

/** The page the cluster columns are read from. */
export const TW_CLUSTER_PAGE = 116;

/** The page the hit location rows are read from. */
export const TW_HIT_LOCATION_PAGE = 119;

/** The rack sizes the Cluster Hits Table prints a column for: 2 to 30, and 40 (p. 116). */
export const TW_CLUSTER_SIZES = [...Array.from({ length: 29 }, (_, index) => index + 2), 40] as const;

/**
 * The Cluster Hits Table (p. 116): for each 2D6 roll, the shots that hit for each weapon size, in the order of
 * `TW_CLUSTER_SIZES` (2, 3, 4 ... 30, 40).
 */
export const TW_CLUSTER_HITS: readonly { roll: number; hits: readonly number[] }[] = [
  { roll: 2, hits: [1, 1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9, 9, 9, 10, 10, 12] },
  { roll: 3, hits: [1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9, 9, 9, 10, 10, 12] },
  { roll: 4, hits: [1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11, 11, 12, 12, 18] },
  { roll: 5, hits: [1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16, 16, 17, 17, 17, 18, 18, 24] },
  { roll: 6, hits: [1, 2, 2, 3, 4, 4, 5, 5, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16, 16, 17, 17, 17, 18, 18, 24] },
  { roll: 7, hits: [1, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16, 16, 17, 17, 17, 18, 18, 24] },
  { roll: 8, hits: [2, 2, 3, 3, 4, 4, 5, 5, 6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 16, 16, 17, 17, 17, 18, 18, 24] },
  { roll: 9, hits: [2, 2, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 12, 13, 14, 14, 15, 16, 17, 18, 19, 20, 21, 21, 22, 23, 23, 24, 32] },
  { roll: 10, hits: [2, 3, 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 12, 13, 14, 14, 15, 16, 17, 18, 19, 20, 21, 21, 22, 23, 23, 24, 32] },
  { roll: 11, hits: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 40] },
  { roll: 12, hits: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 40] },
];

/** The shots of a rack that hit on a 2D6 roll, or null when the table prints no column for this rack size. */
export function clusterHits(roll: number, rack: number): number | null {
  const column = (TW_CLUSTER_SIZES as readonly number[]).indexOf(rack);
  if (column < 0) return null;
  const row = TW_CLUSTER_HITS.find((one) => one.roll === Math.min(12, Math.max(2, roll)));
  return row?.hits[column] ?? null;
}

/** The pages the missile weapons' Damage Value groupings are read from (Weapons and Equipment Tables). */
export const TW_GROUPING_PAGES = [303, 304] as const;

/**
 * The most damage one Damage Value grouping of a missile weapon carries: the number after "C" in the Damage column
 * ("1/Msl, C5/20" for an LRM 20, "2/Msl, C2/6" for an SRM 6; pp. 303-304, rule on p. 114). Matched on the start of the
 * weapon's name. A launcher not listed here has no grouping the board has entered.
 */
export const TW_MISSILE_GROUPING: readonly { name: RegExp; group: number }[] = [
  { name: /^streak srm/i, group: 2 },
  { name: /^srm/i, group: 2 },
  { name: /^lrm/i, group: 5 },
  { name: /^mrm/i, group: 5 },
  { name: /^atm/i, group: 5 },
  { name: /^rocket launcher/i, group: 5 },
];

/** The grouping of a missile weapon by its name, or null when the board has not entered its family. */
export function missileGrouping(name: string): number | null {
  return TW_MISSILE_GROUPING.find((one) => one.name.test(name.trim()))?.group ?? null;
}

/** The three arcs the page prints. */
export type HitArc = "left" | "front" | "right";

/** The places of the 'Mech Hit Location Table, one row for each 2D6 result from 2 to 12, in the page's words. */
export const TW_HIT_LOCATIONS: readonly { roll: number; left: string; front: string; right: string }[] = [
  { roll: 2, left: "Left Torso [critical]", front: "Center Torso [critical]", right: "Right Torso [critical]" },
  { roll: 3, left: "Left Leg (Left Rear Leg)", front: "Right Arm (Right Front Leg)", right: "Right Leg (Right Rear Leg)" },
  { roll: 4, left: "Left Arm (Left Front Leg)", front: "Right Arm (Right Front Leg)", right: "Right Arm (Right Front Leg)" },
  { roll: 5, left: "Left Arm (Left Front Leg)", front: "Right Leg (Right Rear Leg)", right: "Right Arm (Right Front Leg)" },
  { roll: 6, left: "Left Leg (Left Rear Leg)", front: "Right Torso", right: "Right Leg (Right Rear Leg)" },
  { roll: 7, left: "Left Torso", front: "Center Torso", right: "Right Torso" },
  { roll: 8, left: "Center Torso", front: "Left Torso", right: "Center Torso" },
  { roll: 9, left: "Right Torso", front: "Left Leg (Left Rear Leg)", right: "Left Torso" },
  { roll: 10, left: "Right Arm (Right Front Leg)", front: "Left Arm (Left Front Leg)", right: "Left Arm (Left Front Leg)" },
  { roll: 11, left: "Right Leg (Right Rear Leg)", front: "Left Arm (Left Front Leg)", right: "Left Leg (Left Rear Leg)" },
  { roll: 12, left: "Head", front: "Head", right: "Head" },
];

/** The place a 2D6 result hits in this arc, or null for a roll outside 2 to 12. */
export function hitLocation(roll: number, arc: HitArc): string | null {
  return TW_HIT_LOCATIONS.find((one) => one.roll === roll)?.[arc] ?? null;
}

/** The page the Facing After Fall Table is read from. */
export const TW_FACING_AFTER_FALL_PAGE = 68;

/**
 * The Facing After Fall Table (p. 68): for a 1D6 roll, the hexsides the 'Mech turns (clockwise is plus) and the column of
 * the 'Mech Hit Location Table the fall's damage is read in.
 */
export const TW_FACING_AFTER_FALL: readonly { roll: number; turn: number; column: "front" | "left" | "right" | "rear" }[] = [
  { roll: 1, turn: 0, column: "front" },
  { roll: 2, turn: 1, column: "right" },
  { roll: 3, turn: 2, column: "right" },
  { roll: 4, turn: 3, column: "rear" },
  { roll: 5, turn: -2, column: "left" },
  { roll: 6, turn: -1, column: "left" },
];
