// Scope C, part two: Battle Value, cost, the findings and the refused export of a mobile structure (Tactical Operations: Advanced Units & Equipment pp. 75-83, 191; Tactical Operations:
// Advanced Rules p. 208). Each test names its page; the structures are made up except the book's own worked designs (pp. 76-85).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { toBuildingBlk } from "./blk";
import { buildingBv } from "./bv";
import { checkBuilding } from "./checks";
import type { BuildingFinding } from "./checks";
import { buildingCost } from "./cost";
import { kenyon, mobileStructure, mount } from "./fixtures";
import { compactShape } from "./layout";
import { mobileSpeedFactor } from "./mobile";
import { withDefaults } from "./normal";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Init = Parameters<typeof mobileStructure>[0];
const airbase = () => mobileStructure({ classification: "standard", type: "heavy", cf: 90, levels: 5, hexes: 10, motive: "air", power: "fusion", mp: 4 });
const mover = () => mobileStructure({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: 19, motive: "ground", power: "fusion", mp: 2, armor: 32, mobile: { sealed: true } });

describe("Battle Value (p. 191)", () => {
  it("is the printed procedure with the structure's own MP: Raymond's mover has (608 armor points x 2.5 + 2,850 CF x 1.5) x 0.5 = 2,897.5 defense and 950 for hexes x speed factor 0.65 = 617.5 offense; Paul's airbase has no armor: 900 CF x 1.5 x 0.5 = 675 and 500 x 0.88 = 440 make 1,115", () => {
    {
      // is the printed procedure with the structure's own MP: Raymond's mover has (608 armor points x 2.5 + 2,850 CF x 1.5) x 0.5 = 2,897.5 defense and 950 for hexes x speed factor 0.65 = 617.5 offense
      const bv = buildingBv(mover(), catalog);
      expect(bv.defensive).toBe(2897.5);
      expect(bv.offensive).toBe(617.5);
      expect(bv.total).toBe(3515);
      expect(bv.notPrinted).toBe(false);
    }
    {
      // Paul's airbase has no armor: 900 CF x 1.5 x 0.5 = 675 and 500 x 0.88 = 440 make 1,115
      expect(buildingBv(airbase(), catalog)).toMatchObject({ defensive: 675, offensive: 440, total: 1115 });
    }
  });
  it("puts the speed factor over the weapons and the 50 a hex, with no arc reduction (p. 191); a static building keeps its own reading and stays marked not printed; a quarter-point MP takes the speed factor from the formula", () => {
    {
      // puts the speed factor over the weapons and the 50 a hex, with no arc reduction (p. 191)
      const at = compactShape(4)[0] ?? "";
      const r = mobileStructure({ classification: "fortress", type: "heavy", cf: 90, levels: 3, hexes: 4, motive: "ground", power: "fusion", mp: 2, mounts: [mount("medium-laser-is", { location: at })] });
      const plain = buildingBv({ ...r, mounts: [] }, catalog);
      const armed = buildingBv(r, catalog);
      // A medium laser is worth 46 Battle Value.
      expect(armed.offensive - plain.offensive).toBeCloseTo(46 * 0.65, 5);
    }
    {
      // a static building keeps its own reading and stays marked not printed
      expect(buildingBv(kenyon(), catalog).notPrinted).toBe(true);
    }
    {
      // a quarter-point MP takes the speed factor from the formula
      const a = buildingBv(mobileStructure({ classification: "standard", type: "light", cf: 10, levels: 2, hexes: 2, motive: "naval", power: "ice", mp: 1.25 }), catalog);
      expect(a.offensive).toBeCloseTo(100 * mobileSpeedFactor(1.25), 5);
    }
  });
});

