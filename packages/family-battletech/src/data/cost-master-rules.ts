// What BattleTech Master Rules, Revised Edition (FanPro 35000) prices differently from data/cost.ts, or alone: plain data on the edition's rules
// (`EditionRules.cost`, data/master-rules.ts), read by rules/cost.ts through `rulesetOf(editionId).rules`. The audit found every BattleMech formula of
// the book's Costs table (printed p. 149) equal to the current one, so none is repeated here; a weapon or equipment price equal to the current one is not
// stored either, and the lookup falls through to it. What is here, read on the page images (printed p. 151, the Weapon and Equipment Prices table):
//   - the one price that differs from the current books' (the Light Active Probe);
//   - ammunition, which the book prices a ton or as a multiple of the standard round (a current book prices none of it for a unit's cost, TechManual p. 282),
//     apart from the Arrow IV and Long Tom rounds, whose prices equal `MUNITION_PRICE`'s.
// Nothing quotes the book.
import { MUNITION_PRICE } from "./cost";
import type { Price } from "./cost";
import type { PlatoonMotive, PlatoonPriceRow } from "./master-rules-units";

/** An ammunition price as the book prints it: C-bills a ton, or a multiple of the standard round of the weapon the round is fired from. */
export type AmmoPrice = { perTon: number } | { times: number };

export interface EditionCost {
  /** The page of each unit type's Costs Table. The 'Mech's holds the structural lines, the jump jets, the OmniMech conversion cost and the final multiplier. */
  tables: { mech: number; vehicle: number; protomech?: number; infantry: number };
  /** How the book's chart prices jump jets, where it prints it another way: `product-squared` is 200 x (tonnage x number of jets)², The BattleTech
   * Manual's p. 84 read on the page image (the later books square the count alone: 200 x jets² x tonnage). Absent: that later form. */
  jumpJets?: "product-squared";
  /** The page of the Weapon and Equipment Prices table: every price below, and every price the lookup falls through to. */
  pricePage: number;
  /** Equipment prices by catalog id, or by id without its tech base ending (`-is`, `-clan`). Only what differs from, or is absent in, the current prices (data/cost.ts). */
  prices: Record<string, Price>;
  /** Ammunition prices by catalog id without its tech base ending and without the `-half` of a half-ton bin: a ton's price, or a multiple of the standard round. */
  ammo: Record<string, AmmoPrice>;
  /** Listed catalog ids the book prints no price for. The lookup never takes the current price for them, nor for a row the edition does not list. */
  unpriced: readonly string[];
  /** Where an edition that gives levels by list prices what a second book lists (Maximum Tech, Revised): that book, the page of its Weapon and Equipment Prices, and the page of the cost table that prices each kind of part. */
  levelThree?: { book: string; pricePage: number; pricePages?: Record<string, number>; pages: Record<string, number>; prices: Record<string, Price>; ammo: Record<string, AmmoPrice>; unpriced: readonly string[];
    /** The sensor packages the Expanded BattleMech Cost Table prices by the 'Mech's tonnage in place of the standard sensors (p. 87), by catalog id without its tech base ending: C-bills a ton of the 'Mech. */
    sensors: Record<string, number>;
    /** The heat sinks the Expanded BattleMech Cost Table prices on its own rows (p. 88), by the chassis heat sink type: the price of each and how many the engine gives free (the table frees only the standard sink's ten). */
    heatSinks: Record<string, { each: number; free: number }>;
    /** A slot of component armor (p. 87). */
    componentArmorPerSlot: number;
    /** The platoon types Maximum Tech adds, by entry id: the Expanded Infantry Costs Table (pp. 88-89) and the engineer platoon (p. 41). */
    units?: { page: number; jumpPage: number; optionsPage: number; platoons: Record<string, number> } };
  /** The infantry and battle armor price list (p. 150): fixed prices by platoon type and suit. */
  units?: {
    page: number;
    platoons: Record<`${PlatoonMotive}:${PlatoonPriceRow}`, number>;
    suits: Record<string, number>;
    antiMechTimes: number;
    /** Set where the book prices a battle armor unit, not each trooper: the Rules of Warfare's 3,000,000 is the unit's, whether it holds one soldier or five (p. 69, ruling 34). Absent: the price is for the book's fixed Point or squad and scales to the troopers present (p. 150). */
    suitPricePerUnit?: true;
  };
}

