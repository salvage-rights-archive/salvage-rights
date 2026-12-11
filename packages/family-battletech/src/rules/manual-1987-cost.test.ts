// The BattleTech Manual (FASA 1626, 1987) prints its own cost charts (pp. 84-86): the 'Mech Cost Chart (p. 84), the vehicle chart (p. 85), the
// installation chart, the infantry prices and the Weapons Price List (p. 86). Read on the page images this pass: every 'Mech line equals the
// current one except the jump jets, printed "(Tons x number of Jet)² x 200" (the product squared, where the later books square the count alone);
// the weapons and their reloads are p. 86's own list; the infantry rows are p. 86's. Figures from `edition-manual-1987-audit.md` s. 8 and 15.
// Plan `manual-1987-plan.md`, task 6.
import { beforeAll, describe, expect, it } from "vitest";
import { ALL_EDITIONS, bvLabel, bvSpelled } from "../data/editions";
import { listedUnits, rowOffered, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { listedInfantryCost, newListedInfantry } from "./listed-units";
import type { MechRecord } from "./mech";
import { vehicleCost } from "./vehicle/cost";
import { newVehicleRecord } from "./vehicle/vehicle";
import { eachRow } from "./each-row";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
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

describe("the edition's cost pages (audit s. 8)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["cites its own tables: 'Mechs p. 84, vehicles p. 85, infantry and the price list p. 86", () => {
      expect(costRules().tables).toEqual({ mech: 84, vehicle: 85, infantry: 86 });
      expect(costRules().pricePage).toBe(86);
      expect(costRules().units?.page).toBe(86);
    }],

    ["borrows no tables: no other book prices its units, and no ProtoMech, Maximum Tech or Level Three table is carried", () => {
      expect(rulesetOf(EDITION).rules?.costBorrowed).toBeUndefined();
      expect(costRules().tables).not.toHaveProperty("protomech");
      expect(costRules().levelThree).toBeUndefined();
    }],
  ])("the edition's cost pages (audit s. 8): %s", (_name, run) => run());
});

/** A 50-ton shell of the edition: a standard 200 engine, 12 single sinks, five tons of armor, a medium laser and one jump jet. */
const shell = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  chassis: { ...bipedRecord().chassis, heatSinks: { type: "single", count: 12 } },
  mounts: [mount("Medium Laser", "medium-laser-is", "LA", null), mount("jj", "jump-jet-is", "CT", null)],
});

describe("the 'Mech Cost Chart (p. 84)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["adds the book's every line at its figure, cited to p. 84", () => {
      const cost = unitCost(shell(), catalog);
      expect(cost.unpriced).toEqual([]);
      const structural = cost.lines.filter((line) => line.cite.page === 84).map((line) => [line.label, Math.round(line.cost * 1000) / 1000] as const);
      expect(structural).toEqual([
        // Cockpit 200,000; life support 50,000; sensors and musculature 50 t x 2,000; skeleton 50 t x 400;
        // actuators (two arms 230 and two legs 350) x 50; engine (5,000 x 200 x 50) / 75; the 2-ton gyro at 300,000 a ton;
        // the two sinks over the engine's free ten; five tons of armor; the jump jet at (50 t x 1)² x 200.
        ["Cockpit (standard)", 200_000], ["Life support", 50_000], ["Sensors", 100_000], ["Musculature", 100_000],
        ["Internal structure (standard)", 20_000], ["Actuators", 58_000], ["Engine (standard 200)", 666_666.667],
        ["Gyro (standard)", 600_000], ["Heat sinks (single, 2 paid for)", 4_000], ["Armor (standard, 5 tons)", 50_000],
        ["Jump jets (standard, 1)", 500_000],
      ]);
      expect(cost.lines.filter((line) => line.cite.page === 84).every((line) => line.cite.book === BOOK)).toBe(true);
      // The medium laser at the list's 40,000, cited to p. 86.
      expect(cost.lines.filter((line) => line.cite.page === 86).map((line) => [line.label, line.cost])).toEqual([["Medium Laser", 40_000]]);
      // The final multiplier is (1 + 50 / 100) = 1.5 over the structural lines and the weapons.
      expect(cost.multiplier).toBe(1.5);
      expect(cost.total).toBeCloseTo((cost.structural + cost.equipment) * 1.5, 3);
    }],

    ["squares the product of tonnage and jets for jump jets: (Tons x number of Jet)² x 200", () => {
      // A 20-ton 'Mech with five jets: (20 x 5)² x 200 = 2,000,000, where the later books' 200 x jets² x tons gives 100,000.
      const record: MechRecord = { ...shell(), tons: 20, chassis: { ...shell().chassis, engine: { type: "standard", rating: 80 } } };
      const jets = Array.from({ length: 5 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "CT", null));
      const line = unitCost({ ...record, mounts: jets }, catalog).lines.find((each) => each.label === "Jump jets (standard, 5)");
      expect(line?.cost).toBe(2_000_000);
      expect(line?.how).toContain("(20 x 5)");
    }],

    ["adds a Land-Air 'Mech's conversion at 75 percent of the weapons and structure (p. 84)", () => {
      const record: MechRecord = { ...shell(), configuration: "lam" };
      const cost = unitCost(record, catalog);
      const line = cost.lines.find((one) => one.label === "Conversion equipment");
      expect(line?.cost).toBeCloseTo(0.75 * (cost.structural + cost.equipment), 3);
      expect(line?.cite).toEqual({ book: BOOK, page: 84 });
      expect(cost.total).toBeCloseTo((cost.structural + cost.equipment + 0.75 * (cost.structural + cost.equipment)) * cost.multiplier, 3);
    }],
  ])("the 'Mech Cost Chart (p. 84): %s", (_name, run) => run());
});

