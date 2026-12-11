// MechWarrior, Second Edition (FASA 1641, 1991): Gunnery and Piloting from the skill targets, or from the attributes and the two levels.
//
// Read on the page images:
//  - p. 5, "Integrating BattleTech": "replace the BattleTech base values for Gunnery and Piloting with the MechWarrior Base Target Numbers
//    for a character's Gunnery and Piloting Skill Roll."
//  - p. 10, Base Target Numbers: the characteristic base for the skill minus the skill level.
//  - p. 19, Characteristics: each is 18 minus two attributes: Athletic 18 - (Build + Reflexes), Physical 18 - (Reflexes + Intuition),
//    Mental 18 - (Intuition + Learn), Social 18 - (Intuition + Charisma). The worked example: Physical 8, Gunnery/'Mech 4 gives a target of 4.
//  - p. 22, Master Skill List: Gunnery and Piloting (and each of their subskills) are Physical skills.
//  - pp. 27-28: the Gunnery Skill Target is the character's base to-hit number, and "the appropriate Gunnery Skill translates directly into
//    a character's Gunnery Skill Level" (the Piloting entry says the same of Piloting).
//  - MechWarrior Companion p. 42, Skills: "a character's MechWarrior Gunnery and Piloting Base Target Numbers are used in place of the
//    equivalent BattleTech Gunnery and Piloting Skills."
// So the target is the wargame number. The book sets no floor: a Physical 3 character with level 4 has -1.
import { alphaStrikeFromClassic } from "../alpha-strike";
import { BOOKS, num, readWhole, whole } from "../types";
import type { Cite, Conversion, Figure } from "../types";

/** The human attribute scale is 1 to 6 (p. 15, "rare" above it); a Clan warrior can go higher (the Companion), so the form takes a wider range. */
export const MW2_ATTRIBUTE = { min: 1, max: 10 };
export const MW2_LEVEL = { min: 0, max: 10 };
export const MW2_TARGET = { min: -4, max: 14 };

export type Mw2Input =
  | {
      /** The skill targets as the sheet prints them, "Gunnery/'Mech 4 (4+)": the number in brackets. */
      kind: "targets";
      gunneryTarget: number;
      pilotingTarget: number;
    }
  | {
      kind: "levels";
      /** REF, Reflexes. */
      reflexes: number;
      /** INT, Intuition. */
      intuition: number;
      /** The level of Gunnery/BattleMech. */
      gunneryLevel: number;
      /** The level of Piloting/BattleMech. */
      pilotingLevel: number;
    };

const cite = (page: string): Cite => ({ book: BOOKS.mw2, page });
const companion = (page: string): Cite => ({ book: BOOKS.mw2Companion, page });

/** The Physical characteristic: 18 - (Reflexes + Intuition) (p. 19). */
export const physicalCharacteristic = (reflexes: number, intuition: number): number => 18 - (reflexes + intuition);

export function convertMw2(input: Mw2Input): Conversion {
  if (input.kind === "targets") {
    const g = whole(input.gunneryTarget, MW2_TARGET.min, MW2_TARGET.max, "Gunnery target");
    const p = whole(input.pilotingTarget, MW2_TARGET.min, MW2_TARGET.max, "Piloting target");
    const notes = [g.note, p.note].filter((n): n is string => n !== undefined);
    notes.push("The book sets no floor on a target; a unit's Gunnery and Piloting stop at 0.");
    const figure = (value: number, what: string): Figure => ({
      value,
      working: `The ${what} target on the sheet, ${num(value)}, is the wargame ${what} (the book uses the target in place of the wargame's number).`,
      cite: [cite("pp. 5, 27, 28"), companion("p. 42")],
    });
    return { edition: "mw2", gunnery: figure(g.value, "Gunnery"), piloting: figure(p.value, "Piloting"), alphaStrike: alphaStrikeFromClassic(g.value, p.value), notes };
  }
  const { values: v, notes } = readWhole({
    reflexes: { raw: input.reflexes, ...MW2_ATTRIBUTE, name: "REF" },
    intuition: { raw: input.intuition, ...MW2_ATTRIBUTE, name: "INT" },
    gunneryLevel: { raw: input.gunneryLevel, ...MW2_LEVEL, name: "Gunnery/BattleMech level" },
    pilotingLevel: { raw: input.pilotingLevel, ...MW2_LEVEL, name: "Piloting/BattleMech level" },
  });
  const physical = physicalCharacteristic(v.reflexes, v.intuition);
  const gunnery = physical - v.gunneryLevel;
  const piloting = physical - v.pilotingLevel;
  notes.push("The book sets no floor on a target; a unit's Gunnery and Piloting stop at 0.");
  const sum = `Physical characteristic = 18 - (REF ${String(v.reflexes)} + INT ${String(v.intuition)}) = ${num(physical)}`;
  return {
    edition: "mw2",
    gunnery: {
      value: gunnery,
      working: `${sum}; Gunnery/BattleMech target = ${num(physical)} - level ${String(v.gunneryLevel)} = ${num(gunnery)}.`,
      cite: [cite("pp. 5, 10, 19, 22, 27"), companion("p. 42")],
    },
    piloting: {
      value: piloting,
      working: `${sum}; Piloting/BattleMech target = ${num(physical)} - level ${String(v.pilotingLevel)} = ${num(piloting)}.`,
      cite: [cite("pp. 5, 10, 19, 22, 28"), companion("p. 42")],
    },
    alphaStrike: alphaStrikeFromClassic(gunnery, piloting),
    notes,
  };
}
