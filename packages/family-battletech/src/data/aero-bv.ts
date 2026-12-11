// Battle Value and C-bill cost figures for aerospace units, edition by edition. Plain data: rules/aero-bv.ts does the arithmetic. Every figure
// was read against the page image. Figures and page cites only; the books' wording is not copied.
//
// Editions and their books:
// - AeroTech 2 (FASA 1718, 2000 printing): Battle Values pp. 53-54, Costs pp. 51-52 (scan index = printed - 1). Its item BVs for standard weapons
//   come from the BattleTech Master Rules it names (pp. 139-145, FASA 1707, 1998).
// - AeroTech 2: Revised Edition (FanPro 35011, 2004): Battle Values p. 81, its table p. 82, Costs pp. 77-78 (index = printed). Its item BVs for
//   standard weapons come from the BattleTech Master Rules, Revised Edition (FanPro 35000) pp. 156-158, its Speed Factor Table p. 153.
// - The current rules: TechManual's aerospace method in the Battle Value v4.1 replacement pages (printed pp. 312-313), the Unit Type Modifiers
//   and Speed Factor tables (printed p. 316), the item BVs pp. 317-318 and Tactical Operations: Advanced Units and Equipment p. 196 (all in
//   data/bv.ts); Strategic Operations: Advanced Aerospace Rules pp. 148-149 for JumpShips, WarShips and stations. Costs: TechManual p. 283
//   (Aerospace Unit Structural Costs) and p. 285 (Final Unit Cost Formulas); SO:AA pp. 146-148 for the capital ships.
// - AeroTech (1986) and BattleSpace print no Battle Value and no costs: no row names them, so nothing is shown.
import type { AeroType } from "./aero";
import type { FigureGroup } from "./aero";
import type { BvOptions } from "./bv";
import { MASTER_RULES_REVISED_COST, editionAmmoPrice } from "./cost-master-rules";
import type { AmmoPrice } from "./cost-master-rules";

const AT2 = "aerotech2";
const AT2R = "aerotech2-revised";
const CURRENT = "tw-tm-so";
const MANUAL = "manual-1987";
const COMPENDIUM = "compendium-1990";

/** The two ways the books work an aerospace unit's Battle Value. */
export type AeroBvStyle = "at2" | "techmanual";

export interface AeroBvMethod {
  style: AeroBvStyle;
  /** Defensive rating: points per armor point and per point of SI; capital-scale armor and SI of JumpShips, WarShips and stations. */
  armor: number;
  si: number;
  capitalArmor: number;
  capitalSi: number;
  /** Defensive rating: points per ton of fuel (AeroTech 2). */
  fuelPerTon?: number;
  /** Unit type modifiers on the Defensive Battle Rating. */
  typeModifier: Partial<Record<AeroType, number>>;
}

/** The method each edition prints. AeroTech 2 and Revised print the same steps and figures. */
export const AERO_BV_METHOD: FigureGroup<AeroBvMethod> = [
  {
    editions: [AT2, AT2R],
    value: {
      style: "at2",
      armor: 2,
      si: 1.5,
      capitalArmor: 20,
      capitalSi: 15,
      fuelPerTon: 1,
      typeModifier: { "aerospace-fighter": 1.2, "conventional-fighter": 1.1, warship: 1, dropship: 1, "small-craft": 1, jumpship: 0.8, "space-station": 0.8 },
    },
    cite: { [AT2]: "AeroTech 2 p. 53", [AT2R]: "AeroTech 2: Revised Edition p. 81" },
    checked: "page",
  },
  {
    editions: [CURRENT],
    value: {
      style: "techmanual",
      armor: 2.5,
      si: 2,
      // Strategic Operations: Advanced Aerospace Rules p. 149: capital-scale armor x 25 and SI x 20, and the JumpShip, WarShip and station modifiers.
      capitalArmor: 25,
      capitalSi: 20,
      typeModifier: { "aerospace-fighter": 1.2, "conventional-fighter": 1.1, "small-craft": 1, dropship: 1, jumpship: 0.75, warship: 0.8, "space-station": 0.7 },
    },
    cite: { [CURRENT]: "TechManual Battle Value v4.1 p. 312, TechManual p. 316, Strategic Operations: Advanced Aerospace Rules p. 149" },
    checked: "page",
  },
];

