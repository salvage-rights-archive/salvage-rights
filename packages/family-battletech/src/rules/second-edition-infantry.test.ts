// BattleTech, Second Edition (FASA 1604, 1985) with CityTech (FASA 1608, 1986): CityTech's fifteen fixed platoons, their movement, men and
// cost/tonnage (p. 36), their to-hit numbers by range (p. 35) and the damage by the men left on its Infantry Record Form (PDF index 24). Figures
// from `edition-2nd-1985-citytech-1986-audit.md` section 2.4. Plan `second-edition-plan.md`, task 4.
import { describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { checkListed, newListedInfantry } from "./listed-units";

const EDITION = "second-edition";
const units = () => rulesetOf(EDITION).rules?.units;
const platoons = () => units()?.platoons.entries ?? [];

describe("CityTech's infantry (p. 36)", () => {
  it("lists the fifteen types of its table, with the men, the movement and the cost/tonnage each prints", () => {
    expect(
      platoons().map((entry) => [entry.id, entry.troopers["inner-sphere"], entry.mp.ground, entry.mp.jump ?? null, entry.costTonnage]),
    ).toEqual([
      ["foot-rifle", 28, 1, null, 7], ["foot-machine-gun", 28, 1, null, 10], ["foot-flamer", 28, 1, null, 10],
      ["foot-laser", 28, 1, null, 14], ["foot-srm", 28, 1, null, 14],
      ["motorized-rifle", 28, 3, null, 21], ["motorized-machine-gun", 28, 3, null, 30], ["motorized-flamer", 28, 3, null, 30],
      ["motorized-laser", 28, 2, null, 28], ["motorized-srm", 28, 2, null, 28],
      // A jump platoon moves 4 hexes with rifles, 3 with machine guns or flamers and 2 with a portable laser or SRMs (p. 36).
      ["jump-rifle", 21, 1, 4, 30], ["jump-machine-gun", 21, 1, 3, 28], ["jump-flamer", 21, 1, 3, 28],
      ["jump-laser", 21, 1, 2, 33], ["jump-srm", 21, 1, 2, 33],
    ]);
    expect(platoons()).toHaveLength(15);
    expect(units()?.platoons.unitsPage).toBe(36);
  });

  it("names CityTech, and no other book, in its platoon pages", () => {
    expect(units()?.citeBook).toBe("CityTech");
    expect([units()?.platoons.rangePage, units()?.platoons.tablesPage, units()?.platoons.damagePage]).toEqual([35, 24, 24]);
  });

  it("does its table's damage at full strength, and keeps the track by the men left (the record form)", () => {
    // The table's Maximum Damage column: foot and mechanized rifle 7, machine gun and flamer 10, portable laser and SRMs 14; a jump platoon 6, 7, 7,
    // 11 and 11. The form's rows are the most troopers that still deal 1, 2, 3 ... points, and a jump platoon starts at its 21st box.
    expect(units()?.platoons.damage).toEqual({
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    });
  });

  it("prints the to-hit numbers of its weapons by range (p. 35)", () => {
    expect(units()?.platoons.range).toEqual({
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    });
  });

  it("keeps its cost/tonnage as the edition's only balance figure, and lists no battle armor and no anti-'Mech table", () => {
    // CityTech says the cost/tonnage "can be used as the unit's theoretical tonnage when balancing scenarios" (p. 36): it is the only number either
    // of the edition's books gives for balancing, and every platoon prints one.
    expect(platoons().every((entry) => typeof entry.costTonnage === "number" && entry.costTonnage > 0)).toBe(true);
    expect(units()?.suits).toBeUndefined();
    // No anti-'Mech table is printed: its tables are empty and cite no page.
    expect(units()?.antiMech.leg.platoon).toEqual([]);
    expect(units()?.antiMech.pages).toEqual([]);
  });

  it("sends the player to CityTech's page, not the 1985 book's", () => {
    // Its platoon pages are CityTech's (pp. 24, 35 and 36), so a cite that named only the page would send a reader to the 1985 book.
    const ruleset = rulesetOf(EDITION);
    const units = ruleset.rules!.units!;
    const bare = { ...newListedInfantry(EDITION, units.platoons.entries[0]!, "inner-sphere", false), listed: undefined };
    expect(checkListed(bare, ruleset).map((finding) => finding.cite)).toEqual(["CityTech, p. 36"]);
  });

  it("offers the infantry beside the BattleMech and the vehicle, all ready", () => {
    const edition = LEGACY_EDITIONS.find((row) => row.id === EDITION);
    expect(edition?.unitTypes.map((row) => [row.id, row.ready])).toEqual([["mech", true], ["vehicle", true], ["infantry", true]]);
  });
});
