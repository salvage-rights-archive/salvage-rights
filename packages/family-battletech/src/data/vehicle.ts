// Combat vehicle tables (Classic BattleTech): the figures TechManual (corrected sixth printing, errata v8.0) prints for Combat Vehicle construction
// (printed pp. 96-109), their costs (p. 279 and the final formulas, p. 285) and Battle Value (the v4.1 replacement pages, tables p. 316), each
// read against the page image. Plain data: nothing here runs. Equipment is the one catalog (data/equipment): a row's `units` names "vehicle", and
// `by.vehicle` carries what differs for a vehicle. The tables are our own; the book's wording is not copied.
import type { RulesLevel } from "./chassis";

export interface BookPage {
  book: string;
  page: number;
}
const TM = "TechManual";
const BV = "TechManual Battle Value v4.1";
const TO = "Tactical Operations: Advanced Units and Equipment";
const IO = "Interstellar Operations: Alternate Eras";

export type MotiveId = "tracked" | "wheeled" | "hover" | "wige" | "vtol" | "naval" | "hydrofoil" | "submarine";
export type VehicleSheet = "ground" | "naval" | "vtol";
/** What the motive system adds to the weight: lift equipment (hover, hydrofoil, WiGE), dive equipment (submarine) or rotors (VTOL). */
export type LiftKind = "lift" | "dive" | "rotor";

export interface MotiveRow {
  id: MotiveId;
  label: string;
  /** TM p. 96, Motive Types Table. */
  maxTons: number;
  sheet: VehicleSheet;
  /** TM p. 100, suspension factors: the factor for tonnages up to each limit, in order. */
  suspension: [upTo: number, factor: number][];
  lift?: LiftKind;
  /** WiGE: the least cruising MP (TM p. 101). */
  minCruise?: number;
  /** TM p. 285, Final Unit Cost Formulas Table: the unit's tons are divided by this. */
  costDivisor: number;
  /** TM p. 316, Unit Type Modifiers Table. */
  bvModifier: number;
  /** The least rules level that offers the motive type: Standard for all. The BattleTech Master Rules, Revised Edition p. 6 puts Level One at BattleMechs only, with vehicles added at Level Two, and Total Warfare p. 9 says the old levels are gone and names A Game of Armored Combat (no vehicles) as the introductory game. */
  level: RulesLevel;
  /** True for the motive types whose hit locations and Record Sheet belong to the book's Naval sheet. */
  naval?: true;
}

const bands = (factors: number[], step: number): [number, number][] => factors.map((factor, i) => [(i + 1) * step, factor]);

/** Super-heavy combat vehicles (TO:AUE p. 190, Super-Heavy Combat Vehicle Table; Advanced): a motive type may be built heavier than its TechManual limit, up to `maxTons`,
 * with the suspension factor the table prints for that weight ("or fraction thereof" for the bands). The structure weighs a fifth of the vehicle (a tenth for a naval
 * one), up to the half ton; each location still has a tenth of the tons in structure, up. Every one but a VTOL has six facings (front, front-left, front-right,
 * rear-left, rear-right, rear) and its turrets. Hydrofoils may not be super-heavy. */
export const SUPER_HEAVY = {
  cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 190 },
  level: "advanced" as RulesLevel,
  structureShare: 0.2,
  motives: {
    hover: { maxTons: 100, suspension: (t: number) => 235 + 45 * Math.ceil((t - 50) / 25) },
    naval: { maxTons: 555, suspension: (t: number) => Math.ceil(t / 10 / 5) * 5 },
    submarine: { maxTons: 555, suspension: (t: number) => Math.ceil(t / 10 / 5) * 5 },
    tracked: { maxTons: 200, suspension: () => 0 },
    wheeled: { maxTons: 160, suspension: () => 40 },
    vtol: { maxTons: 60, suspension: (t: number) => 140 + 45 * Math.ceil((t - 30) / 20) },
    wige: { maxTons: 160, suspension: (t: number) => 140 + 35 * Math.ceil((t - 80) / 30) },
  } as Partial<Record<MotiveId, { maxTons: number; suspension: (tons: number) => number }>>,
};

