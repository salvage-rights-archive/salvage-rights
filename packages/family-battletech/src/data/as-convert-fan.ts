// Alpha Strike rows for fan-made weapons: OURS, not the Companion's. The Companion's tables (pp. 104-110) list only canon weapons and it says an
// item they do not list is ignored (p. 101), which would leave these weapons with no damage at all. So the team writes each one a row the way the
// book's own rows are built (read off the canon rows; the method and each figure are in docs/archaeology-sampson-figures.md):
//
// - Damage: the weapon's damage / 10 at Short, and at each further bracket its long range reaches: Medium at 4 hexes or more, Long at 16 or more,
//   Extreme at 24 or more (Medium Laser 3/6/9 has S and M; PPC 6/12/18 has L; ER PPC 7/14/23 has no E; AC/2 8/16/24 has E).
// - A minimum range cuts Short by (1 - minimum / 12), as the canon rows do (AC/5 minimum 3: x0.75; Gauss minimum 2: x0.83; AC/2 minimum 4: x0.66).
// - Ammunition: the converter applies the book's rule (fewer than 10 shots x0.75) from the ammunition rows, as for any canon weapon. A grenade
//   is its own round (a ton holds 5, 3 or 1 throws): the factor is in its figures (x0.75; the one-throw Demolition Charge as a one-shot, x0.1, p. 103).
// - Heat: the firing heat, as the canon rows print it. Heat to the target goes on the Heat-Generating Weaponry Table (p. 124) as canon flamers do.
// - What Alpha Strike has no rule for is left out and said so: splash around the target (the Block Clearer, the Ultra PPC), the EMP cannon's +3
//   to-hit, and the Mech Buster's struts.
// - The Ultra PPC fires once in four turns: its damage and heat are a quarter, as its Battle Value is.
import type { AsWeaponRow } from "./as-convert";
import { SAMPSON_FIGURES_BOOK } from "./archaeology-sampson-figures";
import { EXTENDABLE_TURRET_BOOK, EXTENDABLE_TURRET_IDS } from "./extendable-turret";

const SAMPSON = { book: SAMPSON_FIGURES_BOOK, page: 1, checked: "text" as const };

const fan = (
  section: AsWeaponRow["section"],
  name: string,
  heat: number,
  [short, medium, long, extreme]: readonly [number, number | null, number | null, number | null],
  tc: boolean,
  notes: string[],
  builtInRounds = false,
): AsWeaponRow => ({ tech: "is", section, name, heat, short, medium, long, extreme, tc, notes, cite: SAMPSON, checked: "text", ...(builtInRounds ? { builtInRounds: true } : {}) });

/** Our rows, keyed like the book's by `tech/name`; the names keep clear of the book's (the Sampson Heavy Flamer is not the canon Heavy Flamer). */
export const FAN_AS_WEAPON_TABLE: AsWeaponRow[] = [
  // Grenades: damage in the hex where they land / 10; range 0/2/4/6 reaches Medium, the Demolition Charge's 0/1/2/3 only Short.
  fan("ballistic", "Mini-Grenade", 0, [0.75, 0.75, null, null], false, [], true),
  fan("ballistic", "Mech Grenade", 0, [1.5, 1.5, null, null], false, [], true),
  fan("ballistic", "Demolition Charge", 0, [0.4, null, null, null], false, [], true),
  // EMP cannons: no damage; their heat to the target is on the heat table below.
  fan("energy", "Small EMP Cannon", 4, [0, 0, null, null], true, ["Heat"]),
  fan("energy", "Medium EMP Cannon", 6, [0, 0, null, null], true, ["Heat"]),
  fan("energy", "Large EMP Cannon", 8, [0, 0, 0, null], true, ["Heat"]),
  // Flamers: 6, 10 and 20 damage, ranges 2/4/6, 4/8/12 and 3/6/9; no targeting computer, as the canon flamers.
  fan("energy", "Medium Flamer", 7, [0.6, 0.6, null, null], false, ["Heat"]),
  fan("energy", "Sampson Heavy Flamer", 16, [1, 1, null, null], false, ["Heat"]),
  fan("energy", "Block Clearer Ultra-Heavy Flamer", 24, [2, 2, null, null], false, ["Heat"]),
  // Ultra PPC: 50 damage at 10/30/75, so every bracket, a quarter of it (5 x 0.25); 25 heat a shot, a quarter of it.
  fan("energy", "Ultra PPC", 6.25, [1.25, 1.25, 1.25, 1.25], true, []),
  // Mech Busters: 15 damage, minimum 1, 2/6/18 (Short x 11/12); 30 damage, minimum 2, 3/8/22 (Short x 0.83, as the Gauss Rifle).
  fan("ballistic", "Light Mech Buster Assault Cannon", 8, [1.375, 1.5, 1.5, null], true, []),
  fan("ballistic", "Heavy Mech Buster Assault Cannon", 15, [2.49, 3, 3, null], true, []),
];

