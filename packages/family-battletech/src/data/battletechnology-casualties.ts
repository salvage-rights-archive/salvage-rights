// The Adjusted Dice Roll casualty table of BattleTechnology issue 20, "One Man, One Death" (printed p. 38, 1993): casualties to an infantry unit for each weapon system and each adjusted 2D6 roll.
// Read value by value on the page image. The table's label row prints the roll columns 0 to 16, but every data row runs one column past the 16, so the columns are 0 to 17; the rows are right-aligned, which
// is how each row's first column is found. A roll below a row's first column inflicts none; a roll above 17 is read at 17 (the table's edge).
//
// Printed slips kept as printed (nothing in the book decides them): the Cluster AC/10 prints 19 where the run 8, ?, 11 wants a 9 or a 10; the SRM-2 Inferno prints 55 in a run of 5, ?, 6; the pulse
// medium laser row is the pulse large laser row figure for figure. See CASUALTY_SLIPS.

export type CasualtyGroup = "standard" | "pulse" | "ballistic" | "missile" | "artillery" | "other" | "elemental";

export interface CasualtyRow {
  /** Group and name as a slug: "pulse-large-laser" (the names repeat across groups). */
  id: string;
  group: CasualtyGroup;
  name: string;
  /** True for the rows the table marks as Clan weapons only. */
  clanOnly?: true;
  /** The first adjusted roll the row inflicts casualties at; its values run from here to 17. */
  from: number;
  values: readonly number[];
}