export const MOTIVES: MotiveRow[] = [
  { id: "tracked", label: "Tracked", maxTons: 100, sheet: "ground", suspension: [[100, 0]], costDivisor: 100, bvModifier: 0.9, level: "standard" },
  { id: "wheeled", label: "Wheeled", maxTons: 80, sheet: "ground", suspension: [[80, 20]], costDivisor: 200, bvModifier: 0.8, level: "standard" },
  { id: "hover", label: "Hover", maxTons: 50, sheet: "ground", suspension: bands([40, 85, 130, 175, 235], 10), lift: "lift", costDivisor: 50, bvModifier: 0.7, level: "standard" },
  { id: "wige", label: "Wing-in-Ground Effect (WiGE)", maxTons: 80, sheet: "ground", suspension: [[15, 45], [30, 80], [45, 115], [80, 140]], lift: "lift", minCruise: 5, costDivisor: 25, bvModifier: 0.7, level: "standard" },
  { id: "vtol", label: "VTOL", maxTons: 30, sheet: "vtol", suspension: bands([50, 95, 140], 10), lift: "rotor", costDivisor: 30, bvModifier: 0.7, level: "standard" },
  { id: "naval", label: "Naval (displacement hull)", maxTons: 300, sheet: "naval", suspension: [[300, 30]], costDivisor: 200, bvModifier: 0.6, level: "standard", naval: true },
  { id: "hydrofoil", label: "Naval (hydrofoil)", maxTons: 100, sheet: "naval", suspension: bands([60, 105, 150, 195, 255, 300, 345, 390, 435, 480], 10), lift: "lift", costDivisor: 75, bvModifier: 0.6, level: "standard", naval: true },
  { id: "submarine", label: "Naval (submarine)", maxTons: 300, sheet: "naval", suspension: [[300, 30]], lift: "dive", costDivisor: 50, bvModifier: 0.6, level: "standard", naval: true },
];
export const MOTIVE_CITE: BookPage = { book: TM, page: 96 };
export const SUSPENSION_CITE: BookPage = { book: TM, page: 100 };
export const COST_FORMULA_CITE: BookPage = { book: TM, page: 285 };

export const motiveOf = (id: string): MotiveRow | undefined => MOTIVES.find((row) => row.id === id);

/** The book's fixed numbers for Combat Vehicle construction, each with the printed page. */
export const VEHICLE_RULES = {
  /** Structure weighs a tenth of the tons, up to the half ton (p. 98); every location has a tenth of the tons, up to the whole point. */
  structure: { share: 0.1, cite: { book: TM, page: 98 } },
  /** Item slots: 5 plus 1 for every 5 tons, down (p. 98). */
  slots: { base: 5, perTons: 5, cite: { book: TM, page: 98 } },
  /** Engine Rating limits and rounding (p. 100); flank is cruising x 1.5 up (p. 100). */
  engine: { min: 10, max: 400, step: 5, flank: 1.5, cite: { book: TM, page: 100 } },
  /** A fusion engine weighs 1.5 times the table's weight, up to the half ton; a hover engine weighs at least a fifth of the tons (p. 101). */
  fusionShield: { factor: 1.5, hoverMinShare: 0.2, cite: { book: TM, page: 101 } },
  /** Lift or dive equipment and rotors weigh a tenth of the tons (p. 102); controls a twentieth (p. 103); both up to the half ton. */
  lift: { share: 0.1, cite: { book: TM, page: 102 } },
  controls: { share: 0.05, cite: { book: TM, page: 103 } },
  /** One crewman for every 15 tons or part of 15 (p. 103). */
  crew: { perTons: 15, cite: { book: TM, page: 103 } },
  /** Heat sinks: a fusion engine gives 10 free, an ICE none; each other sink is one ton and no slot (p. 104). */
  heat: { freeWithFusion: 10, cite: { book: TM, page: 104 } },
  /** Armor: 16 points a ton (half-ton lots); the most is 3.5 x tons + 40, down (p. 105); a rotor holds 2 points at most (p. 105). */
  armor: { perTon: 16, maxFactor: { perTon: 3.5, add: 40 }, rotorMax: 2, lot: 0.5, cite: { book: TM, page: 105 } },
  /** A turret weighs a tenth of what is in it, ammunition excluded, up to the half ton (p. 107). */
  turret: { share: 0.1, cite: { book: TM, page: 107 } },
  /** An ICE engine's power amplifiers weigh a tenth of the energy weapons' weight, up to the half ton, and take no slot (p. 107). */
  amplifiers: { share: 0.1, cite: { book: TM, page: 107 } },
  /** Weapons that need neither heat sinks nor power amplifiers on a vehicle, though they fire as energy weapons: the vehicle flamer (p. 218) and the chemical lasers, which a unit
   * not on the heat scale treats as ballistic (TO:AUE p. 131). Item stems. */
  sinkFree: {
    stems: ["vehicle-flamer", "chemical-laser-small", "chemical-laser-medium", "chemical-laser-large"] as readonly string[],
    cites: { "vehicle-flamer": { book: TM, page: 218 }, "chemical-laser": { book: TO, page: 131 } },
  },
  /** Equipment that is no weapon but makes heat, which a unit that does not track heat must have the heat sink capacity to dissipate: the Nova CEWS, +2 heat while active
   * (IO:AE p. 61 and errata v1.21 to Interstellar Operations p. 66). Item stems. */
  heatCarriers: { stems: ["nova-cews"] as readonly string[], cite: { book: IO, page: 61 } },
  /** Ammunition: a bin is at least a ton, a half ton for machine guns, nail and rivet guns (p. 107). */
  ammo: { minTons: 1, smallMinTons: 0.5, cite: { book: TM, page: 107 } },
} as const;