/** The infantry and battle armor price list of the edition (p. 150): the platoon prices by motive and cost row, the anti-'Mech training multiplier, and each suit's price for a standard Point of five or squad of four.
 * The cost table names no tech base for a platoon, so a Clan platoon pays the same price (our reading of p. 150). */
export const MASTER_RULES_REVISED_UNIT_COST: NonNullable<EditionCost["units"]> = {
  page: 150,
  platoons: {
    "foot:rifle": 600_000, "foot:mg-flamer": 800_000, "foot:laser": 1_200_000, "foot:srm": 1_400_000,
    "motorized:rifle": 960_000, "motorized:mg-flamer": 1_280_000, "motorized:laser": 1_920_000, "motorized:srm": 2_240_000,
    "jump:rifle": 1_200_000, "jump:mg-flamer": 1_600_000, "jump:laser": 2_400_000, "jump:srm": 2_800_000,
  },
  suits: {
    elemental: 3_500_000, gnome: 5_250_000, salamander: 3_325_000, sylph: 3_325_000, undine: 3_500_000,
    "standard-is": 2_400_000, achileus: 1_920_000, cavalier: 2_400_000, "fa-shih": 2_250_000, fenrir: 3_000_000, "gray-death-light-scout": 1_650_000,
    "gray-death-standard": 2_400_000, "infiltrator-stealth": 1_800_000, "infiltrator-mk-ii": 2_600_000, kage: 1_850_000, kanazuchi: 3_300_000,
    longinus: 2_550_000, raiden: 2_400_000, purifier: 2_400_000, sloth: 1_800_000,
  },
  antiMechTimes: 5,
};

