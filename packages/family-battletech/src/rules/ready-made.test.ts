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
    expect(withLists.map((edition) => edition.id).sort()).toEqual(["battledroids", "fourth-edition", "rules-of-warfare", "second-edition", "third-edition"]);
    for (const edition of withLists) {
      const build = readyMadeBuilder(edition.id);
      expect(build, edition.id).toBeDefined();
      for (const design of rulesetOf(edition.id).rules?.readyMade ?? []) expect([design.id, build?.(design.id, catalog).editionId]).toEqual([design.id, edition.id]);
    }
  });

  it("gives every mount of a design an id of its own, in every list of mounts the unit keeps", () => {
    /** Every `mounts` array inside a unit: a record's own, and an Omni chassis's base and configurations. */
    const mountLists = (value: unknown): { id: string }[][] => {
      if (Array.isArray(value)) return value.flatMap(mountLists);
      if (typeof value !== "object" || value === null) return [];
      return Object.entries(value).flatMap(([key, inner]) => (key === "mounts" && Array.isArray(inner) ? [inner as { id: string }[], ...mountLists(inner)] : mountLists(inner)));
    };
    for (const edition of LEGACY_EDITIONS) {
      const build = readyMadeBuilder(edition.id);
      for (const design of rulesetOf(edition.id).rules?.readyMade ?? []) {
        for (const mounts of mountLists(build?.(design.id, catalog))) {
          const ids = mounts.map((mount) => mount.id);
          expect([design.id, ids.length]).toEqual([design.id, new Set(ids).size]);
        }
      }
    }
  });

  it("builds every design an edition prints outside its own list, too, as a unit of that edition", () => {
    const withOthers = LEGACY_EDITIONS.filter((edition) => (rulesetOf(edition.id).rules?.otherDesigns ?? []).length > 0);
    expect(withOthers.map((edition) => edition.id)).toEqual(["battledroids"]);
    for (const edition of withOthers) {
      const build = readyMadeBuilder(edition.id);
      expect(build, edition.id).toBeDefined();
      for (const design of rulesetOf(edition.id).rules?.otherDesigns ?? []) {
        expect([edition.id, design.id, build?.(design.id, catalog).editionId]).toEqual([edition.id, design.id, edition.id]);
      }
    }
  });

  it("names no builder for an edition without a list", () => {
    expect(readyMadeBuilder("master-rules-1998")).toBeUndefined();
    expect(readyMadeBuilder(undefined)).toBeUndefined();
    expect(readyMadeBuilder("toString")).toBeUndefined();
  });
});
