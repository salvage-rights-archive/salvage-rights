// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990) prints its own cost tables (pp. 128-131): the BattleMech table (p. 128),
// the vehicle and infantry tables and the installation one (p. 130), the fighter table (p. 131) and the Weapon and Equipment Prices (p. 129).
// Every formula equals the yardstick's and every price equals the 1998 book's where the item exists (audit s. 6), so the figures are the same and
// what this edition adds is its own pages. It prices no ammunition for the vehicle flamer (the tables print 20 shots a ton and the price list has
// no row). It prints no Battle Value, Combat Value or tonnage limit (audit s. 7): the edition answers no label and no stand-in is computed.
// Figures from `edition-compendium-1990-audit.md` sections 6 and 7; plan `compendium-1990-plan.md`, task 6.
import { beforeAll, describe, expect, it } from "vitest";
import { ALL_EDITIONS, bvHint, bvLabel, bvSpelled } from "../data/editions";
import { listedUnits, rowOffered, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { bipedRecord, lamRecord, mount } from "./fixtures";
import { listedInfantryCost, listedSuitCost, newListedBattleArmor, newListedInfantry } from "./listed-units";
import type { MechRecord } from "./mech";
import { vehicleCost } from "./vehicle/cost";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
const NEWER = "master-rules-1998";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const row = (id: string) => {
  const found = catalog.rowFor(id, EDITION);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const costRules = () => {
  const cost = rulesetOf(EDITION).rules?.cost;
  if (!cost) throw new Error("the edition has no cost tables");
  return cost;
};

describe("the edition's cost pages (audit s. 6)", () => {
  it("cites its own tables: 'Mechs p. 128, vehicles and infantry p. 130, the price list p. 129", () => {
    expect(costRules().tables).toEqual({ mech: 128, vehicle: 130, infantry: 130 });
    expect(costRules().pricePage).toBe(129);
    expect(costRules().units?.page).toBe(130);
  });

  it("borrows no tables: no other book prices its units, and no ProtoMech, Maximum Tech or Level Three table is carried", () => {
    expect(rulesetOf(EDITION).rules?.costBorrowed).toBeUndefined();
    expect(costRules().tables).not.toHaveProperty("protomech");
    expect(costRules().levelThree).toBeUndefined();
  });
});

/** A 50-ton shell of the edition: a standard 200 engine, 12 single sinks, five tons of armor, 2,000 C-bills of structure and the small armors. */
const shell = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  chassis: { ...bipedRecord().chassis, heatSinks: { type: "single", count: 12 } },
  mounts: [mount("Medium Laser", "medium-laser-is", "LA", null), mount("jj", "jump-jet-is", "CT", null)],
});

