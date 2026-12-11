// The C-bill cost of a 'Mech built under Master Rules, Revised (BattleTech Master Rules, Revised Edition, FanPro 35000), by its own cost tables.
//
// The book's cost lines (printed pages), each against the formula data/cost.ts already holds from TechManual:
//   p. 149 BattleMech Costs Table: cockpit 200,000; life support 50,000; sensors, standard and triple-strength musculature, standard and endo steel
//          structure, the six actuators, standard / light / XL engine, gyro, jump jets, standard and double heat sinks, standard / ferro-fibrous /
//          stealth armor: every one EQUAL to the current formula (audit C, 1.1).
//   p. 149 OmniMech conversion cost, a quarter of (weapons and equipment + structural), added before the final multiplier: the same sum as the
//          current 1.25 on the whole, so EQUAL in total. The edition shows it as its own line, as the book does.
//   p. 149 Final multiplier, 1 + tons / 100: EQUAL (FINAL_COST.tonsDivisor 100).
//   p. 150 Vehicle, ProtoMech and infantry tables: not a BattleMech's, so not here.
//   p. 151 Weapon and Equipment Prices: every priced row EQUAL to the current price except the Light Active Probe (150,000 against 50,000); the
//          Long Tom artillery and every ammunition price are only this book's (a current book leaves ammunition out of a unit's cost, TechManual p. 282; this one buys it, see the Mech tests below; the
//          book prints its price a ton). MASC (rating x tons x 1,000) EQUAL. Hatchet, sword and targeting computer by the ton EQUAL.
// So no formula differs; the edition has its own page cites for the cost lines and the sparse prices in data/cost-master-rules.ts.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_COST } from "../data/cost-master-rules";
import { MASTER_RULES_REVISED_LIST, MASTER_RULES_REVISED_VEHICLE_LIST } from "../data/equipment/master-rules";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { ammoBinCost, ammoBinPrice, ammoPriceOf, priceOf, unitCost } from "./cost";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord, Mount } from "./mech";
import { stemOf } from "./walk";

const EDITION = "master-rules-revised";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const row = (id: string, editionId = EDITION): EquipmentRow => {
  const found = catalog.rowFor(id, editionId);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};

