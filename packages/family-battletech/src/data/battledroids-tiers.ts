// The three tiers of Battledroids, A Game of Armored Combat (FASA 1604, 1984; plan `battledroids`, task 7; audit s. 7.1): Basic (pp. 1-6), Advanced (pp. 7-13)
// and Expert (pp. 14-25, every section optional), with the Basic Game Statistics table of p. 6. The table's figures are read on the page image; the words are
// ours. A tier is how much of the book a game uses, not a rules level: the book prints no level word (audit s. 9).
import type { PlayTiers } from "./master-rules";

/** The tiers as the book grades its game. The Expert pages hold the design chapter (pp. 23-25), so a record with no tier saved is an Expert one. */
export const BATTLEDROIDS_TIERS: PlayTiers = {
  rows: [
    {
      id: "basic",
      label: "Basic",
      pages: "pp. 1-6",
      adds: "One droid a side, played with a few abstract figures: an Armor Value and a Damage Value for each range band, from the Basic Game Statistics table. No record sheet, no single weapons and no heat.",
    },
    {
      id: "advanced",
      label: "Advanced",
      pages: "pp. 7-13",
      adds: "The record sheet and each weapon of the Weapons Table: to-hit modifiers and minimum range, torso twist, partial cover, hit location, armor and structure boxes, punching and kicking, structural integrity and heat.",
    },
    {
      id: "expert",
      label: "Expert",
      pages: "pp. 14-25",
      optional: true,
      adds: "DroidWarriors with skills and consciousness, falling and standing, critical hits, aimed shots, pushing and charging, tanks, jeeps and infantry, and the design rules. Every section is optional.",
    },
  ],
  statistics: { page: 6 },
};

/** One row of the Basic Game Statistics table (p. 6): move, jump (null where the droid has none), the Armor Value and the Damage Value at contact, short, medium
 * and long range (null where it cannot reach). The book gives no rule to derive them from a sheet. */
export interface BasicStatistics {
  droid: string;
  /** The name as the table spells it, where that is not the droid's name (a slip of the book's). */
  printed?: string;
  move: number;
  jump: number | null;
  armor: number;
  contact: number;
  short: number;
  medium: number;
  long: number | null;
}

export const BASIC_STATISTICS: readonly BasicStatistics[] = [
  { droid: "Stinger", move: 6, jump: 6, armor: 5, contact: 3, short: 6, medium: 5, long: null },
  { droid: "Wasp", move: 6, jump: 6, armor: 5, contact: 3, short: 6, medium: 5, long: null },
  { droid: "Shadow Hawk", printed: "Shawdow Hawk", move: 5, jump: 3, armor: 9, contact: 7, short: 7, medium: 9, long: 6 },
  { droid: "Phoenix Hawk", move: 6, jump: 6, armor: 8, contact: 7, short: 11, medium: 10, long: 6 },
  { droid: "Griffin", move: 5, jump: 6, armor: 8, contact: 7, short: 7, medium: 9, long: 9 },
  { droid: "Archer", move: 4, jump: null, armor: 11, contact: 8, short: 7, medium: 15, long: 12 },
  { droid: "Crusader", move: 4, jump: null, armor: 10, contact: 8, short: 11, medium: 16, long: 10 },
  { droid: "Warhammer", move: 4, jump: null, armor: 9, contact: 8, short: 16, medium: 16, long: 11 },
  { droid: "Rifleman", printed: "Riffleman", move: 4, jump: null, armor: 7, contact: 7, short: 14, medium: 14, long: 14 },
  { droid: "Marauder", move: 4, jump: null, armor: 10, contact: 9, short: 16, medium: 16, long: 12 },
];

/** The Basic row of a droid by its chassis name, where the table lists it. */
export const basicStatisticsOf = (chassis: string): BasicStatistics | undefined => BASIC_STATISTICS.find((row) => row.droid === chassis.trim());

/** The tier a record is built at: the one saved, if the edition prints it, else Expert (its design rules are the Expert game's). */
export const tierOf = (record: { tier?: string }, tiers: PlayTiers = BATTLEDROIDS_TIERS): string =>
  tiers.rows.find((row) => row.id === record.tier)?.id ?? "expert";
