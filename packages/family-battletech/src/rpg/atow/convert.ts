// A Time of War (Catalyst, 2009; newest printing held: 2022 corrected third printing; errata v4.0, 2024, leaves these rules as they are).
//
// Read on the page images of the 2022 printing:
//  - p. 40, the sidebar "A Time of War vs. Total Warfare": "simply subtract the character's Skill Level from the Skill's Base Target Number
//    as listed on the Basic Action Check Table" (a Gunnery/'Mech Skill Level of 4 would have a Total Warfare Gunnery Skill of 4; Base TN 8 - 4 = 4).
//    A result below 0 "must be treated as 0 in Total Warfare game play (unless all players agree to allow such superhuman abilities)".
//    "Specialties: ... may also be applied at the gamemaster's discretion"; they are not part of the figure here.
//  - p. 142, the Master Skills List (the 2022 printing; the 2010 and 2015 printings have it a page on, with six skills split in two tiers):
//    Gunnery, Piloting and Driving are each TN 8 (Simple-Advanced); Artillery 8; Small Arms, Support Weapons and Climbing 7 (Simple-Basic).
//  - p. 201, "Converting Skills": a character's skills "convert easily and directly" by "subtracting the character's relevant A Time of War
//    Skill level from the Skill's TN", and "If ... the Attributes or Traits ... are not [known], presume the unit's pilot(s) to have a score of 6
//    in any relevant Attribute and ... no Traits that affect the unit's combat Skills": so only the Skill level counts, never the
//    linked Attribute or a Trait.
//  - p. 203, the Skill Class Conversions table: which Skills a unit type uses for Gunnery and for Piloting.
// There is no Alpha Strike rule in the book.
import { alphaStrikeFromClassic } from "../alpha-strike";
import { BOOKS, num, whole } from "../types";
import type { Cite, Conversion, Figure } from "../types";

/** The Base TN of Gunnery, Piloting and Driving (p. 142). */
export const ATOW_BASE_TN = 8;
export const ATOW_LEVEL = { min: 0, max: 10 };

/** The unit kinds the converter offers, with the Skills p. 203 names for each. All of these have a Base TN of 8. */
export const ATOW_UNITS = [
  { id: "mech", label: "BattleMech", gunnery: "Gunnery/'Mech", piloting: "Piloting/'Mech" },
  { id: "ground-vehicle", label: "Ground vehicle (wheeled, tracked, hover)", gunnery: "Gunnery/Ground Vehicle", piloting: "Driving/Ground Vehicle" },
  { id: "aerospace", label: "Aerospace fighter", gunnery: "Gunnery/Aerospace", piloting: "Piloting/Aerospace" },
  { id: "battle-armor", label: "Battle armor", gunnery: "Gunnery/Battlesuit", piloting: "Piloting/Battlesuit" },
] as const;

export type AtowUnitId = (typeof ATOW_UNITS)[number]["id"];

export interface AtowInput {
  unit: AtowUnitId;
  /** The level of the unit's Gunnery Skill, 0 to 10. */
  gunneryLevel: number;
  /** The level of the unit's Piloting (or Driving) Skill, 0 to 10. */
  pilotingLevel: number;
}

const cite = (page: string): Cite => ({ book: BOOKS.atow, page });

/** Total Warfare Skill = the Skill's Base TN minus the Skill Level, never below 0 (p. 40). */
export const totalWarfareSkill = (baseTn: number, level: number): number => Math.max(0, baseTn - level);

export function convertAtow(input: AtowInput): Conversion {
  const unit = ATOW_UNITS.find((u) => u.id === input.unit) ?? ATOW_UNITS[0];
  const g = whole(input.gunneryLevel, ATOW_LEVEL.min, ATOW_LEVEL.max, `${unit.gunnery} level`);
  const p = whole(input.pilotingLevel, ATOW_LEVEL.min, ATOW_LEVEL.max, `${unit.piloting} level`);
  const notes = [g.note, p.note].filter((n): n is string => n !== undefined);
  const figure = (skill: string, level: number): Figure => {
    const raw = ATOW_BASE_TN - level;
    const value = totalWarfareSkill(ATOW_BASE_TN, level);
    return {
      value,
      working: `${skill} has a Base TN of ${String(ATOW_BASE_TN)}: ${String(ATOW_BASE_TN)} - level ${String(level)} = ${num(raw)}${raw < 0 ? ", which the book treats as 0" : ""}${raw === value ? "" : `, so ${String(value)}`}.`,
      cite: [cite("pp. 40, 142, 201, 203")],
    };
  };
  const gunnery = figure(unit.gunnery, g.value);
  const piloting = figure(unit.piloting, p.value);
  notes.push(
    "Only the Skill level is converted, as the book says (pp. 40 and 201): the linked Attributes, Traits, specialties and a Clan warrior's Field Aptitude are not applied.",
  );
  return { edition: "atow", gunnery, piloting, alphaStrike: alphaStrikeFromClassic(gunnery.value, piloting.value), notes };
}
