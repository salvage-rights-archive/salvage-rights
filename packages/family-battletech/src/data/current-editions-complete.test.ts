// The newer-edition audit: the three Classic editions a player can pick are complete (books, every family, cost and Battle Value)
// and all of them are offered by the one edition list the home page select reads.
import { beforeAll, describe, expect, it } from "vitest";
import { battleValueOf } from "../rules/battle-value";
import { battleValue1 } from "../rules/bv1";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import { unitCost } from "../rules/cost";
import { bipedRecord } from "../rules/fixtures";
import { EDITIONS, LEGACY_EDITIONS, offeredEditions } from "./editions";
import { buildsUnitType, rulesetOf } from "./rulesets";

const NEWER = ["bcr-tm", "total-warfare", "master-rules-revised"] as const;
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the newer Classic editions are complete", () => {
  it("offers every newer edition first, from the one list the home page select reads, then each older edition that is ready", () => {
    expect(offeredEditions().slice(0, NEWER.length).map((e) => e.id)).toEqual([...NEWER]);
    expect(offeredEditions().slice(0, NEWER.length).map((e) => e.name)).toEqual(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules, Revised"]);
    expect(offeredEditions().map((e) => e.id)).toEqual([...NEWER, "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
    expect([...EDITIONS, ...LEGACY_EDITIONS].every((e) => e.game === "classic")).toBe(true);
  });
  it("gives each a play book and a construction book, the two current editions sharing TechManual", () => {
    for (const id of NEWER) {
      const edition = offeredEditions().find((e) => e.id === id);
      expect(edition?.books.map((b) => b.role), id).toEqual(["play", "construction"]);
      expect(edition?.books[1]?.title, id).toBe(id === "master-rules-revised" ? "BattleTech Master Rules, Revised Edition" : "TechManual");
    }
  });
  it("builds every family the tool has under both current editions, and each family it lists under Master Rules", () => {
    const families = ["mech", "omnimech", "industrialmech", "vehicle", "support-vehicle", "protoMech", "battlearmor", "infantry", "aero", "small-craft"];
    for (const id of ["total-warfare", "bcr-tm"] as const) for (const family of families) expect(buildsUnitType(id, family), `${id} ${family}`).toBe(true);
    const revised = LEGACY_EDITIONS[0];
    expect(revised?.id).toBe("master-rules-revised");
    for (const unit of revised?.unitTypes ?? []) expect(buildsUnitType("master-rules-revised", unit.id), unit.id).toBe(unit.ready);
  });
  it("has cost, Battle Value and a quiet rules check for a legal design under each newer edition", () => {
    for (const id of NEWER) {
      const record = bipedRecord({ editionId: id, year: id === "master-rules-revised" ? null : 3025, rulesLevel: "standard" });
      expect(runChecks(record, catalog).filter((f) => f.level === "error"), id).toEqual([]);
      expect(unitCost(record, catalog).total, id).toBeGreaterThan(0);
      const bv = id === "master-rules-revised" ? battleValue1(record, catalog).total : battleValueOf(record, catalog).total;
      expect(bv, id).toBeGreaterThan(0);
    }
  });
  it("keeps the current editions' ruleset on the TechManual, with no book-specific Level Three of their own", () => {
    for (const id of ["total-warfare", "bcr-tm"] as const) {
      expect(rulesetOf(id).rules, id).toBeUndefined();
      expect(rulesetOf(id).equipment, id).toBeUndefined();
    }
  });
});
