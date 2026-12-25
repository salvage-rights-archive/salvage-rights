// The coolant backpack of Stardate Vol. 3 No. 2 (data/coolant-pack.ts): what it weighs, cools and slows, who may carry it, and that every reckoning counts it.
import { beforeAll, describe, expect, it } from "vitest";
import { COOLANT_PACK } from "../data/coolant-pack";
import { rulesetOf } from "../data/rulesets";
import { convertDissipation } from "./as-convert";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount, quadRecord } from "./fixtures";
import type { MechRecord } from "./mech";
import { layout, weights } from "./mech";
import { heatSinkCapacity, movementPenalty, penalisedMovement } from "./walk";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const packed = (record: MechRecord, count = 1): MechRecord => ({ ...record, mounts: [...record.mounts, ...Array.from({ length: count }, (_, i) => ({ ...mount(`pack-${String(i)}`, COOLANT_PACK.id, "CT", null), name: "Coolant Backpack" }))] });
/** A 'Mech of these tons that walks this many MP. */
const walker = (tons: number, walk: number): MechRecord => {
  const base = bipedRecord({ tons });
  return { ...base, chassis: { ...base.chassis, engine: { ...base.chassis.engine, rating: tons * walk } } };
};
const errors = (record: MechRecord): string[] => runChecks(record, catalog).filter((one) => one.level === "error" && /backpack/i.test(one.message)).map((one) => one.message);

describe("the coolant backpack", () => {
  it("weighs 9 tons, takes no critical space and counts as 9 heat sinks", () => {
    const plain = walker(75, 4), unit = packed(plain);
    expect(weights(unit, catalog.factsOf).lines.find((line) => line.label === "Coolant Backpack")?.tons).toBe(9);
    expect(layout(unit, catalog.factsOf).unplaced).toEqual(layout(plain, catalog.factsOf).unplaced);
    expect((heatSinkCapacity(unit) ?? 0) - (heatSinkCapacity(plain) ?? 0)).toBe(9);
    const shed = (record: MechRecord) => {
      const step = convertDissipation(record, catalog);
      if (step.value === null) throw new Error("no figure");
      return step.value;
    };
    expect(shed(unit) - shed(plain)).toBe(9);
  });

  it("takes 30% off the walk and the run, each rounded down, and all jumping", () => {
    const speeds = [3, 4, 5, 6].map((walk) => {
      const unit = packed(walker(70, walk));
      const penalty = movementPenalty(unit, catalog);
      const moved = penalisedMovement(walk, penalty);
      expect(penalty.noJump).toBe(true);
      return [walk, moved.walk, moved.run];
    });
    // Runs of 5, 6, 8 and 9 less 30%.
    expect(speeds).toEqual([[3, 2, 3], [4, 2, 4], [5, 3, 5], [6, 4, 6]]);
    expect(movementPenalty(walker(70, 4), catalog)).toMatchObject({ walk: 0, run: 0, noJump: false });
  });

  it("goes on one 'Mech of human form over 65 tons, once", () => {
    expect(errors(packed(walker(70, 4)))).toEqual([]);
    expect(errors(packed(walker(65, 4)))).toEqual([expect.stringMatching(/more than 65 tons/)]);
    expect(errors(packed(walker(70, 4), 2))).toEqual([expect.stringMatching(/one too many/)]);
    expect(errors(packed(quadRecord({ tons: 80 })))).toEqual([expect.stringMatching(/human or near-human form/)]);
  });

  it("is listed from the books of 1987 on, and at Licensed non-canon in the current ones", () => {
    for (const edition of ["manual-1987", "compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"]) expect(rulesetOf(edition).equipment?.get(COOLANT_PACK.id), edition).toMatchObject(COOLANT_PACK.cite);
    expect(catalog.offered("total-warfare", { techBase: "inner-sphere", year: null, level: "licensed-noncanon" }).find((row) => row.id === COOLANT_PACK.id)?.rulesLevel).toBe("licensed-noncanon");
  });
});
