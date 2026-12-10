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

// ---- Construction figures for the gun emplacement (scope A). Each carries the printed page it is read from; the wording is ours. ---------------------------------

export const TO_AR = "Tactical Operations: Advanced Rules";
export const TO_AUE = "Tactical Operations: Advanced Units & Equipment";
export interface BuildingCite {
  book: string;
  page: number;
}
const ar = (page: number): BuildingCite => ({ book: TO_AR, page });

/** A power generator of TO:AR's Power Generators Table (p. 132). `megamek` is the name MegaMek's files give it, where it has one. `costPerTon` is the p. 208 Engine/Generator Costs table. */
export interface PowerGeneratorRow {
  id: string;
  label: string;
  /** The generator's weight is the base generator weight (hexes times levels, plus a tenth of the heavy energy weapons' tons) times this, rounded up. */
  weightMultiplier: number;
  /** Tons of fuel a day per five hexes powered; absent where the table prints NA. */
  dailyFuel?: number;
  costPerTon: number;
  megamek?: string;
  /** The table keeps other rooftop equipment (turrets) off the building. */
  noRooftop?: true;
  /** An external source: power comes from outside, so the building draws it indirectly. */
  indirect?: true;
}
export const POWER_GENERATORS: readonly PowerGeneratorRow[] = [
  { id: "steam", label: "Steam", weightMultiplier: 3, dailyFuel: 1.5, costPerTon: 4000 },
  { id: "solar", label: "Solar", weightMultiplier: 3, costPerTon: 8000, noRooftop: true },
  { id: "fission", label: "Fission", weightMultiplier: 1.5, costPerTon: 15000 },
  { id: "fusion", label: "Fusion", weightMultiplier: 1, costPerTon: 10000, megamek: "FUSION" },
  { id: "ice-petrol", label: "Internal combustion (petrol, natural gas)", weightMultiplier: 1.5, dailyFuel: 1, costPerTon: 5000 },
  { id: "ice-coal", label: "Internal combustion (coal, wood)", weightMultiplier: 2, dailyFuel: 2, costPerTon: 5000 },
  { id: "fuel-cell", label: "Fuel cell", weightMultiplier: 1, dailyFuel: 1.2, costPerTon: 7000 },
  { id: "external-pcmt", label: "External (PCMT)", weightMultiplier: 0.5, costPerTon: 5000, noRooftop: true, indirect: true },
  { id: "external", label: "External (other)", weightMultiplier: 0.5, costPerTon: 5000, megamek: "EXTERNAL", indirect: true },
];
export const POWER_GENERATOR_CITE = ar(132);
export const powerGeneratorOf = (id: string | undefined): PowerGeneratorRow | undefined => POWER_GENERATORS.find((g) => g.id === id);
/** The generator a MegaMek line names ("FUSION PowerGenerator"): the word before " PowerGenerator", ignoring case. */
export const powerGeneratorByMegamek = (name: string): PowerGeneratorRow | undefined => {
  const head = /^(.+?)\s+PowerGenerator$/i.exec(name.trim())?.[1]?.toUpperCase();
  return head === undefined ? undefined : POWER_GENERATORS.find((g) => g.megamek === head);
};
/** Whether a generator feeds weapons directly (fusion and fission): no power amplifiers and, by our reading of TO:AUE p. 83, no heat sinks. */
export const generatesOwnPower = (id: string | undefined): boolean => id === "fusion" || id === "fission";

