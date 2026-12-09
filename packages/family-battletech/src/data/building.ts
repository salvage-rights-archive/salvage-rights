// Advanced buildings: their classifications and types, and the codes MegaMek's building files use for them.
//
// The figures are those of the Building Classification and Type Table, Tactical Operations: Advanced Rules (corrected 4th printing, 2020), p. 113,
// checked against the page image on 2026-12-08, and of its Step 2: Add Armor, p. 128. Nothing else of the construction rules is here yet: the
// owner decides how far buildings go (.superpowers/buildings-design-2026-12-08.md).

/** A building classification of TO:AR (p. 113). */
export type BuildingClassId = "tent" | "hangar" | "standard" | "fence" | "wall" | "bridge" | "gun-emplacement" | "fortress" | "castle-brian";
/** A building type: how strong a building of its classification is. Rail is a bridge's only. */
export type BuildingTypeId = "light" | "medium" | "heavy" | "hardened" | "rail";

export interface BuildingTypeRow {
  /** The Construction Factors a hex of this type is built with, lowest and highest. Castles Brian count capital-scale CF. */
  cf: readonly [number, number];
  /** The largest building: hexes and levels. Undefined where the table gives none (walls and fences have no length limit, bridges no height). */
  maxHexes?: number;
  maxLevels?: number;
}

export interface BuildingClassRow {
  id: BuildingClassId;
  label: string;
  /** Armor a hex may carry: none, up to its CF, or up to twice its CF (Castles Brian). */
  armor: "none" | "cf" | "cf-x2";
  /** Its types; a tent and a fence have one row, under "any". */
  types: Partial<Record<BuildingTypeId | "any", BuildingTypeRow>>;
}

/** TO:AR p. 113, Building Classification and Type Table. */
export const BUILDING_CLASSES: readonly BuildingClassRow[] = [
  { id: "tent", label: "Tent", armor: "none", types: { any: { cf: [1, 2], maxHexes: 1, maxLevels: 1 } } },
  {
    id: "hangar",
    label: "Hangar",
    armor: "none",
    types: { light: { cf: [1, 8], maxHexes: 10, maxLevels: 7 }, medium: { cf: [9, 16], maxHexes: 14, maxLevels: 10 }, heavy: { cf: [17, 45], maxHexes: 18, maxLevels: 13 }, hardened: { cf: [46, 75], maxHexes: 20, maxLevels: 14 } },
  },
  {
    id: "standard",
    label: "Standard",
    armor: "none",
    types: { light: { cf: [1, 15], maxHexes: 6, maxLevels: 5 }, medium: { cf: [16, 40], maxHexes: 8, maxLevels: 8 }, heavy: { cf: [41, 90], maxHexes: 10, maxLevels: 10 } },
  },
  { id: "fence", label: "Fence", armor: "none", types: { any: { cf: [1, 1], maxLevels: 3 } } },
  {
    id: "wall",
    label: "Wall",
    armor: "cf",
    types: { light: { cf: [1, 15], maxLevels: 4 }, medium: { cf: [16, 40], maxLevels: 6 }, heavy: { cf: [41, 90], maxLevels: 8 }, hardened: { cf: [91, 150], maxLevels: 10 } },
  },
  {
    id: "bridge",
    label: "Bridge",
    armor: "none",
    types: { light: { cf: [1, 15] }, medium: { cf: [16, 40] }, heavy: { cf: [41, 90] }, hardened: { cf: [91, 150] }, rail: { cf: [151, 650] } },
  },
  {
    id: "gun-emplacement",
    label: "Gun Emplacement",
    armor: "cf",
    types: { light: { cf: [1, 15], maxHexes: 1, maxLevels: 1 }, medium: { cf: [16, 40], maxHexes: 1, maxLevels: 1 }, heavy: { cf: [41, 90], maxHexes: 1, maxLevels: 1 }, hardened: { cf: [91, 150], maxHexes: 1, maxLevels: 1 } },
  },
  {
    id: "fortress",
    label: "Fortress",
    armor: "cf",
    types: { medium: { cf: [16, 40], maxHexes: 12, maxLevels: 15 }, heavy: { cf: [41, 90], maxHexes: 15, maxLevels: 20 }, hardened: { cf: [91, 150], maxHexes: 20, maxLevels: 30 } },
  },
  { id: "castle-brian", label: "Castles Brian", armor: "cf-x2", types: { heavy: { cf: [35, 90], maxHexes: 35, maxLevels: 10 }, hardened: { cf: [91, 150], maxHexes: 70, maxLevels: 15 } } },
];

export const buildingClassOf = (id: string): BuildingClassRow | undefined => BUILDING_CLASSES.find((c) => c.id === id);

/** Armor points a ton of building armor gives a hex, by the builder's tech base (TO:AR p. 128). Bought in whole tons, the same on every hex. */
export const BUILDING_ARMOR_PER_TON = { "inner-sphere": 16, clan: 20 } as const;

/** MegaMek's building class codes (its `building_class` block; MegaMek's source, IBuilding, read 2026-12-08). MegaMek has no code for the other
 * classifications. */
export const MEGAMEK_BUILDING_CLASSES: Readonly<Record<number, BuildingClassId>> = { 0: "standard", 1: "hangar", 2: "fortress", 3: "gun-emplacement" };

/** MegaMek's building type codes (its `building_type` block; MegaMek's BuildingType). Code 5 is MegaMek's wall, which it gives no strength. */
export const MEGAMEK_BUILDING_TYPES: Readonly<Record<number, BuildingTypeId>> = { 1: "light", 2: "medium", 3: "heavy", 4: "hardened" };
export const MEGAMEK_WALL_TYPE = 5;
