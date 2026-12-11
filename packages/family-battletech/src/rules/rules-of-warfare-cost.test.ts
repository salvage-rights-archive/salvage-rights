// The C-bill cost under BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995). Its costs (printed pp. 123-124) are the 1998 book's
// figures row for row — every BattleMech and vehicle formula, every platoon price and every shared price-list row (audit C s.3.2-3.5) — so the formulas in data/cost.ts
// need no variant and `data/cost-master-rules.ts` carries only the pages, the two battle armor rows, and the rows the book lists without a price.
import { beforeAll, describe, expect, it } from "vitest";
import { RULES_OF_WARFARE_COST } from "../data/cost-master-rules";
import { RULES_OF_WARFARE } from "../data/rules-of-warfare";
import { rowOffered, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";

const EDITION = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const row = (id: string, editionId = EDITION) => {
  const found = catalog.rowFor(id, editionId);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const costRules = () => {
  const cost = rulesetOf(EDITION).rules?.cost;
  if (!cost) throw new Error("the edition has no cost tables");
  return cost;
};

describe("the edition's cost pages (audit C s.3)", () => {
  it("cites and prices from its own pages", () => {
    {
      // cites its own tables: 'Mechs and infantry p. 123, vehicles and the price list p. 124
      expect(costRules().tables).toEqual({ mech: 123, vehicle: 124, infantry: 123 });
      expect(costRules().pricePage).toBe(124);
      expect(costRules().units?.page).toBe(123);
    }
    {
      // has no ProtoMech table, no Maximum Tech prices and no borrowed tables
      // Absent rather than 1998's page: the book prints no ProtoMech costs anywhere (audit C s.2 row 15).
      expect(costRules().tables).not.toHaveProperty("protomech");
      expect(costRules().levelThree).toBeUndefined();
      expect(rulesetOf(EDITION).rules?.costBorrowed).toBeUndefined();
    }
    {
      // prices every cost line from its own book, not the 1998 one
      const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" });
      const record: MechRecord = {
        ...base,
        chassis: { ...base.chassis, heatSinks: { type: "single", count: 12 } },
        mounts: [mount("ml", "medium-laser-is", "LA", null), mount("jj", "jump-jet-is", "CT", null)],
      };
      const cost = unitCost(record, catalog);
      expect(cost.unpriced).toEqual([]);
      expect(cost.lines.every((line) => line.cite.book === BOOK)).toBe(true);
      // Cockpit 200,000, life support 50,000, sensors and musculature 50 t x 2,000 each, structure 50 t x 400,
      // actuators (two full arms, two full legs: 460 + 700) x 50, engine (5,000 x 200 x 50) / 75, the 2-ton gyro,
      // 2 sinks over the free ten, 50 t x 1 jet squared x 200, the 5 tons of armor and the medium laser; x 1.5.
      expect(cost.structural).toBeCloseTo(1_858_666.667, 3);
      expect(cost.equipment).toBe(40_000);
      expect(cost.total).toBe(2_848_000);
    }
  });
});

describe("the price list (p. 124, all 74 lines)", () => {
  it("prices the price list's lines", () => {
    {
      // prices the rows both books print at the same figures, its own cite
      for (const [id, price] of [
        ["ac-2-is", 75_000], ["ac-20-is", 300_000], ["ams-clan", 100_000], ["arrow-iv-is", 450_000], ["artemis-iv-is", 100_000],
        ["beagle-active-probe-is", 200_000], ["case-is", 50_000], ["c3-computer-master-is", 1_500_000], ["c3-computer-slave-is", 250_000],
        ["er-ppc-is", 300_000], ["gauss-rifle-is", 300_000], ["guardian-ecm-suite-is", 200_000], ["large-laser-is", 100_000],
        ["small-laser-is", 11_250], ["lb-10-x-ac-is", 400_000], ["long-tom-artillery-is", 450_000], ["lrm-20-is", 250_000],
        ["machine-gun-is", 5_000],       ["narc-missile-beacon-is", 100_000], ["ppc-is", 200_000], ["large-pulse-laser-is", 175_000],
        ["sniper-artillery-is", 300_000], ["srm-6-is", 80_000], ["tag-is", 50_000],
        ["thumper-artillery-is", 187_500], ["ultra-ac-5-is", 200_000],
      ] as const) {
        expect([id, priceOf(row(id), EDITION)?.price, priceOf(row(id), EDITION)?.cite], id).toEqual([id, price, { book: BOOK, page: 124 }]);
      }
    }
    {
      // has no price for the rows the book leaves out: the newer lasers, machine guns, Light Gauss, MRMs and probes
      // The book's price list prints figures for some of these all the same (Ultra AC/2, /10 and /20 and Streak SRM 4 and 6 on p. 124, audit C s.3.5):
      // it prices rows its own 90-row construction tables leave out (audit A 5.1), and the edition builds what those tables list (design 2.2), so no price is reachable.
      for (const id of ["heavy-large-laser-clan", "er-micro-laser-clan", "micro-pulse-laser-clan", "light-machine-gun-clan", "mrm-10-is", "light-gauss-rifle-is",
        "light-active-probe-clan", "light-tag-is", "sword-is", "ultra-ac-2-is", "ultra-ac-20-is", "streak-srm-6-is"]) {
        expect([id, rowOffered({ id }, EDITION)], id).toEqual([id, false]);
      }
    }
    {
      // prices a one-shot launcher at half and a special round twice, as the list's own lines say
      expect(priceOf(row("lrm-15-os-is"), EDITION)?.price).toBe(87_500);
      expect(priceOf(row("lrm-15-is"), EDITION)?.price).toBe(175_000);
      expect(ammoPriceOf(row("ammo-swarm-is"), EDITION)?.price).toEqual({ times: 2 });
      expect(ammoPriceOf(row("ammo-thunder-is"), EDITION)?.price).toEqual({ times: 2 });
      expect(ammoPriceOf(row("ammo-artemis-capable-is"), EDITION)?.price).toEqual({ times: 2 });
      expect(ammoPriceOf(row("ammo-inferno-is"), EDITION)?.price).toEqual({ perTon: 13_500 });
      expect(ammoPriceOf(row("ammo-arrow-iv-homing-is"), EDITION)?.price).toEqual({ perTon: 15_000 });
      expect(ammoPriceOf(row("ammo-ac-10-is"), EDITION)?.price).toEqual({ perTon: 6_000 });
    }
    {
      // leaves the vehicle flamer's ammunition and the Clan FASCAM round unpriced, never borrowing a figure
      for (const id of ["ammo-vehicle-flamer-is", "ammo-vehicle-flamer-clan", "ammo-thunder-fascam-artillery-clan"]) {
        expect([id, rowOffered({ id }, EDITION), ammoPriceOf(row(id), EDITION)], id).toEqual([id, true, undefined]);
      }
      expect(RULES_OF_WARFARE.rules?.cost).toBe(RULES_OF_WARFARE_COST);
    }
  });
});

describe("the infantry table (p. 123)", () => {
  it("prices infantry and battle armor", () => {
    {
      // prices the twelve platoon rows as 1998 does and the anti-'Mech course at five times
      expect(costRules().units?.antiMechTimes).toBe(5);
      expect(costRules().units?.platoons).toEqual({
        "foot:rifle": 600_000, "foot:mg-flamer": 800_000, "foot:laser": 1_200_000, "foot:srm": 1_400_000,
        "motorized:rifle": 960_000, "motorized:mg-flamer": 1_280_000, "motorized:laser": 1_920_000, "motorized:srm": 2_240_000,
        "jump:rifle": 1_200_000, "jump:mg-flamer": 1_600_000, "jump:laser": 2_400_000, "jump:srm": 2_800_000,
      });
    }
    {
      // prints two battle armor rows and no named suits: the Clan Point 3,500,000, the Inner Sphere Unit 3,000,000
      expect(costRules().units?.suits).toEqual({ elemental: 3_500_000, "standard-is": 3_000_000 });
    }
  });
});

describe("the cost tables against a printed record sheet (audit C s.3.6)", () => {
  it("works the Axman AXM-2N out at 11,989,010, the sheet's own figure (the audit's 11,988,010 is an arithmetic slip)", () => {
    // 65 t, 260 XL engine, 3-ton gyro, 10 double sinks, 4 jump jets, ferro-fibrous armor 179 points (10 t), large pulse laser,
    // two LRM 15s with 2 tons of ammunition, a hatchet (65 / 15 rounded up, 5 t), three medium lasers, CASE.
    const base = bipedRecord({
      editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 65,
      armor: {
        HD: { front: 9 }, CT: { front: 30, rear: 10 }, LT: { front: 20, rear: 8 }, RT: { front: 20, rear: 8 },
        LA: { front: 16 }, RA: { front: 16 }, LL: { front: 21 }, RL: { front: 21 },
      },
      arms: { LA: { lowerArm: true, hand: true }, RA: { lowerArm: true, hand: true } },
    });
    const record: MechRecord = {
      ...base,
      chassis: { ...base.chassis, engine: { type: "xl", rating: 260 }, armorType: "ferro-fibrous", heatSinks: { type: "double", count: 10 } },
      mounts: [
        mount("jj-1", "jump-jet-is", "CT", null), mount("jj-2", "jump-jet-is", "LL", null),
        mount("jj-3", "jump-jet-is", "RL", null), mount("jj-4", "jump-jet-is", "CT", null),
        mount("pul", "large-pulse-laser-is", "RA", null),
        mount("lrm-1", "lrm-15-is", "LT", null), mount("lrm-2", "lrm-15-is", "RT", null),
        mount("ammo-1", "ammo-lrm-15-is", "LT", null), mount("ammo-2", "ammo-lrm-15-is", "RT", null),
        mount("hatchet", "hatchet-is", "RA", null),
        mount("ml-1", "medium-laser-is", "LT", null), mount("ml-2", "medium-laser-is", "CT", null), mount("ml-3", "medium-laser-is", "RT", null),
        mount("case", "case-is", "LT", null),
      ],
    };
    const cost = unitCost(record, catalog);
    // Structural 6,486,066.667: cockpit 200,000; life support 50,000; sensors and musculature 65 x 2,000 each; structure 65 x 400;
    // actuators (230 an arm + 350 a leg) x 65; engine (20,000 x 260 x 65) / 75; gyro 3 x 300,000; jump jets 65 x 16 x 200;
    // 10 double sinks at 6,000 each; armor 10 t x 20,000.
    expect(cost.structural).toBeCloseTo(6_486_066.667, 3);
    // Weapons and equipment 780,000: the large pulse laser 175,000; two LRM 15s 350,000; the hatchet 5 t x 5,000; three medium lasers 120,000;
    // CASE 50,000; two tons of LRM ammunition at 30,000.
    expect(cost.equipment).toBe(780_000);
    expect(cost.multiplier).toBe(1.65);
    // 7,266,066.667 x 1.65 = 11,989,010.00 exactly, the figure the sheet prints: audit C s.3.6's 11,988,010 is its own slip of 1,000.
    expect(cost.total).toBe(11_989_010);
  });
});
