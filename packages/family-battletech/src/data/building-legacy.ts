// Buildings and gun emplacements as the older books print them, by edition. Only what each book prints is here; the current rules (data/building.ts, Tactical Operations:
// Advanced Rules) are another record shape and are never read for these editions. Every figure is read on the page image (audit addendum in
// .superpowers/edition-legacy-buildings-2026-12-10.md); the wording is ours. A later edition that does not repeat a rule has dropped it (owner ruling), so each edition holds
// its own table and nothing is borrowed across.
//
// - Second Edition (1985) with CityTech (FASA 1608, 1986): four building types at fixed starting CFs, and gun emplacements as text. No construction chapter, no cost.
// - The BattleTech Manual (1987): the same four types by CF band, and an eight-step construction chapter for buildings and gun emplacements, with a cost chart.
// - The BattleTech Compendium (1990): the same shape with nine steps, a technology base, ferro-fibrous armor, and its own cost chart.
// - Not here: the Third and Fourth Editions, the Rules of Warfare (1994) and the Master Rules (1998) print the four types and, for the last two, gun emplacements as play
//   rules, but no construction and no cost; they have nothing to declare beyond what a record of the type already holds.
import type { BuildingTypeId } from "./building";

export type LegacyBuildingEditionId = "second-edition" | "manual-1987" | "compendium-1990";

/** A page of a book as a finding cites it: a number, or the label of an unnumbered sheet. */
export interface LegacyCite {
  book: string;
  page: number | string;
}

/** One row of a book's Buildings table. */
export interface LegacyTypeRow {
  id: BuildingTypeId;
  label: string;
  /** The CF the book gives a building of this type when a scenario names none. */
  start: number;
  /** The CF band the book prints for the type (the Manual and the Compendium; CityTech prints the starting CF alone). */
  band?: readonly [number, number];
  /** Movement points to enter a building hex. */
  mp: number;
  /** The Piloting Skill Roll modifier for entering or leaving. */
  piloting: number;
  /** The modifier to the roll that starts a fire. */
  fire: number;
}

export interface LegacyConstruction {
  cf: readonly [number, number];
  levels: readonly [number, number];
  /** The most levels that may be basement. */
  basement: number;
  hexes: readonly [number, number];
  /** The weight a building supports is its CF in tons for each hex, as the Compendium states it (p. 126). The Manual prints "CF tons" (p. 83);
   * the owner reads it per hex too (2026-12-10), since taken alone it would make every larger building impossible. Set where that is our reading. */
  capacityOurReading?: string;
  /** The walls weigh CF over three, rounded up; for the Compendium it is CF times the hexes over three. */
  wallsPerHex: boolean;
  /** Armor on a turret: points a ton of normal armor, and the lot sizes it is bought in. */
  turretArmorPerTon: number;
  /** Ferro-fibrous armor on the turret: the factor on the normal points, by technology base; undefined where the book has none. */
  ferro?: { inner: number; clan: number };
  /** Technology bases the book builds in. */
  techBases: readonly ("inner-sphere" | "clan")[];
  /** A turret weighs a tenth of the weapons in it, and a power amplifier a tenth of the energy weapons' tons, each rounded up to a whole ton (the Compendium) or kept as it comes (the Manual). */
  roundUp: boolean;
  /** Armor is priced on its tonnage (walls plus turret armor). The Manual's line reads "(CF + Turret armor)"; the owner prices it on the
   * tonnage as the Compendium does (2026-12-10). Set where that is our reading. */
  armorCostOurReading?: string;
  /** Pages of each step, for a finding to cite. */
  pages: { classify: LegacyCite; levels: LegacyCite; hexes: LegacyCite; capacity: LegacyCite; structure: LegacyCite; armor: LegacyCite; weapons: LegacyCite; power: LegacyCite; sheet: LegacyCite; cost: LegacyCite; ammo: LegacyCite; heat: LegacyCite; turret: LegacyCite };
}

