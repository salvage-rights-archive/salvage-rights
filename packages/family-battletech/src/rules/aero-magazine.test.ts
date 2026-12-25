// The aerospace path of BattleTechnology's designs (data/battletechnology-aero.ts): one owner ruling (canon in the FASA-era editions printed in or after the issue's year, Licensed
// non-canon in the later ones that build the unit type) carried to the AeroTech editions. The designs here are stand-ins for the specs of data/battletechnology-aero.ts; the printed
// designs' own figures are tested in battletechnology-aero-designs.test.ts.
import { describe, expect, it } from "vitest";
import { AERO_EDITIONS, DEFAULT_AERO_EDITION } from "../data/aero";
import { aeroEditionBuilds, magazineAeroEditionsOf, magazineAeroListFor } from "../data/battletechnology-aero";
import type { MagazineAeroSpec } from "../data/battletechnology-aero";
import { magazineEditionsOf } from "../data/battletechnology-designs";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { magazineAeroRecord } from "./aero-ready-made";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
const ML = "medium-laser-is";
const fighter: MagazineAeroSpec = {
  family: "aero", issue: "10", page: 59, chassis: "Stand-in", model: "ST-1", unitType: "aerospace-fighter", tons: 50, safe: 7, fuelTons: 6,
  armor: { type: "standard", tons: 12.5, points: { CP: 16, NO: 60, LW: 33, RW: 33, FU: 46, EN: 32 } }, heatSinks: { type: "single", count: 5 },
  mounts: [["NO", ML], ["LW", ML]],
};
const conventional: MagazineAeroSpec = { ...fighter, issue: "12", model: "ST-2", unitType: "conventional-fighter" };
const heavyShip: MagazineAeroSpec = { ...fighter, issue: "12", model: "ST-3", unitType: "dropship", shape: "aerodyne", tons: 2670 };

describe("which AeroTech editions take a magazine design", () => {
  it("makes it canon in each FASA-era edition printed in or after the issue's year that builds the type, and Licensed non-canon in each later one, by the same rule the Classic editions use", () => {
    // A 1988 issue: AeroTech (1986) and the Manual (1987) are earlier; BattleSpace builds on its own section and takes none.
    expect(magazineAeroEditionsOf(fighter)).toEqual({ canon: ["compendium-1990", "aerotech2"], apocryphal: ["aerotech2-revised", "tw-tm-so"] });
    // The same ruling function serves both families: handed the AeroTech editions it gives the book table's split, BattleSpace (1993) included.
    expect(magazineEditionsOf(1988, AERO_EDITIONS).canon).toEqual(["compendium-1990", "battlespace", "aerotech2"]);
    // The Compendium builds no DropShip, and no edition builds a hull past its weight band.
    expect(magazineAeroEditionsOf(heavyShip)).toEqual({ canon: ["aerotech2"], apocryphal: ["aerotech2-revised", "tw-tm-so"] });
    expect(aeroEditionBuilds("aerotech2", { ...heavyShip, tons: 40000 })).toBe(false);
    // An edition that has the type but not the weight holds it as apocryphal (owner ruling 2026-12-25).
    expect(magazineAeroEditionsOf({ ...heavyShip, tons: 40000 })).toEqual({ canon: [], apocryphal: ["aerotech2", "aerotech2-revised", "tw-tm-so"] });
    // A conventional fighter of 1990: not the Manual (1987) or the AeroTech (1986) book, which came out before it.
    expect(magazineAeroEditionsOf(conventional).canon).toEqual(["compendium-1990", "aerotech2"]);
  });

  it("lists it with its issue and page, OFFICIAL where canon and Licensed non-canon without the mark where not, and lists nothing for an edition that does not take it", () => {
    const row = (edition: string) => magazineAeroListFor(edition, [fighter]).map((design) => [design.name, design.book, design.sheet, design.section, design.official, design.apocryphal]);
    expect(row("compendium-1990")).toEqual([["ST-1 Stand-in", "BattleTechnology Issue 10", 59, "Fighters", undefined, undefined]]);
    expect(row("tw-tm-so")).toEqual([["ST-1 Stand-in", "BattleTechnology Issue 10", 59, "Fighters", false, true]]);
    expect(row("aerotech2-revised")[0]?.slice(4)).toEqual([false, true]);
    for (const edition of ["aerotech-1986", "manual-1987", "battlespace"]) expect(row(edition), edition).toEqual([]);
  });
});

describe("a magazine design as an AeroTech unit", () => {
  it("is OFFICIAL as printed in a FASA-era edition, naming the issue and its page, and carries no level", () => {
    const made = magazineAeroRecord(fighter, "aerotech2", catalog);
    expect([made.id, made.editionId, made.rulesLevel, made.year]).toEqual(["battletechnology-10-st-1", "aerotech2", undefined, 3035]);
    expect(aeroOfficialState(made)).toEqual({ official: true, book: "BattleTechnology Issue 10", page: 59 });
  });

  it("is unmarked in the later editions, at Licensed non-canon where the edition has levels, and dated in every edition by the masthead year", () => {
    const current = magazineAeroRecord(fighter, DEFAULT_AERO_EDITION, catalog);
    expect([current.rulesLevel, current.year, current.official, aeroOfficialState(current)]).toEqual(["licensed-noncanon", 3035, undefined, { official: false }]);
    const revised = magazineAeroRecord(fighter, "aerotech2-revised", catalog);
    // AeroTech 2: Revised has no levels, so the unit there is only unmarked.
    expect([revised.rulesLevel, revised.year, revised.official, aeroOfficialState(revised)]).toEqual([undefined, 3035, undefined, { official: false }]);
    // The issue 12 masthead (February 3046) and the issue 20 masthead (July 3053).
    expect(magazineAeroRecord(conventional, DEFAULT_AERO_EDITION, catalog).year).toBe(3046);
  });

  it("raises no level or OFFICIAL finding on the licensed record, and says nothing of a mark on the canon one", () => {
    for (const edition of [DEFAULT_AERO_EDITION, "aerotech2-revised", "aerotech2"]) {
      const checks = checkAero(magazineAeroRecord(fighter, edition, catalog), catalog).map((finding) => finding.check);
      expect(checks, edition).not.toContain("official");
      expect(checks, edition).not.toContain("level");
    }
  });
});
