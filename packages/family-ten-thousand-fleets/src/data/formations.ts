// A force is grouped into formations of four: squads of infantry, flights of aircraft and spacecraft. The size and the
// names are table entries so a corrected organisation is a one-line edit. A formation under strength is legal; it is
// marked incomplete rather than refused.
import { requisitionValue } from "../rules/construction";
import type { UnitClass, UnitDesign } from "../rules/types";

/** Four to a formation, as the table plays it. */
export const FORMATION_SIZE = 4;

export interface Formation {
  readonly id: string;
  readonly name: string;
  readonly units: readonly UnitDesign[];
  readonly requisition: number;
  readonly complete: boolean;
}

/** Infantry fight in squads, aircraft and spacecraft in flights; everything else is a formation for now. */
export const formationName = (unitClass: UnitClass): string => {
  if (unitClass === "infantry") return "Squad";
  if (unitClass === "air" || unitClass === "spacecraft") return "Flight";
  return "Formation";
};

export const formationsOf = (units: readonly UnitDesign[]): Formation[] => {
  const made: Formation[] = [];
  for (let index = 0; index < units.length; index += FORMATION_SIZE) {
    const slice = units.slice(index, index + FORMATION_SIZE);
    const first = slice[0];
    if (!first) continue;
    const name = formationName(first.class);
    made.push({
      id: `${first.class}-${String(index / FORMATION_SIZE + 1)}`,
      name: `${name} ${String(made.length + 1)}`,
      units: slice,
      requisition: slice.reduce((sum, unit) => sum + requisitionValue(unit), 0),
      complete: slice.length === FORMATION_SIZE,
    });
  }
  return made;
};

export const forceRequisition = (units: readonly UnitDesign[]): number =>
  units.reduce((sum, unit) => sum + requisitionValue(unit), 0);