// ---------------------------------------------------------------------------------------------------------------------------------
// The 'Mech worked by hand from the book's table (p. 149) and price list (p. 151)
// ---------------------------------------------------------------------------------------------------------------------------------
// A 50-ton biped: standard cockpit, standard structure, standard musculature, a 200 standard engine, the 2-ton gyro, 12 single heat sinks,
// 5 tons of standard armor (80 points), a full set of actuators, three jump jets, two medium lasers and an AC/10 with its ammunition.
//
//   Cockpit                      200,000
//   Life support                  50,000
//   Sensors                       50 x 2,000                          = 100,000
//   Musculature, standard         50 x 2,000                          = 100,000
//   Structure, standard           50 x 400                            =  20,000
//   Arm actuators, each arm       100 + 50 + 80 = 230   (two arms)     =     460 a ton of 'Mech
//   Leg actuators, each leg       150 + 80 + 120 = 350  (two legs)     =     700 a ton of 'Mech
//                                 (460 + 700) x 50 = 1,160 x 50       =  58,000
//   Engine, standard              (5,000 x 200 x 50) / 75             = 666,666.666...
//   Gyro                          300,000 a ton of gyro x 2 tons      = 600,000
//   Heat sinks, standard          2,000 for each over 10: 2 x 2,000   =   4,000
//   Armor, standard               10,000 x 5 tons                     =  50,000
//   Jump jets                     50 x 3 jets squared (9) x 200       =  90,000
//   Structural cost (all of the above)                                = 1,938,666.666...
//   Weapons and equipment: medium laser 40,000 x 2 = 80,000; AC/10 200,000; its 1-ton bin of ammunition 6,000 x 1 t (p. 151)  = 286,000
//   Structural + weapons and equipment                                = 2,224,666.666...
//   Final multiplier  1 + (50 / 100)                                  = 1.5
//   Total  2,224,666.666... x 1.5 (the engine's third makes 1,000,000 exactly)   = 3,337,000   (under Total Warfare, which leaves ammunition out: 3,328,000)
//   As an OmniMech: conversion (2,224,666.666... x .25) = 556,166.666...; (2,224,666.666... + 556,166.666...) x 1.5 = 4,171,250
const named = (name: string, m: Mount): Mount => ({ ...m, name });
function handMech(editionId: string, patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId, techBase: "inner-sphere", year: null, rulesLevel: "standard" });
  return {
    ...base,
    chassis: { ...base.chassis, heatSinks: { type: "single", count: 12 } },
    mounts: [
      named("AC/10", mount("ac", "ac-10-is", "RT", null)),
      mount("ammo", "ammo-ac-10-is", "LT", null),
      named("Medium Laser", mount("ml-1", "medium-laser-is", "LA", null)),
      named("Medium Laser", mount("ml-2", "medium-laser-is", "RA", null)),
      mount("jj-1", "jump-jet-is", "CT", null),
      mount("jj-2", "jump-jet-is", "LL", null),
      mount("jj-3", "jump-jet-is", "RL", null),
    ],
    ...patch,
  };
}
const byLabel = (record: MechRecord, options = {}) => Object.fromEntries(unitCost(record, catalog, options).lines.map((l) => [l.label.replace(/ \(.*/, ""), l.cost]));

describe("a 'Mech priced from the book's table", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["works out every line and the total as the page does", () => {
      const cost = unitCost(handMech(EDITION), catalog);
      expect(cost.unpriced).toEqual([]);
      expect(cost.lines.map((l) => [l.label.replace(/ \(.*/, ""), Math.round(l.cost * 1000) / 1000])).toEqual([
        ["Cockpit", 200_000],
        ["Life support", 50_000],
        ["Sensors", 100_000],
        ["Musculature", 100_000],
        ["Internal structure", 20_000],
        ["Actuators", 58_000],
        ["Engine", 666_666.667],
        ["Gyro", 600_000],
        ["Heat sinks", 4_000],
        ["Armor", 50_000],
        ["Jump jets", 90_000],
        ["AC/10", 200_000],
        ["Autocannon/10 Ammo", 6_000],
        ["Medium Laser", 40_000],
        ["Medium Laser", 40_000],
      ]);
      expect(cost.structural).toBeCloseTo(1_938_666.667, 3);
      expect(cost.equipment).toBe(286_000);
      expect(cost.conversion).toBe(0);
      expect(cost.multiplier).toBe(1.5);
      expect(cost.total).toBe(3_337_000);
    }],
    ["leaves the ammunition out under Total Warfare, whose formulas are otherwise equal, and cites TechManual there", () => {
      const current = unitCost(handMech("total-warfare"), catalog);
      expect(current.total).toBe(3_328_000);
      expect(current.lines.every((l) => l.cite.book === "TechManual")).toBe(true);
    }],
    ["cites the book's table (p. 149) for the structural lines and its price list (p. 151) for the weapons", () => {
      const cost = unitCost(handMech(EDITION), catalog);
      const pages = cost.lines.map((l) => [l.label.replace(/ \(.*/, ""), l.cite.book, l.cite.page]);
      expect(pages).toEqual([
        ...["Cockpit", "Life support", "Sensors", "Musculature", "Internal structure", "Actuators", "Engine", "Gyro", "Heat sinks", "Armor", "Jump jets"].map((label) => [label, BOOK, 149]),
        ["AC/10", BOOK, 151],
        ["Autocannon/10 Ammo", BOOK, 151],
        ["Medium Laser", BOOK, 151],
        ["Medium Laser", BOOK, 151],
      ]);
    }],
    ["prices an OmniMech with the conversion cost (a quarter of the rest) added before the final multiplier (p. 149)", () => {
      const cost = unitCost(handMech(EDITION), catalog, { omni: true });
      expect(cost.conversion).toBeCloseTo(556_166.667, 3);
      expect(cost.multiplier).toBe(1.5);
      expect(cost.total).toBe(4_171_250);
      const conversion = cost.lines.find((l) => l.label === "OmniMech conversion");
      expect(conversion?.cite).toEqual({ book: BOOK, page: 149 });
      expect(unitCost(handMech("total-warfare"), catalog, { omni: true }).total).toBe(4_160_000);
      expect(unitCost(handMech("total-warfare"), catalog, { omni: true }).conversion).toBe(0);
      expect(byLabel(handMech(EDITION), { omni: true })["OmniMech conversion"]).toBeCloseTo(556_166.667, 3);
    }],
  ])("a 'Mech priced from the book's table: %s", (_name, run) => run());
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The ammunition a 'Mech carries is bought with its weapons (p. 151; the printed costs in Maximum Tech, Revised pp. 99-115 and on the Fourth Edition record sheets)
// ---------------------------------------------------------------------------------------------------------------------------------
// Each 'Mech below is worked as the audit worked it (maximum-tech-audit-B.md, 4.1): (structural + weapons + ammunition) x (1 + tons / 100). The audit prints the structural
// total and the weapons total but not the heat sinks and armor behind it, so those are the split that makes its structural total: the fixed lines are worked here and what
// is left is armor at 10,000 a ton and the single heat sinks beyond ten at 2,000.
const sheetMech = (tons: number, engine: number, jets: number, heatSinks: number, armorPoints: number, weapons: [string, string][], ammo: string[]): MechRecord => {
  const base = handMech(EDITION);
  return {
    ...base,
    tons,
    chassis: { ...base.chassis, engine: { type: "standard", rating: engine }, heatSinks: { type: "single", count: heatSinks } },
    armor: { CT: { front: armorPoints } },
    mounts: [
      ...weapons.map(([id, name], i) => named(name, mount(`w${String(i)}`, id, "RT", null))),
      ...ammo.map((id, i) => mount(`a${String(i)}`, id, "LT", null)),
      ...Array.from({ length: jets }, (_, i) => mount(`j${String(i)}`, "jump-jet-is", "CT", null)),
    ],
  };
};
const ML: [string, string] = ["medium-laser-is", "Medium Laser"];
const MG: [string, string] = ["machine-gun-is", "Machine Gun"];
const SRM2: [string, string] = ["srm-2-is", "SRM 2"];
const LRM20: [string, string] = ["lrm-20-is", "LRM 20"];
const LL: [string, string] = ["large-laser-is", "Large Laser"];

describe("a 'Mech's ammunition under the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["buys the Wasp WSP-1A's ton of SRM 2 ammunition: (1,295,200 + 50,000 + 27,000) x 1.2 = 1,646,640, the printed cost", () => {
      // 20 t, 120 engine, 6 jump jets, 10 sinks, 48 armor points (3 t). Structural 1,295,200 (cockpit 200,000 + life support 50,000 + sensors 40,000 + musculature 40,000
      // + structure 8,000 + actuators 23,200 + engine 160,000 + gyro 600,000 + jump jets 144,000 + armor 30,000). Weapons: medium laser 40,000 + SRM 2 10,000.
      // Ammunition: 1 t x 27,000. Multiplier 1 + 20 / 100.
      const cost = unitCost(sheetMech(20, 120, 6, 10, 48, [ML, SRM2], ["ammo-srm-2-is"]), catalog);
      expect(cost.unpriced).toEqual([]);
      expect(cost.structural).toBe(1_295_200);
      expect(cost.equipment).toBe(77_000);
      expect(cost.total).toBe(1_646_640);
      const bin = cost.lines.find((l) => /Ammo/.test(l.label));
      expect([bin?.cost, bin?.how, bin?.cite]).toEqual([27_000, "27,000 x 1 t", { book: BOOK, page: 151 }]);
    }],
    ["buys the Stinger STG-3R's ton of machine gun ammunition: (1,295,200 + 50,000 + 1,000) x 1.2 = 1,615,440", () => {
      // Same 20 t chassis as the Wasp; weapons medium laser 40,000 + two machine guns 5,000 each = 50,000; ammunition 1 t x 1,000.
      expect(unitCost(sheetMech(20, 120, 6, 10, 48, [ML, MG, MG], ["ammo-machine-gun-is"]), catalog).total).toBe(1_615_440);
    }],
    ["buys the Phoenix Hawk PXH-1's ton of machine gun ammunition: (2,614,200 + 190,000 + 1,000) x 1.45 = 4,067,540", () => {
      // 45 t, 270 engine, 6 jump jets, 10 sinks, 128 armor points (8 t = 80,000, the rest of the structural total after the fixed lines).
      // Weapons: large laser 100,000 + two medium lasers 80,000 + two machine guns 10,000 = 190,000; ammunition 1 t x 1,000.
      const cost = unitCost(sheetMech(45, 270, 6, 10, 128, [LL, ML, ML, MG, MG], ["ammo-machine-gun-is"]), catalog);
      expect(cost.structural).toBe(2_614_200);
      expect(cost.total).toBe(4_067_540);
    }],
    ["buys the Archer ARC-2R's four tons of LRM 20 ammunition: (2,975,866.67 + 660,000 + 120,000) x 1.7 = 6,384,973.34, printed as 6,384,974", () => {
      // 70 t, 280 engine, no jets, 20 single sinks (10 paid, 20,000), 176 armor points (11 t = 110,000). Structural 2,975,866.67 (the engine's third).
      // Weapons: two LRM 20 at 250,000 + four medium lasers at 40,000 = 660,000. Ammunition: four 1-ton bins x 30,000.
      const cost = unitCost(sheetMech(70, 280, 0, 20, 176, [LRM20, LRM20, ML, ML, ML, ML], Array(4).fill("ammo-lrm-20-is") as string[]), catalog);
      expect(cost.structural).toBeCloseTo(2_975_866.667, 3);
      expect(cost.lines.filter((l) => /Ammo/.test(l.label)).map((l) => l.cost)).toEqual([30_000, 30_000, 30_000, 30_000]);
      expect(cost.total).toBe(6_384_973.34);
      expect(Math.ceil(cost.total)).toBe(6_384_974);
    }],
    ["leaves a 'Mech with no ammunition as it was", () => {
      const cost = unitCost(sheetMech(20, 120, 6, 10, 48, [ML, SRM2], []), catalog);
      expect(cost.total).toBe(1_614_240);
      expect(cost.lines.some((l) => /Ammo/.test(l.label))).toBe(false);
    }],
    ["prices a half-ton bin at half the ton, a special munition as a multiple of its weapon's standard round, and names a bin the book prices no way", () => {
      const half = unitCost(sheetMech(20, 120, 6, 10, 48, [ML, MG], ["ammo-machine-gun-half-is"]), catalog);
      expect(half.lines.find((l) => /Ammo/.test(l.label))?.cost).toBe(500);
      const swarm = unitCost(sheetMech(20, 120, 6, 10, 48, [ML, LRM20], ["ammo-swarm-is"]), catalog);
      expect(swarm.lines.find((l) => /Ammo|Swarm/.test(l.label))?.cost).toBe(60_000); // 2 x 30,000 x 1 t
      expect(swarm.unpriced).toEqual([]);
      const lone = unitCost(sheetMech(20, 120, 6, 10, 48, [ML], ["ammo-swarm-is"]), catalog);
      expect(lone.unpriced.map((u) => u.id)).toEqual(["ammo-swarm-is"]);
      const unlisted = unitCost(sheetMech(20, 120, 6, 10, 48, [ML], ["ammo-er-atm-clan"]), catalog);
      expect(unlisted.unpriced.map((u) => u.id)).toEqual(["ammo-er-atm-clan"]);
    }],
    ["leaves a current-edition 'Mech's cost without ammunition (TechManual p. 282)", () => {
      const record = { ...sheetMech(20, 120, 6, 10, 48, [ML, SRM2], ["ammo-srm-2-is"]), editionId: "total-warfare" };
      const cost = unitCost(record, catalog);
      expect(cost.lines.some((l) => /Ammo/.test(l.label))).toBe(false);
      expect(cost.total).toBe(1_614_240);
    }],
    ["keeps the OmniMech conversion a quarter of the structural cost and the weapons and equipment together, the ammunition counted as equipment (p. 149)", () => {
      // Our reading of "Weapons and Equipment Cost": the p. 151 list prices ammunition among the weapons, so the bin is part of that cost.
      const cost = unitCost(sheetMech(20, 120, 6, 10, 48, [ML, SRM2], ["ammo-srm-2-is"]), catalog, { omni: true });
      expect(cost.conversion).toBe(0.25 * (1_295_200 + 77_000));
      expect(cost.total).toBe(2_058_300);
    }],
  ])("a 'Mech's ammunition under the edition: %s", (_name, run) => run());
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The price list (p. 151)
// ---------------------------------------------------------------------------------------------------------------------------------
describe("the book's price list", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["prices the Light Active Probe at 150,000 under the edition and 50,000 under Total Warfare", () => {
      const edition = priceOf(row("light-active-probe-clan"), EDITION);
      expect([edition?.price, edition?.cite]).toEqual([150_000, { book: BOOK, page: 151 }]);
      expect(priceOf(row("light-active-probe-clan", "total-warfare"))?.price).toBe(50_000);
      const record = handMech(EDITION, { techBase: "clan", mounts: [named("Light Active Probe", mount("p", "light-active-probe-clan", "HD", null))] });
      expect(byLabel(record)["Light Active Probe"]).toBe(150_000);
      expect(byLabel({ ...record, editionId: "total-warfare" })["Light Active Probe"]).toBe(50_000);
    }],
    ["prices the Long Tom artillery at 450,000 and its ammunition at 10,000 a ton (p. 151)", () => {
      for (const side of ["is", "clan"]) {
        expect(priceOf(row(`long-tom-artillery-${side}`), EDITION)?.price).toBe(450_000);
        expect(ammoPriceOf(row(`ammo-long-tom-artillery-${side}`), EDITION)?.price).toEqual({ perTon: 10_000 });
        expect(ammoBinCost(row(`ammo-long-tom-artillery-${side}`), EDITION)).toBe(10_000);
      }
      // A current book prices the piece the same (TO:AUE p. 217), so the edition stores no price of its own: the lookup falls through.
      expect(priceOf(row("long-tom-artillery-is", "total-warfare"))?.price).toBe(450_000);
      expect(MASTER_RULES_REVISED_COST.prices["long-tom-artillery"]).toBeUndefined();
    }],
    ["prices a half-ton bin at half the ton's price, not a whole ton's", () => {
      expect(ammoBinCost(row("ammo-machine-gun-is"), EDITION)).toBe(1_000);
      expect(ammoBinCost(row("ammo-machine-gun-half-is"), EDITION)).toBe(500);
      expect(ammoBinCost(row("ammo-light-machine-gun-half-clan"), EDITION)).toBe(250);
      expect(ammoBinCost(row("ammo-heavy-machine-gun-half-clan"), EDITION)).toBe(500);
    }],
    ["prices a special munition as the book gives it: a price a ton, or a multiple of the standard round", () => {
      expect(ammoPriceOf(row("ammo-inferno-is"), EDITION)?.price).toEqual({ perTon: 13_500 });
      expect(ammoPriceOf(row("ammo-swarm-is"), EDITION)?.price).toEqual({ times: 2 });
      expect(ammoPriceOf(row("ammo-swarm-i-clan"), EDITION)?.price).toEqual({ times: 3 });
      expect(ammoPriceOf(row("ammo-thunder-vibrabomb-is"), EDITION)?.price).toEqual({ times: 2.5 });
      expect(ammoPriceOf(row("ammo-arrow-iv-homing-is"), EDITION)?.price).toEqual({ perTon: 15_000 });
      expect(ammoPriceOf(row("ammo-flare-lrm-is"), EDITION)?.price).toEqual({ times: 1 });
      expect(ammoBinCost(row("ammo-swarm-is"), EDITION)).toBeUndefined();
    }],
    ["is one function for the 'Mech and the vehicle, which differ only in the unit's word in what they say", () => {
      // Swarm rounds are a multiple of the standard round of the launcher that fires them: with no launcher the reason names the unit asked for.
      expect(ammoBinPrice(row("ammo-swarm-is"), 1, EDITION, [], catalog)).toBe("no weapon on the 'Mech fires it, so the standard round it is a multiple of is not known");
      expect(ammoBinPrice(row("ammo-swarm-is"), 1, EDITION, [], catalog, { unit: "vehicle" })).toBe("no weapon on the vehicle fires it, so the standard round it is a multiple of is not known");
      // A bin is the price a ton times its own tons, whatever the row's tons (a vehicle's bin has the size the player chose).
      expect(ammoBinPrice(row("ammo-inferno-is"), 3, EDITION, [], catalog)).toMatchObject({ cost: 3 * 13_500 });
    }],
    ["prices a single-shot launcher at half the launcher's price, as the list's Single-Shot Launchers row says (p. 151), citing the price page", () => {
      const HALF: [id: string, price: number][] = [
        ["srm-6-os-is", 40_000], ["srm-2-os-clan", 5_000], ["lrm-20-os-is", 125_000], ["lrm-5-os-clan", 15_000], ["mrm-10-os-is", 25_000], ["narc-missile-beacon-os-is", 50_000], ["narc-missile-beacon-os-clan", 50_000],
      ];
      for (const [id, price] of HALF) expect([id, priceOf(row(id), EDITION)]).toEqual([id, { price, cite: { book: BOOK, page: 151 }, checked: "page" }]);
      // The improved single-shot launcher is a Level Three item (Maximum Tech p. 81: half a ton lighter, "at no additional cost"): the launcher's own price, not a fraction of it (review 9, T4).
      expect(priceOf(row("lrm-10-ios-is"), EDITION)?.price).toBe(priceOf(row("lrm-10-is"), EDITION)?.price);
      expect(priceOf(row("lrm-10-ios-is"), EDITION)?.cite).toEqual({ book: "Maximum Tech, Revised", page: 81 });
      const cost = unitCost(handMech(EDITION, { mounts: [named("SRM 6 (OS)", mount("o", "srm-6-os-is", "RT", null))] }), catalog);
      expect(cost.unpriced).toEqual([]);
      expect(cost.lines.find((l) => l.label === "SRM 6 (OS)")?.cost).toBe(40_000);
    }],
    ["gives no price under the edition to a row its book does not list, though a current book prints one", () => {
      const ppc = row("light-ppc-is", "total-warfare");
      expect(priceOf(ppc)?.price).toBeGreaterThan(0);
      expect(priceOf(ppc, EDITION)).toBeUndefined();
      const record = handMech(EDITION, { mounts: [mount("p", "light-ppc-is", "RA", null)] });
      const cost = unitCost(record, catalog);
      expect(cost.unpriced.map((u) => [u.id, u.why])).toEqual([["light-ppc-is", "Master Rules, Revised does not list it"]]);
      expect(cost.lines.find((l) => l.label.startsWith("Light PPC"))).toBeUndefined();
    }],
  ])("the book's price list: %s", (_name, run) => run());

  // What p. 151 prints for each row the book lists, by id without its tech base ending, written down from the page image apart from the code. A number is
  // C-bills each; perTon is for each ton of the item's weight. Heat sinks, jump jets and triple-strength myomer are priced by the structural table (p. 149)
  // and MASC by its formula, not by this list.
  const BY_FORMULA = ["jump-jet", "heat-sink", "double-heat-sink", "tsm", "masc"];
  const BOOK_PRICE: Record<string, number | { perTon: number }> = {
    "er-large-laser": 200_000, "er-medium-laser": 80_000, "er-small-laser": 11_250, "er-micro-laser": 10_000, flamer: 7_500,
    "heavy-large-laser": 250_000, "heavy-medium-laser": 100_000, "heavy-small-laser": 20_000,
    "large-laser": 100_000, "medium-laser": 40_000, "small-laser": 11_250, ppc: 200_000, "er-ppc": 300_000,
    "large-pulse-laser": 175_000, "medium-pulse-laser": 60_000, "small-pulse-laser": 16_000, "micro-pulse-laser": 12_500,
    "ac-2": 75_000, "ac-5": 125_000, "ac-10": 200_000, "ac-20": 300_000, "vehicle-flamer": 7_500,
    "heavy-gauss-rifle": 500_000, "gauss-rifle": 300_000, "light-gauss-rifle": 275_000,
    "lb-2-x-ac": 150_000, "lb-5-x-ac": 250_000, "lb-10-x-ac": 400_000, "lb-20-x-ac": 600_000,
    "heavy-machine-gun": 7_500, "machine-gun": 5_000, "light-machine-gun": 5_000, "rotary-ac-2": 175_000, "rotary-ac-5": 275_000,
    "ultra-ac-2": 120_000, "ultra-ac-5": 200_000, "ultra-ac-10": 320_000, "ultra-ac-20": 480_000,
    "atm-3": 50_000, "atm-6": 125_000, "atm-9": 225_000, "atm-12": 350_000,
    "lrm-5": 30_000, "lrm-10": 100_000, "lrm-15": 175_000, "lrm-20": 250_000, "mrm-10": 50_000, "mrm-20": 125_000, "mrm-30": 225_000, "mrm-40": 350_000,
    "rocket-launcher-10": 15_000, "rocket-launcher-15": 30_000, "rocket-launcher-20": 45_000,
    "srm-2": 10_000, "srm-4": 60_000, "srm-6": 80_000, "streak-srm-2": 15_000, "streak-srm-4": 90_000, "streak-srm-6": 120_000,
    "arrow-iv": 450_000, "long-tom-artillery": 450_000, "sniper-artillery": 300_000, "thumper-artillery": 187_500,
    "beagle-active-probe": 200_000, "active-probe": 200_000, "light-active-probe": 150_000, ams: 100_000, "a-pods": 1_500, "artemis-iv": 100_000, case: 50_000,
    "c3-computer-master": 1_500_000, "c3-computer-slave": 250_000, "guardian-ecm-suite": 200_000, "ecm-suite": 200_000, hatchet: { perTon: 5_000 },
    "improved-c3-computer": 750_000, "improved-narc-launcher": 250_000, "narc-missile-beacon": 100_000, sword: { perTon: 10_000 }, tag: 50_000, "light-tag": 40_000,
    "targeting-computer": { perTon: 10_000 },
  };
  // Ammunition by the ton (a plain number is C-bills a ton; times is a multiple of the standard round of the weapon it is fired from). The book prints no ammunition
  // price for the Clan ER or HE ATM rounds (the ATM line has the one ammunition price), so they are named in NO_PRICE below.
  const BOOK_AMMO: Record<string, number | { times: number }> = {
    "ammo-ams": 2_000, "ammo-ac-2": 1_000, "ammo-ac-5": 4_500, "ammo-ac-10": 6_000, "ammo-ac-20": 10_000, "ammo-vehicle-flamer": 1_000,
    "ammo-heavy-gauss-rifle": 20_000, "ammo-gauss-rifle": 20_000, "ammo-light-gauss-rifle": 20_000,
    "ammo-lb-2-x": 2_000, "ammo-lb-2-x-cluster": 3_300, "ammo-lb-5-x": 9_000, "ammo-lb-5-x-cluster": 15_000, "ammo-lb-10-x": 12_000, "ammo-lb-10-x-cluster": 20_000,
    "ammo-lb-20-x": 20_000, "ammo-lb-20-x-cluster": 34_000, "ammo-machine-gun": 1_000, "ammo-heavy-machine-gun": 1_000, "ammo-light-machine-gun": 500,
    "ammo-rotary-ac-2": 3_000, "ammo-rotary-ac-5": 12_000, "ammo-ultra-ac-2": 1_000, "ammo-ultra-ac-5": 9_000, "ammo-ultra-ac-10": 12_000, "ammo-ultra-ac-20": 20_000,
    "ammo-armor-piercing": { times: 4 }, "ammo-flechette": { times: 1.5 }, "ammo-incendiary-ac": { times: 2 }, "ammo-precision": { times: 6 },
    "ammo-atm-3": 75_000, "ammo-atm-6": 75_000, "ammo-atm-9": 75_000, "ammo-atm-12": 75_000,
    "ammo-lrm-5": 30_000, "ammo-lrm-10": 30_000, "ammo-lrm-15": 30_000, "ammo-lrm-20": 30_000,
    "ammo-mrm-10": 5_000, "ammo-mrm-20": 5_000, "ammo-mrm-30": 5_000, "ammo-mrm-40": 5_000,
    "ammo-srm-2": 27_000, "ammo-srm-4": 27_000, "ammo-srm-6": 27_000, "ammo-streak-srm-2": 54_000, "ammo-streak-srm-4": 54_000, "ammo-streak-srm-6": 54_000,
    "ammo-flare-lrm": { times: 1 }, "ammo-fragmentation": { times: 2 }, "ammo-incendiary-lrm": { times: 1.5 }, "ammo-inferno": 13_500, "ammo-semi-guided": { times: 3 },
    "ammo-swarm": { times: 2 }, "ammo-swarm-i": { times: 3 }, "ammo-thunder": { times: 2 }, "ammo-thunder-augmented": { times: 4 }, "ammo-thunder-inferno": { times: 1 },
    "ammo-thunder-vibrabomb": { times: 2.5 }, "ammo-thunder-active": { times: 3 },
    "ammo-arrow-iv": 10_000, "ammo-arrow-iv-homing": 15_000, "ammo-thunder-fascam-artillery": { times: 1.5 }, "ammo-inferno-iv": { times: 1 }, "ammo-thunder-vibrabomb-iv": { times: 2 },
    "ammo-long-tom-artillery": 10_000, "ammo-sniper-artillery": 6_000, "ammo-thumper-artillery": 4_500,
    "ammo-artemis-capable": { times: 2 }, "ammo-narc-capable": { times: 2 }, "ammo-narc-missile-beacon": 6_000, "ammo-narc-explosive": 1_500,
    "ammo-improved-narc-launcher": 7_500, "ammo-improved-narc-ecm": 15_000, "ammo-improved-narc-explosive": 1_500, "ammo-improved-narc-haywire": 20_000, "ammo-improved-narc-nemesis": 10_000,
  };
  /** Listed rows whose price the book does not print: the Clan ATM's ER and HE rounds (p. 151 has one ATM ammunition price, for the standard round). */
  const NO_PRICE = ["ammo-er-atm-clan", "ammo-he-atm-clan"];
  const listedRows = MASTER_RULES_REVISED_LIST.map(([id]) => id);
  const stemOfAmmo = (id: string) => stemOf(id).replace(/-half$/, "");

  eachRow<[string, () => void | Promise<void>]>([
    ["prices every listed row as the page prints it, or names it as one the book prints no price for", () => {
      const wrong: string[] = [];
      for (const id of listedRows) {
        const r = row(id);
        if (r.kind === "ammunition") {
          const found = ammoPriceOf(r, EDITION)?.price;
          const printed = BOOK_AMMO[stemOfAmmo(id)];
          if (NO_PRICE.includes(id)) {
            if (found !== undefined) wrong.push(`${id} priced though the book prints none`);
          } else if (printed === undefined) wrong.push(`${id} not in the test's page list`);
          else if (JSON.stringify(found) !== JSON.stringify(typeof printed === "number" ? { perTon: printed } : printed)) wrong.push(`${id}: ${JSON.stringify(found)}`);
        } else if (!BY_FORMULA.includes(stemOf(id))) {
          const found = priceOf(r, EDITION)?.price;
          // A single-shot launcher is "Half normal" (the Single-Shot Launchers row): half its launcher's printed price.
          const launcher = r.oneShot ? BOOK_PRICE[stemOf(r.oneShot.of)] : undefined;
          const printed = r.oneShot ? (typeof launcher === "number" ? launcher / 2 : undefined) : BOOK_PRICE[stemOf(id)];
          if (printed === undefined) wrong.push(`${id} not in the test's page list`);
          else if (JSON.stringify(found) !== JSON.stringify(printed)) wrong.push(`${id}: ${JSON.stringify(found)}`);
        }
      }
      expect(wrong).toEqual([]);
    }],
    ["prices every row only this book prints (`onlyEditions`)", () => {
      const only = catalog.all().filter((r) => r.onlyEditions?.includes(EDITION));
      expect(only.length).toBeGreaterThan(0);
      // Maximum Tech lists rows it prints no price for (the targeting systems and the uplink), named in the edition's cost data.
      const maximumTechNone = MASTER_RULES_REVISED_COST.levelThree?.unpriced ?? [];
      const missing = only.filter((r) => (r.kind === "ammunition" ? ammoPriceOf(r, EDITION) : priceOf(r, EDITION)) === undefined && !NO_PRICE.includes(r.id) && !maximumTechNone.includes(r.id));
      expect(missing.map((r) => r.id)).toEqual([]);
    }],
    ["names the rows with no printed price as unpriced, and nothing else", () => {
      const none = listedRows.filter((id) => {
        const r = row(id);
        return !BY_FORMULA.includes(stemOf(id)) && (r.kind === "ammunition" ? ammoPriceOf(r, EDITION) : priceOf(r, EDITION)) === undefined;
      });
      expect(none).toEqual(NO_PRICE);
    }],
    ["keeps a current edition's prices and cites: TechManual's figure, whichever current edition id asks", () => {
      const FIXED: [id: string, price: number | { perTon: number }, page: number][] = [
        ["ac-10-is", 200_000, 290],
        ["medium-laser-is", 40_000, 291],
        ["hatchet-is", { perTon: 5_000 }, 292],
      ];
      for (const [id, price, page] of FIXED) {
        for (const editionId of ["total-warfare", "classic"]) {
          expect([id, editionId, priceOf(row(id, "total-warfare"), editionId)]).toEqual([id, editionId, { price, cite: { book: "TechManual", page }, checked: "page" }]);
        }
      }
    }],
  ])("the book's price list against the page: %s", (_name, run) => run());
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The edition gate: a part or item the book does not list is never priced at a current book's figure
// ---------------------------------------------------------------------------------------------------------------------------------
describe("a part or item the book does not list", () => {
  const lines = (record: MechRecord, start: string) => unitCost(record, catalog).lines.filter((l) => l.label.startsWith(start));
  const whyOf = (record: MechRecord, name: RegExp) => unitCost(record, catalog).unpriced.filter((u) => name.test(u.name)).map((u) => u.why);
  const chassisWith = (patch: Partial<MechRecord["chassis"]>) => {
    const record = handMech(EDITION);
    return { ...record, chassis: { ...record.chassis, ...patch } };
  };

  it("prices the XL gyro and the improved jump jet, which are Maximum Tech's (pp. 62, 81), on its cost table (p. 88), and leaves a superheavy gyro unpriced", () => {
    const record = handMech(EDITION, { chassis: { ...handMech(EDITION).chassis, gyro: "xl" }, mounts: [mount("j", "improved-jump-jet-is", "CT", null)] });
    const cost = unitCost(record, catalog);
    expect(cost.unpriced).toEqual([]);
    expect(cost.lines.filter((l) => /^(Gyro)/.test(l.label)).map((l) => l.cite)).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
    expect(unitCost(handMech(EDITION, { chassis: { ...handMech(EDITION).chassis, gyro: "superheavy" } }), catalog).unpriced.map((u) => [u.id, u.why])).toEqual([[null, "Master Rules, Revised prints no price for it"]]);
    expect(cost.lines.filter((l) => l.label.startsWith("Jump jets (improved")).map((l) => l.cite)).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
    const current = unitCost({ ...record, editionId: "total-warfare" }, catalog);
    expect(current.lines.some((l) => l.label.startsWith("Gyro (xl)"))).toBe(true);
    expect(current.lines.some((l) => l.label.startsWith("Jump jets (improved"))).toBe(true);
  });
  it.each([
    ["an endo-composite structure", { structure: "endo-composite" }, /^Internal structure/, "Internal structure"],
    ["a prototype XL engine", { engine: { type: "prototype-xl", rating: 200 } }, /^Engine/, "Engine"],
  ] as [string, Partial<MechRecord["chassis"]>, RegExp, string][])("leaves %s unpriced, citing no price", (_what, patch, name, label) => {
    const record = chassisWith(patch);
    expect(whyOf(record, name)).toEqual(["Master Rules, Revised prints no price for it"]);
    expect(lines(record, label)).toEqual([]);
  });
  eachRow<[string, () => void | Promise<void>]>([
    ["leaves a configuration the book does not list unpriced, with no actuators or structure line borrowed for it", () => {
      const record = handMech(EDITION, { configuration: "tripod" });
      const cost = unitCost(record, catalog);
      expect(cost.unpriced.map((u) => u.why)).toContain("Master Rules, Revised prints no price for it");
      expect(cost.lines.filter((l) => /^(Actuators|Internal structure)/.test(l.label))).toEqual([]);
    }],
    ["leaves an item the book does not list unpriced before any special rule prices it: a retractable blade, a UMU, an improved jump jet", () => {
      for (const id of ["retractable-blade-is", "umu-is", "prototype-improved-jump-jet-is", "environmental-sealing-is", "wheels-is"]) {
        if (catalog.byId(id) === undefined) continue;
        const record = handMech(EDITION, { mounts: [mount("x", id, "LA", null)] });
        const cost = unitCost(record, catalog);
        expect([id, cost.unpriced.map((u) => [u.id, u.why])]).toEqual([id, [[id, "Master Rules, Revised does not list it"]]]);
        expect([id, cost.lines.length]).toEqual([id, unitCost(handMech(EDITION, { mounts: [] }), catalog).lines.length]);
      }
    }],
    ["prices the parts Maximum Tech lists at the figures of its cost tables and cites its page: the XXL engine (p. 58), compact heat sinks and reactive armor (p. 88)", () => {
      const cited = (record: MechRecord, start: string) => lines(record, start).map((l) => l.cite);
      expect(cited(chassisWith({ engine: { type: "xxl", rating: 200 } }), "Engine")).toEqual([{ book: "Maximum Tech, Revised", page: 58 }]);
      expect(cited(chassisWith({ heatSinks: { type: "compact", count: 12 } }), "Heat sinks")).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
      expect(cited(chassisWith({ heatSinks: { type: "single", count: 12, extra: [{ type: "compact", count: 2 }] } }), "Heat sinks (compact")).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
      expect(cited(chassisWith({ armorType: "reactive" }), "Armor")).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
      expect(cited(chassisWith({ cockpit: "small" }), "Cockpit")).toEqual([{ book: "Maximum Tech, Revised", page: 87 }]);
      expect(cited(chassisWith({ gyro: "xl" }), "Gyro")).toEqual([{ book: "Maximum Tech, Revised", page: 88 }]);
      for (const patch of [{ engine: { type: "xxl", rating: 200 } }, { heatSinks: { type: "compact", count: 12 } }, { armorType: "reactive" }] as Partial<MechRecord["chassis"]>[]) expect(unitCost(chassisWith(patch), catalog).unpriced.filter((u) => u.id === null)).toEqual([]);
    }],
    ["still prices a part the book lists: a double heat sink, ferro-fibrous armor, an XL engine, endo steel", () => {
      const record = chassisWith({ heatSinks: { type: "double", count: 12 }, armorType: "ferro-fibrous", engine: { type: "xl", rating: 200 }, structure: "endo-steel" });
      expect(unitCost(record, catalog).unpriced.filter((u) => u.id === null)).toEqual([]);
    }],
  ])("a part or item the book does not list: %s", (_name, run) => run());
});

