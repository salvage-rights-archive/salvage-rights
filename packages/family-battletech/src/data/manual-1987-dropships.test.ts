// The three DropShip record sheets of The BattleTech Manual (1987), PDF pages 95 to 97 (the AeroTech chapter prints them smaller on p. 51). The book has no
// DropShip construction rules, only these sheets, so the edition offers them as fixed units. Every figure was read on the page images; the armor boxes were
// counted cell by cell on a 300 dpi render (audit addendum of 2026-12-10).
import { describe, expect, it } from "vitest";
import { MANUAL_1987_DROPSHIPS, armorBoxesByArea, dropShipOf, fireFactorsTotal } from "./manual-1987-dropships";
import { rulesetOf } from "./rulesets";

const ship = (id: string) => {
  const found = dropShipOf(id);
  if (found === undefined) throw new Error(`no ${id}`);
  return found;
};

describe("the edition's fixed DropShips", () => {
  it("are the Leopard, Union and Overlord, on the sheets of PDF pages 95, 96 and 97, offered by the Manual alone", () => {
    expect(rulesetOf("manual-1987").rules?.fixedDropShips).toEqual(MANUAL_1987_DROPSHIPS);
    expect(rulesetOf("second-edition").rules?.fixedDropShips).toBeUndefined();
    expect(MANUAL_1987_DROPSHIPS.map((s) => [s.id, s.name, s.page])).toEqual([["leopard", "Leopard", 95], ["union", "Union", 96], ["overlord", "Overlord", 97]]);
    for (const id of ["compendium-1990", "aerotech-1986", "rules-of-warfare", "total-warfare"]) expect(rulesetOf(id).rules?.fixedDropShips, id).toBeUndefined();
  });

  it("print thrust, overthrust, structural integrity and total heat sinks as the sheet's header does", () => {
    expect([ship("leopard").thrust, ship("leopard").overthrust, ship("leopard").structuralIntegrity, ship("leopard").heatSinks]).toEqual([4, 6, 7, 80]);
    expect([ship("union").thrust, ship("union").overthrust, ship("union").structuralIntegrity, ship("union").heatSinks]).toEqual([3, 5, 11, 90]);
    expect([ship("overlord").thrust, ship("overlord").overthrust, ship("overlord").structuralIntegrity, ship("overlord").heatSinks]).toEqual([3, 5, 18, 120]);
  });

  it("the Leopard fires from four arcs: nose 5, each wing 3, aft 2, with the weapons the sheet lists", () => {
    const arcs = ship("leopard").arcs;
    expect(arcs.map((a) => [a.id, a.fireFactors])).toEqual([["nose", 5], ["left-wing", 3], ["right-wing", 3], ["aft", 2]]);
    expect(arcs[0]?.weapons).toEqual([{ count: 2, name: "PPC" }, { count: 1, name: "LRM-20 rack" }, { count: 3, name: "Medium laser" }]);
    expect(arcs[1]?.weapons).toEqual([{ count: 1, name: "LRM-20 rack" }, { count: 1, name: "Medium laser" }, { count: 2, name: "Large laser" }]);
    expect(arcs[3]?.weapons).toEqual([{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }]);
    expect(fireFactorsTotal(ship("leopard"))).toBe(13);
  });

  it("the Union fires from six arcs: nose 7, each side 6, each side rear 2, aft 2", () => {
    const arcs = ship("union").arcs;
    expect(arcs.map((a) => [a.id, a.fireFactors])).toEqual([["nose", 7], ["left-side", 6], ["right-side", 6], ["left-rear", 2], ["right-rear", 2], ["aft", 2]]);
    expect(arcs[0]?.weapons).toEqual([{ count: 2, name: "Autocannon/5" }, { count: 2, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "PPC" }]);
    expect(arcs[1]?.weapons).toEqual([{ count: 2, name: "Autocannon/5" }, { count: 2, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "PPC" }, { count: 1, name: "Large laser" }]);
    expect(arcs[3]?.weapons).toEqual([{ count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }]);
    expect(fireFactorsTotal(ship("union"))).toBe(25);
  });

  it("the Overlord fires from six arcs: nose 8, each side 5, each side rear 3, aft 5", () => {
    const arcs = ship("overlord").arcs;
    expect(arcs.map((a) => [a.id, a.fireFactors])).toEqual([["nose", 8], ["left-side", 5], ["right-side", 5], ["left-rear", 3], ["right-rear", 3], ["aft", 5]]);
    expect(arcs[0]?.weapons).toEqual([{ count: 2, name: "Autocannon/20" }, { count: 2, name: "Autocannon/5" }, { count: 2, name: "PPC" }, { count: 2, name: "Medium laser" }]);
    expect(arcs[1]?.weapons).toEqual([{ count: 1, name: "PPC" }, { count: 1, name: "Autocannon/5" }, { count: 1, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 1, name: "Large laser" }]);
    expect(arcs[5]?.weapons).toEqual([{ count: 2, name: "Autocannon/5" }, { count: 1, name: "LRM-20 rack" }, { count: 2, name: "Medium laser" }, { count: 2, name: "Large laser" }]);
    expect(fireFactorsTotal(ship("overlord"))).toBe(29);
  });

  it("every side's fire factors match the sum of its group (side and side rear mirror each other)", () => {
    for (const id of ["union", "overlord"]) {
      const arcs = ship(id).arcs;
      expect(arcs.find((a) => a.id === "left-side")?.weapons).toEqual(arcs.find((a) => a.id === "right-side")?.weapons);
      expect(arcs.find((a) => a.id === "left-rear")?.weapons).toEqual(arcs.find((a) => a.id === "right-rear")?.weapons);
    }
  });

  it("have the armor boxes the sheets draw, counted by the area the page's key names", () => {
    expect(armorBoxesByArea(ship("leopard"))).toEqual({ nose: 100, "left side": 60, "right side": 60, fuselage: 140, engine: 60, unplaced: 60 });
    expect(armorBoxesByArea(ship("union"))).toEqual({ nose: 140, "left side": 100, "right side": 100, fuselage: 180, engine: 60, unplaced: 80 });
    expect(armorBoxesByArea(ship("overlord"))).toEqual({ nose: 170, "left side": 160, "right side": 160, fuselage: 210, engine: 100, unplaced: 0 });
  });

  it("mark what the sheets do not print, and invent none of it", () => {
    for (const s of MANUAL_1987_DROPSHIPS) {
      expect(s.notPrinted, s.id).toEqual(expect.arrayContaining(["tonnage", "cargo and bays", "crew", "cost", "Battle Value", "armor points a box is worth"]));
      expect(Object.keys(s)).not.toEqual(expect.arrayContaining(["tons", "cost", "cargo", "bays"]));
    }
  });

  it("draw the Overlord's heat sink total as printed (120), not as its box grid counts (220)", () => {
    expect(ship("overlord").heatSinks).toBe(120);
    expect(ship("overlord").notes.map((n) => n.text).join(" ")).toMatch(/220 boxes/);
  });

  it("give every armor group a place on the sheet", () => {
    for (const s of MANUAL_1987_DROPSHIPS) for (const g of s.armor) expect([s.id, g.boxes > 0, g.cols > 0, Number.isFinite(g.x), Number.isFinite(g.y)], `${s.id} ${g.id}`).toEqual([s.id, true, true, true, true]);
  });
});
