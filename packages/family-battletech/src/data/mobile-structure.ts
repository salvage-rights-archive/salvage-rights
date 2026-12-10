// Mobile structures: the figures of Tactical Operations: Advanced Units & Equipment (TO:AUE, corrected 4th printing, 2020) pp. 75-86 (construction), p. 191 (Battle Value) and p. 193
// (Unit Type Modifiers), and of Tactical Operations: Advanced Rules (TO:AR) p. 208 (costs). Read from the page images on 2026-12-10; each figure carries its printed page, the wording is ours.
// Where TO:AUE and TO:AR differ, a mobile structure follows TO:AUE (its own rules); the differences are listed in .superpowers/buildings-audit-2026-12-09.md, "Scope C".
import { TO_AR, TO_AUE } from "./building";
import type { BuildingClassId, BuildingCite, BuildingTypeId } from "./building";

const aue = (page: number): BuildingCite => ({ book: TO_AUE, page });
const ar = (page: number): BuildingCite => ({ book: TO_AR, page });

/** How a mobile structure gets about (TO:AUE p. 78): on tracks or wheels, flying, afloat, or submerged. */
export type MobileMotiveId = "ground" | "air" | "naval" | "submersible";
/** The power systems a mobile structure may have (TO:AUE p. 78): the support vehicle list without solar and external. */
export type MobilePowerId = "steam" | "ice" | "fuel-cell" | "fission" | "fusion";
export type MobileTech = "inner-sphere" | "clan";

/** What a mobile structure carries in its record: motive type, power system, top speed, range, and where its linkages and fuel are. */
export interface MobileSpec {
  motive: MobileMotiveId;
  power: MobilePowerId;
  /** Maximum MP, bought in quarter points (TO:AUE p. 78). */
  mp: number;
  /** Operating range in kilometres, for a power system that burns fuel (TO:AUE p. 79). */
  rangeKm?: number;
  /** The hexes (as the record writes them) the fuel is kept in; absent, it is spread over every hex (TO:AUE p. 80: as the designer wishes; our default). */
  fuelHexes?: string[];
  /** The outer hexes that hold a Modular Structure Linkage (TO:AUE p. 81). */
  linkages?: string[];
  /** Environmental sealing, added to a structure that is not submersible (TO:AUE p. 81); a submersible has it already. */
  sealed?: boolean;
}

/** The structure types of TO:AUE p. 75-76. A mobile "Building" is our classification "standard". */
export const MOBILE_CLASSES: readonly BuildingClassId[] = ["standard", "hangar", "fortress"];

export interface MobileTypeRow {
  cf: readonly [number, number];
  maxHexes: number;
  maxLevels: number;
}
export interface MobileClassRow {
  id: BuildingClassId;
  label: string;
  motives: readonly MobileMotiveId[];
  /** The Structure Type Multiplier of the motive system weight (p. 78). */
  structureMultiplier: number;
  types: Partial<Record<BuildingTypeId, MobileTypeRow>>;
}
/** Mobile Structure Types Table (TO:AUE p. 76). Max size is hexes/levels; the table says Hangars hold at most 300 tons of equipment per hex per four levels. */
export const MOBILE_TYPES: readonly MobileClassRow[] = [
  {
    id: "standard",
    label: "Building",
    motives: ["ground", "air", "naval", "submersible"],
    structureMultiplier: 0.5,
    types: { light: { cf: [1, 15], maxHexes: 6, maxLevels: 5 }, medium: { cf: [16, 40], maxHexes: 8, maxLevels: 8 }, heavy: { cf: [41, 90], maxHexes: 10, maxLevels: 10 } },
  },
  {
    id: "hangar",
    label: "Hangar",
    motives: ["ground", "air", "naval", "submersible"],
    structureMultiplier: 0.3,
    types: {
      light: { cf: [1, 8], maxHexes: 10, maxLevels: 7 },
      medium: { cf: [9, 20], maxHexes: 14, maxLevels: 10 },
      heavy: { cf: [21, 45], maxHexes: 18, maxLevels: 13 },
      hardened: { cf: [46, 75], maxHexes: 20, maxLevels: 14 },
    },
  },
  {
    id: "fortress",
    label: "Fortress",
    // Fortress-type structures cannot have an Air motive system (p. 76).
    motives: ["ground", "naval", "submersible"],
    structureMultiplier: 1,
    types: { medium: { cf: [16, 40], maxHexes: 12, maxLevels: 15 }, heavy: { cf: [41, 90], maxHexes: 15, maxLevels: 20 }, hardened: { cf: [91, 150], maxHexes: 20, maxLevels: 30 } },
  },
];
export const MOBILE_TYPES_CITE = aue(76);
export const mobileClassOf = (id: string | null | undefined): MobileClassRow | undefined => MOBILE_TYPES.find((c) => c.id === id);
export const mobileTypeRow = (classification: string | null | undefined, type: string | null | undefined): MobileTypeRow | undefined => (type === null || type === undefined ? undefined : mobileClassOf(classification)?.types[type as BuildingTypeId]);

