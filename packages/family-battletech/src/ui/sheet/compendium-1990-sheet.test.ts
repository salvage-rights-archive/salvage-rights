// The BattleTech Compendium's record sheet and play pages (plan task 7). The sheet prints the heat scale of p. 140: boxes 00 to 30 with no
// Overflow box, in that sheet's own wording; the consciousness track 3, 5, 7, 10, 11, Dead; the eleven armor boxes of a biped with three rear torsos;
// a Pod Space line for an OmniMech and the single or double heat-sink box; and no cost, Battle Value, technology base or year (audit s. 8).
// Figures read on the page image of the book's sheet (index 140) and on pp. 35, 11, 12, 18, 23, 25 and 27.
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

const EDITION = "compendium-1990";
const BOOK = "The BattleTech Compendium";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton Inner Sphere biped of the edition, its rear torsos armored, carrying one medium laser. */
const walker = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});

/** The heat scale of the book's sheet (p. 140), row for row, in its own wording. */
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

describe("the Compendium's heat scale", () => {
  it("runs 00 to 30 with no Overflow box, in the wording of its own sheet (p. 140)", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    expect(heat?.cite).toEqual({ book: BOOK, page: 140 });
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

  it("prints the level-8 correction under the table, inside the Heat Data frame (the sheet itself prints -1 there; the text, p. 35, says +1)", () => {
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    const note = [...container.querySelectorAll("svg.bt-sheet text")].find((text) => (text.textContent ?? "").startsWith("Corrected from the original print: "));
    expect(note?.textContent).toContain("-1");
    expect(note?.textContent).toContain("+1");
    // The Heat Data frame ends at y 2131 (RECTS.heat); the note's baseline, and every heat row's, stay above it.
    expect(Number(note?.getAttribute("y"))).toBeLessThan(2131);
    const rows = [...container.querySelectorAll("[data-heat] text")].map((text) => Number(text.getAttribute("y")));
    expect(Math.max(...rows)).toBeLessThan(Number(note?.getAttribute("y")));
  });
});

describe("the Compendium's sheet", () => {
  it("carries the consciousness track of its sheet (p. 12): 3, 5, 7, 10, 11, Dead", () => {
    expect(CONSCIOUSNESS).toEqual(["3", "5", "7", "10", "11", "Dead"]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).toContain("Consciousness #");
    expect(container.textContent).toContain("Dead");
  });

  it("draws the eleven armor boxes of its diagram: eight locations, three of them rear", () => {
    const facts = sheetFacts(walker(), catalog);
    const rear = facts.points.filter((point) => point.rear !== undefined).map((point) => point.code);
    expect(facts.points.map((point) => point.code)).toEqual(["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"]);
    expect(rear).toEqual(["CT", "LT", "RT"]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).toContain("front, 3 rear");
  });

  it("prints the Pod Space line of its sheet for an OmniMech, and the single or double sink box", () => {
    const omni = walker({ unitType: "omnimech", omni: { chassisId: "x", configurationId: "y", code: "Base", isBase: true, baseHeatSinks: 10, baseMountIds: [] } });
    expect(sheetFacts(omni, catalog).podSpace).toBeDefined();
    const { container } = render(createElement(RecordSheet, { record: omni, catalog }));
    expect(container.textContent).toContain("Pod Space:");
    // A single-sink record prints the single box's line; a double one the double box's.
    expect(container.textContent).toContain("Single Heat Sinks");
    const doubles = walker({ chassis: { ...walker().chassis, heatSinks: { type: "double", count: 10 } } });
    const doubled = render(createElement(RecordSheet, { record: doubles, catalog }));
    expect(doubled.container.textContent).toContain("Double Heat Sinks");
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

describe("the Compendium's play pages", () => {
  it("cites the pages of its own book, and leaves off the rules it has no page for", () => {
    expect(playCites(EDITION)).toBe(
      `${BOOK} (FASA): weapon figures p. 115-116; movement heat p. 35; heat effects p. 35 and 140; target movement modifier p. 25; ` +
        "consciousness rolls p. 12; hit location p. 27; piloting skill rolls p. 18; MASC p. 120; triple-strength myomer p. 122; " +
        "physical weapons p. 30-34; MechWarrior skills p. 11.",
    );
    // It prints no stealth armor, and its damage transfer is a diagram on the sheet with no page of its own in the audit: left off, not guessed.
    expect(playCites(EDITION)).not.toMatch(/stealth|damage transfer/i);
  });
});
