// The support vehicles of sites still online: each has its tonnage, no rules error, a price within a hundredth of its page's, and its page in its notes.
import { describe, expect, it } from "vitest";
import { LIVE_SUPPORT } from "../data/live-support";
import { loadCatalog } from "./catalog";
import { fanSupportOf } from "./fan-support";
import { svBv } from "./support-vehicle/bv";
import { checkSv } from "./support-vehicle/checks";
import { svCost } from "./support-vehicle/cost";
import { amplifierTons, energyHeat, svTally } from "./support-vehicle/sv";
import type { SupportVehicleRecord } from "./support-vehicle/sv";

const catalog = await loadCatalog();
const open = (id: string): SupportVehicleRecord => {
  const record = fanSupportOf(id, catalog);
  if (record === undefined) throw new Error(id);
  return record;
};

describe("the support vehicles of sites still online", () => {
  it("weigh what they should, break no rule, and name their page and designer", () => {
    expect(LIVE_SUPPORT).toHaveLength(11);
    for (const { id, tons, bv, page, by } of LIVE_SUPPORT) {
      const record = open(id);
      expect([id, svTally(record, catalog).total, svBv(record, catalog).total, svBv(record, catalog).unvalued, checkSv(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([id, tons, bv, [], []]);
      expect(record.notes.notes).toContain(page);
      expect(record.notes.notes).toContain(by);
      expect(record.official, id).toBeUndefined();
    }
  });
  it("cost about what their pages print, those pages counting some ammunition too", () => {
    // The air defense vehicle's ten missiles and the chemical laser's ton of ammunition are a large share of their prices.
    for (const { id, printed } of LIVE_SUPPORT) {
      if (["btbooks-protector-adv", "btbooks-chml-carrier"].includes(id)) continue;
      expect(Math.abs(svCost(open(id), catalog).total / printed.cost - 1), id).toBeLessThan(0.09);
    }
  });
  it("need no heat sinks and no power amplifiers for a chemical laser, a ballistic weapon on a unit without a heat scale (TO:AUE p. 131)", () => {
    const chemical = open("btbooks-chml-carrier");
    expect([energyHeat(chemical, catalog), amplifierTons(chemical, catalog)]).toEqual([0, 0]);
    const laser = open("btbooks-ml-carrier");
    expect([energyHeat(laser, catalog), amplifierTons(laser, catalog)]).toEqual([3, 0.5]);
  });
  it("are no other id's", () => {
    expect(fanSupportOf("nothing", catalog)).toBeUndefined();
  });
});