describe("the BattleMech table (p. 128)", () => {
  it("adds the book's every line at its figure, the structural lines on p. 128 and the weapons on the price list", () => {
    const cost = unitCost(shell(), catalog);
    expect(cost.unpriced).toEqual([]);
    const structural = cost.lines.filter((line) => line.cite.page === 128).map((line) => [line.label, line.cost, line.cite] as const);
    expect(structural.map(([label, figure]) => [label, Math.round(figure * 1000) / 1000])).toEqual([
      // Cockpit 200,000; life support 50,000; sensors and musculature 50 t x 2,000; structure 50 t x 400;
      // actuators (two arms 230 and two legs 350) x 50; engine (5,000 x 200 x 50) / 75; the 2-ton gyro at 300,000 a ton;
      // the two sinks over the engine's free ten; five tons of armor; the jump jet at 200 x 1^2 x 50.
      ["Cockpit (standard)", 200_000], ["Life support", 50_000], ["Sensors", 100_000], ["Musculature", 100_000],
      ["Internal structure (standard)", 20_000], ["Actuators", 58_000], ["Engine (standard 200)", 666_666.667],
      ["Gyro (standard)", 600_000], ["Heat sinks (single, 2 paid for)", 4_000], ["Armor (standard, 5 tons)", 50_000],
      ["Jump jets (standard, 1)", 10_000],
    ]);
    expect(structural.every(([, , cite]) => cite.book === BOOK && cite.page === 128)).toBe(true);
    expect(cost.structural).toBeCloseTo(1_858_666.667, 3);
    // The medium laser at the price list's 40,000, cited to p. 129.
    expect(cost.lines.filter((line) => line.cite.page === 129).map((line) => [line.label, line.cost])).toEqual([["Medium Laser", 40_000]]);
    expect(cost.equipment).toBe(40_000);
    // The final multiplier is (1 + 50 / 100) = 1.5, and the total 1,898,666.667 x 1.5 = 2,848,000.
    expect(cost.multiplier).toBe(1.5);
    expect(cost.total).toBe(2_848_000);
  });

  it("prices the XL engine at 20,000 a rating point and charges for every double sink (p. 128)", () => {
    const base = shell();
    const record: MechRecord = { ...base, chassis: { ...base.chassis, engine: { type: "xl", rating: 200 }, heatSinks: { type: "double", count: 12 } }, mounts: [] };
    const cost = unitCost(record, catalog);
    const engine = cost.lines.find((line) => line.label === "Engine (xl 200)");
    // (20,000 x 200 x 50) / 75
    expect(engine?.cost).toBeCloseTo(2_666_666.667, 3);
    expect(engine?.cite).toEqual({ book: BOOK, page: 128 });
    // 12 doubles at 6,000 each, the engine's ten included: the table frees only the standard sink's ten.
    expect(cost.lines.find((line) => line.label === "Heat sinks (double, 12 paid for)")?.cost).toBe(72_000);
  });

  it("adds the OmniMech's quarter as its own line before the final multiplier (p. 128)", () => {
    const cost = unitCost(shell(), catalog, { omni: true });
    const line = cost.lines.find((one) => one.label === "OmniMech conversion");
    expect(line?.cost).toBeCloseTo(0.25 * (cost.structural + cost.equipment), 3);
    expect(line?.cite).toEqual({ book: BOOK, page: 128 });
    // The quarter is added before (1 + tons / 100), not multiplied on top of it.
    expect(cost.multiplier).toBe(1.5);
    expect(cost.total).toBeCloseTo((cost.structural + cost.equipment) * 1.25 * 1.5, 3);
  });

  it("adds a Land-Air 'Mech's conversion at 75 percent of the weapons and structure (p. 128)", () => {
    const cost = unitCost(lamRecord({ editionId: EDITION, tons: 50 }), catalog);
    const line = cost.lines.find((one) => one.label === "Conversion equipment");
    expect(line?.cost).toBeCloseTo(0.75 * (cost.structural + cost.equipment), 3);
    expect(line?.cite).toEqual({ book: BOOK, page: 128 });
    expect(cost.total).toBeCloseTo((cost.structural + cost.equipment + 0.75 * (cost.structural + cost.equipment)) * cost.multiplier, 3);
  });
});