export const CASUALTY_TABLE: readonly CasualtyRow[] = [
  { id: "standard-large-laser", group: "standard", name: "Large Laser", from: 3, values: [1, 1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5] },
  { id: "standard-medium-laser", group: "standard", name: "Medium Laser", from: 4, values: [1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
  { id: "standard-small-laser", group: "standard", name: "Small Laser", from: 4, values: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3] },
  { id: "standard-ppc", group: "standard", name: "PPC", from: 3, values: [1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5] },
  { id: "pulse-large-laser", group: "pulse", name: "Large Laser", from: 3, values: [1, 1, 2, 2, 2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 7] },
  { id: "pulse-medium-laser", group: "pulse", name: "Medium Laser", from: 3, values: [1, 1, 2, 2, 2, 3, 3, 4, 5, 5, 5, 6, 6, 7, 7] },
  { id: "pulse-small-laser", group: "pulse", name: "Small Laser", from: 2, values: [1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7, 8, 9, 10, 11, 12] },
  { id: "pulse-flamer", group: "pulse", name: "Flamer", from: 3, values: [1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 7, 8] },
  { id: "ballistic-gauss-rifle", group: "ballistic", name: "Gauss Rifle", from: 3, values: [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4] },
  { id: "ballistic-ac-2", group: "ballistic", name: "AC/2", from: 4, values: [1, 1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4] },
  { id: "ballistic-ac-5", group: "ballistic", name: "AC/5", from: 4, values: [1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5, 6, 7, 7] },
  { id: "ballistic-ac-10", group: "ballistic", name: "AC/10", from: 3, values: [1, 1, 2, 2, 3, 3, 4, 6, 7, 8, 9, 10, 11, 12, 14] },
  { id: "ballistic-ac-20", group: "ballistic", name: "AC/20", from: 2, values: [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 14, 15, 16, 18, 20] },
  { id: "ballistic-cluster-ac-2", group: "ballistic", name: "Cluster AC/2", clanOnly: true, from: 3, values: [1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6, 6] },
  { id: "ballistic-cluster-ac-5", group: "ballistic", name: "Cluster AC/5", clanOnly: true, from: 2, values: [1, 1, 1, 2, 2, 2, 3, 4, 5, 6, 7, 7, 8, 9, 10, 10] },
  { id: "ballistic-cluster-ac-10", group: "ballistic", name: "Cluster AC/10", clanOnly: true, from: 2, values: [1, 2, 3, 4, 5, 6, 7, 8, 19, 11, 12, 12, 13, 14, 15, 16] },
  { id: "ballistic-cluster-ac-20", group: "ballistic", name: "Cluster AC/20", clanOnly: true, from: 1, values: [1, 2, 3, 5, 7, 9, 11, 12, 13, 15, 16, 18, 19, 20, 22, 23, 24] },
  { id: "ballistic-machine-gun", group: "ballistic", name: "Machine Gun", from: 2, values: [1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 9, 10, 12, 12, 14, 16] },
  { id: "missile-lrm-5", group: "missile", name: "LRM-5", from: 4, values: [1, 1, 1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6] },
  { id: "missile-lrm-10", group: "missile", name: "LRM-10", from: 3, values: [1, 1, 1, 2, 2, 3, 4, 6, 7, 8, 8, 9, 9, 10, 10] },
  { id: "missile-lrm-15", group: "missile", name: "LRM-15", from: 3, values: [1, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
  { id: "missile-lrm-20", group: "missile", name: "LRM-20", from: 2, values: [1, 1, 2, 3, 5, 7, 8, 10, 11, 12, 13, 14, 16, 18, 19, 20] },
  { id: "missile-srm-2", group: "missile", name: "SRM-2", from: 4, values: [1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
  { id: "missile-srm-4", group: "missile", name: "SRM-4", from: 3, values: [1, 1, 2, 2, 2, 3, 4, 6, 7, 7, 7, 8, 8, 8, 8] },
  { id: "missile-srm-6", group: "missile", name: "SRM-6", from: 3, values: [1, 2, 3, 4, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 12] },
  { id: "missile-srm-2-inferno", group: "missile", name: "SRM-2 Inferno", from: 3, values: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 55, 6] },
  { id: "artillery-arrow-iv", group: "artillery", name: "Arrow IV", from: 2, values: [3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 25] },
  { id: "artillery-arrow-iv-adj", group: "artillery", name: "Arrow IV, adj", from: 3, values: [2, 3, 4, 6, 8, 9, 10, 11, 12, 13, 13, 14, 14, 15, 15] },
  { id: "artillery-arrow-iv-tagged", group: "artillery", name: "Arrow IV, Tagged", from: 4, values: [1, 2, 2, 3, 3, 4, 5, 6, 7, 7, 8, 8, 9, 10] },
  { id: "artillery-long-tom", group: "artillery", name: "Long Tom", from: 2, values: [3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 25] },
  { id: "artillery-sniper-long-tom-adj", group: "artillery", name: "Sniper/Long Tom adj", from: 3, values: [2, 3, 4, 6, 8, 9, 10, 11, 12, 13, 13, 14, 14, 15, 15] },
  { id: "artillery-thumper-sniper-adj", group: "artillery", name: "Thumper/Sniper adj", from: 4, values: [1, 2, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9, 10, 10] },
  { id: "artillery-thumper-adj", group: "artillery", name: "Thumper adj", from: 5, values: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5] },
  { id: "other-kicks", group: "other", name: "Kicks", from: 5, values: [1, 1, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6] },
  { id: "other-thrashing", group: "other", name: "Thrashing", from: 3, values: [1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 7, 8, 8] },
  { id: "other-ap-pods", group: "other", name: "AP Pods", from: 4, values: [1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 8, 8] },
  { id: "other-ap-pods-inf-closing", group: "other", name: "AP Pods, inf closing", from: 2, values: [1, 2, 2, 3, 3, 5, 5, 6, 7, 8, 9, 10, 10, 11, 12, 12] },
  { id: "elemental-machine-gun", group: "elemental", name: "Machine Gun", from: 2, values: [1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9] },
  { id: "elemental-flamer", group: "elemental", name: "Flamer", from: 4, values: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5] },
  { id: "elemental-hand-to-hand-and-mg", group: "elemental", name: "Hand to Hand and MG", from: 2, values: [1, 1, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 10] },
  { id: "elemental-hth-flamer", group: "elemental", name: "HTH & Flamer", from: 3, values: [1, 1, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6] },
];

/** The slips of the print, in our words: [row id, the roll, what the page has]. */
export const CASUALTY_SLIPS: readonly (readonly [id: string, roll: number | null, text: string])[] = [
  ["ballistic-cluster-ac-10", 10, "prints 19 between 8 and 11; the run reads 9 or 10, and the print is kept"],
  ["missile-srm-2-inferno", 16, "prints 55 between 5 and 6; the run reads 5, and the print is kept"],
  ["pulse-medium-laser", null, "the row is the pulse large laser row figure for figure; nothing in the book says which is right, and the print is kept"],
];