describe("cost (TO:AR p. 208)", () => {
  const small = (extra: NonNullable<Init["mobile"]> = {}, power: "fusion" | "ice" = "fusion") => mobileStructure({ classification: "standard", type: "light", cf: 10, levels: 2, hexes: 2, motive: "ground", power, mp: 1, mobile: extra });
  it("adds structure, motive system and power system and multiplies by 1 plus CF over 100: 680,000 x 1.1 = 748,000; environmental sealing is the Structure Cost Multiplier x1.5 on the structure line (our reading of that multiplier); prices fuel at the page's fuel row (100 a ton) and the power system per ton", () => {
    {
      // adds structure, motive system and power system and multiplies by 1 plus CF over 100: 680,000 x 1.1 = 748,000
      // Structure 10,000 x CF 10 x 2 levels x 2 hexes = 400,000; motive 10,000 x CF 10 x 1 MP x 2 hexes = 200,000; fusion 10,000 x 8 t (2 x 2 x 1 x 2.0) = 80,000.
      const c = buildingCost(small(), catalog);
      expect(c.total).toBe(748000);
      expect(c.lines.map((l) => l.label)).toEqual(["Structure", "Motive system", "Fusion power system", "Final cost multiplier"]);
    }
    {
      // environmental sealing is the Structure Cost Multiplier x1.5 on the structure line (our reading of that multiplier)
      expect(buildingCost(small({ sealed: true }), catalog).total).toBeCloseTo((600000 + 200000 + 80000) * 1.1, 4);
    }
    {
      // prices fuel at the page's fuel row (100 a ton) and the power system per ton, fuel not included: 12 tons of internal combustion, 2 tons of fuel for 500 km
      const c = buildingCost(small({ rangeKm: 500 }, "ice"), catalog);
      expect(c.lines.find((l) => l.label.startsWith("Internal combustion"))?.cost).toBe(60000);
      expect(c.lines.find((l) => l.label === "Fuel")?.cost).toBe(200);
      expect(c.total).toBeCloseTo((400000 + 200000 + 60000 + 200) * 1.1, 4);
    }
  });
  it("prices the motive system at 10,000 (ground), 40,000 (air), 20,000 (naval) and 35,000 (submersible) a CF and MP, per hex, and armor at 10,000 a ton for the Inner Sphere on every hex, and leaves a linkage unpriced", () => {
    {
      // prices the motive system at 10,000 (ground), 40,000 (air), 20,000 (naval) and 35,000 (submersible) a CF and MP, per hex
      const motiveCost = (motive: "ground" | "air" | "naval" | "submersible") => buildingCost(mobileStructure({ classification: "standard", type: "light", cf: 10, levels: 1, hexes: 2, motive, power: "fusion", mp: 1 }), catalog).lines.find((l) => l.label === "Motive system")?.cost;
      expect([motiveCost("ground"), motiveCost("air"), motiveCost("naval"), motiveCost("submersible")]).toEqual([200000, 800000, 400000, 700000]);
    }
    {
      // prices armor at 10,000 a ton for the Inner Sphere on every hex, and leaves a linkage unpriced
      const r = mobileStructure({ classification: "fortress", type: "medium", cf: 20, levels: 1, hexes: 2, motive: "ground", power: "fusion", mp: 1, armor: 17, mobile: { linkages: compactShape(2).slice(0, 1) } });
      const c = buildingCost(r, catalog);
      expect(c.lines.find((l) => l.label === "Armor")?.cost).toBe(10000 * 2 * 2);
      expect(c.unpriced.map((u) => u.name)).toContain("the modular structure linkage");
    }
  });
});