export const MASTER_RULES_REVISED_COST: EditionCost = {
  tables: { mech: 149, vehicle: 150, protomech: 150, infantry: 150 },
  pricePage: 151,
  // Maximum Tech, Revised prices its Level Three items (printed pp. 87-89, read against the page images): the weapon and equipment prices and the first half of the Expanded BattleMech Cost Table
  // (cockpit, sensors, musculature, structure, arm actuators) are on p. 87; the leg actuators, gyro, jump jets, heat sinks, armor and turret on p. 88; the engines are the Combined Engines Table, p. 58.
  levelThree: { book: "Maximum Tech, Revised", pricePage: 87, pricePages: { "battlemech-turret-shoulder": 88, "battlemech-turret-head": 88, "battlemech-turret-quad": 88 }, pages: { cockpit: 87, sensors: 87, musculature: 87, structure: 87, myomer: 87, actuators: 87, gyro: 88, jump: 88, heatSink: 88, armor: 88, turret: 88, amplifier: 88, engine: 58 },
    // The prices Maximum Tech prints that differ from the current books' or are absent from them (p. 87), by catalog id without its tech base ending: the heavy flamer and the null-signature system.
    prices: {
      "heavy-flamer": 20_000, "null-signature-system": 2_000_000,
      // The combine of a utility 'Mech is 150,000 (p. 87); the turrets are priced 10,000 a ton of turret on the Expanded BattleMech Cost Table (p. 88).
      combine: 150_000, "battlemech-turret-shoulder": { perWeight: 10_000 }, "battlemech-turret-head": { perWeight: 10_000 }, "battlemech-turret-quad": { perWeight: 10_000 },
      // The variable-range and Multi-Trac II systems are sensor packages priced in the sensors line (`sensors` below), so the item adds nothing of its own.
      "variable-range-targeting": 0, "multi-trac-ii": 0,
      // The Expanded Vehicle Costs Table (p. 88): additional crew 5,000; amphibious equipment, coolant systems, the mobile HQ's communications gear and the drone control, remote and sensor equipment 10,000 a ton; the dune buggy the
      // vehicle's tonnage squared x 10 and the snowmobile x 1; the mast mount 50,000. The bridgelayer, bulldozer, minesweeper, MASH unit and jet booster print the figures the catalog already prices them at.
      "additional-crew": 5_000, "amphibious-equipment": { perWeight: 10_000 }, "coolant-system": { perWeight: 10_000 }, "mobile-hq": { perAmount: 10_000 },
      "drone-carrier-package": { perWeight: 10_000 }, "drone-remote-equipment": { perWeight: 10_000 }, "drone-sensor-equipment": { perWeight: 10_000 },
      "dune-buggy-equipment": { perUnitTonSquared: 10 }, "snowmobile-equipment": { perUnitTonSquared: 1 },
    },
    // The Expanded BattleMech Cost Table's Sensors rows (p. 87): Tonnage is the 'Mech's, as for the musculature. The standard sensors are 2,000 a ton, so these replace that line.
    sensors: { "variable-range-targeting": 10_000, "multi-trac-ii": 5_000 },
    // The Heat Sinks rows (p. 88): "2,000 per each over 10" is the standard sink's alone; the double, compact and laser rows read "each", so every compact sink is charged, the engine's ten included (owner ruling of 2026-12-03).
    heatSinks: { compact: { each: 3_000, free: 0 }, laser: { each: 6_000, free: 0 } },
    componentArmorPerSlot: 150_000,
    // The rows Maximum Tech lists and prints no price for: the long-range, short-range, anti-aircraft and Multi-Trac systems and the satellite uplink (pp. 87-89 have none), both tech bases.
    // The utility 'Mech's cargo bay has no price either: the Utility Mech Equipment Table prints none (p. 65), nor do the vehicle tables for vehicle jump jets (the 'Mech jump jet price is a 'Mech's, p. 88).
    unpriced: ["long-range-targeting", "short-range-targeting", "anti-aircraft-targeting", "multi-trac", "enhanced-satellite-uplink", "cargo-bay", "hand-held-weapon", "vehicle-jump-jets"].flatMap((stem) => [`${stem}-is`, `${stem}-clan`]),
    // The LRM platoon shares the SRM row of the Expanded Infantry Costs Table (foot 1,400,000, motorized 2,240,000, jump 2,800,000), and combat engineers cost 3 million (p. 41; the table lists them under motorized, p. 88). The foot and motorized
    // rows are on p. 88, the jump rows on p. 89, and the Special Equipment and Training rows (the options, and submersible battle armor) on p. 89.
    units: { page: 88, jumpPage: 89, optionsPage: 89, platoons: { "foot-lrm": 1_400_000, "motorized-lrm": 2_240_000, "jump-lrm": 2_800_000, "motorized-engineers": 3_000_000 } },
    // Its ammunition prices a ton (p. 87), by catalog id without its tech base ending.
    ammo: {
      // The rounds Maximum Tech prices as a multiple of the standard round (p. 87): caseless and tracer 1.5, heat-seeking 2, smoke 1.5; the Narc bola pods 2,000 a ton.
      "ammo-caseless-ac": { times: 1.5 }, "ammo-tracer-ac": { times: 1.5 }, "ammo-heat-seeking-lrm": { times: 2 }, "ammo-heat-seeking-srm": { times: 2 },
      "ammo-smoke-lrm": { times: 1.5 }, "ammo-smoke-srm": { times: 1.5 }, "ammo-bola-narc-pods": { perTon: 2_000 },
      // Inferno fuel is 2 x normal (p. 87, p. 78): twice the vehicle flamer's 1,000 a ton and twice the heavy flamer's 2,000; the Artemis V's rounds 5 x normal.
      "ammo-inferno-fuel-vehicle-flamer": { perTon: 2_000 }, "ammo-inferno-fuel-heavy-flamer": { perTon: 4_000 }, "ammo-artemis-v-capable": { times: 5 },
      "ammo-heavy-flamer": { perTon: 2_000 }, "ammo-light-ac-2": { perTon: 2_000 }, "ammo-light-ac-5": { perTon: 5_000 },
      "ammo-long-tom-cannon": { perTon: 20_000 }, "ammo-sniper-cannon": { perTon: 15_000 }, "ammo-thumper-cannon": { perTon: 10_000 },
      "ammo-streak-lrm-5": { perTon: 60_000 }, "ammo-streak-lrm-10": { perTon: 60_000 }, "ammo-streak-lrm-15": { perTon: 60_000 }, "ammo-streak-lrm-20": { perTon: 60_000 },
      "ammo-thunderbolt-5": { perTon: 50_000 }, "ammo-thunderbolt-10": { perTon: 50_000 }, "ammo-thunderbolt-15": { perTon: 50_000 }, "ammo-thunderbolt-20": { perTon: 50_000 },
    },
  },
  units: MASTER_RULES_REVISED_UNIT_COST,
  prices: {
    "light-active-probe": 150_000,
  },
  ammo: {
    // Ammunition a ton (the Ammo Cost column).
    "ammo-ams": { perTon: 2_000 },
    "ammo-ac-2": { perTon: 1_000 }, "ammo-ac-5": { perTon: 4_500 }, "ammo-ac-10": { perTon: 6_000 }, "ammo-ac-20": { perTon: 10_000 },
    "ammo-vehicle-flamer": { perTon: 1_000 },
    "ammo-heavy-gauss-rifle": { perTon: 20_000 }, "ammo-gauss-rifle": { perTon: 20_000 }, "ammo-light-gauss-rifle": { perTon: 20_000 },
    "ammo-lb-2-x": { perTon: 2_000 }, "ammo-lb-2-x-cluster": { perTon: 3_300 }, "ammo-lb-5-x": { perTon: 9_000 }, "ammo-lb-5-x-cluster": { perTon: 15_000 },
    "ammo-lb-10-x": { perTon: 12_000 }, "ammo-lb-10-x-cluster": { perTon: 20_000 }, "ammo-lb-20-x": { perTon: 20_000 }, "ammo-lb-20-x-cluster": { perTon: 34_000 },
    "ammo-machine-gun": { perTon: 1_000 }, "ammo-heavy-machine-gun": { perTon: 1_000 }, "ammo-light-machine-gun": { perTon: 500 },
    "ammo-rotary-ac-2": { perTon: 3_000 }, "ammo-rotary-ac-5": { perTon: 12_000 },
    "ammo-ultra-ac-2": { perTon: 1_000 }, "ammo-ultra-ac-5": { perTon: 9_000 }, "ammo-ultra-ac-10": { perTon: 12_000 }, "ammo-ultra-ac-20": { perTon: 20_000 },
    "ammo-atm-3": { perTon: 75_000 }, "ammo-atm-6": { perTon: 75_000 }, "ammo-atm-9": { perTon: 75_000 }, "ammo-atm-12": { perTon: 75_000 },
    "ammo-lrm-5": { perTon: 30_000 }, "ammo-lrm-10": { perTon: 30_000 }, "ammo-lrm-15": { perTon: 30_000 }, "ammo-lrm-20": { perTon: 30_000 },
    "ammo-mrm-10": { perTon: 5_000 }, "ammo-mrm-20": { perTon: 5_000 }, "ammo-mrm-30": { perTon: 5_000 }, "ammo-mrm-40": { perTon: 5_000 },
    "ammo-srm-2": { perTon: 27_000 }, "ammo-srm-4": { perTon: 27_000 }, "ammo-srm-6": { perTon: 27_000 },
    "ammo-streak-srm-2": { perTon: 54_000 }, "ammo-streak-srm-4": { perTon: 54_000 }, "ammo-streak-srm-6": { perTon: 54_000 },
    "ammo-inferno": { perTon: 13_500 },
    "ammo-sniper-artillery": { perTon: 6_000 }, "ammo-thumper-artillery": { perTon: 4_500 },
    "ammo-narc-missile-beacon": { perTon: 6_000 }, "ammo-narc-explosive": { perTon: 1_500 },
    "ammo-improved-narc-launcher": { perTon: 7_500 }, "ammo-improved-narc-ecm": { perTon: 15_000 }, "ammo-improved-narc-explosive": { perTon: 1_500 },
    "ammo-improved-narc-haywire": { perTon: 20_000 }, "ammo-improved-narc-nemesis": { perTon: 10_000 },
    // Special munitions priced as a multiple of the standard round (the autocannon, missile, Artemis and Narc rounds).
    "ammo-armor-piercing": { times: 4 }, "ammo-flechette": { times: 1.5 }, "ammo-incendiary-ac": { times: 2 }, "ammo-precision": { times: 6 },
    "ammo-flare-lrm": { times: 1 }, "ammo-fragmentation": { times: 2 }, "ammo-incendiary-lrm": { times: 1.5 }, "ammo-semi-guided": { times: 3 },
    "ammo-swarm": { times: 2 }, "ammo-swarm-i": { times: 3 }, "ammo-thunder": { times: 2 }, "ammo-thunder-augmented": { times: 4 }, "ammo-thunder-inferno": { times: 1 },
    "ammo-thunder-vibrabomb": { times: 2.5 }, "ammo-thunder-active": { times: 3 },
    "ammo-artemis-capable": { times: 2 }, "ammo-narc-capable": { times: 2 },
  },
  // Listed ids the book prints no price for (the ATM line has one ammunition price, for the standard round: the ER and HE rounds have none; cargo space, p. 135, is tonnage set aside and the price list has no row for it). The lookup would otherwise
  // read a later table that gains those keys; a test holds every id here to the edition's list.
  unpriced: ["ammo-er-atm-clan", "ammo-he-atm-clan", "cargo-standard-is", "cargo-standard-clan"],
};

