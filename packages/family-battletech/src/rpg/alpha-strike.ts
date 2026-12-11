// The Alpha Strike Skill for a character whose book gives only Gunnery and Piloting.
//
// Alpha Strike: Commander's Edition, p. 29, "BattleTech Conversions" (Choose Forces; the paragraph arrived with the 2020 errata and is printed in
// the 2024 printing): "If a sourcebook lists Piloting and Gunnery skills for a unit or pilot, but no Alpha Strike Skill, use the average of the
// Piloting and Gunnery Skills, rounded down, as the Alpha Strike Skill Rating." The Skill Rating Table on the same page runs 0 (Legendary) to 7.
// MechWarrior: Destiny prints an Alpha Strike table of its own (p. 175), so it does not come through here.
import { BOOKS, num } from "./types";
import type { Figure } from "./types";

export const ASCE_SKILL_CITE = { book: BOOKS.asce, page: "p. 29" };

/** The average of the two skills, rounded down. A negative sum rounds down too (-1 / 2 is -1), the way "rounded down" reads. */
export function alphaStrikeFromClassic(gunnery: number, piloting: number): Figure {
  const value = Math.floor((gunnery + piloting) / 2);
  return {
    value,
    working: `Alpha Strike has no skill of its own for this book, so its rule for Classic pilots is used: (Gunnery ${num(gunnery)} + Piloting ${num(piloting)}) / 2, rounded down = ${num(value)}.`,
    cite: [ASCE_SKILL_CITE],
  };
}
