// The Land-Air 'Mech's three modes, worked out from the BattleMech's figures as each book prints them: The BattleTech Manual (pp. 74-75), The BattleTech
// Compendium (pp. 104-105) and Interstellar Operations: Alternate Eras (pp. 100-109, with the Phoenix Hawk LAM worked on p. 109). A later book with no
// Land-Air 'Mech rules borrows the Compendium's, and the 'Mech is apocryphal there.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import { lamModes } from "./lam-modes";
import type { MechRecord } from "./mech";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const jets = (n: number) => Array.from({ length: n }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i + 1));
/** A LAM of the edition with the walk the engine gives and `jump` jump jets. */
const lam = (editionId: string | undefined, tons: number, walk: number, jump: number, extra: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ ...(editionId === undefined ? {} : { editionId }), techBase: "inner-sphere", tons, configuration: "lam" }),
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * walk } },
  mounts: jets(jump),
  ...extra,
});
const figure = (record: MechRecord, mode: string, label: string): string | undefined => lamModes(record, catalog)?.blocks.find((b) => b.mode === mode)?.figures.find((f) => f.label === label)?.value;

describe("the Phoenix Hawk LAM worked in Interstellar Operations: Alternate Eras (p. 109)", () => {
  const phoenix = lam(undefined, 50, 5, 5);
  eachRow<[string, () => void | Promise<void>]>([
    ["walks 5, runs 8, jumps 5; AirMech Cruise 15 and Flank 23; Safe Thrust 5 and Maximum Thrust 8", () => {
      const modes = lamModes(phoenix, catalog);
      expect(modes).toMatchObject({ walk: 5, run: 8, jump: 5, airMech: { walk: 2, run: 3, cruise: 15, flank: 23 }, fighter: { safeThrust: 5, maxThrust: 8 } });
      expect(modes?.fighter).toMatchObject({ fuel: 80, structuralIntegrity: 16, bombBays: 0 });
    }],
    ["cites the book's pages and is canon", () => {
      expect(lamModes(phoenix, catalog)).toMatchObject({ book: "Interstellar Operations: Alternate Eras", apocryphal: false, borrowed: false });
    }],
    ["a bimodal LAM has no AirMech mode", () => {
      const modes = lamModes({ ...phoenix, configuration: "bimodal-lam" }, catalog);
      expect(modes?.airMech).toBeUndefined();
      expect(modes?.blocks.map((b) => b.mode)).toEqual(["BattleMech", "Fighter"]);
    }],
    ["each extra ton of fuel adds 80 points and each bomb bay is counted", () => {
      const more = lam(undefined, 50, 5, 5, { mounts: [...jets(5), mount("f1", "lam-fuel-tanks-is", "CT", 5), mount("f2", "lam-fuel-tanks-is", "CT", 6), mount("b1", "lam-bomb-bay-is", "LT", 1)] });
      expect(lamModes(more, catalog)?.fighter).toMatchObject({ fuel: 240, bombBays: 1 });
    }],
    ["a 0.33 factor rounds up: Walking 3 gives AirMech Walking 1, Walking 6 gives 2", () => {
      expect([3, 6, 9, 12].map((walk) => lamModes(lam(undefined, 40, walk, 3), catalog)?.airMech?.walk)).toEqual([1, 2, 3, 4]);
    }],
  ])("the Phoenix Hawk LAM worked in Interstellar Operations: Alternate Eras (p. 109): %s", (_name, run) => run());
});

describe("The BattleTech Manual (pp. 74-75)", () => {
  const MANUAL = "manual-1987";
  eachRow<[string, () => void | Promise<void>]>([
    ["AirMech Walking and Running are each one-third of the BattleMech's rate rounded up; jumping is three times", () => {
      // Walk 8, run 12: 3, 4, and a Jump of 4 is 12.
      expect(lamModes(lam(MANUAL, 30, 8, 4), catalog)).toMatchObject({ walk: 8, run: 12, airMech: { walk: 3, run: 4, cruise: 12 } });
      expect(lamModes(lam(MANUAL, 30, 8, 4), catalog)?.airMech?.flank).toBeUndefined();
    }],
    ["a fighter's thrust and overthrust are the walk and run rates, with 30 fuel and no bombs", () => {
      expect(lamModes(lam(MANUAL, 30, 8, 4), catalog)?.fighter).toMatchObject({ safeThrust: 8, maxThrust: 12, fuel: 30, bombBays: 0, bombs: "none" });
    }],
    ["structural integrity is the tonnage over 10, less 1, or the thrust, whichever is greater", () => {
      expect(lamModes(lam(MANUAL, 50, 5, 3), catalog)?.fighter.structuralIntegrity).toBe(5); // 50/10 - 1 = 4, thrust 5
      expect(lamModes(lam(MANUAL, 50, 2, 3), catalog)?.fighter.structuralIntegrity).toBe(4);
    }],
    ["is canon, cites the Manual, and prints its play text", () => {
      const modes = lamModes(lam(MANUAL, 30, 8, 4), catalog);
      expect(modes).toMatchObject({ book: "The BattleTech Manual: The Rules of Warfare", apocryphal: false, borrowed: false });
      expect(modes?.text.map((t) => t.mode)).toEqual(["BattleMech", "AirMech", "Fighter", "Conversion"]);
      expect(figure(lam(MANUAL, 30, 8, 4), "AirMech", "Walking")).toBe("3");
    }],
  ])("The BattleTech Manual (pp. 74-75): %s", (_name, run) => run());
});

describe("The BattleTech Compendium (pp. 104-105)", () => {
  const COMPENDIUM = "compendium-1990";
  eachRow<[string, () => void | Promise<void>]>([
    ["figures AirMech Running from its Walking rate, where the Manual takes a third of the running rate", () => {
      // Walk 8: AirMech Walking 3, Running 1.5 x 3 = 4.5 -> 5 (the Manual gives 4).
      expect(lamModes(lam(COMPENDIUM, 30, 8, 4), catalog)?.airMech).toMatchObject({ walk: 3, run: 5, cruise: 12 });
    }],
    ["the fighter has 30 fuel and a structural integrity of the tonnage rule", () => {
      expect(lamModes(lam(COMPENDIUM, 55, 4, 3), catalog)?.fighter).toMatchObject({ safeThrust: 4, maxThrust: 6, fuel: 30, structuralIntegrity: 4.5 });
    }],
  ])("The BattleTech Compendium (pp. 104-105): %s", (_name, run) => run());
});

describe("a later book with no Land-Air 'Mech rules (owner ruling 2026-12-10)", () => {
  it("borrows the Compendium's rules and is apocryphal from the Third Edition on, and not before the Manual", () => {
    for (const id of ["third-edition", "fourth-edition", "rules-of-warfare", "master-rules-1998", "master-rules-revised"]) {
      expect(apocryphalIn(id).get("configuration:lam")?.from).toBe("compendium-1990");
      expect(lamModes(lam(id, 30, 8, 4), catalog)).toMatchObject({ book: "The BattleTech Compendium", apocryphal: true, borrowed: true, airMech: { walk: 3, run: 5 } });
    }
    for (const id of ["manual-1987", "compendium-1990", "total-warfare"]) expect(apocryphalIn(id).get("configuration:lam")).toBeUndefined();
  });
});

describe("a 'Mech that is not a Land-Air 'Mech", () => {
  it("has no modes", () => {
    expect(lamModes(bipedRecord(), catalog)).toBeUndefined();
  });
});