describe("the Weapons Price List and its reloads (p. 86)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["prices every row the book lists at its printed figure, cited to p. 86", () => {
      for (const [id, price] of [
        ["small-laser-is", 11_250], ["medium-laser-is", 40_000], ["large-laser-is", 100_000], ["ppc-is", 200_000],
        ["ac-2-is", 75_000], ["ac-5-is", 125_000], ["ac-10-is", 200_000], ["ac-20-is", 300_000],
        ["machine-gun-is", 5_000], ["flamer-is", 7_500],
        ["lrm-5-is", 30_000], ["lrm-10-is", 100_000], ["lrm-15-is", 175_000], ["lrm-20-is", 250_000],
        ["srm-2-is", 10_000], ["srm-4-is", 60_000], ["srm-6-is", 80_000],
        ["long-tom-artillery-is", 450_000], ["sniper-artillery-is", 300_000], ["thumper-artillery-is", 187_500],
      ] as const) {
        expect([id, priceOf(row(id), EDITION)?.price, priceOf(row(id), EDITION)?.cite], id).toEqual([id, price, { book: BOOK, page: 86 }]);
      }
    }],

    ["prices the reloads its Reloads column prints, a ton at a time", () => {
      for (const [id, price] of [
        ["ammo-ac-2-is", { perTon: 1_000 }], ["ammo-ac-5-is", { perTon: 4_500 }], ["ammo-ac-10-is", { perTon: 6_000 }], ["ammo-ac-20-is", { perTon: 10_000 }],
        ["ammo-machine-gun-is", { perTon: 1_000 }],
        ["ammo-lrm-5-is", { perTon: 30_000 }], ["ammo-lrm-10-is", { perTon: 30_000 }], ["ammo-lrm-15-is", { perTon: 30_000 }], ["ammo-lrm-20-is", { perTon: 30_000 }],
        ["ammo-srm-2-is", { perTon: 27_000 }], ["ammo-srm-4-is", { perTon: 27_000 }], ["ammo-srm-6-is", { perTon: 27_000 }],
        ["ammo-inferno-is", { perTon: 13_500 }],
        ["ammo-long-tom-artillery-is", { perTon: 10_000 }], ["ammo-sniper-artillery-is", { perTon: 6_000 }], ["ammo-thumper-artillery-is", { perTon: 4_500 }],
      ] as const) {
        expect([id, ammoPriceOf(row(id), EDITION)?.price, ammoPriceOf(row(id), EDITION)?.cite], id).toEqual([id, price, { book: BOOK, page: 86 }]);
      }
    }],

    ["leaves the vehicle flamer's rounds unpriced: its list has no row for them", () => {
      expect(costRules().unpriced).toEqual(["ammo-vehicle-flamer-is"]);
      expect([rowOffered({ id: "ammo-vehicle-flamer-is" }, EDITION), ammoPriceOf(row("ammo-vehicle-flamer-is"), EDITION)]).toEqual([true, undefined]);
    }],
  ])("the Weapons Price List and its reloads (p. 86): %s", (_name, run) => run());
});