export interface LegacyBuildingBook {
  id: LegacyBuildingEditionId;
  label: string;
  /** The type table, the page it is on, and whether the book gives the types by CF band (the Manual and the Compendium) or by a fixed starting CF (CityTech). */
  types: readonly LegacyTypeRow[];
  typesCite: LegacyCite;
  /** Where the book says what a gun emplacement is. */
  emplacementCite: LegacyCite;
  /** Whether the gun emplacement's fixed weapons fire into one of three arcs (north, east, west). */
  arcs: boolean;
  /** The sheet the book prints for a building, where it prints one. */
  sheetCite?: LegacyCite;
  construction?: LegacyConstruction;
  /** What the book's pages leave out, said on the sheet. */
  prints: string;
  doesNotPrint: string;
}

const CITYTECH = "CityTech";
const MANUAL = "The BattleTech Manual";
const COMPENDIUM = "The BattleTech Compendium";

const TYPE_LABELS: Record<string, string> = { light: "Light", medium: "Medium", heavy: "Heavy", hardened: "Hardened" };
const typeRow = (id: "light" | "medium" | "heavy" | "hardened", start: number, mp: number, piloting: number, fire: number, band?: readonly [number, number]): LegacyTypeRow => ({
  id,
  label: TYPE_LABELS[id] ?? id,
  start,
  ...(band === undefined ? {} : { band }),
  mp,
  piloting,
  fire,
});

const cite = (book: string, page: number | string): LegacyCite => ({ book, page });

export const LEGACY_BUILDING_BOOKS: Readonly<Record<LegacyBuildingEditionId, LegacyBuildingBook>> = {
  "second-edition": {
    id: "second-edition",
    label: "Second Edition with CityTech",
    // CityTech p. 27: four types at the starting CF the table gives; no band is printed, and the type never changes as the CF falls.
    types: [typeRow("light", 15, 2, 0, 0), typeRow("medium", 40, 3, 1, 1), typeRow("heavy", 90, 4, 2, 2), typeRow("hardened", 120, 5, 5, 3)],
    typesCite: cite(CITYTECH, 27),
    // p. 39: a gun emplacement is a building of one of the four types, with its guns fixed or in a turret that has an armor rating of its own.
    emplacementCite: cite(CITYTECH, 39),
    arcs: false,
    prints: "the four types with their starting CF, movement cost and modifiers; a gun emplacement as a building of a type that houses weapons fixed or in a turret, with rounds of ammunition and an energy source for energy weapons",
    doesNotPrint: "a construction chapter, weight or capacity limits, armor figures, a crew, a cost or a Battle Value",
  },
  "manual-1987": {
    id: "manual-1987",
    label: "The BattleTech Manual (1987)",
    // p. 31 prints the bands (Light "0-15"); the construction chapter takes a CF of 1 to 150 (p. 83); the foldout gives the starting CF.
    types: [typeRow("light", 15, 2, 0, 0, [1, 15]), typeRow("medium", 40, 3, 1, 1, [16, 40]), typeRow("heavy", 90, 4, 2, 2, [41, 90]), typeRow("hardened", 120, 5, 5, 3, [91, 150])],
    typesCite: cite(MANUAL, 31),
    emplacementCite: cite(MANUAL, 40),
    arcs: true,
    sheetCite: cite(MANUAL, "Installation Record Sheet, unnumbered"),
    construction: {
      cf: [1, 150],
      levels: [1, 4],
      basement: 1,
      hexes: [1, 3],
      capacityOurReading: "The Manual prints the capacity as \"CF tons\"; it is read per hex, as the Compendium states it, or no building of more than one hex could be built.",
      wallsPerHex: false,
      turretArmorPerTon: 16,
      techBases: ["inner-sphere"],
      roundUp: false,
      armorCostOurReading: "The Manual's armor line reads \"Total Armor Tonnage (CF + Turret armor)\"; it is priced on the armor's tonnage (walls plus turret armor), as the Compendium prices it.",
      pages: {
        classify: cite(MANUAL, 83),
        levels: cite(MANUAL, 83),
        hexes: cite(MANUAL, 83),
        capacity: cite(MANUAL, 83),
        structure: cite(MANUAL, 84),
        armor: cite(MANUAL, 84),
        weapons: cite(MANUAL, 84),
        power: cite(MANUAL, 84),
        sheet: cite(MANUAL, 84),
        cost: cite(MANUAL, 86),
        ammo: cite(MANUAL, 84),
        heat: cite(MANUAL, 84),
        turret: cite(MANUAL, 84),
      },
    },
    prints: "an eight-step construction chapter (CF, levels, hexes, structure, armor, weapons, power plant, record sheet) and a cost chart",
    doesNotPrint: "a technology base, ferro-fibrous armor, double heat sinks, a crew or a Battle Value",
  },
  "compendium-1990": {
    id: "compendium-1990",
    label: "The BattleTech Compendium (1990)",
    // p. 37: the bands and the starting CF; the Hardened type tops out at 150.
    types: [typeRow("light", 15, 2, 0, 0, [1, 15]), typeRow("medium", 40, 3, 1, 1, [16, 40]), typeRow("heavy", 90, 4, 2, 2, [41, 90]), typeRow("hardened", 120, 5, 5, 3, [91, 150])],
    typesCite: cite(COMPENDIUM, 37),
    emplacementCite: cite(COMPENDIUM, 57),
    arcs: true,
    sheetCite: cite(COMPENDIUM, "Installation Record Sheet, unnumbered"),
    construction: {
      cf: [1, 150],
      levels: [1, 4],
      basement: 2,
      hexes: [1, 3],
      wallsPerHex: true,
      turretArmorPerTon: 16,
      // Multiply the normal points by 1.12 (Inner Sphere) or 1.2 (Clan), rounding to the nearest and .5 down (p. 119).
      ferro: { inner: 1.12, clan: 1.2 },
      techBases: ["inner-sphere", "clan"],
      roundUp: true,
      pages: {
        classify: cite(COMPENDIUM, 125),
        levels: cite(COMPENDIUM, 125),
        hexes: cite(COMPENDIUM, 126),
        capacity: cite(COMPENDIUM, 126),
        structure: cite(COMPENDIUM, 126),
        armor: cite(COMPENDIUM, 126),
        weapons: cite(COMPENDIUM, 126),
        power: cite(COMPENDIUM, 126),
        sheet: cite(COMPENDIUM, 126),
        cost: cite(COMPENDIUM, 130),
        ammo: cite(COMPENDIUM, 126),
        heat: cite(COMPENDIUM, 126),
        turret: cite(COMPENDIUM, 126),
      },
    },
    prints: "a nine-step construction chapter (technology base, CF, levels, hexes, framework, armor, weapons, power plants, record sheet) and a cost chart",
    doesNotPrint: "double heat sinks in a building (the text bars them though the cost chart prices them), a crew or a Battle Value",
  },
};