/** AeroTech 2 and Revised (p. 53, p. 81): what fighters subtract, how heat cuts the weapon rating, the bombing rating and the large-vessel divisor. */
export const AT2_BV_RULES = {
  editions: [AT2, AT2R],
  cite: { [AT2]: "AeroTech 2 pp. 53-54", [AT2R]: "AeroTech 2: Revised Edition pp. 81-82 with the item values of the BattleTech Master Rules, Revised Edition pp. 156-158" },
  checked: "page",
  /** Per ton of explosive ammunition, without and with CASE (fighters only). Clan fighters carry CASE at no mass (AeroTech 2: Revised Edition p. 65). */
  ammoPerTon: { open: 20, case: 10 },
  /** Per point of maximum heat over the heat sink capacity (fighters only). */
  heatOverPerPoint: 5,
  /** Y = (base - X) / divisor. */
  heatDivisor: { fighter: 2, other: 10 },
  /** The AR-10 launcher counts this much heat. */
  ar10Heat: 20,
  /** Larger vessels divide the subtotal by 1 + subtotal / this. */
  largeVesselDivisor: 1_000_000,
  /** Artemis IV: the launcher's BV x this (the Master Rules note, BattleTech Master Rules, Revised Edition p. 157). */
  artemis: 1.2,
} as const;

/** The current method's own figures (TechManual Battle Value v4.1 pp. 312-313; SO:AA pp. 148-149). */
export const TM_AERO_BV_RULES = {
  cite: { book: "TechManual Battle Value v4.1", page: 312 },
  checked: "page",
  /** An Inner Sphere fighter or small craft without CASE: per type of explosive ammunition, and per Gauss weapon. Clan units are taken to have CASE. */
  ammoPerType: 15,
  gaussEach: 1,
  /** Fighters and small craft add this to their heat sink capacity. */
  heatEfficiencyBonus: 6,
  rearFactor: 0.5,
  artemis: 1.2,
  /** DropShip and capital arcs: the side next to the front at 1 or 0.5, the other side at 0.5 or 0.25, the rest at 0.25. */
  arcs: { side: [1, 0.5], otherSide: [0.5, 0.25], rear: 0.25 },
  /** SO:AA p. 149: a JumpShip's Speed Factor reads Max Thrust 1, a station's 0. */
  capitalThrust: { jumpship: 1, "space-station": 0 },
} as const;

/**
 * Item BVs the AeroTech 2 books take from a BattleTech Master Rules where those differ from data/bv.ts (TechManual and Tactical Operations), keyed
 * by catalog id: [item BV, ammunition BV per ton]; `undefined` keeps the figure beneath. A weapon an edition lists (data/aero-weapons.ts) with no
 * row here was compared and is the same. A test fails if a row repeats the figure beneath it.
 */
export interface BvOverlayGroup {
  editions: string[];
  cite: Record<string, string>;
  checked: "page" | "text";
  rows: Record<string, [bv: number | undefined, ammoBv?: number, options?: BvOptions]>;
}
export const AERO_BV_OVERLAYS: BvOverlayGroup[] = [
  {
    // BattleTech Master Rules, Revised Edition, Inner Sphere and Clan Weapons and Equipment BV tables, printed pp. 156-158.
    editions: [AT2R],
    cite: { [AT2R]: "BattleTech Master Rules, Revised Edition pp. 156-158" },
    checked: "page",
    rows: {
      "large-laser-is": [124], "ac-10-is": [124], "ac-20-is": [undefined, 20], "gauss-rifle-is": [321, 37], "lb-20-x-ac-is": [undefined, 27],
      "ultra-ac-5-is": [113], "ultra-ac-10-is": [253, 29], "ultra-ac-20-is": [282, 32],
      "arrow-iv-is": [171, 11], "sniper-artillery-is": [86, 5], "thumper-artillery-is": [40, 3],
      "er-large-laser-clan": [249], "heavy-large-laser-clan": [243], "gauss-rifle-clan": [321, 33], "lb-20-x-ac-clan": [undefined, 33],
      "ultra-ac-5-clan": [123], "ultra-ac-10-clan": [211], "ultra-ac-20-clan": [337, 35], "streak-srm-6-clan": [119],
      "arrow-iv-clan": [171, 11], "sniper-artillery-clan": [86, 5], "thumper-artillery-clan": [40, 3], "ams-clan": [63, 21],
    },
  },
  {
    // The capital weapons and bombs: AeroTech 2 p. 54 and AeroTech 2: Revised Edition p. 82 print the same figures. The capital missiles and the
    // other bombs equal TechManual p. 318.
    editions: [AT2, AT2R],
    cite: { [AT2]: "AeroTech 2 p. 54", [AT2R]: "AeroTech 2: Revised Edition p. 82" },
    checked: "page",
    rows: {
      ...Object.fromEntries(
        (["is", "clan"] as const).flatMap((t) => [
          [`nl-35-${t}`, [832]], [`nl-45-${t}`, [1081]], [`nl-55-${t}`, [1322]],
          [`light-n-ppc-${t}`, [1663]], [`medium-n-ppc-${t}`, [2163]], [`heavy-n-ppc-${t}`, [3605]],
          [`nac-10-${t}`, [1901, 238]], [`nac-20-${t}`, [3802, 475]], [`nac-25-${t}`, [4752, 594]], [`nac-30-${t}`, [5702, 713]], [`nac-35-${t}`, [4959]], [`nac-40-${t}`, [5668]],
          [`light-n-gauss-${t}`, [2884, 360]], [`medium-n-gauss-${t}`, [4806, 601]], [`heavy-n-gauss-${t}`, [5767, 721]],
          [`bomb-mines-${t}`, [17]],
        ]),
      ) as Record<string, [number]>,
    },
  },
];