/** A structural option: its cost multiplier (the p. 208 Structure Cost Multipliers), its effect on weight capacity (p. 134), and where it is open. */
export type StructuralOptionId = "sealed" | "heavy-metal" | "high-ceiling" | "low-ceiling" | "open-space" | "subsurface" | "tunnel";
export interface StructuralOptionRow {
  id: StructuralOptionId;
  label: string;
  costMultiplier: number;
  cite: BuildingCite;
  /** Capacity multiplier, rounded down (the heavy-metal superstructure). */
  capacityFactor?: number;
  /** The most internal capacity a hex may have with this option, whatever the CF (open-space construction, p. 137). */
  capacityCap?: number;
  /** The classifications open to it, and where `types` is given only those building types. */
  classes: readonly BuildingClassId[];
  types?: readonly BuildingTypeId[];
}
export const STRUCTURAL_OPTIONS: readonly StructuralOptionRow[] = [
  { id: "sealed", label: "Environmental sealing", costMultiplier: 1.5, cite: ar(134), classes: ["hangar", "standard", "fortress", "gun-emplacement", "castle-brian"] },
  { id: "heavy-metal", label: "Heavy-metal superstructure", costMultiplier: 1.25, capacityFactor: 0.75, cite: ar(134), classes: ["hangar", "standard", "wall", "bridge", "gun-emplacement", "fortress", "castle-brian"], types: ["heavy", "hardened"] },
  // High and low ceilings: Standard, Fortress and Castles Brian only, never both, no effect on capacity (p. 135). Cost x1.1 (p. 208).
  { id: "high-ceiling", label: "High ceilings", costMultiplier: 1.1, cite: ar(135), classes: ["standard", "fortress", "castle-brian"] },
  { id: "low-ceiling", label: "Low ceilings", costMultiplier: 1.1, cite: ar(135), classes: ["standard", "fortress", "castle-brian"] },
  // Open-space construction: Castles Brian only; capacity at most 600 tons a hex; equipment on the ground level only, no rooftop equipment (p. 137). Cost x2.5 (p. 208).
  { id: "open-space", label: "Open-space construction", costMultiplier: 2.5, capacityCap: 600, cite: ar(137), classes: ["castle-brian"] },
  // Subsurface (underground or underwater): buildings (Standard), hangars, fortresses, tunnels and Castles Brian only (p. 138). Cost x5 (p. 208).
  { id: "subsurface", label: "Subsurface (underground or underwater)", costMultiplier: 5, cite: ar(138), classes: ["standard", "hangar", "fortress", "castle-brian"] },
  // A tunnel is an alternative form of the Hangar class (p. 139). Cost x1.875 (p. 208).
  { id: "tunnel", label: "Tunnel (a hangar form)", costMultiplier: 1.875, cite: ar(139), classes: ["hangar"] },
];
export const structuralOptionOf = (id: string): StructuralOptionRow | undefined => STRUCTURAL_OPTIONS.find((o) => o.id === id);

/** The Building and Mobile Structure Costs page (TO:AR p. 208). Structure is per level per hex, times the Structure Cost Multiplier and the hex's CF. */
export const BUILDING_COST = {
  cite: ar(208),
  structurePerLevel: { tent: 1000, hangar: 8000, standard: 10000, "gun-emplacement": 20000, fortress: 20000, "castle-brian": 1000000, wall: 5000 } as Readonly<Record<string, number>>,
  armorPerTon: { "inner-sphere": 10000, clan: 15000 } as const,
  /** The base cost is multiplied by 1 plus CF over this. */
  cfDivisor: 100,
};

/** Flight decks, helipads and landing decks (TO:AUE pp. 83, 124-125, 130-131 and the construction data table, p. 219; crew in TO:AR p. 130). They take "turret space": no turret in a hex they
 * occupy. */
export const BUILDING_DECKS = {
  cite: { book: TO_AUE, page: 124 } as BuildingCite,
  landingCite: { book: TO_AUE, page: 130 } as BuildingCite,
  turretCite: { book: TO_AUE, page: 83 } as BuildingCite,
  /** A flight deck covers three consecutive hexes in a line (p. 124); the table's 1,500 tons are shared among them (p. 84). */
  flightDeckHexes: 3,
  /** A landing deck is a centre hex and every hex around it out to a radius of 1 (7 hexes) up to 3 (37), one to a structure (p. 130). */
  landingMinRadius: 1,
  landingMaxRadius: 3,
  /** Round a multi-hex item's share of a hex up to this many tons (TO:AUE p. 84). */
  shareStep: 0.5,
};

/** Advanced Building Minimum Crew Table (TO:AR p. 130). */
export const BUILDING_CREW = {
  cite: ar(130),
  perMediumWeapon: 1,
  /** A Heavy weapon: its tons over this, rounded up. */
  heavyTonsPerGunner: 5,
  perCapitalWeapon: 7,
  perTonCommunications: 1,
  perFieldKitchen: 3,
  perMash: 5,
  /** The table's three deck rows: a flight deck 20 an item, a helipad 5 an item, a landing deck 3 a hex (TO:AR p. 130, read on the page image). */
  perFlightDeck: 20,
  perHelipad: 5,
  perLandingDeckHex: 3,
  /** Officers: one when fewer than `officerFrom` other crew, else a tenth of them rounded up; none in a non-military building. */
  officerFrom: 10,
  officerEvery: 10,
};

