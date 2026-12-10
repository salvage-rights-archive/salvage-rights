// The Second Edition's record sheet on screen (plan `second-edition`, task 5): the 1985 sheet's heat scale and consciousness track, the eleven
// armor boxes of the biped diagram with three rear torsos, and none of the lines its sheet does not print - no technology base, no cost, no year,
// no Battle Value and no rules level.
import { render } from "@testing-library/react";
import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { CONSCIOUSNESS } from "../../data/sheet";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const EDITION = "second-edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton Inner Sphere biped of the edition, carrying one medium laser. */
const walker = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});

describe("the Second Edition's sheet", () => {
  it("draws 31 heat levels, 00 to 30, with no Overflow box, and the sheet's own effects with the rule's signs", () => {
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
    const at = (level: number) => container.querySelector(`[data-heat="${String(level)}"]`)?.textContent ?? "";
    // The sheet prints "-1 Modifier to Fire"; the rule adds the number to the to-hit number, so the sign is the rule's.
    expect(at(8)).toContain("+1 Modifier to Fire");
    expect(at(13)).toContain("+2 Modifier to Fire");
    expect(at(24)).toContain("+4 Modifier to Fire");
    expect(at(5)).toContain("-1 Movement Points");
    expect(at(19)).toContain("Ammo Explosion, avoid on 4+");
    expect(at(30)).toContain("Shutdown");
  });

  it("carries the consciousness track of p. 25: 3, 5, 7, 10, 11, Dead", () => {
    expect(CONSCIOUSNESS).toEqual(["3", "5", "7", "10", "11", "Dead"]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).toContain("Consciousness #");
    expect(container.textContent).toContain("Dead");
  });

  it("draws the eleven armor boxes of its diagram: eight locations, three of them rear", () => {
    const facts = sheetFacts(walker(), catalog);
    expect(facts.points.map((point) => point.code)).toEqual(["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"]);
    expect(facts.points.filter((point) => point.rear !== undefined).map((point) => point.code)).toEqual(["CT", "LT", "RT"]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).toContain("front, 3 rear");
  });

  it("prints no cost, no Battle Value, no technology base, no year and no rules level", () => {
    const facts = sheetFacts(walker(), catalog);
    expect([facts.techBase, facts.bvLabel, facts.battleValue, facts.combat, facts.year, facts.level]).toEqual([undefined, undefined, undefined, undefined, undefined, undefined]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).not.toContain("Tech Base:");
    expect(container.textContent).not.toContain("Cost:");
    expect(container.textContent).not.toContain("Year:");
    expect(container.textContent).not.toContain("Rules level:");
    expect(container.textContent).not.toMatch(/BV\d|Battle Value \d/);
  });
});