// ---------------------------------------------------------------------------------------------------------------------------------
// Costs. One table of the aerospace structural costs; the AeroTech 2 books print the same figures as TechManual p. 283 for every row both
// print, so a row names each edition that prints it. Engines per rating reuse ENGINE_COST (data/cost.ts), which TechManual p. 283 prints again.
// ---------------------------------------------------------------------------------------------------------------------------------

export interface AeroCostFigures {
  cockpit: number;
  lifeSupport: number;
  sensorsPerTon: number;
  avionicsPerControlTon: number;
  vstolPerTon?: number;
  siPerPoint: { "aerospace-fighter": number; "conventional-fighter": number; craft: number };
  attitudeThruster: number;
  landingGearPerTon: number;
  dockingCollar: number;
  bridge: { base: number; perTon: number };
  computer: number;
  lifeSupportPerPerson: number;
  craftSensors: number;
  fireControl: number;
  gunneryPerArc: number;
  driveUnit: { perThrustTon: number; tonsDivisor: number };
  craftEnginePerTon: number;
  /** AeroTech 2 books: engine control equipment of a large craft. */
  engineControl?: number;
  fuelPerTon: number;
  armorPerTon: Record<string, number>;
  heatSinkEach: Record<string, number>;
  amplifierPerTon?: number;
  /** AeroTech 2 books: CASE in a fighter, per class of ammunition. */
  casePerAmmoClass?: number;
  /** AeroTech 2 books: ammunition is bought; the current rules do not buy it (TechManual p. 282). */
  buysAmmunition: boolean;
  /** Final multipliers: fighters and small craft x (1 + tons / divisor); DropShips by shape; Omni fighters x 1.25. */
  final: { fighterDivisor: number; smallCraftDivisor: number; spheroid: number; aerodyne: number; omni: number };
  /** Costs of vessels other than fighters and small craft rounded to the nearest million (the AeroTech 2 books). */
  roundLargeToMillion: boolean;
  /** Lines of the fighter cost the edition's chart does not print (the Manual and the Compendium print no attitude thrusters, landing gear or fuel). */
  omitted?: readonly ("attitude" | "landing-gear" | "fuel")[];
  /** Single heat sinks are charged only above the ten the engine gives free (the Manual and the Compendium: "each over 10"); double sinks every one. Absent: every sink is charged. */
  sinksOverFree?: true;
  /** An Omni aerospace fighter adds this share of all its other structural costs, weapons and equipment left out (the Compendium p. 131). */
  omniCapability?: number;
}