describe("the vehicle and infantry charts (pp. 85-86)", () => {
  /** A 40-ton tracked tank: Cruising 3, a standard 120, 16 sinks, 11 tons of armor, two large lasers in a turret. */
  const tank = (motive = "tracked", tons = 40) => {
    const base = newVehicleRecord({ id: "v", editionId: EDITION, motive: motive as "tracked", tons, year: null, rulesLevel: "standard" });
    return {
      ...base,
      cruise: 3,
      turret: true,
      heatSinks: { count: 16 },
      armor: { type: "standard", tons: 11, points: {} },
      mounts: ["Large Laser", "Large Laser"].map((name, index) => ({ id: `m${String(index)}`, equipmentId: "large-laser-is", name, location: "t", ...(index === 0 ? { amount: 0 } : {}) })),
    };
  };

  eachRow<[string, () => void | Promise<void>]>([
    ["prices a vehicle by the chart of p. 85, with the price list's weapons on p. 86", () => {
      const cost = vehicleCost(tank(), catalog);
      const lines = cost.lines.reduce<Record<string, number>>((all, line) => ({ ...all, [line.label]: (all[line.label] ?? 0) + line.cost }), {});
      // Structure 4 t and controls 2 t at 10,000; engine (5,000 x 120 x 40) / 75; 6 sinks at 2,000; armor 11 t at 10,000;
      // the turret a tenth of the 10 tons of weapons at 5,000; two large lasers at 100,000.
      expect(lines).toEqual({
        "Internal structure": 40_000, "Control systems": 20_000, Engine: 320_000, "Heat sinks": 12_000, Armor: 110_000,
        Turret: 5_000, "Large Laser": 200_000, "Final cost multiplier": 0,
      });
      expect(cost.multiplier).toBe(1.4);
      expect(cost.total).toBe(989_800);
      for (const label of ["Internal structure", "Control systems", "Engine", "Heat sinks", "Armor", "Turret", "Final cost multiplier"]) {
        expect([label, cost.lines.find((line) => line.label === label)?.cite], label).toEqual([label, { book: BOOK, page: 85 }]);
      }
      expect(cost.lines.find((line) => line.label === "Large Laser")?.cite).toEqual({ book: BOOK, page: 86 });
    }],

    ["uses each of the seven types' own divisor (p. 85)", () => {
      const multipliers = (motive: string) => vehicleCost(tank(motive, 30), catalog).multiplier;
      expect(["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"].map(multipliers)).toEqual([1.3, 1.15, 1.6, 2, 1.15, 1.4, 1.6]);
    }],

    ["prices infantry from its own p. 86 table, not the Compendium's, and lists no battle armor", () => {
      const units = listedUnits(rulesetOf(EDITION))!;
      const platoon = units.platoons.entries.find((entry) => entry.id === "foot-rifle");
      if (!platoon) throw new Error("the foot rifle platoon is missing");
      const foot = listedInfantryCost(newListedInfantry(EDITION, platoon, "inner-sphere", false), units, costRules());
      expect([foot.total, foot.cite]).toEqual([600_000, { book: BOOK, page: 86 }]);
      expect(listedInfantryCost(newListedInfantry(EDITION, platoon, "inner-sphere", true), units, costRules()).total).toBe(3_000_000);
      // The book lists no battle armor, so its price table has no suit row.
      expect(costRules().units?.suits).toEqual({});
    }],
  ])("the vehicle and infantry charts (pp. 85-86): %s", (_name, run) => run());
});

describe("the balance (audit s. 9)", () => {
  it("answers no Battle Value and keeps no balance method at all", () => {
    expect(bvLabel(EDITION)).toBeUndefined();
    for (const family of ["mech", "vehicle", "infantry"] as const) expect([family, bvLabel(EDITION, family), bvSpelled(EDITION, family)], family).toEqual([family, undefined, undefined]);
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
    expect(ALL_EDITIONS.find((one) => one.id === EDITION)?.noBattleValue).toBe(true);
  });
});