/** A mobile structure is at least two hexes (TO:AUE p. 77). */
export const MOBILE_MIN_HEXES = 2;

export interface MobileMotiveRow {
  id: MobileMotiveId;
  label: string;
  /** The most MP a structure of this motive type may be given (TO:AUE p. 78, the Motive Systems table). */
  maxMp: number;
  /** Motive Type Multiplier by tech base (p. 78). */
  multiplier: Record<MobileTech, number>;
  /** Motive System Cost per hex, times CF and MP (TO:AR p. 208). */
  costPerCfMp: number;
  /** The Base Crew Minimum per hex for a Hangar, a Building and a Fortress (TO:AUE p. 80); null where the table prints NA. */
  crewPerHex: { hangar: number; standard: number; fortress: number | null };
}
export const MOBILE_MOTIVES: readonly MobileMotiveRow[] = [
  { id: "ground", label: "Ground (tracked or wheeled)", maxMp: 2, multiplier: { "inner-sphere": 4, clan: 3.5 }, costPerCfMp: 10000, crewPerHex: { hangar: 2, standard: 3, fortress: 4 } },
  { id: "air", label: "Air (VTOL)", maxMp: 4, multiplier: { "inner-sphere": 5, clan: 4 }, costPerCfMp: 40000, crewPerHex: { hangar: 3, standard: 4, fortress: null } },
  { id: "naval", label: "Water, surface only (naval)", maxMp: 3, multiplier: { "inner-sphere": 2, clan: 1.8 }, costPerCfMp: 20000, crewPerHex: { hangar: 2, standard: 3, fortress: 5 } },
  { id: "submersible", label: "Water, submersible", maxMp: 4, multiplier: { "inner-sphere": 3.5, clan: 3.5 }, costPerCfMp: 35000, crewPerHex: { hangar: 3, standard: 4, fortress: 6 } },
];
export const MOBILE_MOTIVE_CITE = aue(78);
export const MOBILE_CREW_CITE = aue(80);
export const MOBILE_COST_CITE = ar(208);
export const mobileMotiveOf = (id: string | undefined): MobileMotiveRow | undefined => MOBILE_MOTIVES.find((m) => m.id === id);