const SHARED: Omit<AeroCostFigures, "armorPerTon" | "engineControl" | "casePerAmmoClass" | "buysAmmunition" | "roundLargeToMillion" | "vstolPerTon" | "amplifierPerTon" | "dockingCollar"> = {
  cockpit: 200_000,
  lifeSupport: 50_000,
  sensorsPerTon: 2_000,
  avionicsPerControlTon: 4_000,
  siPerPoint: { "aerospace-fighter": 50_000, "conventional-fighter": 4_000, craft: 100_000 },
  attitudeThruster: 25_000,
  landingGearPerTon: 10,
  bridge: { base: 200_000, perTon: 10 },
  computer: 200_000,
  // AeroTech 2 prints 50,000 x (passengers + crew) / 10, the same sum.
  lifeSupportPerPerson: 5_000,
  craftSensors: 80_000,
  fireControl: 100_000,
  gunneryPerArc: 10_000,
  driveUnit: { perThrustTon: 500, tonsDivisor: 100 },
  craftEnginePerTon: 1_000,
  fuelPerTon: 200,
  heatSinkEach: { single: 2_000, double: 6_000 },
  final: { fighterDivisor: 200, smallCraftDivisor: 50, spheroid: 28, aerodyne: 36, omni: 1.25 },
};

/** Capital ship armor a ton (AeroTech 2 pp. 51-52, AeroTech 2: Revised Edition pp. 77-78, Strategic Operations: Advanced Aerospace Rules p. 146: the same three figures in all). */
const CAPITAL_ARMOR_PRICE = { "improved-ferro-aluminum": 50_000, "ferro-carbide": 75_000, "lamellor-ferro-carbide": 100_000 };

/**
 * The Manual (p. 85) and the Compendium (p. 131) print one chart each for an aerospace fighter and one for a conventional aircraft: the same
 * cockpit, life support, sensors, structural, engine, sink and armor figures, with the final multiplier of one plus the tons over 200. They print no
 * attitude thrusters, landing gear or fuel, no ammunition (the price list's reloads are a separate purchase) and no vessel. The vessel-only fields
 * below are the shared ones, never read: neither book builds a craft, and the cost answers null for one.
 */
const LEGACY_FIGHTER = {
  ...SHARED,
  omitted: ["attitude", "landing-gear", "fuel"] as const,
  sinksOverFree: true as const,
  buysAmmunition: false,
  roundLargeToMillion: false,
  dockingCollar: 0,
  final: { ...SHARED.final, omni: 1 },
};

export const AERO_COST: FigureGroup<AeroCostFigures> = [
  {
    editions: [MANUAL],
    value: { ...LEGACY_FIGHTER, armorPerTon: { standard: 10_000 } },
    cite: { [MANUAL]: "The BattleTech Manual: The Rules of Warfare, p. 85" },
    checked: "page",
  },
  {
    // The Compendium also prices Ferro-Aluminum armor at 20,000 a ton and double sinks at 6,000 each, 10 that come with the engine included.
    editions: [COMPENDIUM],
    value: { ...LEGACY_FIGHTER, armorPerTon: { standard: 10_000, "ferro-aluminum": 20_000, "ferro-aluminum-clan": 20_000 }, omniCapability: 0.75 },
    cite: { [COMPENDIUM]: "The BattleTech Compendium, p. 131" },
    checked: "page",
  },
  {
    editions: [AT2, AT2R],
    value: {
      ...SHARED,
      // VSTOL: 5,000 a ton of its equipment (AeroTech 2 by its errata v1.2, Costs pp. 51-52; Revised p. 77).
      vstolPerTon: 5_000,
      armorPerTon: { standard: 10_000, "ferro-aluminum": 20_000, "ferro-aluminum-clan": 20_000, ...CAPITAL_ARMOR_PRICE },
      // A DropShip's collar: AeroTech 2 p. 51 and AeroTech 2: Revised Edition p. 77 print 10,000 (a hardpoint on a JumpShip, WarShip or station is 100,000, see AERO_CAPITAL_COST).
      dockingCollar: 10_000,
      engineControl: 1_000,
      casePerAmmoClass: 50_000,
      buysAmmunition: true,
      roundLargeToMillion: true,
    },
    cite: { [AT2]: "AeroTech 2 pp. 51-52, errata v1.2", [AT2R]: "AeroTech 2: Revised Edition pp. 77-78" },
    checked: "page",
  },
  {
    editions: [CURRENT],
    value: {
      ...SHARED,
      vstolPerTon: 5_000,
      amplifierPerTon: 20_000,
      armorPerTon: { standard: 10_000, "ferro-aluminum": 20_000, "ferro-aluminum-clan": 20_000, "light-ferro-aluminum": 15_000, "heavy-ferro-aluminum": 25_000, ...CAPITAL_ARMOR_PRICE },
      // Strategic Operations: Advanced Aerospace Rules p. 146 prices every docking collar at 100,000 (owner ruling, 2026-11-27); TechManual p. 283 prints 10,000 for a DropShip's.
      dockingCollar: 100_000,
      buysAmmunition: false,
      roundLargeToMillion: false,
    },
    cite: { [CURRENT]: "TechManual pp. 283, 285; Strategic Operations: Advanced Aerospace Rules pp. 146-148" },
    checked: "page",
  },
];

