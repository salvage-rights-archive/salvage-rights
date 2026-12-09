// The BattleTech Manual's record sheet and play pages (plan task 7). Its sheet prints the heat scale 00 to 30 with no Overflow box, the wording of
// its own sheet (p. 90, read on the page image); the consciousness track 3, 5, 7, 10, 11, Dead (p. 10); the eleven armor boxes of a biped with
// three rear torsos; and no cost, Battle Value, technology base or year (audit s. 10). Its play figures are its own pages: skills p. 10,
// consciousness p. 10, weapons p. 87, heat pp. 29 and 90, hit location p. 22, missile hits p. 21, piloting p. 15, physical attacks pp. 25-28.
// It has no MASC, no triple-strength myomer and no stealth armor.
import { render } from "@testing-library/react";
import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { playCites } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { CONSCIOUSNESS } from "../../data/sheet";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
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

/** The heat scale of the book's sheet (p. 90), row for row (audit s. 10). */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo Explosion, avoid on 8+"],
  [26, "Shutdown, avoid on 10+"],
  [25, "-5 Movement Points"],
  [24, "+4 Modifier to Fire"],
  [23, "Ammo Explosion, avoid on 6+"],
  [22, "Shutdown, avoid on 8+"],
  [20, "-4 Movement Points"],
  [19, "Ammo Explosion, avoid on 4+"],
  [18, "Shutdown, avoid on 6+"],
  [17, "+3 Modifier to Fire"],
  [15, "-3 Movement Points"],
  [14, "Shutdown, avoid on 4+"],
  [13, "+2 Modifier to fire"],
  [10, "-2 Movement Points"],
  [8, "+1 Modifier to Fire"],
  [5, "-1 Movement Points"],
];

describe("the Manual's heat scale", () => {
  it("runs 00 to 30 with no Overflow box, cited to its sheet (p. 90)", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    expect(heat?.cite).toEqual({ book: BOOK, page: 90 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
    const at = (level: number) => container.querySelector(`[data-heat="${String(level)}"]`)?.textContent ?? "";
    for (const [level, effect] of HEAT_SCALE) expect(at(level)).toContain(effect);
  });
});

describe("the Manual's sheet", () => {
  it("carries the consciousness track of p. 10: 3, 5, 7, 10, 11, Dead", () => {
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

  it("prints no cost, no Battle Value, no technology base and no year: its sheet has none of them", () => {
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

describe("the Manual's play pages", () => {
  it("cites the pages of its own book, and leaves off the rules it has no page for", () => {
    const cites = playCites(EDITION);
    expect(cites).toContain("weapon figures p. 87");
    expect(cites).toContain("movement heat p. 29");
    expect(cites).toContain("heat effects p. 29 and 90");
    expect(cites).toContain("consciousness rolls p. 10");
    expect(cites).toContain("hit location p. 22");
    expect(cites).toContain("missile hits p. 21");
    expect(cites).toContain("piloting skill rolls p. 15");
    expect(cites).toContain("physical weapons p. 25-28");
    expect(cites).toContain("MechWarrior skills p. 10");
    // The book prints no MASC, no TSM and no stealth armor: those rows are left off, not guessed.
    expect(cites).not.toMatch(/MASC|triple-strength|stealth/i);
  });
});
