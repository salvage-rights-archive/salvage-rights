import { describe, expect, it } from "vitest";
import { weaponById } from "./catalog";
import type { Rng } from "./dice";
import {
  artilleryWeapons,
  barrageSummary,
  indirectTargetNumber,
  indirectWeapons,
  insideMinimumRange,
  isArtillery,
  isIndirect,
  resolveBarrage,
  rollScatter,
  suppressionTargetNumber,
  suppressionWeapons,
} from "./support";

const scripted = (values: readonly number[]): Rng => {
  let index = 0;
  return () => values[index++] ?? 0;
};

describe("support weapons", () => {
  it("lists the mortars and guns as indirect, and only the guns as artillery", () => {
    const indirect = indirectWeapons().map((weapon) => weapon.id);
    for (const id of [
      "mortar-60mm",
      "mortar-81mm",
      "mortar-120mm",
      "field-gun-127mm",
      "howitzer-155mm",
      "rocket-artillery",
    ]) {
      expect(indirect).toContain(id);
    }
    expect(artilleryWeapons().map((weapon) => weapon.id)).toEqual(
      expect.arrayContaining([
        "field-gun-127mm",
        "howitzer-155mm",
        "rocket-artillery",
      ]),
    );
    expect(isArtillery(weaponById("mortar-81mm")!)).toBe(false);
    expect(isIndirect(weaponById("infantry-rifle")!)).toBe(false);
  });

  it("gives every indirect weapon a minimum range, so a mortar cannot fire into its own hex", () => {
    for (const weapon of indirectWeapons()) {
      expect(weapon.minRangeKm).toBeGreaterThan(0);
      expect(insideMinimumRange(weapon, 0)).toBe(true);
      expect(insideMinimumRange(weapon, weapon.minRangeKm ?? 0)).toBe(false);
    }
  });

  it("lists the machine guns and the squad automatic as suppression weapons", () => {
    expect(suppressionWeapons().map((weapon) => weapon.id)).toEqual(
      expect.arrayContaining(["squad-automatic", "heavy-machine-gun"]),
    );
    expect(suppressionTargetNumber(weaponById("heavy-machine-gun")!)).toBe(9);
  });
});

describe("indirect target numbers", () => {
  it("starts at 10 for a blind shot at a medium target and buys back with spotters and ranging shots", () => {
    expect(indirectTargetNumber(0)).toBe(10);
    expect(indirectTargetNumber(0, 1)).toBe(9);
    expect(indirectTargetNumber(0, 2, 2)).toBe(6);
    expect(indirectTargetNumber(0, 2, 2)).toBe(indirectTargetNumber(0, 9, 9));
  });

  it("adds the range band and stays inside 2-12", () => {
    expect(indirectTargetNumber(4)).toBe(12);
    expect(indirectTargetNumber(4) + 0).toBe(12);
    expect(indirectTargetNumber(6)).toBe(12);
    expect(indirectTargetNumber(-6, 2, 2)).toBe(2);
  });
});

describe("barrages", () => {
  it("hits every unit in the hex on a success", () => {
    const result = resolveBarrage("howitzer-155mm", {
      unitsInArea: 3,
      rng: scripted([0.99, 0.99]),
    });
    expect(result?.onTarget).toBe(true);
    expect(result?.unitsHit).toBe(3);
    expect(result?.damagePerUnit).toBe(5);
    expect(result?.totalDamage).toBe(15);
    expect(result?.scatter).toBeNull();
  });

  it("scatters and hits nothing on a miss", () => {
    // 2 on 2D6 always fails, then 0.4 and 0.8 give 3 hexes east.
    const result = resolveBarrage("mortar-81mm", {
      unitsInArea: 2,
      rng: scripted([0, 0, 0.4, 0.8]),
    });
    expect(result?.onTarget).toBe(false);
    expect(result?.unitsHit).toBe(0);
    expect(result?.scatter).toEqual({ hexes: 3, direction: 5 });
  });

  it("refuses a weapon with no indirect trait", () => {
    expect(resolveBarrage("heavy-ion-rifle")).toBeUndefined();
    expect(resolveBarrage("not-a-weapon")).toBeUndefined();
  });

  it("prints a barrage line with its minimum range", () => {
    const line = barrageSummary(weaponById("howitzer-155mm")!);
    expect(line).toContain("no closer than 2 km");
    expect(line).toContain("off-table barrage");
  });
});

describe("scatter", () => {
  it("always lands 1-6 hexes away on a real sector", () => {
    for (let i = 0; i < 20; i += 1) {
      const scatter = rollScatter(() => i / 20);
      expect(scatter.hexes).toBeGreaterThanOrEqual(1);
      expect(scatter.hexes).toBeLessThanOrEqual(6);
      expect([1, 2, 3, 4, 5, 6]).toContain(scatter.direction);
    }
  });
});