/** Abilities our fan-made equipment earns, as the book's equipment table (p. 117 on) gives them for canon items. The Stealth Cloak acts as an Angel
 * ECM suite even when off (AECM), and while on no weapon may fire at the craft in space and fire at it in the atmosphere is at +4: Stealth (STL). */
export interface FanEquipmentSpecial {
  codes: string[];
  ids: string[];
  because: string;
  cite: { book: string; page: number; checked: "text" };
  /** The ability is written with how many the unit carries. */
  counted?: true;
}

/* The codes that are not the book's (SCRM, BSD, ASD, DMB, DMS, DMC, XTUR, and GEJ below) are ours: data/as-fan-abilities.ts names and explains them. */
export const FAN_EQUIPMENT_SPECIALS: FanEquipmentSpecial[] = [
  { codes: ["AECM", "STL"], ids: ["stealth-cloak-is"], because: "a Sampson Stealth Cloak (an Angel ECM suite even when off; stealth while on)", cite: SAMPSON },
  { codes: ["SCRM"], ids: ["ammo-screamer-narc-pods-is"], because: "Screamer pods for its Narc launcher", cite: SAMPSON },
  { codes: ["BSD"], ids: ["basic-spider-drone-is"], because: "basic Spider drones", cite: SAMPSON, counted: true },
  { codes: ["ASD"], ids: ["advanced-spider-drone-is"], because: "advanced Spider drones", cite: SAMPSON, counted: true },
  { codes: ["DMB"], ids: ["spider-drone-bomb-module-is"], because: "bomb modules for its drones", cite: SAMPSON, counted: true },
  { codes: ["DMS"], ids: ["spider-drone-sensor-module-is"], because: "sensor modules for its drones", cite: SAMPSON, counted: true },
  { codes: ["DMC"], ids: ["spider-drone-courier-module-is"], because: "courier modules for its drones", cite: SAMPSON, counted: true },
  { codes: ["XTUR"], ids: [...EXTENDABLE_TURRET_IDS], because: "an extendable turret (Thunder's idea)", cite: { book: EXTENDABLE_TURRET_BOOK, page: 1, checked: "text" } },
];

/** Ground-effect jump jets (rules/as-convert-fan-gear.ts): the page lets a 'Mech of up to 75 tons move up to triple its Jumping MP along the ground. */
export const GROUND_EFFECT = { id: "ground-effect-jump-jets-is", code: "GEJ", maxTons: 75, times: 3, cite: SAMPSON } as const;

/** Our items that count as explosive components (so the unit has no ENE): the grenades, which a critical hit sets off, and the drones' bombs. */
export const FAN_EXPLOSIVE_IDS: readonly string[] = ["mini-grenade-is", "mech-grenade-is", "demolition-charge-is", "spider-drone-bomb-module-is"];

/** Which of our rows each catalog weapon uses. */
export const FAN_WEAPON_ROW_OF: { id: string; tech: "is" | "clan"; name: string }[] = [
  { id: "mini-grenade-is", tech: "is", name: "Mini-Grenade" },
  { id: "mech-grenade-is", tech: "is", name: "Mech Grenade" },
  { id: "demolition-charge-is", tech: "is", name: "Demolition Charge" },
  { id: "small-emp-cannon-is", tech: "is", name: "Small EMP Cannon" },
  { id: "medium-emp-cannon-is", tech: "is", name: "Medium EMP Cannon" },
  { id: "large-emp-cannon-is", tech: "is", name: "Large EMP Cannon" },
  { id: "medium-flamer-is", tech: "is", name: "Medium Flamer" },
  { id: "sampson-heavy-flamer-is", tech: "is", name: "Sampson Heavy Flamer" },
  { id: "block-clearer-ultra-heavy-flamer-is", tech: "is", name: "Block Clearer Ultra-Heavy Flamer" },
  { id: "ultra-ppc-is", tech: "is", name: "Ultra PPC" },
  { id: "mech-buster-light-is", tech: "is", name: "Light Mech Buster Assault Cannon" },
  { id: "mech-buster-heavy-is", tech: "is", name: "Heavy Mech Buster Assault Cannon" },
];

/** Our lines of the Heat-Generating Weaponry Table (p. 124): the heat each puts on its target at Short, Medium and Long, where its range reaches. */
export const FAN_HEAT_WEAPONS: Record<string, [number, number, number]> = {
  "Small EMP Cannon": [5, 5, 0],
  "Medium EMP Cannon": [8, 8, 0],
  "Large EMP Cannon": [12, 12, 12],
  "Medium Flamer": [4, 4, 0],
  "Sampson Heavy Flamer": [7, 7, 0],
  "Block Clearer Ultra-Heavy Flamer": [13, 13, 0],
};
