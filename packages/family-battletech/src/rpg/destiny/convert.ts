// MechWarrior: Destiny (Catalyst, 2020; newest printing held: 2022 corrected third printing). "Importing a MechWarrior: Destiny Character",
// Tabletop Integration, p. 175, read on the page image: add the character's RFL to the skill rating and look the sum up.
//
//   Skill + RFL   TW Gunnery   TW Piloting/Driving   Alpha Strike Skill
//   2                6               6                    6
//   3                5               6                    5
//   4                4               5                    4
//   5                4               5                    4
//   6                3               4                    3
//   7                3               3                    3
//   8                2               2                    2
//   9                1               1                    1
//   10+              0               0                    0
//
// The Alpha Strike table is keyed on Gunnery + RFL, so a character has one Alpha Strike Skill, the Gunnery one. The table starts at 2 (the least
// a skill rating of 1 and an RFL of 1 make).
import { BOOKS, num, readWhole } from "../types";
import type { Cite, Conversion, Figure } from "../types";

/** Sum -> [TW Gunnery, TW Piloting/Driving, Alpha Strike Skill], for sums 2 to 9. A sum of 10 or more is 0 in all three. */
export const DESTINY_TABLE: Readonly<Record<number, readonly [number, number, number]>> = {
  2: [6, 6, 6],
  3: [5, 6, 5],
  4: [4, 5, 4],
  5: [4, 5, 4],
  6: [3, 4, 3],
  7: [3, 3, 3],
  8: [2, 2, 2],
  9: [1, 1, 1],
};

export const DESTINY_RATING = { min: 0, max: 10 };
export const DESTINY_RFL = { min: 1, max: 10 };

export interface DestinyInput {
  /** RFL, Reflexes. */
  rfl: number;
  /** The rating of the Gunnery skill (for the unit's kind: BattleMech, combat vehicle or aerospace fighter). */
  gunnery: number;
  /** The rating of the Piloting skill. */
  piloting: number;
}

const cite: Cite = { book: BOOKS.destiny, page: "p. 175" };

/** Looks a sum up in the table's `column`; a sum under 2 is read as 2, and 10 or more is 0. */
export function destinyLookup(sum: number, column: 0 | 1 | 2): number {
  if (sum >= 10) return 0;
  return (DESTINY_TABLE[Math.max(2, sum)] ?? DESTINY_TABLE[2] ?? [6, 6, 6])[column];
}

export function convertDestiny(input: DestinyInput): Conversion {
  const { values: v, notes } = readWhole({
    rfl: { raw: input.rfl, ...DESTINY_RFL, name: "RFL" },
    gunnery: { raw: input.gunnery, ...DESTINY_RATING, name: "Gunnery rating" },
    piloting: { raw: input.piloting, ...DESTINY_RATING, name: "Piloting rating" },
  });
  const gunnerySum = v.gunnery + v.rfl;
  const pilotingSum = v.piloting + v.rfl;
  if (gunnerySum < 2 || pilotingSum < 2) notes.push("The book's table starts at a sum of 2; a lower sum is read as 2.");
  const figure = (sum: number, column: 0 | 1 | 2, rating: number, what: string, table: string): Figure => {
    const value = destinyLookup(sum, column);
    return {
      value,
      working: `${what} ${String(rating)} + RFL ${String(v.rfl)} = ${String(sum)}${sum >= 10 ? " (10 or more)" : ""}: the ${table} table gives ${num(value)}.`,
      cite: [cite],
    };
  };
  return {
    edition: "destiny",
    gunnery: figure(gunnerySum, 0, v.gunnery, "Gunnery", "Total Warfare Gunnery"),
    piloting: figure(pilotingSum, 1, v.piloting, "Piloting", "Total Warfare Piloting/Driving"),
    alphaStrike: figure(gunnerySum, 2, v.gunnery, "Gunnery", "Alpha Strike Skill (keyed on Gunnery + RFL)"),
    notes,
  };
}
