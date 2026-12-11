// Complexes of several buildings (TO:AR pp. 126-127, 131-133, 138): one tech base, a generator that feeds them all, a basement or an underwater building beneath a surface one.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { checkBuilding } from "./checks";
import { complexFindings, complexFuel, feedOf, matesOf } from "./complex";
import { generatorTonsFor } from "./construct";
import { HEX, building, mount } from "./fixtures";
import { neighbour } from "./layout";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const line = (n: number) => Array.from({ length: n }, (_, i) => `${String(i)}.0,${String(-i)}.0,0.0`);
const named = (r: ReturnType<typeof building>, id: string, complex = "base") => ({ ...r, id, complex });

describe("a complex", () => {
  it("is the records that name the same complex (not counting the record itself, spelling and case aside), and wants one technology base across the complex (p. 127)", () => {
    {
      // is the records that name the same complex, not counting the record itself, spelling and case aside
      const a = named(building({ classification: "standard", type: "light", cf: 10 }), "a", "Mall");
      const b = named(building({ classification: "standard", type: "light", cf: 10 }), "b", " mall ");
      const c = named(building({ classification: "standard", type: "light", cf: 10 }), "c", "Other");
      expect(matesOf(a, [a, b, c]).map((r) => r.id)).toEqual(["b"]);
      expect(matesOf({ ...a, complex: undefined }, [a, b, c])).toEqual([]);
    }
    {
      // wants one technology base across the complex (p. 127)
      const a = named(building({ classification: "standard", type: "light", cf: 10 }), "a");
      const b = named(building({ classification: "standard", type: "light", cf: 10, techBase: "clan" }), "b");
      expect(complexFindings(a, [b]).some((f) => /may not vary by technology base/.test(f.message))).toBe(true);
      expect(complexFindings(a, [named(building({ classification: "standard", type: "light", cf: 10 }), "c")])).toEqual([]);
    }
  });
});
  it("weighs Tara's fusion generator over her three fortress buildings: 78 tons (p. 131), and the check agrees; burns fuel for every hex of the complex, a ton a day for each 5, and a month is 30 days (pp. 133-134)", () => {
    {
      // weighs Tara's fusion generator over her three fortress buildings: 78 tons (p. 131), and the check agrees
      const central = building({ classification: "fortress", type: "hardened", cf: 150, levels: 5, hexes: line(6), mounts: [mount("generator", { equipmentId: null, name: "FUSION PowerGenerator", generator: "fusion", size: 78 })] });
      const west = building({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: line(6) });
      const east = building({ classification: "fortress", type: "hardened", cf: 150, levels: 4, hexes: line(6) });
      const mates = [named(west, "w"), named(east, "e")];
      expect(feedOf(mates, catalog)).toEqual({ hexLevels: 48, energyTons: 0 });
      expect(generatorTonsFor(central, catalog, "fusion", feedOf(mates, catalog))).toBe(78);
      const own = checkBuilding(named(central, "c"), catalog, mates);
      expect(own.some((f) => f.check === "power" && /weighs/.test(f.message))).toBe(false);
      expect(checkBuilding(named(central, "c"), catalog).some((f) => f.check === "power" && /weighs 78 tons; the book's formula gives 30/.test(f.message))).toBe(true);
    }
    {
      // burns fuel for every hex of the complex, a ton a day for each 5, and a month is 30 days (pp. 133-134)
      const gen = building({ classification: "fortress", type: "heavy", cf: 90, levels: 2, hexes: line(40), mounts: [mount("generator", { equipmentId: null, name: "ICE PowerGenerator", generator: "ice-petrol", size: 100 })] });
      const others = [named(building({ classification: "standard", type: "light", cf: 10, hexes: line(40) }), "x")];
      expect(complexFuel(named(gen, "g"), others, catalog)).toMatchObject({ daily: 16, month: 480 });
    }
  });

describe("a surface building over a subsurface one (p. 138)", () => {
  const under = (type: "light" | "medium" | "heavy", levels: number, environment: "underground" | "underwater", cf = 30, hexes = [HEX]) =>
    named(building({ classification: "standard", type, cf, levels, hexes, options: environment === "underwater" ? ["subsurface", "sealed"] : ["subsurface"], extra: { subsurface: { environment, depth: 1 } } }), "under");
  const over = (type: "light" | "medium" | "heavy", levels: number, options: string[] = [], cf = 30, hexes = [HEX]) => named(building({ classification: "standard", type, cf, levels, options, hexes }), "over");

  it("limits a basement of the same type to half the surface building's levels, rounded down (a 5-level Medium building has at most 2), lets a heavier underground building go any depth, and wants the surface building on the subsurface hexes, and no larger", () => {
    {
      // limits a basement of the same type to half the surface building's levels, rounded down: a 5-level Medium building has at most 2
      const find = (depth: number) => complexFindings(over("medium", 5), [under("medium", depth, "underground")]);
      expect(find(2)).toEqual([]);
      expect(find(3).some((f) => /at most 2 levels deep/.test(f.message))).toBe(true);
    }
    {
      // lets a heavier underground building go any depth
      expect(complexFindings(over("medium", 5), [under("heavy", 9, "underground")])).toEqual([]);
    }
    {
      // wants the surface building on the subsurface hexes, and no larger
      const h2 = neighbour(HEX, 2) ?? "";
      const found = complexFindings(over("medium", 2, [], 30, [HEX, h2]), [under("medium", 1, "underground")]);
      expect(found.some((f) => /does not cover/.test(f.message))).toBe(true);
    }
  });
  it("puts a surface building on an underwater one only if the underwater one is as heavy and has a higher CF, the surface one is sealed and no more than half as tall as the depth: a 9-level depth carries 4", () => {
    const water = under("medium", 9, "underwater", 30);
    const ok = complexFindings(over("light", 4, ["sealed"], 10), [water]);
    expect(ok).toEqual([]);
    expect(complexFindings(over("light", 5, ["sealed"], 10), [water]).some((f) => /at most half the underwater building's depth/.test(f.message))).toBe(true);
    expect(complexFindings(over("light", 4, [], 10), [water]).some((f) => /environmental sealing/.test(f.message))).toBe(true);
    expect(complexFindings(over("heavy", 2, ["sealed"], 10), [water]).some((f) => /equal or heavier type/.test(f.message))).toBe(true);
    expect(complexFindings(over("light", 4, ["sealed"], 30), [water]).some((f) => /higher CF/.test(f.message))).toBe(true);
  });
});