describe("the price list (p. 129)", () => {
  it("prices the rows the book lists at the 1998 figures, cited to this book's page", () => {
    for (const [id, price] of [
      ["ac-2-is", 75_000], ["ac-5-is", 125_000], ["ac-10-is", 200_000], ["ac-20-is", 300_000],
      ["ams-is", 100_000], ["arrow-iv-is", 450_000], ["artemis-iv-is", 100_000], ["beagle-active-probe-is", 200_000],
      ["case-is", 50_000], ["c3-computer-master-is", 1_500_000], ["c3-computer-slave-is", 250_000],
      ["er-large-laser-is", 200_000], ["er-ppc-is", 300_000], ["flamer-is", 7_500], ["gauss-rifle-is", 300_000],
      ["guardian-ecm-suite-is", 200_000], ["large-laser-is", 100_000], ["medium-laser-is", 40_000], ["small-laser-is", 11_250],
      ["lb-10-x-ac-is", 400_000], ["long-tom-artillery-is", 450_000], ["lrm-20-is", 250_000], ["machine-gun-is", 5_000],
      ["narc-missile-beacon-is", 100_000], ["ppc-is", 200_000], ["large-pulse-laser-is", 175_000], ["small-pulse-laser-is", 16_000],
      ["sniper-artillery-is", 300_000], ["srm-6-is", 80_000], ["tag-is", 50_000], ["thumper-artillery-is", 187_500],
      ["ultra-ac-5-is", 200_000],
      // The Clan table's rows are priced by the same one list: the book prints one line for an item both technology bases use.
      ["er-large-laser-clan", 200_000], ["er-medium-laser-clan", 80_000], ["er-small-laser-clan", 11_250],
      ["lb-2-x-ac-clan", 150_000], ["lb-20-x-ac-clan", 600_000], ["ultra-ac-2-clan", 120_000], ["ultra-ac-20-clan", 480_000],
      ["streak-srm-4-clan", 90_000], ["a-pods-clan", 1_500], ["active-probe-clan", 200_000], ["ecm-suite-clan", 200_000],
      ["artemis-iv-clan", 100_000], ["machine-gun-clan", 5_000], ["narc-missile-beacon-clan", 100_000],
    ] as const) {
      expect([id, priceOf(row(id), EDITION)?.price, priceOf(row(id), EDITION)?.cite], id).toEqual([id, price, { book: BOOK, page: 129 }]);
    }
  });

  it("prices the hatchet by its tonnage and the targeting computer by its tons (pp. 31 and 129)", () => {
    // The hatchet has text only (p. 31): 5,000 a ton, its weight the tonnage over 15 rounded up.
    expect([priceOf(row("hatchet-is"), EDITION)?.price, priceOf(row("hatchet-is"), EDITION)?.cite]).toEqual([{ perTon: 5_000 }, { book: BOOK, page: 129 }]);
    expect(priceOf(row("targeting-computer-clan"), EDITION)?.price).toEqual({ perTon: 10_000 });
  });

  it("prints no price for the rows its lists leave out, and never borrows one", () => {
    for (const id of ["heavy-large-laser-clan", "light-gauss-rifle-is", "mrm-10-is", "sword-is", "ultra-ac-2-is", "streak-srm-6-is", "light-active-probe-clan"]) {
      expect([id, rowOffered({ id }, EDITION), priceOf(row(id), EDITION)], id).toEqual([id, false, undefined]);
    }
  });
});

describe("the ammunition (p. 129)", () => {
  it("prices every round its tables carry by the ton or as a multiple of the standard round", () => {
    expect(costRules().ammo).toEqual({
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
      // The rounds the list prices as a multiple of the standard round: Swarm and Thunder twice, Artemis-capable and Narc-capable twice, inferno fuel at 13,500 a ton.
      "ammo-swarm": { times: 2 }, "ammo-thunder": { times: 2 }, "ammo-artemis-capable": { times: 2 }, "ammo-narc-capable": { times: 2 },
      "ammo-inferno": { perTon: 13_500 },
    });
  });

  it("sells a bin at the price a ton, cited to the price list", () => {
    for (const [id, price] of [["ammo-ac-10-is", { perTon: 6_000 }], ["ammo-lrm-15-clan", { perTon: 30_000 }], ["ammo-lb-10-x-cluster-clan", { perTon: 20_000 }], ["ammo-arrow-iv-is", { perTon: 10_000 }]] as const) {
      expect([id, ammoPriceOf(row(id), EDITION)?.price, ammoPriceOf(row(id), EDITION)?.cite], id).toEqual([id, price, { book: BOOK, page: 129 }]);
    }
  });

  it("leaves the vehicle flamer's rounds unpriced: the tables print 20 shots and the price list has no row for them", () => {
    // The Clan Arrow IV's FASCAM round is the third: p. 117 prints it and the list prices no FASCAM round.
    expect(costRules().unpriced).toEqual(["ammo-vehicle-flamer-is", "ammo-vehicle-flamer-clan", "ammo-thunder-fascam-artillery-clan"]);
    for (const id of ["ammo-vehicle-flamer-is", "ammo-vehicle-flamer-clan"]) {
      expect([id, rowOffered({ id }, EDITION), ammoPriceOf(row(id), EDITION)], id).toEqual([id, true, undefined]);
    }
  });
});