/**
 * Standard weapon and ammunition prices the AeroTech 2 books take from a BattleTech Master Rules. Weapons: only where the price differs from
 * data/cost.ts (keyed as EQUIPMENT_COST is, by the id without its tech base ending); every other weapon price on the page equals it. Ammunition:
 * per ton, keyed by the catalog ammunition id without its tech base ending (the current rules buy none, so there is nothing beneath to repeat).
 */
export interface PriceOverlayGroup {
  editions: string[];
  cite: Record<string, string>;
  checked: "page" | "text";
  weapons: Record<string, number>;
  ammoPerTon: Record<string, number>;
}
/** What the AeroTech 2 Revised table has never taken from the Master Rules price list: the Long Tom and its ammunition, the Inferno SRM round, and the Narc and iNarc pods other than the
 * beacon's and the launcher's own rounds. The page prints a price for each (p. 151); the owner has yet to rule whether the aero cost takes them. The "times normal" rounds are no price a ton. */
export const AT2R_LEAVES_OUT = [
  "long-tom-artillery", "ammo-long-tom-artillery", "ammo-inferno", "ammo-narc-explosive",
  "ammo-improved-narc-ecm", "ammo-improved-narc-explosive", "ammo-improved-narc-haywire", "ammo-improved-narc-nemesis",
];
const MR = MASTER_RULES_REVISED_COST;
const perTons = (entries: [string, AmmoPrice | undefined][]): Record<string, number> =>
  Object.fromEntries(entries.flatMap(([key, price]) => (price !== undefined && "perTon" in price && !AT2R_LEAVES_OUT.includes(key) ? [[key, price.perTon]] : [])));
export const AERO_PRICE_OVERLAYS: PriceOverlayGroup[] = [
  {
    // BattleTech Master Rules, Revised Edition, Weapon and Equipment Prices, printed p. 151: one table (data/cost-master-rules.ts), which the BattleMech cost reads too.
    editions: [AT2R],
    cite: { [AT2R]: "BattleTech Master Rules, Revised Edition p. 151" },
    checked: "page",
    weapons: Object.fromEntries(Object.entries(MR.prices).filter(([key, price]) => typeof price === "number" && !AT2R_LEAVES_OUT.includes(key))) as Record<string, number>,
    // The Arrow IV round's price is the current munition price, which the book's list prints equal, so the edition's table does not repeat it.
    ammoPerTon: perTons([...Object.entries(MR.ammo), ["ammo-arrow-iv", editionAmmoPrice(MR, "ammo-arrow-iv")]]),
  },
];

/**
 * What the capital ammunition costs in the AeroTech 2 books: C-bills a ton for the capital cannons and N-Gauss rifles, C-bills each for the capital missiles (the table's footnote: per
 * missile, not per ton). Keyed by catalog ammunition id without its tech base ending. AeroTech 2 p. 54, AeroTech 2: Revised Edition p. 82 (the same figures). The AR10 launcher's own row
 * prints no ammunition price; Revised's worked Mjolnir (p. 80) buys its Killer Whale, White Shark and Barracuda rounds at the plain missiles' prices, so only Revised has those rows.
 */
