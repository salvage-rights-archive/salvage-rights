// Conversion gear: the fan-made builder item for the transformable samples (docs/fan-tro-transformables.md).
// It is Fan-made level and appears in the Classic builder at the Fan-made rules level, in every edition whose ladder has that level.
import type { EquipmentGroup } from "../rules/catalog";

export const TRANSFORMABLE_BOOK = { book: "Salvage Rights Archive Team: Transformable Units", page: 1 };
export const TRANSFORMABLE_CREDIT = "Salvage Rights Archive Team. GPL-3.0-or-later for the code; the text and figures are the team's own.";

/** C-bills: 5 times the gear's mass share of the unit's base cost, added before the final multiplier.
 * 5% = 0.25x, 10% = 0.5x, 15% = 0.75x, 20% = 1x. The team's rule (docs/fan-tro-transformables.md section 1.1): the
 * item is the new mode's drive where it needs one (a rotor or flight drive, 10%; 'Mech tracks are their own item) plus the conversion gear
 * proper: 5% for a modern two-mode unit, 10% for a modern three-mode one (the canon standard LAM), 15% for an early
 * two-mode prototype (the canon bimodal LAM, Interstellar Operations: Alternate Eras). */
export const CONVERSION_GEAR_COST = { cite: TRANSFORMABLE_BOOK, checked: "text" as const, costFactorPerShare: 5 } as const;
/** Battle Value: twice the gear's mass share is added to the unit's base BV.
 * 5% = +10% (the emplacement gear's modifier), 10% = +20%, 15% = +30%, 20% = +40%. */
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
        amount: { unit: "% of mass", min: 5, max: 20, step: 5 },
        availability: [{ from: 3150 }],
        yearsInferred: true,
        bvInferred: true,
        printedNote:
          "Fan-made transformable gear. Choose 5%, 10%, 15% or 20% of the unit's mass, rounded up to the half ton: the new mode's drive where it needs one (a rotor or flight drive, 10%; 'Mech tracks are their own item) plus the gear itself (5% for a modern two-mode unit, 10% for a modern three-mode one, 15% for an early two-mode prototype); one critical slot (body on a vehicle, one in each leg on a tripod 'Mech). A critical hit locks the current mode. Price: 5 x mass share x base cost, before the final multiplier. Battle Value: add twice the mass share to the unit's base BV (5% = +10%, 10% = +20%, 15% = +30%, 20% = +40%).",
      },
      {
        // The 'Mech-side weight of a VTOLAM's VTOL Jet Booster (TO:AUE p. 162): the one build carries it, and the VTOL mode sheet mounts the canon booster.
        id: "vtolam-jet-booster-is",
        name: "VTOLAM Jet Booster",
        aliases: [],
        tons: "vtol-booster-tons",
        slots: 1,
        locations: ["CT", "LT", "RT"],
        units: ["mech"],
        availability: [{ from: 3150 }],
        yearsInferred: true,
        bvInferred: true,
        printedNote:
          "Fan-made: a VTOLAM's VTOL Jet Booster (Tactical Operations: Advanced Units and Equipment p. 162) as its 'Mech build carries it. A tenth of the engine's weight, rounded up to the half ton; one slot in a torso. It works only in VTOL mode, as the canon booster; in 'Mech mode it does nothing. A VTOLAM mounts no jump jets: the rotor gives its lift.",
      },
      {
        // The tandem rotor of docs/house-rule-thin-atmosphere.md: no tail rotor, so more of the engine's power lifts; a VTOL only.
        id: "tandem-rotor-is",
        name: "Tandem Rotor",
        aliases: ["Tandem Rotors"],
        tons: "tandem-rotor-tons",
        slots: 1,
        units: ["vehicle"],
        availability: [{ from: 3150 }],
        yearsInferred: true,
        bvInferred: true,
        printedNote:
          "Fan-made, VTOL only: a second rotor head and sync shaft turn the rotor into a fore-and-aft tandem pair with no tail rotor. 2.5% of the vehicle's mass, rounded up to the half ton, on top of the 10% rotor; one slot in the body. The rotor is still one location. In a thin atmosphere the VTOL loses 1 Cruising MP instead of 2 (2\" of Move instead of 4\" in Alpha Strike).",
      },
    ],
  },
];
