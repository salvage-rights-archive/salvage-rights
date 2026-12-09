// Every edition that prints ready-made designs builds them with its own builder (rules/ready-made.ts).
import { beforeAll, describe, expect, it } from "vitest";
import { LEGACY_EDITIONS } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { readyMadeBuilder } from "./ready-made";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the ready-made designs' builders", () => {
  it("build every design of every edition's list, each as a unit of that edition", () => {
    const withLists = LEGACY_EDITIONS.filter((edition) => (rulesetOf(edition.id).rules?.readyMade ?? []).length > 0);
    expect(withLists.map((edition) => edition.id).sort()).toEqual(["fourth-edition", "rules-of-warfare", "third-edition"]);
    for (const edition of withLists) {
      const build = readyMadeBuilder(edition.id);
      expect(build, edition.id).toBeDefined();
      for (const design of rulesetOf(edition.id).rules?.readyMade ?? []) expect([design.id, build?.(design.id, catalog).editionId]).toEqual([design.id, edition.id]);
    }
  });

  it("names no builder for an edition without a list", () => {
    expect(readyMadeBuilder("master-rules-1998")).toBeUndefined();
    expect(readyMadeBuilder(undefined)).toBeUndefined();
    expect(readyMadeBuilder("toString")).toBeUndefined();
  });
});