// ---------------------------------------------------------------------------------------------------------------------------------
// The edition's own table: its shape, and one reading note
// ---------------------------------------------------------------------------------------------------------------------------------
describe("the edition's cost data", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["keeps equipment prices and ammunition prices apart", () => {
      const { prices, ammo } = MASTER_RULES_REVISED_COST as unknown as { prices: Record<string, unknown>; ammo?: Record<string, unknown> };
      expect(Object.keys(prices).filter((key) => key.startsWith("ammo-"))).toEqual([]);
      expect(ammo).toBeDefined();
      expect(Object.keys(ammo ?? {}).filter((key) => !key.startsWith("ammo-"))).toEqual([]);
      for (const value of Object.values(ammo ?? {})) expect(value).toSatisfy((v: object) => "perTon" in v || "times" in v);
    }],
    ["names only listed rows as ones the book prints no price for", () => {
      const listed = [...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST].map(([id]) => id);
      expect(MASTER_RULES_REVISED_COST.unpriced.filter((id) => !listed.includes(id))).toEqual([]);
    }],
    ["gives the page of each table: the 'Mech's, the vehicle's, the ProtoMech's and the infantry's", () => {
      expect((MASTER_RULES_REVISED_COST as unknown as { tables?: unknown }).tables).toEqual({ mech: 149, vehicle: 150, protomech: 150, infantry: 150 });
      expect((MASTER_RULES_REVISED_COST as unknown as { tablePage?: unknown }).tablePage).toBeUndefined();
    }],
  ])("the edition's cost data: %s", (_name, run) => run());
});

