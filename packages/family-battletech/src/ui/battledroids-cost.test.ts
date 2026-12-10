// Battledroids prints no price and no balance figure (plan `battledroids`, task 5; audit s. 6): no C-bill cost, no cost table, no Battle Value, no Combat
// Value, no tonnage limit. A droid shows neither, the panel says the book prints neither, and nothing is borrowed from a later book. The same holds for
// a four-legged droid and for each of the designs the edition lists.
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import CalculatorPanel from "./editor/CalculatorPanel";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { costRulesOf, unitCost } from "../rules/cost";
import { bipedRecord, mount, quadRecord } from "../rules/fixtures";
import type { MechRecord } from "../rules/mech";

const EDITION = "battledroids";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

/** A 50-ton Inner Sphere biped of the edition, carrying one medium laser. */
const walker = (): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
});
const crawler = (): MechRecord => ({
  ...quadRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RT", 0)],
});

describe("the Battledroids price", () => {
  it("does not exist: the edition has no cost tables to read, and none are borrowed", () => {
    expect(costRulesOf(EDITION)).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.costBorrowed).toBeUndefined();
  });

  it("leaves a droid, biped or four-legged, with no price and no borrowed figure", () => {
    for (const record of [walker(), crawler()]) {
      const cost = unitCost(record, catalog);
      expect(cost.none).toBe(true);
      expect(cost.lines).toEqual([]);
      expect(cost.unpriced).toEqual([]);
      expect(cost.borrowed).toBeUndefined();
      expect(cost.printed).toBeUndefined();
    }
  });
});

describe("the Battledroids balance figure", () => {
  it("is none: no Battle Value, no Combat Value, no tonnage limit", () => {
    expect(LEGACY_EDITIONS.find((edition) => edition.id === EDITION)?.noBattleValue).toBe(true);
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
  });

  it("is said on the panel, with no total and no borrowed note", () => {
    render(createElement(CalculatorPanel, { record: walker(), catalog }));
    expect(screen.getByTestId("balance-note").textContent).toBe("The book prints no Battle Value and no price.");
    expect(screen.queryByTestId("cost-total")).toBeNull();
    expect(screen.queryByTestId("bv-total")).toBeNull();
    expect(screen.queryByTestId("cost-borrowed")).toBeNull();
  });
});
