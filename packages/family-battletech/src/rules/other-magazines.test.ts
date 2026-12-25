// Stardate, StarDrive and White Wolf Magazine (data/other-magazines.ts): every design at its printed weight and armor in each edition that offers it, canon where its magazine is, with the findings its sheet earns and no others.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import { bookName } from "../data/editions";
import { isMagazineDesign, magazineDesignId, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec } from "../data/battletechnology-designs";
import { OTHER_MAGAZINE_DESIGNS } from "../data/other-magazines";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { magazineDesignOf } from "./battletechnology-designs";
import { officialState } from "./official";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const FASA = ["compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"];
const LATER = ["master-rules-revised", "total-warfare", "bcr-tm"];
const ids = (issue: string): string[] => OTHER_MAGAZINE_DESIGNS.filter((spec) => spec.issue.startsWith(issue)).map(magazineDesignId);
const listed = (edition: string, id: string) => magazineListFor(edition).find((one) => one.id === id);
const offered = (id: string): string[] => ["battledroids", "second-edition", "manual-1987", ...FASA, ...LATER].filter((edition) => listed(edition, id) !== undefined);
const build = (id: string, edition: string) => {
  const unit = magazineDesignOf(id, edition, catalog);
  return "motive" in unit
    ? { unit, total: vehicleTally(unit, catalog).total, official: vehicleOfficialState(unit).official, findings: checkVehicle(unit, catalog) }
    : { unit, total: weights(unit, catalog.factsOf).total, official: officialState(unit).official, findings: runChecks(unit, catalog) };
};

/** The errors a sheet earns, by design; every other design has none. */
const ERRORS: Readonly<Record<string, readonly string[]>> = {
  "magazine-sd3-6-shillelagh-missile-tank": ["heat", "weight"],
  "magazine-ww9-mtr-5h": ["jump", "slots"],
  "magazine-ww9-spt-2r": ["jump"],
};