describe("a Clan 'Mech under the edition", () => {
  const clan = (patch: Partial<MechRecord> = {}): MechRecord => {
    const base = handMech(EDITION, { techBase: "clan", ...patch });
    return { ...base, chassis: { ...base.chassis, engine: { type: "xl-clan", rating: 200 }, structure: "endo-steel-clan", heatSinks: { type: "double-clan", count: 12 } } };
  };
  eachRow<[string, () => void | Promise<void>]>([
    ["takes the book's one row for both bases, so says nothing of an assumed Inner Sphere price (p. 149)", () => {
      expect(unitCost(clan(), catalog).notes).toEqual([]);
      expect(unitCost({ ...clan(), editionId: "total-warfare" }, catalog).notes).toHaveLength(3);
    }],
    ["charges the automatic CASE a location that holds ammunition at the table's CASE price, and says that is our reading (p. 136)", () => {
      const record = clan({ mounts: [named("Machine Gun", mount("mg", "machine-gun-clan", "RA", null)), mount("a", "ammo-machine-gun-clan", "LT", null)] });
      const cost = unitCost(record, catalog);
      const line = cost.lines.find((l) => l.label === "CASE (LT)");
      expect([line?.cost, line?.cite]).toEqual([50_000, { book: BOOK, page: 151 }]);
      expect(line?.how).toContain("no separate price");
      expect(line?.how).toContain("our reading");
      expect(cost.lines.filter((l) => l.label.startsWith("CASE"))).toHaveLength(1);
      const current = unitCost({ ...record, editionId: "total-warfare" }, catalog).lines.find((l) => l.label === "CASE (LT)");
      expect(current?.how).toBe("50,000");
    }],
  ])("a Clan 'Mech under the edition: %s", (_name, run) => run());
});
