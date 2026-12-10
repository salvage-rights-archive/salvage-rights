// Cost (TO:AR p. 208) and Battle Value (TO:AUE p. 191 at speed 0, not printed for a building) of the made-up pillbox, worked by hand.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { buildingBv } from "./bv";
import { buildingCost } from "./cost";
import { kenyon, pillbox } from "./fixtures";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("cost", () => {
  it("adds structure, generator, armor and the laser, then multiplies by 1 + CF / 100", () => {
    // Structure 20,000 x 1 x 15 = 300,000; armor 1 t x 10,000; fusion generator 2 t x 10,000; medium laser 40,000; sum 370,000; x 1.15
    const cost = buildingCost(pillbox(), catalog);
    expect(cost.lines.map((l) => [l.label, l.cost])).toEqual([
      ["Structure", 300000],
      ["Armor", 10000],
      ["Medium Laser", 40000],
      ["Fusion generator", 20000],
      ["Final cost multiplier", 0],
    ]);
    expect(cost.total).toBe(425500);
    expect(cost.unpriced).toEqual([]);
    expect(cost.ourReading).toBe(true);
  });
  it("multiplies the structure by the structural options (our reading of the page)", () => {
    const r = pillbox();
    if (r.structure) r.structure.options = ["sealed"];
    const cost = buildingCost(r, catalog);
    expect(cost.structureMultiplier).toBe(1.5);
    expect(cost.lines[0]?.cost).toBe(450000);
  });
  it("prices Clan armor at 15,000 a ton and leaves the turret and amplifiers unpriced", () => {
    const cost = buildingCost(kenyon(), catalog);
    expect(cost.lines.find((l) => l.label === "Armor")?.cost).toBe(60000);
    expect(cost.unpriced.map((u) => u.name)).toEqual(expect.arrayContaining(["the turret", "the power amplifiers"]));
  });
});

describe("Battle Value", () => {
  it("works the p. 191 steps at 0 MP with the p. 193 Fixed Structure modifier: defensive (37.5 + 22.5) x 0.25, offensive (46 + 50) x 0.44", () => {
    const bv = buildingBv(pillbox(), catalog);
    expect(bv.defensive).toBe(15);
    expect(bv.offensive).toBe(42.24);
    expect(bv.total).toBe(57);
    expect(bv.complete).toBe(true);
    expect(bv.notPrinted).toBe(true);
  });
});
