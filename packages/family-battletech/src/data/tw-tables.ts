// Two Total Warfare tables, read on the page images and kept as plain data: the Cluster Hits Table (printed p. 113) and the
// 'Mech Hit Location Table (printed p. 119).
//
// Only the cluster columns the board's racks read are kept: a launcher of 2, 4, 5, 6, 8, 10, 15, 20, 30 or 40 tubes. A rack
// of any other size is refused with a sentence naming the sizes that are entered, rather than guessed at.
//
// The hit location rows are the three arcs the page prints, in the page's own words, for a biped (four-legged in brackets).

/** The page the cluster columns are read from. */
export const TW_CLUSTER_PAGE = 113;

/** The page the hit location rows are read from. */
export const TW_HIT_LOCATION_PAGE = 119;

/** The rack sizes whose column is entered. */
export const TW_CLUSTER_SIZES = [2, 4, 5, 6, 8, 10, 15, 20, 30, 40] as const;

/**
 * The Cluster Hits Table: for each 2D6 roll, the shots that hit for each entered weapon size, in the order of
 * `TW_CLUSTER_SIZES`.
 */
export const TW_CLUSTER_HITS: readonly { roll: number; hits: readonly number[] }[] = [
  { roll: 2, hits: [1, 1, 1, 2, 3, 3, 5, 6, 10, 12] },
  { roll: 3, hits: [1, 2, 2, 2, 3, 3, 5, 6, 10, 12] },
  { roll: 4, hits: [1, 2, 2, 3, 4, 4, 6, 9, 12, 18] },
  { roll: 5, hits: [1, 2, 3, 3, 4, 6, 9, 11, 18, 24] },
  { roll: 6, hits: [1, 2, 3, 4, 5, 7, 9, 12, 18, 24] },
  { roll: 7, hits: [1, 3, 3, 4, 5, 7, 9, 12, 18, 24] },
  { roll: 8, hits: [2, 3, 3, 4, 5, 7, 9, 12, 18, 24] },
  { roll: 9, hits: [2, 3, 4, 5, 6, 8, 12, 16, 24, 32] },
  { roll: 10, hits: [2, 3, 4, 5, 6, 8, 12, 17, 24, 32] },
  { roll: 11, hits: [2, 4, 5, 6, 8, 10, 15, 20, 30, 40] },
  { roll: 12, hits: [2, 4, 5, 6, 8, 10, 15, 20, 30, 40] },
];

/** The shots of a rack that hit on a 2D6 roll, or null when this rack size has no entered column. */
export function clusterHits(roll: number, rack: number): number | null {
  const column = TW_CLUSTER_SIZES.indexOf(rack as (typeof TW_CLUSTER_SIZES)[number]);
  if (column < 0) return null;
  const row = TW_CLUSTER_HITS.find((one) => one.roll === Math.min(12, Math.max(2, roll)));
  return row?.hits[column] ?? null;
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