/** Weight rules for what a gun emplacement carries (TO:AR pp. 129-130; TO:AUE p. 83). */
export const BUILDING_WEIGHT = {
  /** A weapon of this many tons or more is Heavy (TO:AR p. 129). */
  heavyFromTons: 0.25,
  /** A gun emplacement's Heavy weapons together weigh at most CF over this, rounded down (p. 129). */
  emplacementWeaponDivisor: 3,
  /** Power amplifiers: this share of the Heavy energy weapons' tons, rounded up to the tenth of a ton (p. 129). */
  amplifierShare: 0.1,
  /** A turret mechanism: this share of what it holds, rounded up to the half ton (TO:AUE p. 83). */
  turretShare: 0.1,
};

/** The Battle Value of a mobile structure (TO:AUE p. 191), which the owner chose to use for a building at speed 0. The book prints no rule for a static one.
 * The defensive share is the "Fixed Structure 0.25" row of the Unit Type Modifiers addendum (p. 193) in place of the mobile structure's 0.5: the row has no
 * rule of its own, so using it here is our reading (owner, 2026-12-09). */
export const BUILDING_BV = {
  cite: { book: TO_AUE, page: 191 },
  modifierCite: { book: TO_AUE, page: 193 },
  armorFactor: 2.5,
  cfFactor: 1.5,
  defensiveShare: 0.25,
  perHex: 50,
};

// ---- Scope B: every advanced building classification (TO:AR pp. 112-141, 208). Each figure carries its printed page; the wording is ours. ------------------------

/** What each classification may carry and take. `capacity` is how its internal weight capacity per hex is found (p. 127); the flags are the rules of pp. 128-139. */
export interface BuildingClassRules {
  /** "none": tents, fences and bridges carry no equipment; "cf": CF times levels; "hangar": triple that, at most 600 tons per four levels; "capital": ten tons per capital CF point per level. */
  capacity: "none" | "cf" | "hangar" | "capital";
  /** Heavy weapons (p. 129): gun emplacement, fortress, Castles Brian. */
  heavy: boolean;
  /** Capital weapons (p. 129): fortress and Castles Brian. */
  capital: boolean;
  /** Light and Medium (infantry) weapons, 6 a hex a level (p. 129): hangar, standard, wall. */
  lightMedium: boolean;
  /** Large doors (p. 136): not gun emplacements, tents or bridges. */
  doors: boolean;
  /** Industrial elevators: the book gives no list; we allow them where there are enclosed interior levels (our reading). */
  elevators: boolean;
  /** Whether a building of this class is military by default, so that its crew has officers (p. 130 footnote). Our reading. */
  military: boolean;
  /** Wall and fence length is counted in hexsides, the rest in hexes (p. 114, p. 208). */
  unit: "hex" | "hexside";
}
export const BUILDING_CLASS_RULES: Readonly<Record<BuildingClassId, BuildingClassRules>> = {
  tent: { capacity: "none", heavy: false, capital: false, lightMedium: false, doors: false, elevators: false, military: false, unit: "hex" },
  hangar: { capacity: "hangar", heavy: false, capital: false, lightMedium: true, doors: true, elevators: true, military: false, unit: "hex" },
  standard: { capacity: "cf", heavy: false, capital: false, lightMedium: true, doors: true, elevators: true, military: false, unit: "hex" },
  fence: { capacity: "none", heavy: false, capital: false, lightMedium: false, doors: true, elevators: false, military: false, unit: "hexside" },
  wall: { capacity: "cf", heavy: false, capital: false, lightMedium: true, doors: true, elevators: false, military: false, unit: "hexside" },
  bridge: { capacity: "none", heavy: false, capital: false, lightMedium: false, doors: false, elevators: false, military: false, unit: "hex" },
  "gun-emplacement": { capacity: "cf", heavy: true, capital: false, lightMedium: false, doors: false, elevators: false, military: true, unit: "hex" },
  fortress: { capacity: "cf", heavy: true, capital: true, lightMedium: false, doors: true, elevators: true, military: true, unit: "hex" },
  "castle-brian": { capacity: "capital", heavy: true, capital: true, lightMedium: false, doors: true, elevators: true, military: true, unit: "hex" },
};

/** Internal weight capacity figures (p. 127). */
export const BUILDING_CAPACITY = {
  cite: ar(127),
  /** A hangar's open frame triples CF times levels ... */
  hangarFactor: 3,
  /** ... but holds at most this many tons a hex for every four levels of height or fraction of four. */
  hangarMaxPerFourLevels: 600,
  /** A Castles Brian CF point is capital scale: ten tons of capacity per level, and ten points of standard CF. */
  capitalScale: 10,
};