/**
 * BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995): its costs are the 1998 book's figures on every row both print, so this object carries only
 * what differs, read on the page images (audit C s.3): the pages (mech 123, infantry 123, vehicle 124, price list 124, no ProtoMech table), the infantry list where the book prints
 * two battle armor rows and no named suits, and the rows it lists but prints no price for. Its Level Three is optional and Maximum Tech's prices are not printed here, so no
 * companion table is carried. The cost table has no "borrowed" source: the book prints its own.
 */
export const RULES_OF_WARFARE_COST: EditionCost = {
  tables: { mech: 123, vehicle: 124, infantry: 123 },
  pricePage: 124,
  // The infantry table (p. 123): the twelve platoon rows equal the 1998 book's (inherited), and the book prints two battle armor rows, the Clan Point at 3,500,000
  // (the 1998 Standard's figure) and the Inner Sphere Unit at 3,000,000, a figure of its own (C row 4, owner ruling 34). It names no suits.
  units: { page: 123, platoons: MASTER_RULES_REVISED_UNIT_COST.platoons, suits: { elemental: 3_500_000, "standard-is": 3_000_000 }, antiMechTimes: 5, suitPricePerUnit: true },
  // Rows the book lists and prints no price for (audit C s.3.5): the vehicle flamer's ammunition (the table prints 20 shots a ton and the price list has no ammo for it,
  // owner ruling 35) and the Clan Arrow IV's FASCAM round (design s.4 item 5). Cargo is tonnage set aside, as in the 1998 book, and has no row either.
  unpriced: ["ammo-vehicle-flamer-is", "ammo-vehicle-flamer-clan", "ammo-thunder-fascam-artillery-clan", "cargo-standard-is", "cargo-standard-clan"],
  prices: {},
  ammo: {},
};

