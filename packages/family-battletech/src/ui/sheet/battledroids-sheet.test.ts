// The Battledroids record sheet on screen (plan `battledroids`, task 4; audit s. 8): the eleven armor boxes of the biped diagram with three rear torsos
// that may hold as much as the front (p. 25), the structure diagram with no rear, the grid of 30 heat sink boxes, the DroidWarrior block, the critical
// chart's groups marked 1 and 2 with its three hit boxes, and none of the lines the sheet does not print: no technology base, cost, year, Battle Value
// or rules level. A four-legged droid gets the same sheet on the quad's body.
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount, quadRecord } from "../../rules/fixtures";
import { editRecord, rearArmorOwnMaximum } from "../../rules/mech";
import type { MechRecord } from "../../rules/mech";
import { runChecks } from "../../rules/checks";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const EDITION = "battledroids";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

/** A 50-ton Inner Sphere biped of the edition, carrying one medium laser. */
const walker = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }),
  mounts: [mount("ml", "medium-laser-is", "RA", 0)],
  ...patch,
});
const sheet = (record: MechRecord) => render(createElement(RecordSheet, { record, catalog })).container;

describe("the Battledroids armor and structure diagrams", () => {
  it("has eleven armor areas, the three torsos each with a rear, and a rear that may hold as much as the front", () => {
    const record = walker();
    const facts = sheetFacts(record, catalog);
    expect(facts.points.map((point) => point.code)).toEqual(["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"]);
    expect(facts.points.filter((point) => point.rear !== undefined).map((point) => point.code)).toEqual(["CT", "LT", "RT"]);
    expect(rearArmorOwnMaximum(record)).toBe(true);
    // A 50-ton center torso holds 32 on each face; the front's 32 leaves the rear its own 32, not what is left.
    const full = editRecord(record, (draft) => {
      draft.armor.CT = { front: 32, rear: 32 };
    });
    // Both faces at the structure's double raise no armor error: the book limits each of its eleven areas, not a torso's two faces together (p. 25).
    expect(runChecks(full, catalog).filter((finding) => finding.check === "armor" && finding.level === "error")).toEqual([]);
    expect(sheetFacts(full, catalog).points.find((point) => point.code === "CT")?.rear).toBe(32);
    const container = sheet(full);
    expect(container.querySelector('[data-diagram="armor"]')).not.toBeNull();
  });

  it("draws the structure diagram with no rear torsos", () => {
    const container = sheet(walker());
    const armor = container.querySelectorAll('[data-diagram="armor"] [data-loc$="r"]').length;
    const structure = container.querySelectorAll('[data-diagram="structure"] [data-loc$="r"]').length;
    expect(armor).toBeGreaterThan(0);
    expect(structure).toBe(0);
  });
});

describe("the Battledroids sheet's blocks", () => {
  it("draws 30 heat sink boxes in three rows of ten whatever the droid holds", () => {
    const container = sheet(walker());
    const boxes = container.querySelectorAll("[data-sink-box]");
    expect(boxes).toHaveLength(30);
    const rows = new Set([...boxes].map((box) => box.getAttribute("y")));
    const columns = new Set([...boxes].map((box) => box.getAttribute("x")));
    expect(rows.size).toBe(3);
    expect(columns.size).toBe(10);
  });

  it("names the warrior block DROIDWARRIOR with a Pilot Skill, a Gunnery Skill and hits 3, 5, 7, 10, 11, Dead", () => {
    const container = sheet(walker());
    const text = container.textContent ?? "";
    expect(text).toContain("DROIDWARRIOR");
    expect(text).toContain("Pilot Skill:");
    expect(text).toContain("Gunnery Skill:");
    expect(text).toContain("DroidWarrior Hits");
    expect(text).not.toContain("Piloting Skill:");
    expect(text).not.toContain("WARRIOR DATA");
    const cells = [...container.querySelectorAll("[data-warrior-hit]")].map((cell) => cell.textContent);
    expect(cells).toEqual(["3", "5", "7", "10", "11", "Dead"]);
  });

  it("marks the groups of six of an arm and a torso 1 and 2, and draws the engine, gyro and sensor hit boxes only", () => {
    const container = sheet(walker());
    const marks = (loc: string) => [...container.querySelectorAll(`[data-location="${loc}"] [data-group-mark]`)].map((node) => node.textContent);
    expect(marks("LA")).toEqual(["1", "2"]);
    expect(marks("RT")).toEqual(["1", "2"]);
    expect(marks("LL")).toEqual([]);
    const hits = [...container.querySelectorAll("[data-hits]")].map((node) => node.getAttribute("data-hits"));
    expect(hits).toEqual(["Engine Hits", "Gyro Hits", "Sensor Hits"]);
    expect(container.querySelectorAll('[data-hits="Engine Hits"] circle')).toHaveLength(3);
  });

  it("draws the heat scale 0 to 30 with no Overflow box", () => {
    const container = sheet(walker());
    const scale = container.querySelector("[data-heat-scale]");
    expect(scale?.textContent).not.toContain("Overflow");
    expect(scale?.querySelectorAll("[data-level]")).toHaveLength(31);
  });
});

describe("what the Battledroids sheet does not print", () => {
  it("has no cost, Battle Value, technology base, year or rules level", () => {
    const facts = sheetFacts(walker(), catalog);
    expect([facts.techBase, facts.bvLabel, facts.battleValue, facts.combat, facts.year, facts.level]).toEqual([undefined, undefined, undefined, undefined, undefined, undefined]);
    const text = sheet(walker()).textContent ?? "";
    for (const word of ["Tech Base:", "Cost:", "Year:", "Rules level:"]) expect(text).not.toContain(word);
    expect(text).not.toMatch(/BV\d|Battle Value \d/);
  });
});

describe("a four-legged droid's sheet", () => {
  it("is the same sheet on the quad's body: four legs in the critical chart, 30 sink boxes, no technology base", () => {
    const record: MechRecord = { ...quadRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" }), mounts: [mount("ml", "medium-laser-is", "RT", 0)] };
    const container = sheet(record);
    for (const loc of ["FLL", "FRL", "RLL", "RRL"]) expect(container.querySelector(`[data-location="${loc}"]`)).not.toBeNull();
    expect(container.querySelectorAll("[data-sink-box]")).toHaveLength(30);
    expect(container.textContent).not.toContain("Tech Base:");
    const facts = sheetFacts(record, catalog);
    expect(facts.points.map((point) => point.code)).toEqual(["HD", "CT", "LT", "RT", "FLL", "FRL", "RLL", "RRL"]);
  });
});
