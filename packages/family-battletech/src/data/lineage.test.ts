// A derived edition reads its base (plan 1998, task 2): the fixture edition is Master Rules, Revised declared as differences, with every page shifted by 1000 and no Light engine.
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { LEGACY_EDITIONS } from "./editions";
import { deriveRuleset } from "./edition-diff";
import type { EditionDiff } from "./edition-diff";
import { bookPage, lineage, onlyEditionsAllow, partOffered, registerEditionForTest, rowOffered, rulesetOf, MASTER_RULES_REVISED } from "./rulesets";

const FIXTURE = "fixture-derived";
const PLUS_1000 = Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i + 1, i + 1001]));
const FIXTURE_DIFF: EditionDiff = {
  edition: FIXTURE,
  base: "master-rules-revised",
  name: "Fixture",
  book: "Fixture Book",
  printing: "none",
  pages: { map: PLUS_1000 },
  parts: { minus: ["engine:light"] },
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"] },
  drop: ["levelThree", "cost.levelThree", "vehicle.levelThree", "units.levelThree"],
};

let catalog: Catalog;
let undo: (() => void) | undefined;
beforeAll(async () => {
  catalog = await loadCatalog();
});
beforeEach(() => {
  const revised = LEGACY_EDITIONS.find((e) => e.id === "master-rules-revised");
  if (revised === undefined) throw new Error("Master Rules, Revised is missing");
  undo = registerEditionForTest({ ...revised, id: FIXTURE, name: "Fixture" }, deriveRuleset(MASTER_RULES_REVISED, FIXTURE_DIFF));
});
afterEach(() => undo?.());

describe("a derived edition reads its base", () => {
  it("names its lineage, newest first", () => {
    expect(lineage(FIXTURE)).toEqual([FIXTURE, "master-rules-revised"]);
    expect(lineage("master-rules-revised")).toEqual(["master-rules-revised"]);
    expect(lineage("total-warfare")).toEqual(["total-warfare"]);
    expect(lineage(undefined)).toEqual([]);
  });

  it("the registration is undone", () => {
    undo?.();
    undo = undefined;
    expect(rulesetOf(FIXTURE).edition).toBeUndefined();
    expect(lineage(FIXTURE)).toEqual([FIXTURE]);
  });

  it("a row keeps the figures of its base's overlay, with the cite on this edition's page", () => {
    const row = catalog.rowFor("long-tom-artillery-is", FIXTURE);
    expect([row?.damage, row?.mapsheets, row?.slots]).toEqual(["20/10", 20, 30]);
    expect(row?.levelCite).toEqual({ book: "Fixture Book", page: 1122 });
  });

  it("a row only the base's edition prints is offered, and found by name", () => {
    const row = catalog.byId("ammo-swarm-i-clan");
    expect(row?.onlyEditions).toEqual(["master-rules-revised"]);
    expect(rowOffered({ id: "ammo-swarm-i-clan", onlyEditions: row?.onlyEditions }, FIXTURE, "standard")).toBe(true);
    expect(catalog.match("Swarm-I LRM Ammo", "clan", FIXTURE)?.id).toBe("ammo-swarm-i-clan");
    expect(catalog.match("Swarm-I LRM Ammo", "clan", "total-warfare")).toBeUndefined();
  });

  it("the base's table of unit changes serves the derived edition, and the older book's row where a current edition dropped it", () => {
    expect(catalog.rowFor("ammo-flare-lrm-is", FIXTURE)?.units).toContain("vehicle");
    // Total Warfare dropped the flare round; what it shows is the older book's row, offered only at Licensed non-canon (plan 1998, task 5).
    expect(catalog.rowFor("ammo-flare-lrm-is", "total-warfare")?.units).toContain("vehicle");
    expect(rowOffered({ id: "ammo-flare-lrm-is", onlyEditions: catalog.byId("ammo-flare-lrm-is")?.onlyEditions }, "total-warfare", "experimental")).toBe(false);
  });

  it("what the diff minus takes out is not offered", () => {
    expect(partOffered("engine", "light", FIXTURE, "standard")).toBe(false);
    expect(partOffered("engine", "light", "master-rules-revised", "standard")).toBe(true);
  });

  it("an `only` list allows an edition of the lineage, and no other", () => {
    expect(onlyEditionsAllow(undefined, "total-warfare")).toBe(true);
    expect(onlyEditionsAllow(["master-rules-revised"], FIXTURE)).toBe(true);
    expect(onlyEditionsAllow(["master-rules-revised"], "master-rules-revised")).toBe(true);
    expect(onlyEditionsAllow(["master-rules-revised"], "total-warfare")).toBe(false);
    expect(onlyEditionsAllow(["master-rules-revised"], undefined)).toBe(false);
  });

  it("a page is mapped down the lineage, and kept where there is no base", () => {
    expect(bookPage(FIXTURE, 116)).toBe(1116);
    expect(bookPage("master-rules-revised", 116)).toBe(116);
    expect(bookPage("total-warfare", 46)).toBe(46);
    expect(bookPage(FIXTURE, 999)).toBeUndefined();
  });
});
