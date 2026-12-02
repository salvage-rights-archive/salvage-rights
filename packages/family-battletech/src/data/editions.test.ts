import { describe, expect, it } from "vitest";
import { ALL_EDITIONS, EDITIONS, LEGACY_EDITIONS, bookName, bvLabel, editionName, latestDate, offeredEditions } from "./editions";
import { CLASSIC, rulesetOf } from "./rulesets";

describe("bvLabel", () => {
  it("calls the TechManual figure BV2 for every edition but the Master Rules, Revised", () => {
    for (const id of ["total-warfare", "bcr-tm", "gothic", undefined, "no-such-edition"]) expect(bvLabel(id)).toBe("BV2");
  });
  it("calls the Master Rules, Revised figure BV1", () => {
    expect(bvLabel("master-rules-revised")).toBe("BV1");
  });
});

describe("the Master Rules, Revised edition", () => {
  it("is a Classic edition named for its one book, which is both its play and its construction book", () => {
    const edition = ALL_EDITIONS.find((e) => e.id === "master-rules-revised");
    expect(edition?.game).toBe("classic");
    expect(editionName("master-rules-revised")).toBe("Master Rules, Revised");
    expect(edition?.books.map((b) => [b.role, b.title])).toEqual([
      ["play", "BattleTech Master Rules, Revised Edition"],
      ["construction", "BattleTech Master Rules, Revised Edition"],
    ]);
    expect(bookName("BattleTech Master Rules, Revised Edition")).toBe("BattleTech Master Rules, Revised Edition (FanPro)");
    expect(latestDate("BattleTech Master Rules, Revised Edition")).toBe("2004-10-01");
  });
  it("is not offered while none of its unit types is ready, and the current editions still are", () => {
    expect(EDITIONS.map((e) => e.id)).toEqual(["total-warfare", "bcr-tm"]);
    expect(offeredEditions().map((e) => e.id)).toEqual(["total-warfare", "bcr-tm"]);
    expect(LEGACY_EDITIONS.map((e) => [e.id, e.unitTypes.some((u) => u.ready)])).toEqual([["master-rules-revised", false]]);
  });
  it("reads its own ruleset: Inner Sphere and Clan, no Mixed technology, no dates, and Classic stays as it was", () => {
    const ruleset = rulesetOf("master-rules-revised");
    expect(ruleset.edition).toBe("master-rules-revised");
    expect(ruleset.game).toBe("classic");
    expect(ruleset.techBases).toEqual(["inner-sphere", "clan"]);
    expect(ruleset.dated).toBe(false);
    expect(ruleset.cost).toBe(true);
    expect(rulesetOf("total-warfare")).toBe(CLASSIC);
    expect(rulesetOf("no-such-edition")).toBe(CLASSIC);
  });
});
