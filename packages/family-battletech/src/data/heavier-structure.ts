// Heavier Internal Structure: a house rule by Coalition, in an article on the old Solaris7 site (30 August 2005). A 'Mech gives 1 to 4% more of its tonnage to
// its internal structure, and each location then holds more armor. docs/house-rule-solaris7-mechs.md is this file for players.
import type { Cite } from "./chassis";

export const HEAVIER_STRUCTURE_CITE: Cite = { book: "Solaris7: Heavier Internal Structure, by Coalition; house rule written by the Salvage Rights Archive Team", page: 1 };

/** By how much each location's armor maximum grows with 1, 2, 3 and 4% of the tonnage: 20, 15, 10 and 5 percent more each time. The head's does not. */
const GAINS: readonly number[] = [0, 20, 35, 45, 50];
export const HEAVIER_STRUCTURE = {
  /** The most percent of the tonnage that still helps. */
  most: GAINS.length - 1,
  /** More slots for a structure or armor type that takes any. */
  extraSlots: 2,
  /** Added to every Piloting Skill Roll. */
  piloting: 1,
} as const;

/** The percent of its tonnage a record adds to its structure: 0 where it has none, or a figure the rule does not know. */
export const heavierStructureOf = (record: { heavierStructure?: number }): number => {
  const n = record.heavierStructure;
  return n !== undefined && Number.isInteger(n) && n > 0 && n <= HEAVIER_STRUCTURE.most ? n : 0;
};

/** A location's armor maximum with the heavier structure, a part point lost. */
export const heavierArmorMaximum = (maximum: number, percent: number): number => Math.floor((maximum * (100 + (GAINS[percent] ?? 0))) / 100);

/** How much more armor a percentage allows, for the editor: "+35%". */
export const heavierArmorGain = (percent: number): string => `+${String(GAINS[percent] ?? 0)}%`;