describe("the findings of a mobile structure (pp. 75-83)", () => {
  const run = (r: ReturnType<typeof mobileStructure>) => checkBuilding(r, catalog);
  const error = (f: BuildingFinding[], re: RegExp) => f.some((x) => x.level === "error" && re.test(x.message));
  const base = (over: Partial<Init> = {}) => mobileStructure({ classification: "standard", type: "medium", cf: 30, levels: 3, hexes: 4, motive: "ground", power: "fusion", mp: 1, ...over });
  it("finds a legal structure with no error, holds the CF to the type's band, size and height (p. 76), needs at least two hexes (p. 77) and one connected group, says a fortress cannot fly (p. 76), and holds MP to the motive type's most, in quarter points (p. 78)", () => {
    {
      // a legal structure has no error
      expect(run(base()).filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // holds the CF to the type's band, size and height (p. 76): the hangar's own bands differ from a static hangar's
      expect(error(run(base({ classification: "hangar", type: "medium", cf: 9 })), /CF/)).toBe(false);
      expect(error(run(base({ classification: "hangar", type: "medium", cf: 20 })), /CF/)).toBe(false);
      expect(error(run(base({ classification: "hangar", type: "medium", cf: 21 })), /CF of 9 to 20/)).toBe(true);
      expect(error(run(base({ cf: 41 })), /CF of 16 to 40/)).toBe(true);
      expect(error(run(base({ levels: 9 })), /levels tall/)).toBe(true);
      expect(error(run(base({ hexes: 9 })), /hexes; the most/)).toBe(true);
    }
    {
      // needs at least two hexes (p. 77) and one connected group
      expect(error(run(base({ hexes: 1 })), /at least 2 hexes/)).toBe(true);
      const split = base();
      if (split.structure) split.structure.hexes = [split.structure.hexes[0] ?? "", "9.0,-9.0,0.0"];
      expect(error(run(split), /continuous/)).toBe(true);
    }
    {
      // a fortress cannot fly (p. 76)
      expect(error(run(base({ classification: "fortress", type: "medium", cf: 30, mobile: { motive: "air" } })), /may not have/)).toBe(true);
      expect(error(run(base({ motive: "air" })), /may not have/)).toBe(false);
    }
    {
      // holds MP to the motive type's most, in quarter points (p. 78)
      expect(error(run(base({ mp: 3 })), /moves at most 2 MP/)).toBe(true);
      expect(error(run(base({ mp: 2 })), /moves at most/)).toBe(false);
      expect(error(run(base({ mp: 1.1 })), /quarter points/)).toBe(true);
      expect(error(run(base({ mp: 0 })), /above zero/)).toBe(true);
      expect(error(run(base({ motive: "submersible", mp: 4 })), /moves at most/)).toBe(false);
      expect(error(run(base({ motive: "naval", mp: 3.25 })), /moves at most 3 MP/)).toBe(true);
    }
  });
  it("only a fortress is armored, up to its CF in points (p. 82), a linkage goes in an outermost hex (p. 81), only a fortress mounts Heavy weapons (pp. 82-83), and a fortress hex may carry Heavy weapons up to its CF over 10 for each level (p. 82)", () => {
    {
      // only a fortress is armored, up to its CF in points (p. 82)
      expect(error(run(base({ armor: 16 })), /Only Fortress/)).toBe(true);
      expect(error(run(base({ classification: "fortress", type: "medium", cf: 30, armor: 31 })), /at most its CF/)).toBe(true);
      expect(error(run(base({ classification: "fortress", type: "medium", cf: 30, armor: 30 })), /armor/)).toBe(false);
    }
    {
      // a linkage goes in an outermost hex (p. 81)
      const hexes = compactShape(7);
      expect(error(run(base({ hexes: 7, mobile: { linkages: [hexes[0] ?? ""] } })), /outermost/)).toBe(true);
      expect(error(run(base({ hexes: 7, mobile: { linkages: [hexes[6] ?? ""] } })), /outermost/)).toBe(false);
    }
    {
      // only a fortress mounts Heavy weapons (half a ton or more), and capital weapons (pp. 82-83)
      const at = compactShape(4)[0] ?? "";
      expect(error(run(base({ mounts: [mount("medium-laser-is", { location: at })] })), /only a Fortress-type/)).toBe(true);
      expect(error(run(base({ classification: "fortress", type: "medium", cf: 30, mounts: [mount("medium-laser-is", { location: at })] })), /Heavy weapon/)).toBe(false);
    }
    {
      // a fortress hex may carry Heavy weapons up to its CF over 10 for each level (p. 82)
      const at = compactShape(4)[0] ?? "";
      // CF 30, 3 levels: 9 tons. Two ER large lasers of 5 tons each are 10.
      const r = base({ classification: "fortress", type: "medium", cf: 30, mounts: [mount("er-large-laser-is", { location: at }), mount("er-large-laser-is", { location: at })] });
      expect(error(run(r), /Heavy weapons up to/)).toBe(true);
    }
  });
  it("asks heat sinks and amplifiers without fission or fusion power (p. 83), says when a hex is over its capacity, warns that a fuel-burning power system has no range set (pp. 79-80), and notes the minimum crew (p. 80)", () => {
    {
      // without fission or fusion power energy weapons need heat sinks and amplifiers; no sink is free (p. 83)
      const at = compactShape(4)[0] ?? "";
      const r = base({ classification: "fortress", type: "medium", cf: 40, mobile: { power: "ice" }, mounts: [mount("medium-laser-is", { location: at })] });
      const f = run(r);
      expect(f.some((x) => x.check === "heat" && x.level === "warning")).toBe(true);
      expect(f.some((x) => x.check === "power" && /amplifier/.test(x.message))).toBe(true);
      const fusion = base({ classification: "fortress", type: "medium", cf: 40, mounts: [mount("medium-laser-is", { location: at })] });
      expect(run(fusion).some((x) => x.check === "heat")).toBe(false);
    }
    {
      // says when a hex is over its capacity
      const at = compactShape(4)[0] ?? "";
      const r = base({ classification: "hangar", type: "light", cf: 8, levels: 1, hexes: 4, mounts: [mount("mobile-field-base-is", { location: at }), mount("mobile-field-base-is", { location: at })] });
      expect(run(r).some((x) => x.check === "weight" && x.level === "error")).toBe(true);
    }
    {
      // warns that a fuel-burning power system has no range set, and not when it has (pp. 79-80)
      expect(run(base({ mobile: { power: "ice" } })).some((x) => x.check === "mobile" && x.level === "warning" && /no operating range/.test(x.message))).toBe(true);
      expect(run(base({ mobile: { power: "ice", rangeKm: 400 } })).some((x) => /no operating range/.test(x.message))).toBe(false);
    }
    {
      // notes the minimum crew (p. 80): 3 a hex on 4 hexes and 2 officers make 14
      expect(run(base()).some((x) => x.check === "crew" && /Minimum crew 14:/.test(x.message))).toBe(true);
    }
  });
});

describe("export to MegaMek (none: it has no mobile structures)", () => {
  it("refuses a mobile structure with the reason and writes no file, and a saved record reads back with its mobile section, and a damaged section is dropped", () => {
    {
      // refuses a mobile structure with the reason and writes no file
      const out = toBuildingBlk(airbase(), catalog);
      expect(out.refused).toMatch(/no mobile structures/);
      expect(out.text).toBe("");
      expect(out.fileName).toBe("");
    }
    {
      // a saved record reads back with its mobile section, and a damaged section is dropped
      const back = withDefaults(JSON.parse(JSON.stringify(mover())));
      expect(back?.structure?.mobile).toEqual({ motive: "ground", power: "fusion", mp: 2, sealed: true });
      const bad = JSON.parse(JSON.stringify(mover())) as { structure: { mobile: unknown } };
      bad.structure.mobile = "ground";
      expect(withDefaults(bad)?.structure?.mobile).toBeUndefined();
    }
  });
});