export interface CapitalAmmoPrices {
  perTon: Record<string, number>;
  perMissile: Record<string, number>;
}
const CAPITAL_AMMO_PER_TON = {
  "ammo-nac-10": 30_000, "ammo-nac-20": 60_000, "ammo-nac-25": 75_000, "ammo-nac-30": 90_000, "ammo-nac-35": 105_000, "ammo-nac-40": 120_000,
  "ammo-light-n-gauss": 45_000, "ammo-medium-n-gauss": 75_000, "ammo-heavy-n-gauss": 90_000,
};
const CAPITAL_AMMO_PER_MISSILE = {
  "ammo-killer-whale": 20_000, "ammo-white-shark": 14_000, "ammo-barracuda": 8_000, "ammo-kraken-t": 55_000,
  "ammo-killer-whale-t": 17_000, "ammo-white-shark-t": 12_000, "ammo-barracuda-t": 7_000, "ammo-screen-launcher": 10_000,
};
export const AERO_CAPITAL_AMMO_PRICES: FigureGroup<CapitalAmmoPrices> = [
  {
    editions: [AT2],
    value: { perTon: CAPITAL_AMMO_PER_TON, perMissile: CAPITAL_AMMO_PER_MISSILE },
    cite: { [AT2]: "AeroTech 2 p. 54" },
    checked: "page",
  },
  {
    editions: [AT2R],
    value: {
      perTon: CAPITAL_AMMO_PER_TON,
      perMissile: { ...CAPITAL_AMMO_PER_MISSILE, "ammo-ar-10-killer-whale": 20_000, "ammo-ar-10-white-shark": 14_000, "ammo-ar-10-barracuda": 8_000 },
    },
    cite: { [AT2R]: "AeroTech 2: Revised Edition pp. 80, 82" },
    checked: "page",
  },
];

// ---------------------------------------------------------------------------------------------------------------------------------
// Large craft: JumpShips, WarShips and space stations. AeroTech 2 (p. 51) and AeroTech 2: Revised Edition (p. 77) print one cost table
// for them and the current rules print another (Strategic Operations: Advanced Aerospace Rules pp. 146-148, with errata v5.0); the figures
// below are the same where both print the item. What a large craft shares with a DropShip (bridge, computer, sensors, structure, drive unit,
// engine, fuel, armor, heat sinks, weapons) is in AERO_COST above.
// ---------------------------------------------------------------------------------------------------------------------------------

/** The price of a ship system (CAPITAL_SYSTEMS in data/aero.ts): `each` for one (or one ton of capacity), or `perTon` of what the system weighs. */
export type CapitalSystemPrice = { each: number } | { perTon: number };

/** A K-F drive component: a base plus a figure for each docking collar the vessel carries. */
export interface CollarPrice {
  base: number;
  perCollar: number;
}
export interface CapitalCostFigures {
  /** One docking collar (a hardpoint in the AeroTech 2 books). */
  collar: number;
  /** The Engine Control Unit. */
  engineControl: number;
  kf: {
    coil: CollarPrice;
    initiator: CollarPrice;
    controller: number;
    /** Tankage: per point of K-F Drive Integrity. */
    tankagePerIntegrity: number;
    /** Sail: per ton of sail. */
    sailPerTon: number;
    charging: CollarPrice;
    /** Multiply every drive component by this: a compact core, a lithium-fusion battery, both, and the sub-compact drive. */
    compact: number;
    battery: number;
    compactBattery: number;
    subCompact?: number;
  };
  /** K-F drive support systems (current rules only): a JumpShip's 10,000,000 a 10,000 tons; a WarShip's 20,000,000 a (50 + tons / 10,000). */
  support?: { jumpship: { rate: number; perTons: number }; warship: { rate: number; base: number; perTons: number } };
  /** Final cost multipliers, applied to the sum of structure and equipment. */
  multiplier: { jumpship: number; warship: number; "space-station": number };
  systems: Record<string, CapitalSystemPrice>;
}

const SHIP_SYSTEMS = {
  "grav-deck-small": { each: 5_000_000 },
  "grav-deck-medium": { each: 10_000_000 },
  "grav-deck-large": { each: 40_000_000 },
  "energy-storage-battery": { each: 1_000_000 },
} satisfies Record<string, CapitalSystemPrice>;

const KF_PRICES: CapitalCostFigures["kf"] = {
  coil: { base: 60_000_000, perCollar: 75_000_000 },
  initiator: { base: 25_000_000, perCollar: 5_000_000 },
  controller: 50_000_000,
  tankagePerIntegrity: 50_000,
  sailPerTon: 50_000,
  charging: { base: 500_000, perCollar: 200_000 },
  compact: 5,
  battery: 3,
  compactBattery: 15,
};

