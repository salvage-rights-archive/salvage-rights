// Putting a conversion on a unit: the figures held to the unit's own limits, the pilot a Classic unit keeps, and the skill an Alpha Strike unit takes.
// Pure; the page reads and writes the saved units.
import type { UnitPilot } from "../rules/unit-pilot";
import { ALPHA_STRIKE_LIMIT, classicLimit, limited } from "./range";
import type { Conversion } from "./types";

export interface ClassicPlacement {
  pilot: UnitPilot;
  /** What was held to a limit, in words. */
  notes: string[];
}

/** The pilot a Classic unit of this edition and type is given from a conversion: Gunnery and Piloting held to the edge of the edition's table. */
export function placeOnClassic(conversion: Conversion, source: string, unit: { editionId: string; unitType?: string }, name?: string, characterId?: string): ClassicPlacement {
  const limit = classicLimit(unit.editionId, unit.unitType);
  const g = limited(conversion.gunnery, limit, "Gunnery");
  const p = limited(conversion.piloting, limit, "Piloting");
  const trimmed = name?.trim();
  return {
    pilot: { ...(trimmed ? { name: trimmed } : {}), gunnery: g.value, piloting: p.value, from: source, ...(characterId === undefined ? {} : { characterId }) },
    notes: [g.note, p.note].filter((n): n is string => n !== undefined),
  };
}

export interface AlphaStrikePlacement {
  skill: number;
  notes: string[];
}

/** The Skill an Alpha Strike unit takes from a conversion: held to 0 to 7. */
export function placeOnAlphaStrike(conversion: Conversion): AlphaStrikePlacement {
  const s = limited(conversion.alphaStrike, ALPHA_STRIKE_LIMIT, "The Alpha Strike Skill");
  return { skill: s.value, notes: s.note === undefined ? [] : [s.note] };
}