describe("the designs of Stardate, StarDrive and White Wolf Magazine", () => {
  it("gives each an id of its own, none of them BattleTechnology's", () => {
    const all = ids("");
    expect(all).toHaveLength(19);
    expect(new Set(all).size).toBe(19);
    expect(all.every((id) => id.startsWith("magazine-") && isMagazineDesign(id))).toBe(true);
  });

  it("carries the armor each sheet prints, the Meteor's two points apart", () => {
    const off = OTHER_MAGAZINE_DESIGNS.filter((spec): spec is MagazineMechSpec => spec.family === "mech")
      .map((spec) => [spec.chassis, Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0) - spec.armorFactor])
      .filter(([, difference]) => difference !== 0);
    expect(off).toEqual([["Meteor", -2]]);
  });

  it("weighs what its sheet says in every edition that offers it, with only the errors its sheet earns", () => {
    for (const id of ids("")) {
      const editions = offered(id);
      expect(editions.length, id).toBeGreaterThanOrEqual(6);
      for (const edition of editions) {
        const { unit, total, findings } = build(id, edition);
        const errors = [...new Set(findings.filter((finding) => finding.level === "error").map((finding) => finding.check))].sort();
        // The Hawk is a ton short, which only the two Master Rules books call an error; the Shillelagh is over by its power amplifier.
        if (id === "magazine-ww9-hwk-3w") {
          expect([edition, total, errors]).toEqual([edition, 29, edition.startsWith("master-rules") ? ["weight"] : []]);
          continue;
        }
        if (id !== "magazine-sd3-6-shillelagh-missile-tank") expect([edition, id, total]).toEqual([edition, id, unit.tons]);
        expect([edition, id, errors]).toEqual([edition, id, ERRORS[id] ?? []]);
      }
    }
  });

  it("is canon for Stardate and StarDrive in the FASA-era books from the issue's year on, and Licensed non-canon in the later ones", () => {
    const canon = [...ids("SD")].filter((id) => !["magazine-sd3-5-plg-1f", "magazine-sd3-4-gremlin-b"].includes(id));
    expect(canon).toHaveLength(11);
    for (const id of canon) {
      for (const edition of offered(id)) {
        const { unit, official } = build(id, edition);
        const isCanon = !LATER.includes(edition);
        expect([edition, id, official, listed(edition, id)?.apocryphal]).toEqual([edition, id, isCanon, isCanon ? undefined : true]);
        if (!isCanon) expect([edition, id, unit.rulesLevel]).toEqual([edition, id, "licensed-noncanon"]);
      }
    }
    expect(offered("magazine-sd3-5-plg-1n")).toContain("manual-1987");
    expect(offered("magazine-sdr1-1-jnr-7p")).not.toContain("manual-1987");
    expect(offered("magazine-sd3-5-plg-1n")).not.toContain("second-edition");
    expect(bookName("Stardate Vol. 3 No. 5")).toBe("Stardate Vol. 3 No. 5 (Reluctant Publishing, Ltd.)");
  });

  it("is never OFFICIAL for White Wolf 9, nor for the two variants an article only describes", () => {
    const never = [...ids("WW9"), "magazine-sd3-5-plg-1f", "magazine-sd3-4-gremlin-b"];
    expect(never).toHaveLength(8);
    for (const id of never) {
      for (const edition of offered(id)) {
        const { unit, official } = build(id, edition);
        expect([edition, id, official, unit.rulesLevel, listed(edition, id)?.apocryphal]).toEqual([edition, id, false, "licensed-noncanon", true]);
      }
      expect(OTHER_MAGAZINE_DESIGNS.find((spec) => magazineDesignId(spec) === id)?.slips?.length, id).toBeGreaterThan(0);
    }
  });

  it("builds a very light design of the 1998 Master Rules at Maximum Tech's level, still OFFICIAL", () => {
    const { unit, official } = build("magazine-sd3-6-mte-12c", "master-rules-1998");
    expect([unit.rulesLevel, official]).toEqual(["experimental", true]);
    expect(build("magazine-sd3-6-mte-12c", "fourth-edition").unit.rulesLevel).toBe("standard");
  });

  it("offers the sonic cannon and the housing frame at Licensed non-canon in every edition from 1988 on", () => {
    for (const [id, page] of [["sonic-cannon-is", 44], ["housing-frame-is", 42]] as const) {
      expect(catalog.byId(id)?.rulesLevel, id).toBe("licensed-noncanon");
      for (const edition of FASA) expect([edition, rulesetOf(edition).equipment?.get(id)]).toEqual([edition, { level: "licensed-noncanon", book: "White Wolf Magazine 9", page }]);
      expect(rulesetOf("manual-1987").equipment?.has(id), id).toBe(false);
      expect(apocryphalIn("master-rules-revised").get(id)?.listed, id).toEqual({ level: "licensed-noncanon", book: "White Wolf Magazine 9", page });
      const at = (level: "standard" | "licensed-noncanon"): boolean => catalog.offered("fourth-edition", { techBase: "inner-sphere", year: null, level }).some((row) => row.id === id);
      expect([id, at("standard"), at("licensed-noncanon")]).toEqual([id, false, true]);
    }
    // A unit that carries one at Standard is told so where the edition checks levels (the old boxes do not: there the picker keeps it back).
    for (const edition of ["rules-of-warfare", "total-warfare"]) {
      const unit = magazineDesignOf("magazine-ww9-hwk-3w", edition, catalog) as MechRecord;
      const said = (level: MechRecord["rulesLevel"]): number => runChecks({ ...unit, rulesLevel: level }, catalog).filter((one) => one.level === "error" && one.message.includes("Sonic Cannon")).length;
      expect([edition, said("standard"), said("licensed-noncanon")]).toEqual([edition, 1, 0]);
    }
    const cannon = catalog.byId("sonic-cannon-is");
    expect([cannon?.tons, cannon?.slots, cannon?.heat, cannon?.damage]).toEqual([5, 2, 5, "10"]);
    expect(cannon?.printedNote).toContain("prints no range");
  });
});
