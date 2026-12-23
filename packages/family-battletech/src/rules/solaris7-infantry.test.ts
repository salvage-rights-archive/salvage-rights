// The infantry of the Solaris7 forum: each does the damage its thread prints, and the checks find no error in it.
import { describe, expect, it } from "vitest";
import { SOLARIS7_INFANTRY } from "../data/solaris7-infantry";
import { loadCatalog } from "./catalog";
import { checkInfantry } from "./infantry/checks";
import { infantryBv, infantryCost, platoonOf } from "./infantry/platoon";
import { solaris7InfantryOf } from "./solaris7-infantry";

const catalog = await loadCatalog();

describe("the infantry of the Solaris7 forum", () => {
  it("passes the checks", () => {
    for (const { row } of SOLARIS7_INFANTRY) {
      const record = solaris7InfantryOf(row[0]);
      expect([row[0], record && checkInfantry(record, catalog).filter((f) => f.level === "error").map((f) => f.message)]).toEqual([row[0], []]);
    }
  });
  it("the hipposaurs: four riders, three with Support Pulse Lasers, at the thread's damage of 3, 2, 2 and 1", () => {
    const record = solaris7InfantryOf("solaris7-bay-infantry-hipposaur");
    if (record === undefined) throw new Error("no hipposaurs");
    const platoon = platoonOf(record, catalog);
    expect([platoon.secondaryTroopers, platoon.secondaryLimit, platoon.divisor, platoon.damageAt, platoon.mp, platoon.weight]).toEqual([3, 3, 4, [1, 2, 2, 3], 2, 36.5]);
    expect([infantryBv(record, catalog).bv, Math.round(infantryCost(record, catalog).total)]).toEqual([41, 1063042]);
  });
  it("is no other id's", () => {
    expect(solaris7InfantryOf("solaris7-vehicle-1")).toBeUndefined();
  });
});
