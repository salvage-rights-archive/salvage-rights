// MechWarrior, First Edition (FASA 1607, 1986): Gunnery and Piloting from DEX, LRN and the two skill levels.
//
// Read on the page images:
//  - p. 10, the Attribute Cost Table: the last column is the Base Skill Roll Target for each attribute score from 2 to 12.
//  - p. 11, "Skill Roll Targets": a skill's target is the base target of its governing attribute, minus the skill level (one per level).
//    A skill that rests on two attributes (Piloting/Mech is DEX/LRN in the Skills List) averages the two scores, rounded down, and then
//    takes the base target of that average. Gunnery/Mech rests on DEX alone.
//  - p. 12, Gunnery/Mech: "This skill corresponds to and replaces the Gunnery skill in the BattleTech and CityTech boardgames."
//  - p. 90, "Notes on Piloting and Gunnery Skill": the wargame's pilot has a base target "usually 5"; in MechWarrior the base target is
//    "the Skill Roll Base Target for the governing attribute", modified by the skill level, and "can now be used in the same manner as the
//    usual BattleTech base target". There is no printed table of finished numbers, so the figures are worked from the rule.
// The book sets no floor and no ceiling on the result.
import { alphaStrikeFromClassic } from "../alpha-strike";
import { BOOKS, num, readWhole } from "../types";
import type { Cite, Conversion } from "../types";

/** The Base Skill Roll Target by attribute score (p. 10). */
export const MW1_BASE_SKILL_TARGET: Readonly<Record<number, number>> = { 2: 12, 3: 11, 4: 10, 5: 10, 6: 9, 7: 8, 8: 8, 9: 8, 10: 7, 11: 7, 12: 6 };

export const MW1_ATTRIBUTE = { min: 2, max: 12 };
/** The Skill Level Costs Table (p. 11) runs to level 8. */
export const MW1_LEVEL = { min: 0, max: 8 };

export interface Mw1Input {
  /** DEX, Dexterity, 2 to 12. */
  dex: number;
  /** LRN, Learning Ability, 2 to 12. */
  lrn: number;
  /** The level of Gunnery/Mech, 0 to 8. */
  gunneryLevel: number;
  /** The level of Piloting/Mech, 0 to 8. */
  pilotingLevel: number;
}

const cite = (page: string): Cite => ({ book: BOOKS.mw1, page });

export function convertMw1(input: Mw1Input): Conversion {
  const { values: v, notes } = readWhole({
    dex: { raw: input.dex, ...MW1_ATTRIBUTE, name: "DEX" },
    lrn: { raw: input.lrn, ...MW1_ATTRIBUTE, name: "LRN" },
    gunneryLevel: { raw: input.gunneryLevel, ...MW1_LEVEL, name: "Gunnery/Mech level" },
    pilotingLevel: { raw: input.pilotingLevel, ...MW1_LEVEL, name: "Piloting/Mech level" },
  });
  const gunneryBase = MW1_BASE_SKILL_TARGET[v.dex] ?? 9;
  const gunnery = gunneryBase - v.gunneryLevel;
  const mixed = Math.floor((v.dex + v.lrn) / 2);
  const pilotingBase = MW1_BASE_SKILL_TARGET[mixed] ?? 9;
  const piloting = pilotingBase - v.pilotingLevel;
  notes.push("The book prints no table of finished Gunnery and Piloting numbers; these are worked from its rule on p. 90, and it sets no floor or ceiling on them.");
  return {
    edition: "mw1",
    gunnery: {
      value: gunnery,
      working: `Gunnery/Mech rests on DEX alone: the base target for DEX ${String(v.dex)} is ${String(gunneryBase)}, minus level ${String(v.gunneryLevel)} = ${num(gunnery)}.`,
      cite: [cite("pp. 10, 11, 12, 90")],
    },
    piloting: {
      value: piloting,
      working: `Piloting/Mech rests on DEX and LRN: their average, ${String(v.dex)} and ${String(v.lrn)}, rounded down, is ${String(mixed)}; the base target for ${String(mixed)} is ${String(pilotingBase)}, minus level ${String(v.pilotingLevel)} = ${num(piloting)}.`,
      cite: [cite("pp. 10, 11, 90")],
    },
    alphaStrike: alphaStrikeFromClassic(gunnery, piloting),
    notes,
  };
}
