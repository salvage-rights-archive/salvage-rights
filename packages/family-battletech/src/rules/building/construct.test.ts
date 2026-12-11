// Gun emplacement construction: TO:AR's worked example (pp. 128-130) and the rules it rests on.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { amplifierTons, armorPointsFor, armorTons, buildingTally, capacity, crewTally, generatorTonsFor, heatBalance, heavyWeaponTons, turretTons, weaponLimit } from "./construct";
import { kenyon, mount, pillbox } from "./fixtures";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the TO:AR example emplacement", () => {
  it("has CF 80 of room and 4 tons of Clan armor for 80 points (pp. 127-128), weighs 20 tons of Heavy weapons under the CF / 3 limit of 26 (p. 129), and needs 0.8 ton of power amplifiers and a 2 ton turret (pp. 129-130)", () => {
    {
      // has CF 80 of room and 4 tons of Clan armor for 80 points (pp. 127-128)
      const r = kenyon();
      expect(capacity(r)).toBe(80);
      expect(armorTons(r)).toBe(4);
      expect(armorPointsFor(r, 4)).toBe(80);
      expect(buildingTally(r, catalog).lines[0]).toEqual({ label: "Armor", tons: 4 });
    }
    {
      // weighs 20 tons of Heavy weapons, under the CF / 3 limit of 26 (p. 129)
      const r = kenyon();
      expect(weaponLimit(r)).toBe(26);
      expect(heavyWeaponTons(r, catalog)).toBe(20);
    }
    {
      // needs 0.8 ton of power amplifiers for 8 tons of lasers, and a 2 ton turret (pp. 129-130)
      const r = kenyon();
      expect(amplifierTons(r, catalog)).toBe(0.8);
      expect(turretTons(r, catalog)).toBe(2);
    }
  });
});
  it("adds up as the book's example does (54.8 t of weapons, ammunition, sinks and amplifiers, then 2 t of turret, 4 t of armor), needs 24 heat sinks for 24 heat when its power is external, and needs a crew (p. 130)", () => {
    {
      // adds up as the book's example does: 54.8 t of weapons, ammunition, sinks and amplifiers, then 2 t of turret, 4 t of armor
      const tally = buildingTally(kenyon(), catalog);
      expect(tally.total).toBe(4 + 54.8 + 2);
      expect(tally.left).toBeCloseTo(19.2, 5);
      expect(tally.unknown).toEqual([]);
    }
    {
      // needs 24 heat sinks for 24 heat when its power is external, and the 24 it carries cover it
      expect(heatBalance(kenyon(), catalog)).toEqual({ needed: 24, dissipated: 24 });
    }
    {
      // needs a crew: a gunner for each Heavy weapon of up to 5 tons, and one officer (p. 130)
      // Lasers 4 t each -> 1 gunner; LRM 20 5 t -> 1 gunner; four weapons -> 4 gunners, 1 officer.
      expect(crewTally(kenyon(), catalog)).toEqual({ nonGunners: 0, gunners: 4, officers: 1, minimum: 5 });
    }
  });

describe("armor", () => {
  it("gives 16 points a ton to the Inner Sphere (p. 128) and rounds odd points up to a whole ton", () => {
    {
      // gives 16 points a ton to the Inner Sphere (p. 128)
      const r = pillbox();
      expect(armorTons(r)).toBe(1);
      expect(armorPointsFor(r, 3)).toBe(48);
    }
    {
      // rounds odd points up to a whole ton
      const r = pillbox();
      if (r.structure) r.structure.armor = 17;
      expect(armorTons(r)).toBe(2);
    }
  });
});

describe("a heavy-metal superstructure (p. 134)", () => {
  it("takes a quarter off the capacity and rounds down", () => {
    const r = kenyon();
    if (r.structure) {
      r.structure.options = ["heavy-metal"];
      r.structure.cf = 45;
    }
    expect(capacity(r)).toBe(33);
  });
});

describe("power generators (p. 132)", () => {
  it("weigh hexes times levels plus a tenth of the heavy energy weapons, times the multiplier, rounded up; with a fusion generator need no power amplifiers and no sinks", () => {
    {
      // weigh hexes times levels plus a tenth of the heavy energy weapons, times the multiplier, rounded up
      const r = kenyon();
      // 1 hex x 1 level + 0.8 = 1.8
      expect(generatorTonsFor(r, catalog, "fusion")).toBe(2);
      expect(generatorTonsFor(r, catalog, "steam")).toBe(6); // 1.8 x 3 = 5.4
      expect(generatorTonsFor(r, catalog, "fission")).toBe(3); // 2.7
      expect(generatorTonsFor(r, catalog, "external")).toBe(1); // 0.9
      expect(generatorTonsFor(r, catalog, "nonsense")).toBe(0);
    }
    {
      // with a fusion generator need no power amplifiers and no sinks
      const r = kenyon();
      r.mounts.push(mount(null, { name: "FUSION PowerGenerator", generator: "fusion", size: 2 }));
      expect(amplifierTons(r, catalog)).toBe(0);
      expect(heatBalance(r, catalog).needed).toBe(0);
      expect(buildingTally(r, catalog).lines.some((l) => l.label === "Power generator" && l.tons === 2)).toBe(true);
    }
  });
});
