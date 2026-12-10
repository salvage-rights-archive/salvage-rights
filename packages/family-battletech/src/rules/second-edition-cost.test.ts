// The Second Edition prints no price (plan `second-edition`, task 6): neither the 1985 book nor CityTech has a price list, and no figure is borrowed
// from a later book. Its only balance number is the infantry's cost/tonnage (CityTech p. 36), which stands where a price would.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { costRulesOf, unitCost } from "./cost";
import { infantryCost } from "./infantry/platoon";
import { newListedInfantry } from "./listed-units";
import type { MechRecord } from "./mech";

const EDITION = "second-edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton Inner Sphere biped of the edition, carrying one medium laser. */
const walker = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
});

describe("the Second Edition's price", () => {
  it("does not exist: the edition has no cost tables to read, and none are borrowed", () => {
    expect(costRulesOf(EDITION)).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.costBorrowed).toBeUndefined();
  });

  it("leaves a 'Mech with no price and no borrowed figure", () => {
    const cost = unitCost(walker(), catalog);
    expect(cost.none).toBe(true);
    expect(cost.lines).toEqual([]);
    expect(cost.unpriced).toEqual([]);
    expect(cost.borrowed).toBeUndefined();
    expect(cost.printed).toBeUndefined();
  });
});

describe("CityTech's cost/tonnage", () => {
  it("is the platoon's balance figure, and no C-bill price stands where the book prints none", () => {
    const units = rulesetOf(EDITION).rules!.units!;
    const entry = units.platoons.entries.find((candidate) => candidate.id === "foot-rifle")!;
    expect(entry.costTonnage).toBe(7);
    const cost = infantryCost(newListedInfantry(EDITION, entry, "inner-sphere", false), catalog);
    // The book prints the figure and no price, so the price is not worked out from a later book's method.
    expect(cost.unpriced).toEqual(["the book prints no price"]);
    expect(cost.cite).toBeUndefined();
    expect(cost.notes).toEqual([]);
  });
});
