import { describe, expect, it } from "vitest";
import { ALL_EDITIONS, EDITIONS, LEGACY_EDITIONS, bookName, bvHint, bvLabel, bvSpelled, editionName, latestDate, offeredEditions } from "./editions";
import { CLASSIC, rulesetOf } from "./rulesets";

describe("bvLabel", () => {
  it("calls the TechManual figure BV2 under every edition that has no Battle Value system of its own built", () => {
    for (const id of ["total-warfare", "bcr-tm", "gothic", undefined, "no-such-edition"]) expect(bvLabel(id)).toBe("BV2");
  });
  it("calls a figure BV1 only for a unit type whose own Battle Value is built, so no BV2 figure is ever shown as BV1", () => {
    const built = ALL_EDITIONS.filter((e) => e.battleValue !== undefined).map((e) => [e.id, e.battleValue]);
    expect(built).toEqual([
      ["master-rules-revised", ["mech", "omnimech", "vehicle", "protomech", "infantry", "battlearmor"]],
      // The 1998 book's own system, built for every family the tool builds under the edition (plan 1998, tasks 10-12).
      ["master-rules-1998", ["mech", "omnimech", "vehicle", "infantry", "battlearmor"]],
    ]);
    for (const edition of ALL_EDITIONS) {
      // A book that prints no Battle Value of any kind (the Fourth Edition) answers nothing, for every unit type it lists.
      for (const unit of edition.unitTypes) {
        const expected = edition.noBattleValue === true ? undefined : edition.battleValue?.includes(unit.id) ? "BV1" : "BV2";
        expect(bvLabel(edition.id, unit.id), `${edition.id} ${unit.id}`).toBe(expected);
      }
    }
    expect(bvLabel("master-rules-revised", "mech")).toBe("BV1");
    expect(bvLabel("master-rules-revised", "omnimech")).toBe("BV1");
    expect(bvSpelled("master-rules-revised", "mech")).toBe("BV1 (Battle Value 1)");
    expect(bvSpelled("total-warfare", "mech")).toBe("BV2 (Battle Value 2)");
  });
  it("labels a vehicle record under Master Rules, Revised BV1: its own Battle Value is built for combat vehicles (rules/vehicle/bv1.ts)", () => {
    expect(bvLabel("master-rules-revised", "vehicle")).toBe("BV1");
    expect(bvSpelled("master-rules-revised", "vehicle")).toBe("BV1 (Battle Value 1)");
    expect(bvLabel("total-warfare", "vehicle")).toBe("BV2");
  });
  it("labels a ProtoMech record under Master Rules, Revised BV1: its own Battle Value is built for ProtoMechs (rules/protomech/bv1.ts)", () => {
    expect(bvLabel("master-rules-revised", "protomech")).toBe("BV1");
    expect(bvSpelled("master-rules-revised", "protomech")).toBe("BV1 (Battle Value 1)");
    expect(bvLabel("total-warfare", "protomech")).toBe("BV2");
  });
  it("labels infantry and battle armor BV1 under Master Rules, Revised (its book's fixed Battle Values, p. 155) and the types it does not build BV2", () => {
    for (const unit of ["infantry", "battlearmor"]) {
      expect(bvLabel("master-rules-revised", unit), unit).toBe("BV1");
      expect(bvSpelled("master-rules-revised", unit), unit).toBe("BV1 (Battle Value 1)");
    }
    for (const unit of ["support-vehicle", "aero"]) {
      expect(bvLabel("master-rules-revised", unit), unit).toBe("BV2");
      expect(bvSpelled("master-rules-revised", unit), unit).toBe("BV2 (Battle Value 2)");
      expect(bvHint(["master-rules-revised"], unit), unit).not.toContain("BV1");
    }
  });
  it("answers BV1 to a caller that names no unit type only when every unit type the edition lists is built", () => {
    expect(bvLabel("master-rules-revised")).toBe("BV1");
    expect(bvLabel("total-warfare")).toBe("BV2");
  });
  it("says BV1 in a hint only for the unit types whose own Battle Value is built", () => {
    expect(bvHint(["master-rules-revised", "total-warfare"], "mech")).toContain("BV1 is Battle Value 1");
    expect(bvHint(["master-rules-revised"], "vehicle")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
    expect(bvHint(["master-rules-revised"], "protomech")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
    expect(bvHint(["master-rules-revised"], "infantry")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
    expect(bvHint(["master-rules-revised"], "aero")).toBe("BV2 is Battle Value 2, the TechManual system.");
  });
});

describe("the play books' errata dates", () => {
  it("dates each play book by its newest errata (Tactical Operations: Advanced Rules v7.0, 23 September 2023, over its 2022 printing)", () => {
    expect(latestDate("Tactical Operations: Advanced Rules")).toBe("2023-09-23");
    expect(latestDate("BattleTech Core Rulebook")).toBe("2026-11-03");
    expect(latestDate("Total Warfare")).toBe("2024-11");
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
  it("is offered once a unit type is ready, which is the BattleMech, the OmniMech, the combat vehicle, the ProtoMech, infantry and battle armor and nothing else, the newest rules first", () => {
    expect(EDITIONS.map((e) => e.id)).toEqual(["total-warfare", "bcr-tm"]);
    expect(offeredEditions().map((e) => e.id)).toEqual(["bcr-tm", "total-warfare", "master-rules-revised", "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
    expect(LEGACY_EDITIONS.map((e) => [e.id, e.unitTypes.filter((u) => u.ready).map((u) => u.id)])).toEqual([
      ["master-rules-revised", ["mech", "omnimech", "vehicle", "protomech", "infantry", "battlearmor"]],
      ["master-rules-1998", ["mech", "omnimech", "vehicle", "infantry", "battlearmor"]],
      // The Fourth Edition builds the BattleMech alone, and that one is built (tasks 6 and 7): its sheet, its play pages and its copy.
      ["fourth-edition", ["mech"]],
      // The Rules of Warfare builds the BattleMech and the Clan OmniMech, lists its fifteen platoon types and two battle armor units (tasks 6 and 7),
      // and prints its own one-page fighter system (p. 70, task 9).
      ["rules-of-warfare", ["mech", "omnimech", "vehicle", "infantry", "battlearmor", "fighter"]],
      // The Third Edition builds the BattleMech alone (plan third-edition).
      ["third-edition", ["mech"]],
      // The BattleTech Compendium builds the BattleMech, the Clan OmniMech and the seven vehicles, and lists infantry and battle armor as its book
      // fixes them; the LAM joins with its own task (plan compendium-1990).
      ["compendium-1990", ["mech", "omnimech", "vehicle", "infantry", "battlearmor"]],
      // The BattleTech Manual builds the BattleMech, the LAM and the seven vehicles, and lists its fixed infantry (plan manual-1987).
      ["manual-1987", ["mech", "vehicle", "infantry"]],
      // BattleTech, Second Edition builds the BattleMech, and CityTech its vehicles and fifteen platoons (plan second-edition, tasks 2-4).
      ["second-edition", ["mech", "vehicle", "infantry"]],
      // Battledroids builds the Battledroid alone, and prints its tanks, jeeps and squad as fixed units (plan battledroids).
      ["battledroids", ["mech"]],
    ]);
    // The picker runs newest first down to oldest by its books' dates, the newest errata of a book counting as its date.
    const dates = offeredEditions().map((e) => latestDate(e.books[0]?.title ?? "") ?? "");
    expect(dates).toEqual([...dates].sort((a, b) => b.localeCompare(a)));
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