export const LEGACY_BUILDING_EDITIONS: readonly LegacyBuildingEditionId[] = ["second-edition", "manual-1987", "compendium-1990"];

export const isLegacyBuildingEdition = (id: string | undefined): id is LegacyBuildingEditionId => id !== undefined && Object.hasOwn(LEGACY_BUILDING_BOOKS, id);
export const legacyBookOf = (id: string): LegacyBuildingBook | undefined => (isLegacyBuildingEdition(id) ? LEGACY_BUILDING_BOOKS[id] : undefined);

// ---- Construction costs (Manual p. 86; Compendium p. 130) -----------------------------------------------------------------------------------------------------

/** The Installation Cost chart. Both books price the same parts; the Compendium adds the XL engine, the double sink and ferro-fibrous armor, of which the building text allows only the
 * ferro-fibrous (the engine is fusion or internal combustion, double sinks are barred). */
export const LEGACY_BUILDING_COST = {
  structurePerTon: 10_000,
  engine: { fusion: 5_000, ice: 1_250, divisor: 75 },
  heatSinkEach: 2_000,
  /** Free with a fusion plant: the chart prices a fusion plant's sinks "over 10". */
  fusionFreeSinks: 10,
  armorPerTon: { standard: 10_000, ferro: 20_000 },
  turretPerTon: 5_000,
  amplifierPerTon: 20_000,
  /** The final multiplier is 1 plus the CF over this. */
  multiplierDivisor: 150,
} as const;
