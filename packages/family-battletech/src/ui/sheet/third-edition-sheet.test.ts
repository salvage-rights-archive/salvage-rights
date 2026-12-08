// The Third Edition's record sheet and play pages: its heat scale runs 0 to 30 with no Overflow box and the effects of pp. 20-22, its warrior block
// carries the 3, 5, 7, 10, 11, Dead consciousness track, its armor diagram the eleven boxes of an Inner Sphere biped (three of them rear), and it
// prints neither a Pod Space line nor a Double heat-sink box, nor a year: the 1996 pre-printed additions wait on the owner (design s. 5). Its play
// cites name the pages of its own book. Figures from `edition-3rd-1992-audit.md` sections 8 and 9 and design s. 6; plan `third-edition-plan.md`,
// task 4.
import { render } from "@testing-library/react";
import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import { playCites } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { CONSCIOUSNESS, HEAT_EFFECTS } from "../../data/sheet";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { copyToEdition } from "../../rules/copy-edition";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import { readyMadeOf } from "../../rules/third-edition-ready-made";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const EDITION = "third-edition";
const BOOK = "BattleTech (Third Edition)";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton Inner Sphere biped of the edition, its rear torsos armored, carrying one medium laser (p. 44). */
const walker = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});

/** The heat effects of pp. 20-22, as the audit reads them (s. 8): the same thresholds as every edition's table. */
const HEAT_SCALE: [number, string][] = [
  [30, "Shutdown"],
  [28, "Ammo Exp. avoid on 8+"],
  [26, "Shutdown, avoid on 10+"],
  [25, "-5 Movement Points"],
  [24, "+4 Modifier to Fire"],
  [23, "Ammo Exp. avoid on 6+"],
  [22, "Shutdown, avoid on 8+"],
  [20, "-4 Movement Points"],
  [19, "Ammo Exp. avoid on 4+"],
  [18, "Shutdown, avoid on 6+"],
  [17, "+3 Modifier to Fire"],
  [15, "-3 Movement Points"],
  [14, "Shutdown, avoid on 4+"],
  [13, "+2 Modifier to Fire"],
  [10, "-2 Movement Points"],
  [8, "+1 Modifier to Fire"],
  [5, "-1 Movement Points"],
];

describe("the Third Edition's heat scale", () => {
  it("runs 0 to 30 with no Overflow box, and carries the thresholds of pp. 20-22", () => {
    const heat = rulesetOf(EDITION).rules?.heat;
    expect(heat?.cite).toEqual({ book: BOOK, page: 20 });
    expect(heat?.top).toBe(30);
    expect(heat?.overflow).toBe(false);
    expect(heat?.rows.map((row): [number, string] => [row.level, row.effect])).toEqual(HEAT_SCALE);
    // The same figures the base's table holds: the book's thresholds equal every edition's (audit s. 8).
    expect(heat?.rows).toEqual(HEAT_EFFECTS.rows);

    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
    const at = (level: number) => container.querySelector(`[data-heat="${String(level)}"]`)?.textContent ?? "";
    for (const [level, effect] of HEAT_SCALE) expect(at(level)).toContain(effect);
  });
});

describe("the Third Edition's sheet", () => {
  it("carries the consciousness track of its own sheet: 3, 5, 7, 10, 11, Dead", () => {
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
    // Eight front boxes and three rear ones, the diagram of the book's own sheet (audit s. 8).
    expect(facts.points.length + rear.length).toBe(11);
    expect(facts.layout.supported).toBe(true);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).toContain("front, 4 rear");
  });

  it("prints no Pod Space line, no Double heat-sink box and no year: the 1996 additions wait on the owner", () => {
    const facts = sheetFacts(walker(), catalog);
    expect([facts.year, facts.level]).toEqual([undefined, undefined]);
    const { container } = render(createElement(RecordSheet, { record: walker(), catalog }));
    expect(container.textContent).not.toMatch(/Pod Space|Double/);
    // The box's single sinks are the line the sheet prints, and the heat data block names them.
    expect(container.textContent).toContain("Single Heat Sinks: 10 (10)");
    expect(container.textContent).not.toContain("Year:");
  });
});

describe("the year a design's sheet prints", () => {
  it("prints its own sheet's year, and no year for another book's sheet of the same number", () => {
    // The box's sheets print a year beside Technology Base (audit s. 10): the list names it by the sheet the record cites.
    const locust = readyMadeOf("third-edition-sheet-lct-1v", catalog);
    expect([sheetFacts(locust, catalog).year, locust.year]).toEqual(["2499", null]);
    // The Fourth Edition numbers its sheets 2 to 29, so a copy keeps its own cite and finds no design of that book there: no year is printed.
    const copy = copyToEdition(locust, "fourth-edition", catalog).record;
    expect([copy.editionId, sheetFacts(copy, catalog).year]).toEqual(["fourth-edition", undefined]);
  });
});

describe("the Third Edition's play pages", () => {
  it("cites the pages of its own book, and leaves off the rules it does not print", () => {
    expect(playCites(EDITION)).toBe(
      `${BOOK} (FASA): weapon figures p. 44; movement heat p. 20; heat effects p. 20-22; target movement modifier p. 16; ` +
        "consciousness rolls p. 23; physical weapons p. 30; MechWarrior skills p. 24.",
    );
    // No MASC, triple-strength myomer, stealth armor or damage transfer: the book has no page for them here, and they are left off rather than guessed.
    expect(playCites(EDITION)).not.toMatch(/MASC|triple-strength|stealth|damage transfer/i);
  });
});