/** A Combat Vehicle's engine row. `slots` is the slots lost (a negative number is slots gained); `shielded`: the weight takes half again for shielding; `freeSinks`: the weight-free heat sinks;
 * `amplifiers`: energy weapons need power amplifiers; `large`: rated above 400, up to `LARGE_VEHICLE_ENGINE.maxRating`; `cite`: where the row is printed, if not TechManual p. 101. */
export interface VehicleEngineRow {
  id: string;
  slots: number;
  shielded: boolean;
  freeSinks: number;
  amplifiers: boolean;
  techBase: "inner-sphere" | "clan" | "both";
  large?: true;
  cite?: BookPage;
}
const tm101 = (id: string, slots: number, techBase: VehicleEngineRow["techBase"], fusion = true): VehicleEngineRow => ({ id, slots, shielded: fusion, freeSinks: fusion ? 10 : 0, amplifiers: !fusion, techBase });
/** The Advanced Engine Master Table (TO:AUE printed p. 120, read against the page image), vehicle slots and free sinks; shielding and power amplifiers from the text of pp. 118 and 120:
 * every fusion kind (large and XXL) and the fission engine are shielded (half again) and need no amplifiers; the fuel cell is not shielded and needs them, as an ICE does. */
const to120 = (id: string, slots: number, freeSinks: number, techBase: VehicleEngineRow["techBase"], kind: "fusion" | "fission" | "unshielded", large = false): VehicleEngineRow => ({
  id,
  slots,
  shielded: kind !== "unshielded",
  freeSinks,
  amplifiers: kind === "unshielded",
  techBase,
  ...(large ? { large: true as const } : {}),
  cite: { book: TO, page: 120 },
});
/** The engines a Combat Vehicle may use: ICE and fusion (TechManual p. 101), and the advanced engines of TO:AUE (p. 120). A key is an `ENGINE_TYPES` id (data/chassis.ts). */
export const VEHICLE_ENGINES: VehicleEngineRow[] = [
  tm101("ice", 0, "both", false),
  tm101("standard", 0, "both"),
  tm101("xl", 2, "inner-sphere"),
  tm101("xl-clan", 1, "clan"),
  tm101("light", 1, "inner-sphere"),
  tm101("compact", -1, "inner-sphere"),
  to120("fission", 0, 5, "inner-sphere", "fission"),
  to120("fuel-cell", 0, 1, "both", "unshielded"),
  to120("xxl", 4, 10, "inner-sphere", "fusion"),
  to120("xxl-clan", 2, 10, "clan", "fusion"),
  to120("large-ice", 1, 0, "both", "unshielded", true),
  to120("large", 1, 10, "both", "fusion", true),
  to120("large-light", 2, 10, "inner-sphere", "fusion", true),
  to120("large-xl", 3, 10, "inner-sphere", "fusion", true),
  to120("large-xl-clan", 2, 10, "clan", "fusion", true),
  to120("large-xxl", 5, 10, "inner-sphere", "fusion", true),
  to120("large-xxl-clan", 3, 10, "clan", "fusion", true),
];
/** A large engine is rated above 400 and up to 500 (TO:AUE p. 120, the Large Engine Weight Table); MegaMek writes it as its smaller kind with the rating over 400. Each kind's large twin. */
export const LARGE_VEHICLE_ENGINE = {
  maxRating: 500,
  cite: { book: TO, page: 120 },
  twins: { ice: "large-ice", standard: "large", light: "large-light", xl: "large-xl", "xl-clan": "large-xl-clan", xxl: "large-xxl", "xxl-clan": "large-xxl-clan" } as Record<string, string>,
} as const;
export const ENGINE_SLOTS_CITE: BookPage = { book: TM, page: 101 };

