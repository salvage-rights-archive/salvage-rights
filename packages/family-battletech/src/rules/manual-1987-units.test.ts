// The BattleTech Manual (FASA 1626, 1987): the fifteen infantry platoons its table fixes (p. 36), their to-hit numbers (p. 37), the damage by
// the men left (p. 93), the anti-'Mech table (p. 47) and the prices of p. 86. Plan `manual-1987-plan.md`, task 4.
import { describe, expect, it } from "vitest";
import { LEGACY_EDITIONS, offeredEditions } from "../data/editions";
import { unitListing } from "../data/master-rules-units";
import { rulesetOf } from "../data/rulesets";
import { costRulesOf } from "./cost";
import { listedInfantryCost, newListedInfantry } from "./listed-units";

const EDITION = "manual-1987";
const units = () => rulesetOf(EDITION).rules?.units;
const platoons = () => units()?.platoons.entries ?? [];
const price = (id: string, antiMech = false) => {
  const entry = platoons().find((each) => each.id === id);
  if (entry === undefined) throw new Error(`${id} is not one of the book's platoons`);
  return listedInfantryCost(newListedInfantry(EDITION, entry, "inner-sphere", antiMech), units()!, costRulesOf(EDITION)!.cost).total;
};

describe("the Manual's infantry (p. 36)", () => {
  it("lists the fifteen types of its table, with the men and the movement each prints", () => {
    expect(
      platoons().map((entry) => [entry.id, entry.troopers["inner-sphere"], entry.mp.ground, entry.mp.jump ?? null]),
    ).toEqual([
      ["foot-rifle", 28, 1, null], ["foot-machine-gun", 28, 1, null], ["foot-flamer", 28, 1, null], ["foot-laser", 28, 1, null], ["foot-srm", 28, 1, null],
      ["motorized-rifle", 28, 3, null], ["motorized-machine-gun", 28, 3, null], ["motorized-flamer", 28, 3, null], ["motorized-laser", 28, 2, null], ["motorized-srm", 28, 2, null],
      ["jump-rifle", 21, 1, 3], ["jump-machine-gun", 21, 1, 3], ["jump-flamer", 21, 1, 3], ["jump-laser", 21, 1, 2], ["jump-srm", 21, 1, 2],
    ]);
    expect(units()?.platoons.unitsPage).toBe(36);
  });

  it("does its table's damage at full strength, and keeps the track by the men left (p. 93)", () => {
    // The table's Maximum Damage column: foot and motorized rifle 7, machine gun and flamer 10, portable laser and SRMs 14; a jump platoon
    // 6, 7, 7, 11 and 11.
    const most = (column: "rifle" | "mg-flamer" | "laser-srm") => (units()?.platoons.damage[column] ?? []).length;
    expect([most("rifle"), most("mg-flamer"), most("laser-srm")]).toEqual([7, 10, 14]);
    // The form's rows: the most troopers that still deal 1, 2, 3 ... points.
    expect(units()?.platoons.damage).toEqual({
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    });
  });

  it("prints the to-hit numbers of its weapons by range (p. 37)", () => {
    expect(units()?.platoons.range).toEqual({
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    });
  });

  it("prices each type as p. 86 does, and anti-'Mech training at five times", () => {
    // Foot 600,000 / 800,000 / 1,200,000 / 1,400,000; motorized 960,000 / 1,280,000 / 1,920,000 / 2,240,000; jump 1,200,000 / 1,600,000 /
    // 2,400,000 / 2,800,000. The flamer shares a machine gun platoon's row.
    expect([price("foot-rifle"), price("foot-machine-gun"), price("foot-laser"), price("foot-srm")]).toEqual([600_000, 800_000, 1_200_000, 1_400_000]);
    expect([price("motorized-rifle"), price("motorized-srm"), price("jump-rifle"), price("jump-srm")]).toEqual([960_000, 2_240_000, 1_200_000, 2_800_000]);
    expect(price("foot-rifle", true)).toBe(3_000_000);
  });

  it("gives the anti-'Mech attack its table by the men left (p. 47)", () => {
    expect(units()?.antiMech.leg.platoon).toEqual([[28, 4], [22, 4], [21, 7], [16, 7], [15, 10], [10, 10], [9, 12], [5, 12], [4, null], [1, null]]);
    expect(units()?.antiMech.pages).toEqual([47]);
  });

  it("lists no battle armor, and offers the infantry family its platoons fix", () => {
    // The book lists no battle armor at all: no suit block, where the later books carry one.
    expect(units()?.suits).toBeUndefined();
    const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
    expect(edition?.unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["vehicle", true], ["infantry", true]]);
    expect(edition?.unitTypes.some((row) => row.id === "battlearmor")).toBe(false);
    expect(offeredEditions().map((row) => row.id)).toContain(EDITION);
  });

  it("puts no suit in its parts list, where a book with battle armor gives each one", () => {
    // The parts list is built from `units`: with no suit block it holds the fifteen platoons alone, and no `suit:` key.
    const keys = unitListing(units()!).map(([key]) => key);
    expect(keys).toHaveLength(15);
    expect(keys.filter((key) => key.startsWith("suit:"))).toEqual([]);
    expect(keys.every((key) => key.startsWith("platoon:"))).toBe(true);
  });
});
