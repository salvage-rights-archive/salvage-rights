// What every MechWarrior RPG converter hands back: the wargame figures the book's own rule gives for a character, each with the sum
// in plain words and the page it comes from. Nothing here throws: an input outside what the book's table covers is read at the
// table's edge and the conversion says so in `notes`.

import type { RpgEditionId } from "../data/rpg-edition-years";

// The ids live with the editions' years (data/rpg-edition-years.ts), which data/ also reads.
export type { RpgEditionId };

/** A book and the page (or pages) a figure comes from, as the player will see it: "MechWarrior, First Edition" and "p. 90". */
export interface Cite {
  book: string;
  page: string;
}

/** One wargame number. `value` is what the rule gives with no limit put on it: a Gunnery can come out below 0 or above 8 here, and the
 * limit of the wargame edition it goes into is applied where it is placed on a unit (rpg/range.ts). */
export interface Figure {
  value: number;
  /** The sum in plain words, such as "base target 8 for DEX 7, minus level 3 = 5". */
  working: string;
  cite: Cite[];
}

/** One weapon type's own Gunnery (MechWarrior, Third Edition and the Classic BattleTech RPG give one for each). */
export interface WeaponGunnery {
  id: string;
  label: string;
  figure: Figure;
  /** True for the one whose number is the conversion's Gunnery. */
  onSheet: boolean;
}

export interface Conversion {
  edition: RpgEditionId;
  /** What goes in the Gunnery place on a unit's sheet. */
  gunnery: Figure;
  piloting: Figure;
  /** The Alpha Strike Skill: the book's own table where it has one, else the Alpha Strike book's rule for a Classic pilot's skills. */
  alphaStrike: Figure;
  /** Set where the edition gives a Gunnery per weapon type. */
  weapons?: WeaponGunnery[];
  /** Plain-words notes: an input read at a table's edge, a printed example that differs from its table, what the rule leaves out. */
  notes: string[];
}

/** The editions' book names, in one place so a cite reads the same wherever it is shown. */
export const BOOKS = {
  mw1: "MechWarrior, First Edition (FASA 1607, 1986)",
  mw2: "MechWarrior, Second Edition (FASA 1641, 1991)",
  mw2Companion: "MechWarrior Companion (FASA 1671, 1995)",
  mw3: "MechWarrior, Third Edition (FASA 1715, 1999, corrected third printing)",
  classicRpg: "Classic BattleTech RPG (FanPro 35030, 2006)",
  atow: "A Time of War (Catalyst, 2022 corrected third printing)",
  destiny: "MechWarrior: Destiny (Catalyst, 2022 corrected third printing)",
  asce: "Alpha Strike: Commander's Edition (2024 printing)",
} as const;

/** A whole number kept inside [min, max]. `note` is set when what was typed had to change (not a number, a fraction, or outside the range). */
export function whole(raw: number, min: number, max: number, name: string): { value: number; note?: string } {
  const value = Number.isFinite(raw) ? Math.min(max, Math.max(min, Math.trunc(raw))) : min;
  if (Number.isFinite(raw) && value === raw) return { value };
  return { value, note: `${name} was read as ${String(value)}: it is a whole number from ${String(min)} to ${String(max)}.` };
}

/** Reads several named numbers, returning them and the notes for those that had to change. */
export function readWhole<K extends string>(fields: Record<K, { raw: number; min: number; max: number; name: string }>): { values: Record<K, number>; notes: string[] } {
  const values = {} as Record<K, number>;
  const notes: string[] = [];
  for (const key of Object.keys(fields) as K[]) {
    const field = fields[key];
    const read = whole(field.raw, field.min, field.max, field.name);
    values[key] = read.value;
    if (read.note !== undefined) notes.push(read.note);
  }
  return { values, notes };
}

/** "+3" for a bonus, "-2" shown with a true minus, "0" bare: how a skill bonus or a signed figure is written in a working line. */
export const signed = (n: number): string => (n > 0 ? `+${String(n)}` : n < 0 ? `−${String(-n)}` : "0");

/** A number in a working line, with a true minus sign for a negative. */
export const num = (n: number): string => (n < 0 ? `−${String(-n)}` : String(n));