export interface MobilePowerRow {
  id: MobilePowerId;
  label: string;
  /** Power System Weight Multiplier by tech base and motive type (TO:AUE p. 78). */
  multiplier: Record<MobileTech, Record<MobileMotiveId, number>>;
  /** Fuel Multiplier: the share of the power system's weight, per 100 km of range (p. 78); absent where the table prints NA. */
  fuelPer100Km?: number;
  /** Engine/Generator Cost per ton of power system, fuel not included (TO:AR p. 208). */
  costPerTon: number;
}
const row = (ground: number, air: number, naval: number, sub: number): Record<MobileMotiveId, number> => ({ ground, air, naval, submersible: sub });
/** Mobile Structure Power System Weight Multipliers (TO:AUE p. 78); the naval column is "surface / submersible". */
export const MOBILE_POWER: readonly MobilePowerRow[] = [
  { id: "steam", label: "Steam", multiplier: { "inner-sphere": row(6, 6, 6, 7), clan: row(7, 7, 7, 8) }, fuelPer100Km: 0.04, costPerTon: 4000 },
  { id: "ice", label: "Internal combustion", multiplier: { "inner-sphere": row(3, 3, 3, 3.2), clan: row(3, 3, 3, 3) }, fuelPer100Km: 0.02, costPerTon: 5000 },
  { id: "fuel-cell", label: "Fuel cell", multiplier: { "inner-sphere": row(4, 4.4, 4, 5), clan: row(4, 4.2, 4, 4.4) }, fuelPer100Km: 0.02, costPerTon: 7000 },
  { id: "fission", label: "Fission", multiplier: { "inner-sphere": row(3, 3, 3, 3), clan: row(4, 4, 4, 4) }, costPerTon: 15000 },
  { id: "fusion", label: "Fusion", multiplier: { "inner-sphere": row(2, 2, 2, 2.2), clan: row(1.8, 1.8, 1.8, 2) }, costPerTon: 10000 },
];
export const MOBILE_POWER_CITE = aue(78);
export const mobilePowerOf = (id: string | undefined): MobilePowerRow | undefined => MOBILE_POWER.find((p) => p.id === id);
/** Fission and fusion: the power systems that feed weapons directly (no power amplifiers, no heat sinks; TO:AUE p. 83). */
export const mobileOwnPower = (id: string | undefined): boolean => id === "fission" || id === "fusion";

/** Rules of the pages 77-83 that are plain numbers. */
export const MOBILE_RULES = {
  /** An item of this many tons or more is a Heavy weapon on a mobile structure (TO:AUE p. 82); TO:AR p. 129 says 0.25 ton for a building, and TO:AUE p. 75 says "more than 0.25". We follow p. 82. */
  heavyFromTons: 0.5,
  heavyCite: aue(82),
  /** Medium and Small (infantry) weapons: at most this many for each level of height (p. 82). */
  lightMediumPerLevel: 6,
  /** Power amplifiers: a tenth of the weapons' weight, rounded up to the half ton (p. 83). TO:AR says to the tenth of a ton for a building. */
  amplifierShare: 0.1,
  amplifierStep: 0.5,
  /** Power and motive system weights per hex are rounded up to this step (p. 79). */
  perHexStep: 0.5,
  /** Environmental sealing: a tenth of the CF, times the levels, rounded up to a ton, on every hex (p. 81). Not added to a submersible, which has it already. */
  sealingShare: 0.1,
  /** Modular Structure Linkage: half the CF, rounded up to a ton, in each linkage hex, with 4 more non-officer crew each (p. 81). */
  linkageShare: 0.5,
  linkageCrew: 4,
  /** A hangar holds at most this many tons of equipment a hex for every four levels or part of four, though three times CF times levels would give more (pp. 75-77). */
  hangarMaxPerFourLevels: 300,
  hangarFactor: 3,
  /** Ground structures stand two levels above their base height for line of sight; those levels count for nothing in construction (pp. 76, 78). */
  groundBonusLevels: 2,
  /** Fuel storage cost, C-bills a ton: the one fuel row of TO:AR p. 208, applied to a mobile structure's own fuel tanks (our reading). */
  cite: aue(78),
};

/** Additional crew (TO:AUE p. 80): the non-gunner rows we carry. Communications gear a ton each, a field kitchen 3, a MASH theater 5, a mobile field base 5. */
export const MOBILE_CREW = {
  cite: aue(80),
  perTonCommunications: 1,
  perFieldKitchen: 3,
  perMashTheater: 5,
  perMobileFieldBase: 5,
  perLight: 1,
  perMedium: 1,
  heavyTonsPerGunner: 5,
  perCapital: 7,
  /** One officer for 9 or fewer non-officers, else a tenth of them rounded up. */
  officerFrom: 10,
  officerEvery: 10,
};

/** The Battle Value of a mobile structure is the one TO:AUE prints (p. 191): the defensive half of the page's own 0.5 (also the "Mobile Structure" row of p. 193), and the Speed Factor of its maximum MP. */
export const MOBILE_BV = { cite: aue(191), modifierCite: aue(193), defensiveShare: 0.5 };