/** Light and Medium weapons: at most this many in one hex on one level (p. 129; the mobile structure rule is TO:AUE p. 82). */
export const LIGHT_MEDIUM_PER_HEX_LEVEL = 6;

/** Heavy and capital weapon limits (TO:AR p. 129 sends to the mobile structure rules, "pp. 78-79 of TO:AUE"; in our printing those are on pp. 82-83, p. 78-79 holds power systems). */
export const BUILDING_WEAPON_LIMITS = {
  cite: ar(129),
  /** A fortress hex carries Heavy weapons up to its CF over this, per level (TO:AUE p. 82). Castles Brian do not divide their (capital) CF (TO:AR p. 129). */
  fortressDivisor: 10,
  /** A mobile structure's non-missile capital weapons weigh this much more with a fission or fusion power system, for fire control (TO:AUE p. 83). */
  capitalFireControlShare: 0.1,
  /** Pintle: this share of what it holds, rounded up to the kilogram, ammunition left out; Light and Medium weapons only (TO:AUE p. 83). */
  pintleShare: 0.05,
};

/** Generator fuel and liquid storage (pp. 132-134). */
export const BUILDING_FUEL = {
  cite: ar(133),
  /** One ton of fuel a day for every this many hexes of structure powered, rounded up, whatever their height. */
  hexesPerDailyTon: 5,
  /** Another ton an hour for each Heavy weapon used; ten for each capital weapon. */
  perHeavyWeaponHour: 1,
  perCapitalWeaponHour: 10,
  /** The designer may count 0 to this many hours of weapon use a day. */
  maxHoursPerDay: 24,
  /** A month's supply is 30 days of it (p. 133). */
  daysPerMonth: 30,
  /** A ton of structure given to liquid storage holds this many tons of liquid (p. 134, the liquid cargo bay). */
  liquidPerTon: 0.91,
  /** A hex of storage tank with unknown capacity holds 546 tons for every four levels or fraction (p. 133). */
  unknownPerFourLevels: 546,
};

/** Industrial elevators (p. 136). */
export const BUILDING_ELEVATOR = {
  cite: ar(136),
  /** One ton for every this many tons of capacity, rounded up, times the levels served not counting the ground level. */
  capacityPerTon: 20,
};
/** Large doors (p. 136): a hex has six sides. */
export const BUILDING_DOOR = { cite: ar(136), sides: 6 };

/** Subsurface construction (pp. 138-139). */
export const BUILDING_SUBSURFACE = {
  cite: ar(138),
  /** Underground, the largest size is this share of the surface version, rounded up; Castles Brian are exempt. */
  undergroundSizeShare: 0.5,
  /** A basement under a building of the same or lighter type is at most this share of the building's levels, rounded down. */
  basementShare: 0.5,
  /** A surface building on an underwater one stands at most this share of its depth, rounded down. */
  aboveWaterShare: 0.5,
};

/** Cost rows beyond scope A (p. 208). Fence and bridge costs print no Structure Cost Multiplier. */
export const BUILDING_COST_B = {
  cite: ar(208),
  fencePerLevel: 800,
  bridge: 12000,
  /** A bridge's road or rail, per hex, level fixed at 1 (the "Road/Pavement", "Standard Rail" and "MagLev Rail" rows). Our reading: the surface is added to the bridge's own cost. */
  surface: { road: 7500, rail: 7000, maglev: 14000 } as Readonly<Record<string, number>>,
  fuelStoragePerTon: 100,
  largeDoorPerLevel: 10000,
  elevatorPerTon: 15000,
  unspecifiedPerCf: 5000,
  automationPerTon: 1000,
  /** Classes whose structure cost has no Structure Cost Multiplier in the formula. */
  noMultiplier: ["fence", "bridge"] as readonly BuildingClassId[],
};
export const BUILDING_SURFACES = [
  { id: "road", label: "Road" },
  { id: "rail", label: "Standard rail" },
  { id: "maglev", label: "MagLev rail" },
] as const;
export type BuildingSurfaceId = (typeof BUILDING_SURFACES)[number]["id"];

/** Castles Brian are sealed automatically (p. 139), so their cost carries the sealing multiplier: our reading. */
export const AUTO_SEALED: readonly BuildingClassId[] = ["castle-brian"];
