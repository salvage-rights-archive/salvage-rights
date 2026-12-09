// Battle Value and cost where the suits do not carry the same, and of the squad support weapon (TechManual BV v4.1 p. 310; cost table p. 298).
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { priceOf } from "../cost";
import { battleValue, unitCost } from "./bv";
import { newBaRecord, withDefaults } from "./record";
import type { BaMount, BaRecord } from "./record";

const catalog = await loadCatalog();
let n = 0;
const item = (id: string, extra: Partial<BaMount> = {}): BaMount => ({ id: `m${String((n += 1))}`, equipmentId: id, name: id, location: "body", ...extra });
const suit = (mounts: BaMount[], troopers = 4): BaRecord => ({ ...newBaRecord({ weightClass: "heavy", year: 3070, troopers }), armor: { type: "standard", points: 8 }, mounts });
const bv = (record: BaRecord) => battleValue(record, catalog);
const cost = (record: BaRecord) => unitCost(record, catalog).total;
const laserPrice = priceOf(catalog.byId("ba-small-laser-is")!)?.price as number;

describe("the squad support weapon's Battle Value", () => {
  it("is the weapon's, divided by the troopers", () => {
    const bare = bv(suit([])).offensive;
    const every = bv(suit([item("ba-small-laser-is")])).offensive - bare;
    expect(every).toBeGreaterThan(0);
    expect(bv(suit([item("ba-small-laser-is", { squadSupport: true })])).offensive - bare).toBeCloseTo(every / 4, 6);
  });

  it("divides a launcher's ammunition and the Swarm bonus too", () => {
    const swarming = (mounts: BaMount[]): BaRecord => ({ ...suit(mounts, 5), weightClass: "medium", manipulators: { la: "battle-claw", ra: "battle-claw" } });
    const bare = bv(swarming([])).offensive;
    for (const weapon of [item("ba-srm-2-is", { shots: 4 }), item("ba-small-laser-is", { location: "ra" })]) {
      const every = bv(swarming([weapon])).offensive - bare;
      expect(bv(swarming([{ ...weapon, squadSupport: true }])).offensive - bare).toBeCloseTo(every / 5, 6);
    }
  });

  it("is the whole weapon's in a squad of one", () => {
    expect(bv(suit([item("ba-small-laser-is", { squadSupport: true })], 1)).total).toBe(bv(suit([item("ba-small-laser-is")], 1)).total);
  });
});

describe("the Swarm bonus", () => {
  const claws = (mounts: BaMount[], over: Partial<BaRecord> = {}): BaRecord => ({ ...suit(mounts), weightClass: "medium", manipulators: { la: "battle-claw", ra: "battle-claw" }, ...over });
  const added = (location: string, over: Partial<BaRecord> = {}) => bv(claws([item("ba-small-laser-is", { location })], over)).offensive - bv(claws([], over)).offensive;

  it("counts the weapons in the arms (Total Warfare p. 223)", () => {
    expect(added("body")).toBeGreaterThan(0);
    expect(added("ra")).toBeCloseTo(2 * added("body"), 6);
    expect(added("la")).toBeCloseTo(added("ra"), 6);
  });

  it("counts every direct-fire weapon where the design says so (BV v4.1 p. 310)", () => {
    expect(added("body", { swarmAllDirectFire: true })).toBeCloseTo(added("ra"), 6);
  });

  it("keeps the choice when the record is read", () => {
    expect(withDefaults(claws([], { swarmAllDirectFire: true }))?.swarmAllDirectFire).toBe(true);
    expect(withDefaults(claws([]))).not.toHaveProperty("swarmAllDirectFire");
  });
});

describe("Battle Value where troopers carry different things", () => {
  it("averages the suits before the squad size step", () => {
    const bare = bv(suit([])).perSuit;
    const armed = bv(suit([item("ba-small-laser-is")])).perSuit;
    const one = bv(suit([item("ba-small-laser-is", { trooper: 2 })]));
    expect(one.perSuit).toBeCloseTo(bare + (armed - bare) / 4, 6);
    expect(one.base).toBe(Math.round(one.perSuit * 5.2));
  });

  it("counts one trooper's defensive item for that suit only", () => {
    const bare = bv(suit([])).defensive;
    const all = bv(suit([item("ba-ecm-suite-is")])).defensive;
    expect(bv(suit([item("ba-ecm-suite-is", { trooper: 1 })])).defensive).toBeCloseTo(bare + (all - bare) / 4, 6);
  });

  it("is the same as every suit's when each trooper has the item", () => {
    const each = suit([1, 2, 3, 4].map((trooper) => item("ba-small-laser-is", { trooper })));
    expect(bv(each).total).toBe(bv(suit([item("ba-small-laser-is")])).total);
    expect(cost(each)).toBe(cost(suit([item("ba-small-laser-is")])));
  });

  it("counts nothing for a trooper the squad does not have", () => {
    const stray = suit([item("ba-small-laser-is", { trooper: 5 })]);
    expect(bv(stray).total).toBe(bv(suit([])).total);
    expect(cost(stray)).toBe(cost(suit([])));
  });
});

describe("cost", () => {
  it("adds one trooper's item once", () => {
    expect(cost(suit([item("ba-small-laser-is", { trooper: 3 })]))).toBe(cost(suit([])) + laserPrice);
  });

  it("gives every suit a squad support mount at the weapon's price and 5,000 more", () => {
    expect(cost(suit([item("ba-small-laser-is", { squadSupport: true })]))).toBe(cost(suit([])) + 4 * (laserPrice + 5_000));
    expect(cost(suit([item("ba-small-laser-is", { squadSupport: true })], 1))).toBe(cost(suit([], 1)) + laserPrice + 5_000);
  });
});