/** The armor a Combat Vehicle may wear: the slots lost (the multiplier on 16 points a ton is the armor row's). Keys are `ARMOR.types` ids (data/chassis.ts).
 * The first five are TM p. 105; the others are the Combat Vehicle (CV) column of the Advanced Armor Tables, TO:AUE printed p. 92 and IO:AE printed p. 82
 * (read against the page images), which name the same armor rows the 'Mech uses. Heat-dissipating and impact-resistant armor print N/A for vehicles, so
 * they are not here; modular armor is an item (MODULAR_ARMOR in data/chassis.ts) and vehicular stealth armor is the last row (TO:AUE p. 92: 2 slots). */
export const VEHICLE_ARMOR: { id: string; slots: number; cite?: BookPage }[] = [
  { id: "standard", slots: 0 },
  { id: "light-ferro-fibrous", slots: 1 },
  { id: "ferro-fibrous", slots: 2 },
  { id: "ferro-fibrous-clan", slots: 1 },
  { id: "heavy-ferro-fibrous", slots: 3 },
  { id: "ferro-lamellor", slots: 1, cite: { book: TO, page: 92 } },
  { id: "hardened", slots: 1, cite: { book: TO, page: 92 } },
  { id: "laser-reflective", slots: 1, cite: { book: TO, page: 92 } },
  { id: "laser-reflective-clan", slots: 1, cite: { book: TO, page: 92 } },
  { id: "reactive", slots: 2, cite: { book: TO, page: 92 } },
  { id: "reactive-clan", slots: 1, cite: { book: TO, page: 92 } },
  { id: "vehicular-stealth", slots: 2, cite: { book: TO, page: 92 } },
  { id: "anti-penetrative-ablation", slots: 1, cite: { book: IO, page: 82 } },
  { id: "ballistic-reinforced", slots: 1, cite: { book: IO, page: 82 } },
];
export const ARMOR_CITE: BookPage = { book: TM, page: 105 };

/** Cost, TM p. 279 (Combat Vehicle Costs and Availability): C-bills. Engines are x rating x tons / 75. */
export const VEHICLE_COST = {
  cite: { book: TM, page: 279 },
  structurePerTon: 10_000,
  controlsPerTon: 10_000,
  liftPerTon: 20_000,
  rotorPerTon: 40_000,
  engineDivisor: 75,
  // The advanced engines are priced from the one engine cost table (data/cost.ts ENGINE_COST: TO:AUE p. 219), with the same formula.
  engine: { standard: 5_000, light: 15_000, xl: 20_000, "xl-clan": 20_000, compact: 10_000, ice: 1_250 } as Record<string, number>,
  heatSinkEach: 2_000,
  armorPerTon: { standard: 10_000, "ferro-fibrous": 20_000, "ferro-fibrous-clan": 20_000, "light-ferro-fibrous": 15_000, "heavy-ferro-fibrous": 25_000 } as Record<string, number>,
  turretPerTon: 5_000,
  amplifierPerTon: 20_000,
  omniFactor: 1.25,
};

/**
 * OmniVehicles under TechManual (printed pages read against the page images). The base fixes the chassis, engine, lift or dive equipment, controls and
 * armor, and any item the designer chooses to hardwire (p. 95; structure p. 99, engine p. 101, lift p. 102, controls p. 103, armor p. 106, fixed weapons
 * p. 107); heat sinks beyond the engine's free ten are a ton each and take no item, even as pods (p. 104); a turret's weight is set in the base from the most
 * equipment it is to hold and never changes, and the equipment in it, ammunition left out, weighs at most ten times the turret (p. 108); a base sheet notes the
 * unused tons as pod space for the body and the turret separately (p. 109); a Primary and at least one Alternate (p. 20). Cost: the Omni factor is the
 * `omniFactor` of VEHICLE_COST, the base is priced with its fixed items and each configuration when finished (pp. 282, 285).
 */
