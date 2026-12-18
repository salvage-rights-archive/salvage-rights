// Every battlefield calculator for Alpha Strike, in page order. A new one is added to its group's list and shows up on the page by itself.
import { AERO_CALCULATORS } from "./as-aero";
import { ARTILLERY_CALCULATORS } from "./as-artillery";
import type { Calculator } from "./as-calc";
import { ATTACK_CALCULATORS } from "./as-munitions";
import { OPS_CALCULATORS } from "./as-ops";
import { QUIRK_CALCULATORS } from "./as-quirks";
import { sightCalc } from "./as-sight";
import { SPACE_CALCULATORS } from "./as-space";
import { TERRAIN_CALCULATORS } from "./as-terrain";

export const AS_CALCULATORS: readonly Calculator[] = [...ATTACK_CALCULATORS, ...QUIRK_CALCULATORS, sightCalc, ...TERRAIN_CALCULATORS, ...ARTILLERY_CALCULATORS, ...AERO_CALCULATORS, ...SPACE_CALCULATORS, ...OPS_CALCULATORS];

/** The calculators that belong to the standard rules; the rest are optional rules and show from the level that offers them. */
export const STANDARD_CALCULATORS: readonly string[] = ["armor", "line-of-sight", "terrain-cost", "bogging", "ice", "hazards", "skidding", "buildings", "collapse", "artillery", "battlefield-support", "air-to-ground", "air-to-air", "ground-to-air", "bomb-load", "boarding", "command-abilities"];

export const calculatorsFor = (optional: boolean): readonly Calculator[] => (optional ? AS_CALCULATORS : AS_CALCULATORS.filter((c) => STANDARD_CALCULATORS.includes(c.id)));