/**
 * The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990): its cost tables are its own (printed pp. 128-131) and every formula and
 * every price equals the 1998 book's where the item exists (audit s. 6), so this object carries its own pages, the ammunition its list prices and the
 * fixed unit prices, and stores no other row. Read on the page images: the BattleMech table p. 128 (cockpit, life support, sensors, musculature and TSM,
 * structure and endo steel, the actuators, the engine formula, gyro, jump jets, heat sinks, armor, the LAM's conversion at .75 and the OmniMech's at
 * .25, the final multiplier), the vehicle table and its multipliers and the infantry table p. 130, the installation table p. 130 and the fighter table
 * p. 131 (neither of which this tool builds), and the Weapon and Equipment Prices p. 129. It borrows nothing: no second book prices its units.
 */
export const COMPENDIUM_1990_COST: EditionCost = {
  tables: { mech: 128, vehicle: 130, infantry: 130 },
  pricePage: 129,
  // Every price the list prints equals the 1998 book's, so no row is stored and each lookup takes the current figure with this book's page. The one
  // probe line prices both technology bases' probe, as it does in the 1998 book (our reading: the list prints one "Beagle Active Probe" line, 200,000,
  // and the Clan table's Active Probe is that item).
  prices: {},
  ammo: {
    // The Ammo Cost column of p. 129, a ton's price (the machine gun's ton and its half-ton bin, the AMS's ton and the LB-X clusters).
    "ammo-ams": { perTon: 2_000 },
    "ammo-ac-2": { perTon: 1_000 }, "ammo-ac-5": { perTon: 4_500 }, "ammo-ac-10": { perTon: 6_000 }, "ammo-ac-20": { perTon: 10_000 },
    "ammo-gauss-rifle": { perTon: 20_000 },
    "ammo-lb-2-x": { perTon: 2_000 }, "ammo-lb-2-x-cluster": { perTon: 3_300 },
    "ammo-lb-5-x": { perTon: 9_000 }, "ammo-lb-5-x-cluster": { perTon: 15_000 },
    "ammo-lb-10-x": { perTon: 12_000 }, "ammo-lb-10-x-cluster": { perTon: 20_000 },
    "ammo-lb-20-x": { perTon: 20_000 }, "ammo-lb-20-x-cluster": { perTon: 34_000 },
    "ammo-machine-gun": { perTon: 1_000 },
    "ammo-ultra-ac-2": { perTon: 1_000 }, "ammo-ultra-ac-5": { perTon: 9_000 }, "ammo-ultra-ac-10": { perTon: 12_000 }, "ammo-ultra-ac-20": { perTon: 20_000 },
    "ammo-lrm-5": { perTon: 30_000 }, "ammo-lrm-10": { perTon: 30_000 }, "ammo-lrm-15": { perTon: 30_000 }, "ammo-lrm-20": { perTon: 30_000 },
    "ammo-srm-2": { perTon: 27_000 }, "ammo-srm-4": { perTon: 27_000 }, "ammo-srm-6": { perTon: 27_000 },
    "ammo-streak-srm-2": { perTon: 54_000 }, "ammo-streak-srm-4": { perTon: 54_000 }, "ammo-streak-srm-6": { perTon: 54_000 },
    "ammo-narc-missile-beacon": { perTon: 6_000 },
    "ammo-arrow-iv": { perTon: 10_000 }, "ammo-arrow-iv-homing": { perTon: 15_000 },
    "ammo-long-tom-artillery": { perTon: 10_000 }, "ammo-sniper-artillery": { perTon: 6_000 }, "ammo-thumper-artillery": { perTon: 4_500 },
    // The list's "times normal" lines: Swarm and Thunder LRM rounds twice, Artemis-capable and Narc-capable rounds twice, and the inferno SRM round at 13,500 a ton.
    // Its tables carry no bin for those special rounds, so no record of this edition buys them; their prices are kept because the list prints them.
    "ammo-swarm": { times: 2 }, "ammo-thunder": { times: 2 }, "ammo-artemis-capable": { times: 2 }, "ammo-narc-capable": { times: 2 },
    "ammo-inferno": { perTon: 13_500 },
  },
  // The rounds the book lists and prints no price for: the vehicle flamer's (the tables give it 20 shots a ton, and the price list has no ammunition row
  // for it) and the Clan Arrow IV's FASCAM round (p. 117; the list prices no FASCAM round).
  unpriced: ["ammo-vehicle-flamer-is", "ammo-vehicle-flamer-clan", "ammo-thunder-fascam-artillery-clan"],
  // The infantry table (p. 130): the twelve platoon rows equal the 1998 book's (inherited), one BattleArmor row at 3,500,000 that the book gives both technology
  // bases (pp. 44-46), and anti-'Mech training at five times. The row prices the book's point, which is the unit the edition fixes, so a unit of fewer soldiers
  // scales from it. The installation (p. 130) and fighter (p. 131) tables are not carried: the tool has no installation unit type, and AeroTech is a game of its own.
  units: { page: 130, platoons: MASTER_RULES_REVISED_UNIT_COST.platoons, suits: { elemental: 3_500_000 }, antiMechTimes: 5 },
};

/** What the edition prices a ton of ammunition at, by catalog id without its tech base ending (a half-ton bin under its ton's key): its own table first, then the current munition
 * prices, which the book's list prints equal for the Arrow IV and Long Tom rounds. */
export function editionAmmoPrice(cost: EditionCost, key: string): AmmoPrice | undefined {
  if (Object.hasOwn(cost.ammo, key)) return cost.ammo[key];
  return Object.hasOwn(MUNITION_PRICE.rows, key) ? MUNITION_PRICE.rows[key] : undefined;
}