export const AERO_CAPITAL_COST: FigureGroup<CapitalCostFigures> = [
  {
    editions: [AT2, AT2R],
    value: {
      collar: 100_000,
      engineControl: 1_000,
      kf: KF_PRICES,
      multiplier: { jumpship: 1.25, warship: 2, "space-station": 5 },
      systems: { ...SHIP_SYSTEMS, "towing-adapter": { each: 100_000 }, hpg: { each: 1_000_000_000 } },
    },
    cite: { [AT2]: "AeroTech 2 pp. 51-52, errata v1.2", [AT2R]: "AeroTech 2: Revised Edition pp. 77-78" },
    checked: "page",
  },
  {
    editions: [CURRENT],
    value: {
      collar: 100_000,
      engineControl: 1_000,
      kf: { ...KF_PRICES, subCompact: 16 },
      support: { jumpship: { rate: 10_000_000, perTons: 10_000 }, warship: { rate: 20_000_000, base: 50, perTons: 10_000 } },
      multiplier: { jumpship: 1.25, warship: 2, "space-station": 5 },
      systems: {
        ...SHIP_SYSTEMS,
        "repair-unpressurized": { each: 5_000 },
        "repair-pressurized": { each: 10_000 },
        "repair-reinforced": { each: 30_000 },
        "naval-c3": { perTon: 100_000 },
        "pcmt-low-density": { each: 200_000 },
      },
    },
    cite: { [CURRENT]: "Strategic Operations: Advanced Aerospace Rules pp. 146-148; Tactical Operations: Advanced Units and Equipment pp. 219, 221, 223" },
    checked: "page",
  },
];

/**
 * A DropShip's docking collar by the year of the ship (current rules; Interstellar Operations: Alternate Eras p. 113 and table p. 211): the pre-boom collar before 2458, the collar with the
 * prototype K-F boom in 2458-2469, and 100,000 from 2470 (owner ruling, 2026-11-27; the book's text says 10,000 for new construction). No year reads 100,000.
 */
export const DROPSHIP_COLLAR_BY_YEAR: { before: number; price: number; what: string }[] = [
  { before: 2458, price: 500_000, what: "pre-boom collar" },
  { before: 2470, price: 1_010_000, what: "collar with the prototype K-F boom" },
];

/** The final multipliers that replace a space station's (IO:AE p. 180): the K-F adapter and the modular station, which fold their adapters' cost in. */
export const STATION_MULTIPLIERS: Record<string, number> = { "space-station-kf-adapter": 20, "modular-space-station": 50 };
export const STATION_MULTIPLIER_CITE = "Interstellar Operations: Alternate Eras p. 180, Strategic Operations: Advanced Aerospace Rules errata v5.0 (p. 139)";

/**
 * Transport bay prices: a cubicle (a cargo bay's ton), the ProtoMech bay's five cubicles, and a bay door. Infantry and battle armor bays and
 * quarters cost nothing on a DropShip, small craft or large craft (TechManual p. 277; Strategic Operations: Advanced Aerospace Rules p. 148).
 * A bay kind in neither `cubicle` nor `free` has no price in the edition's table.
 */
export interface BayPrices {
  cubicle: Record<string, number>;
  /** A ProtoMech bay is priced for each five cubicles; absent where the table prints none. */
  protomechPer?: number;
  door: number;
  /** The kinds that cost nothing. */
  free: string[];
}
// Infantry and battle armor bays cost nothing in the current rules (TechManual p. 277, SO:AA p. 148); the AeroTech 2 books print no such exemption and no price for them, so they are listed as unpriced there.
const FREE_BAYS = ["cargo", "infantry-foot", "infantry-jump", "infantry-motorized", "infantry-mechanized", "battle-armor", "battle-armor-is", "battle-armor-clan", "battle-armor-6"];
export const AERO_BAY_PRICES: FigureGroup<BayPrices> = [
  {
    editions: [AT2, AT2R],
    value: {
      cubicle: { mech: 20_000, fighter: 20_000, "small-craft": 20_000, "vehicle-light": 10_000, "vehicle-heavy": 10_000, "vehicle-superheavy": 10_000 },
      door: 1_000,
      free: [],
    },
    cite: { [AT2]: "AeroTech 2 pp. 51-52, errata v1.2", [AT2R]: "AeroTech 2: Revised Edition pp. 77-78" },
    checked: "page",
  },
  {
    editions: [CURRENT],
    value: {
      cubicle: { mech: 20_000, fighter: 20_000, "small-craft": 20_000, "vehicle-light": 10_000, "vehicle-heavy": 10_000, "vehicle-superheavy": 20_000 },
      protomechPer: 10_000,
      door: 1_000,
      free: FREE_BAYS,
    },
    cite: { [CURRENT]: "TechManual pp. 277, 293-294; Strategic Operations: Advanced Aerospace Rules p. 148" },
    checked: "page",
  },
];
