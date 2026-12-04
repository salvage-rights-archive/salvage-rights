// The edition's own level ladder and the lists that say which book offers each thing at which level (plan 9, tasks 1 and 2).
import { afterEach, describe, expect, it } from "vitest";
import { levelRow } from "../rules/levels";
import { ENGINE_TYPES, RULES_LEVELS } from "./chassis";
import { CLASSIC, GOTHIC, MASTER_RULES_REVISED, asksLevels, listedLevel, listing, partOffered, rowOffered } from "./rulesets";

const MASTER = "BattleTech Master Rules, Revised Edition";
const MAXIMUM = "Maximum Tech, Revised";

describe("the ladder of Master Rules, Revised", () => {
  it("offers the book's two levels, then Licensed non-canon, Fan-made and Unlimited", () => {
    expect(MASTER_RULES_REVISED.levels).toEqual(["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(MASTER_RULES_REVISED.openAt).toBe("unlimited");
  });
  it("asks for a level, which the book that lists a thing gives", () => {
    expect(asksLevels(MASTER_RULES_REVISED)).toBe(true);
    expect(MASTER_RULES_REVISED.rules?.levels).toBe("by-list");
  });
  it("names Level Two for the Master Rules book (p. 6) and Level Three for Maximum Tech (p. 6)", () => {
    const two = levelRow("standard", MASTER_RULES_REVISED);
    const three = levelRow("experimental", MASTER_RULES_REVISED);
    expect([two.label, two.cite]).toEqual(["Level Two", { book: MASTER, page: 6 }]);
    expect([three.label, three.cite]).toEqual(["Level Three", { book: MAXIMUM, page: 6 }]);
    expect(two.description).not.toBe(RULES_LEVELS.find((r) => r.id === "standard")?.description);
    expect(three.description).not.toBe(RULES_LEVELS.find((r) => r.id === "experimental")?.description);
  });
  it("keeps Licensed non-canon, Fan-made and Unlimited as every edition words them", () => {
    for (const id of ["licensed-noncanon", "fan-made", "unlimited"] as const) expect(levelRow(id, MASTER_RULES_REVISED)).toEqual(RULES_LEVELS.find((r) => r.id === id));
  });
  it("leaves Classic's and Gothic's level rows exactly as they were", () => {
    for (const row of RULES_LEVELS) expect(levelRow(row.id, CLASSIC)).toEqual(row);
    for (const row of RULES_LEVELS) expect(levelRow(row.id, GOTHIC)).toEqual(row.id === "licensed-noncanon" ? { ...row, label: "Unofficial" } : row);
    expect(levelRow("standard")).toEqual(RULES_LEVELS.find((r) => r.id === "standard"));
  });
});

describe("the lists by level", () => {
  it("say which book lists a row, at which level and on which page", () => {
    expect(listedLevel("equipment", "er-large-laser-is", MASTER_RULES_REVISED)).toEqual({ level: "standard", book: MASTER, page: 121 });
    expect(listedLevel("part", "engine:xl", MASTER_RULES_REVISED)).toEqual({ level: "standard", book: MASTER, page: 118 });
    expect(listedLevel("equipment", "mace-is", MASTER_RULES_REVISED)).toBeUndefined();
    expect(listedLevel("equipment", "er-large-laser-is", CLASSIC)).toBeUndefined();
  });
  it("keep the first, lower listing of a key listed twice", () => {
    const map = listing("Book A", "standard", [["a", 1], ["b", 2]]);
    listing("Book B", "experimental", [["b", 9], ["c", 10]], map);
    expect([...map.entries()]).toEqual([["a", { level: "standard", book: "Book A", page: 1 }], ["b", { level: "standard", book: "Book A", page: 2 }], ["c", { level: "experimental", book: "Book B", page: 10 }]]);
  });
  it("offer a row the lists lack at Unlimited and not at Fan-made, and never a row only another edition prints", () => {
    const unlisted = { id: "mace-is" };
    expect(rowOffered(unlisted, "master-rules-revised", "fan-made")).toBe(false);
    expect(rowOffered(unlisted, "master-rules-revised", "licensed-noncanon")).toBe(false);
    expect(rowOffered(unlisted, "master-rules-revised", "unlimited")).toBe(true);
    expect(rowOffered(unlisted, "master-rules-revised")).toBe(false);
    expect(rowOffered({ id: "mace-is", onlyEditions: ["master-rules-1998"] }, "master-rules-revised", "unlimited")).toBe(false);
    expect(rowOffered({ id: "er-large-laser-is" }, "master-rules-revised", "standard")).toBe(true);
  });
  it("leave the current editions and Gothic alone", () => {
    expect(rowOffered({ id: "mace-is" }, "total-warfare", "standard")).toBe(true);
    expect(rowOffered({ id: "mace-is" }, "gothic")).toBe(true);
  });
});

describe("a part", () => {
  afterEach(() => {
    delete (ENGINE_TYPES.types as Record<string, unknown>)["fixture-only"];
  });
  it("is offered where the edition lists it, and at Unlimited where it does not", () => {
    expect(partOffered("engine", "xl", "master-rules-revised")).toBe(true);
    // The prototype XL engine is on no list of the edition; the XXL is on Maximum Tech's (p. 58).
    expect(partOffered("engine", "prototype-xl", "master-rules-revised")).toBe(false);
    expect(partOffered("engine", "prototype-xl", "master-rules-revised", "fan-made")).toBe(false);
    expect(partOffered("engine", "prototype-xl", "master-rules-revised", "unlimited")).toBe(true);
    expect(partOffered("engine", "prototype-xl", "total-warfare")).toBe(true);
    expect(partOffered("engine", "xxl", "master-rules-revised")).toBe(true);
  });
  it("that names an edition is never offered under another, not even at Unlimited", () => {
    (ENGINE_TYPES.types as Record<string, unknown>)["fixture-only"] = { name: "Fixture", onlyEditions: ["master-rules-revised"] };
    expect(partOffered("engine", "fixture-only", "total-warfare")).toBe(false);
    expect(partOffered("engine", "fixture-only", "gothic", "unlimited")).toBe(false);
    expect(partOffered("engine", "fixture-only", "master-rules-revised", "unlimited")).toBe(true);
  });
});
