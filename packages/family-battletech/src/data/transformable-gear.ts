// Conversion gear: the fan-made builder item for the transformable samples (docs/fan-tro-transformables.md).
// It is Fan-made level and appears in the Classic builder at the Fan-made rules level, in every edition whose ladder has that level.
import type { EquipmentGroup } from "../rules/catalog";

export const TRANSFORMABLE_BOOK = { book: "Salvage Rights Archive Team: Transformable Units", page: 1 };
export const TRANSFORMABLE_CREDIT = "Salvage Rights Archive Team. GPL-3.0-or-later for the code; the text and figures are the team's own.";

/** C-bills: 5 times the gear's mass share of the unit's base cost, added before the final multiplier.
 * 5% = 0.25x, 10% = 0.5x, 15% = 0.75x. The team's house rule sizes the gear at 5% of mass per mode the unit has:
 * 10% for two modes, 15% for three. (Canon, for comparison: the QuadVee's gear and the three-mode LAM's are 10%,
 * the two-mode bimodal LAM's 15%; Interstellar Operations: Alternate Eras.) */
export const CONVERSION_GEAR_COST = { cite: TRANSFORMABLE_BOOK, checked: "text" as const, costFactorPerShare: 5 } as const;
/** Battle Value: twice the gear's mass share is added to the unit's base BV.
 * 5% = +10% (the emplacement gear's modifier), 10% = +20%, 15% = +30%. */
export const CONVERSION_GEAR_BV = { cite: TRANSFORMABLE_BOOK, checked: "text" as const, factorPerShare: 2 } as const;

export const TRANSFORMABLE_EQUIPMENT: EquipmentGroup[] = [
  {
    defaults: {
      kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: TRANSFORMABLE_CREDIT, checked: "text",
      units: ["mech", "industrialmech", "vehicle", "smallcraft"], cite: TRANSFORMABLE_BOOK,
    },
    items: [
      {
        id: "conversion-gear-is",
        name: "Conversion Gear",
        aliases: ["Conversion Equipment"],
        tons: "conversion-gear-tons",
        slots: 1,
        amount: { unit: "% of mass", min: 5, max: 15, step: 5 },
        availability: [{ from: 3150 }],
        yearsInferred: true,
        bvInferred: true,
        printedNote:
          "Fan-made transformable gear. Choose 5%, 10% or 15% of the unit's mass, rounded up to the half ton (house rule: 5% per mode the unit has, so 10% for two modes and 15% for three); one critical slot (body on a vehicle, one in each leg on a tripod 'Mech). A critical hit locks the current mode. Price: 5 x mass share x base cost, before the final multiplier. Battle Value: add twice the mass share to the unit's base BV (5% = +10%, 10% = +20%, 15% = +30%).",
      },
    ],
  },
];