export const OMNI_VEHICLE_FIGURES = {
  /** The equipment in a turret weighs at most this many times the turret (p. 108). */
  turretCapacity: 10,
  /** Ammunition does not count against it (p. 108). */
  turretCountsAmmo: false,
  /** The pages the checks cite: the base (p. 95), the turret (p. 108), heat sinks (p. 104), what may be Omni (p. 20), the Primary and Alternate (p. 20) and the structure (p. 99). */
  pages: { base: 95, turret: 108, heatSinks: 104, allowed: 20, alternate: 20, structure: 99 },
} as const;

/** Items with no Battle Value 2 of their own on a vehicle: cargo space. The book's worked example values the Hephaestus Primary, whose base keeps 4 tons of cargo (TechManual p. 108), from its armor, structure,
 * probe, ECM suite and lasers alone (BV v4.1 p. 308), so none is counted (our reading of that example for every vehicle). Battle Value 1 has its own list, with its own page (data/bv1.ts). */
export const VEHICLE_BV2_NO_BV = { cite: { book: BV, page: 308 }, stems: ["cargo-standard"] };

/** BV (v4.1 replacement pages, "Calculating Vehicle BV"). */
/** Combat vehicle chassis modifications that change the whole vehicle (TO:AUE): the flotation hull multiplies its final cost by 1.25 (Construction Data, printed
 * p. 219, "1.25xTC"); the flotation hull and limited amphibious add 0.1 to the unit type modifier and fully amphibious 0.2 (BV tables, printed p. 193). Keyed by
 * catalog id stem. */
export const VEHICLE_CHASSIS_COST = { cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 219 }, factor: { "flotation-hull": 1.25, "vacuum-sealing": 1.25 } as Record<string, number> };
export const VEHICLE_CHASSIS_BV = { cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 193 }, add: { "flotation-hull": 0.1, "limited-amphibious": 0.1, "fully-amphibious": 0.2, "dune-buggy": 0.1, "vacuum-sealing": 0.1 } as Record<string, number> };
/** What the equipment of Tactical Operations: Advanced Units and Equipment does to a combat vehicle's movement in play: the supercharger and the VTOL jet booster each let it flank at twice its Cruising MP, and the dune buggy
 * modification takes 1 off the Cruising MP, the Flank MP with it. Battle Value uses the boosted speed (p. 194). */
export const VEHICLE_MOVEMENT = {
  book: "Tactical Operations: Advanced Units and Equipment",
  boost: { supercharger: { factor: 2, page: 157 }, "vtol-jet-booster": { factor: 2, page: 162 } } as Record<string, { factor: number; page: number }>,
  cruiseCut: { "dune-buggy": { mp: 1, page: 115 } } as Record<string, { mp: number; page: number }>,
};

export const VEHICLE_BV = {
  cite: { book: BV, page: 302 },
  armorFactor: 2.5,
  structureFactor: 1.5,
  rearFactor: 0.5,
  tonsDivisor: 2,
  artemis: 1.2,
  targetingComputer: 1.25,
};

/** Combat vehicles as a class, all motive types (Interstellar Operations: Alternate Eras, Universal Technology Advancement Table, printed p. 44, read against the
 * page image: "Standard Combat Vehicles (All Motive Types)"): production 2470, common 2490. The prototype year is the one the structure, controls, lift and
 * rotor rows print (about 2460). Between the two a vehicle is Experimental; before the prototype year it does not exist. */
export const VEHICLE_CLASS_DATES = { prototype: 2460, production: 2470, common: 2490, cite: { book: "Interstellar Operations: Alternate Eras", page: 44 } };

/** Target Movement Modifier added for a vehicle that is airborne (Total Warfare p. 55: WiGE, like jumping and VTOL movement, is harder to hit; p. 117, Attack Modifiers Table:
 * "Jumped/Airborne (non-aerospace units) +1 additional"). The Defensive Factors Table note (TechManual p. 316) counts "any VTOL movement modifier". Our reading for WiGE: the owner may overrule it. */
export const AIRBORNE_MOTIVES: MotiveId[] = ["vtol", "wige"];