describe("the vehicle and infantry tables (p. 130)", () => {
  /** The 40-ton tracked tank of the yardstick: Cruising 3, a standard 120, 16 sinks, 11 tons of armor, two large lasers in a turret. */
  const tank = (editionId: string): VehicleRecord => {
    const base = newVehicleRecord({ id: "v", editionId, motive: "tracked", tons: 40, year: editionId === EDITION ? null : 3060, rulesLevel: "standard" });
    return {
      ...base,
      cruise: 3,
      turret: true,
      heatSinks: { count: 16 },
      armor: { type: "standard", tons: 11, points: {} },
      mounts: ["Large Laser", "Large Laser"].map((name, index) => ({ id: `m${String(index)}`, equipmentId: "large-laser-is", name, location: "t", ...(index === 0 ? { amount: 0 } : {}) })),
    };
  };

  it("prices a vehicle by the same component figures, cited to p. 130, with the type's own multiplier", () => {
    const cost = vehicleCost(tank(EDITION), catalog);
    const lines = cost.lines.reduce<Record<string, number>>((all, line) => ({ ...all, [line.label]: (all[line.label] ?? 0) + line.cost }), {});
    // Structure 4 t and controls 2 t at 10,000; engine (5,000 x 120 x 40) / 75; 6 sinks at 2,000; armor 11 t at 10,000;
    // the turret a tenth of the 10 tons of weapons at 5,000; two large lasers at 100,000.
    expect(lines).toEqual({
      "Internal structure": 40_000, "Control systems": 20_000, Engine: 320_000, "Heat sinks": 12_000, Armor: 110_000,
      Turret: 5_000, "Large Laser": 200_000, "Final cost multiplier": 0,
    });
    expect(cost.multiplier).toBe(1.4);
    expect(cost.total).toBe(989_800);
    expect(cost.unpriced).toEqual([]);
    for (const label of ["Internal structure", "Control systems", "Engine", "Heat sinks", "Armor", "Turret", "Final cost multiplier"]) {
      expect([label, cost.lines.find((line) => line.label === label)?.cite], label).toEqual([label, { book: BOOK, page: 130 }]);
    }
    expect(cost.lines.find((line) => line.label === "Large Laser")?.cite).toEqual({ book: BOOK, page: 129 });
  });

  it("uses each motive type's own divisor (p. 130)", () => {
    const multipliers = (motive: string) => {
      const base = newVehicleRecord({ id: "v", editionId: EDITION, motive: motive as "tracked", tons: 30, year: null, rulesLevel: "standard" });
      return vehicleCost({ ...base, cruise: 3 }, catalog).multiplier;
    };
    // 30 tons: tracked 1 + 30/100, wheeled 1 + 30/200, hover 1 + 30/50, VTOL 1 + 30/30, displacement 1 + 30/200, hydrofoil 1 + 30/75, submarine 1 + 30/50.
    expect(["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"].map(multipliers)).toEqual([1.3, 1.15, 1.6, 2, 1.15, 1.4, 1.6]);
  });

  it("prices infantry and battle armor from the same page: 600,000 a rifle platoon and 3,500,000 a point", () => {
    const units = listedUnits(rulesetOf(EDITION))!;
    const platoon = units.platoons.entries.find((entry) => entry.id === "foot-rifle");
    const suit = units.suits!.entries.find((entry) => entry.id === "elemental");
    if (!platoon || !suit) throw new Error("the entry is missing");
    const foot = listedInfantryCost(newListedInfantry(EDITION, platoon, "inner-sphere", false), units, costRules());
    expect([foot.total, foot.cite]).toEqual([600_000, { book: BOOK, page: 130 }]);
    expect(listedInfantryCost(newListedInfantry(EDITION, platoon, "inner-sphere", true), units, costRules()).total).toBe(3_000_000);
    const point = listedSuitCost(newListedBattleArmor(EDITION, suit, suit.options[0]), units, costRules());
    expect([point.total, point.cite]).toEqual([3_500_000, { book: BOOK, page: 130 }]);
  });
});

describe("the balance (audit s. 7)", () => {
  it("answers no Battle Value, and no list hint names one for it", () => {
    expect(bvLabel(EDITION)).toBeUndefined();
    for (const family of ["mech", "vehicle", "infantry", "battlearmor"] as const) expect([family, bvLabel(EDITION, family), bvSpelled(EDITION, family)], family).toEqual([family, undefined, undefined]);
    expect(bvHint([EDITION, EDITION], "mech")).toBe("");
    // A unit offered under two editions names the one whose book prints a figure.
    expect(bvHint([EDITION, NEWER], "mech")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
  });

  it("keeps no balance method at all: no Battle Value, Combat Value or tonnage limit, and no stand-in", () => {
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
    expect(ALL_EDITIONS.find((one) => one.id === EDITION)?.noBattleValue).toBe(true);
  });
});
