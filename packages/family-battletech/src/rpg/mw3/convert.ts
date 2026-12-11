// MechWarrior, Third Edition (FASA 1715, 1999) and the Classic BattleTech RPG (FanPro 35030, 2006, the same book renamed):
// the BattleTech Skills Conversion Table, "Vehicular Combat", pp. 126-127 in both books. Read on the page images of the corrected third printing
// (MW3, p. 126) and of the FanPro book (its own p. 126); the two tables agree row for row.
//
//   Skill bonus   Piloting (Driving)   Gunnery
//   Unskilled          7                  6
//   +0                 6                  5
//   +1                 5                  4
//   +2                 4                  4
//   +3                 4                  3
//   +4                 3                  3
//   +5                 3                  2
//   +6                 2                  2
//   +7                 2                  1
//   +8                 1                  1
//   +9                 1                  0
//   +10                0                  0
//
// p. 126: Piloting uses "the skill appropriate to the vehicle being used" (Piloting/BattleMech for a 'Mech); Gunnery is converted for each type
// of weapon, from the Gunnery subskill for that weapon and mount (Humanoid for a 'Mech). The worked example on p. 127 (Laser +6, Ballistic +3,
// Missile +4 in a 'Mech) gives lasers 2, "ballistic weapons using a Gunnery Skill of 4" and missiles 3. The table gives 3 for a +3, so the
// example's 4 differs from its own table in both books; the table is used and the conversion says so.
import { alphaStrikeFromClassic } from "../alpha-strike";
import { BOOKS, num, signed, whole } from "../types";
import type { Cite, Conversion, Figure, WeaponGunnery } from "../types";

/** A skill bonus, or null for "Unskilled" (the character has no such skill). */
export type Bonus = number | null;

export const SKILL_BONUS = { min: 0, max: 10 };

/** The table by skill bonus 0 to 10: [Piloting (Driving), Gunnery]. Index 0 is +0. */
export const CONVERSION: readonly (readonly [number, number])[] = [
  [6, 5],
  [5, 4],
  [4, 4],
  [4, 3],
  [3, 3],
  [3, 2],
  [2, 2],
  [2, 1],
  [1, 1],
  [1, 0],
  [0, 0],
];
/** The Unskilled row: [Piloting (Driving), Gunnery]. */
export const UNSKILLED: readonly [number, number] = [7, 6];

export interface Mw3Input {
  /** The Piloting subskill that fits the unit: Piloting/BattleMech for a 'Mech. */
  pilotingBonus: Bonus;
  /** The Gunnery subskill for each weapon type, for the mount the unit has (Humanoid for a 'Mech). */
  gunnery: { laser: Bonus; ballistic: Bonus; missile: Bonus };
}

export const WEAPON_TYPES = [
  ["laser", "Laser"],
  ["ballistic", "Ballistic"],
  ["missile", "Missile"],
] as const;

type Edition = "mw3" | "classic-rpg";

const bookOf = (edition: Edition): string => (edition === "mw3" ? BOOKS.mw3 : BOOKS.classicRpg);
const citeOf = (edition: Edition): Cite => ({ book: bookOf(edition), page: "pp. 126-127" });

/** One row of the table for a bonus: the bonus is held to +0 to +10, and the note says when it had to be. */
function row(bonus: Bonus, name: string): { piloting: number; gunnery: number; label: string; note?: string } {
  if (bonus === null) return { piloting: UNSKILLED[0], gunnery: UNSKILLED[1], label: "unskilled" };
  const read = whole(bonus, SKILL_BONUS.min, SKILL_BONUS.max, name);
  const [piloting, gunnery] = CONVERSION[read.value] ?? CONVERSION[0] ?? UNSKILLED;
  return { piloting, gunnery, label: signed(read.value), ...(read.note === undefined ? {} : { note: read.note }) };
}

export function convertMw3(input: Mw3Input, edition: Edition = "mw3"): Conversion {
  const notes: string[] = [];
  const cite = citeOf(edition);
  const p = row(input.pilotingBonus, "Piloting skill bonus");
  if (p.note !== undefined) notes.push(p.note);
  const piloting: Figure = {
    value: p.piloting,
    working: `Piloting skill ${p.label}: the table gives Piloting ${String(p.piloting)}.`,
    cite: [cite],
  };

  const each: WeaponGunnery[] = WEAPON_TYPES.map(([id, label]) => {
    const r = row(input.gunnery[id], `${label} Gunnery bonus`);
    if (r.note !== undefined) notes.push(r.note);
    return {
      id,
      label,
      onSheet: false,
      figure: { value: r.gunnery, working: `${label} Gunnery ${r.label}: the table gives Gunnery ${String(r.gunnery)}.`, cite: [cite] },
    };
  });
  // The best (lowest) number goes on the sheet; the first of equals in the book's order of lasers, ballistic, missiles.
  let best = 0;
  each.forEach((w, i) => {
    if (w.figure.value < (each[best]?.figure.value ?? Infinity)) best = i;
  });
  const chosen = each[best];
  if (chosen) chosen.onSheet = true;
  const gunneryValue = chosen?.figure.value ?? UNSKILLED[1];
  const gunnery: Figure = {
    value: gunneryValue,
    working: `A unit has one Gunnery on its sheet, and the book gives one for each weapon type; the best, ${(chosen?.label ?? "Laser").toLowerCase()} at ${num(gunneryValue)}, is used. The others are listed below.`,
    cite: [cite],
  };
  if (WEAPON_TYPES.some(([id]) => input.gunnery[id] === 3)) {
    notes.push(
      "A Gunnery bonus of +3 gives Gunnery 3 in the table. The book's own example (p. 127) prints 4 for a +3 ballistic skill, which differs from its table; the table is used here.",
    );
  }
  return {
    edition,
    gunnery,
    piloting,
    alphaStrike: alphaStrikeFromClassic(gunneryValue, p.piloting),
    weapons: each,
    notes,
  };
}
