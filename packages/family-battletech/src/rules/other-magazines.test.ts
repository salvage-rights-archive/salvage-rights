// Stardate, StarDrive and White Wolf Magazine (data/other-magazines.ts): every design at its printed weight and armor in each edition that offers it, canon where its magazine is, with the findings its sheet earns and no others.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import { bookName } from "../data/editions";
import { isMagazineDesign, magazineDesignId, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { MAGAZINE_AERO_DESIGNS, magazineAeroListFor } from "../data/battletechnology-aero";
import { OTHER_MAGAZINE_DESIGNS } from "../data/other-magazines";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { magazineDesignOf } from "./battletechnology-designs";
import { craftHeat, craftMaxThrust, craftTally, engineRating, fighterArmor, fighterHeat, fighterSI, fighterTally, fuelPoints, maxThrust } from "./aero";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { aeroMagazineList, aeroReadyMadeBuilder, magazineAeroRecord } from "./aero-ready-made";
import { officialState } from "./official";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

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
    expect(all).toHaveLength(21);
    expect(new Set(all).size).toBe(21);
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
        // Both Abrams weigh less by the rules than their sheets say (53 of 60 tons, 62.5 of 63), which the Master Rules books call an error too.
        if (id.startsWith("magazine-sd3-2-")) {
          expect([edition, total, errors]).toEqual([edition, id.endsWith("m1") ? 53 : 62.5, edition.startsWith("master-rules") ? ["weight"] : []]);
          continue;
        }
        if (id !== "magazine-sd3-6-shillelagh-missile-tank") expect([edition, id, total]).toEqual([edition, id, unit.tons]);
        expect([edition, id, errors]).toEqual([edition, id, ERRORS[id] ?? []]);
      }
    }
  });

  it("is canon for Stardate and StarDrive in the FASA-era books from the issue's year on, and Licensed non-canon in the later ones", () => {
    const canon = [...ids("SD")].filter((id) => !["magazine-sd3-5-plg-1f", "magazine-sd3-4-gremlin-b"].includes(id));
    expect(canon).toHaveLength(13);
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

  it("builds the five fighters of Stardate as their sheets print them, to the ton, canon in the FASA-era AeroTech books", () => {
    const fighters = MAGAZINE_AERO_DESIGNS.filter((spec) => spec.issue === "SD3-3" && spec.unitType === "aerospace-fighter");
    const seen = fighters.map((spec) => {
      const r = magazineAeroRecord(spec, "compendium-1990", catalog);
      expect(fighterTally(r, catalog), spec.model).toMatchObject({ total: spec.tons, unknown: [] });
      expect(checkAero(r, catalog).filter((finding) => finding.level === "error"), spec.model).toEqual([]);
      expect(aeroOfficialState(r).official, spec.model).toBe(true);
      const armor = fighterArmor(r);
      expect([spec.model, armor.allocated]).toEqual([spec.model, (armor.bought ?? 0) + armor.free]);
      return [spec.model, engineRating(r), maxThrust(r), fighterSI(r), fuelPoints(r), fighterHeat(r).total];
    });
    expect(seen).toEqual([["GDF-L4", 135, 17, 11, 45, 10], ["TR-11A", 360, 12, 8, 150, 10], ["SL-23", 60, 6, 4, 105, 12], ["F-95", 160, 6, 8, 150, 22], ["ARN-E1", 50, 6, 4, 75, 10]]);
    for (const spec of fighters) {
      const id = magazineDesignId(spec);
      expect(id.startsWith("magazine-sd3-3-"), id).toBe(true);
      expect(magazineAeroListFor("tw-tm-so").find((one) => one.id === id)?.apocryphal, id).toBe(true);
      // The Manual is of 1987, the issue's own year, and builds each without a fault.
      expect(magazineAeroListFor("manual-1987").some((one) => one.id === id && one.apocryphal !== true), id).toBe(true);
      expect(checkAero(magazineAeroRecord(spec, "manual-1987", catalog), catalog).filter((finding) => finding.level === "error"), id).toEqual([]);
    }
    // BattleSpace's fighters start at 20 tons, so the 15-ton Gadfly is apocryphal there and the other four are canon.
    const inBattleSpace = fighters.map((spec) => aeroMagazineList("battlespace").find((one) => one.id === magazineDesignId(spec)));
    expect(inBattleSpace.map((one) => one?.apocryphal)).toEqual([true, undefined, undefined, undefined, undefined]);
    const made = fighters.slice(0, 2).map((spec) => aeroReadyMadeBuilder("battlespace")?.(magazineDesignId(spec), catalog));
    expect(made.map((unit) => unit !== undefined && aeroOfficialState(unit).official)).toEqual([false, true]);
  });

  it("builds both Abrams tanks of Stardate at the speed their printed engine allows", () => {
    const tanks = OTHER_MAGAZINE_DESIGNS.filter((spec): spec is MagazineVehicleSpec => spec.family === "vehicle" && spec.chassis === "Abrams");
    expect(tanks.map((spec) => [spec.model, spec.page, vehicleTally(magazineDesignOf(magazineDesignId(spec), "manual-1987", catalog) as VehicleRecord, catalog).total])).toEqual([["M1", 102, 53], ["M1A1", 102, 62.5]]);
    for (const spec of tanks) {
      expect(Object.values(spec.armor).reduce((sum, n) => sum + n, 0), spec.model).toBe(spec.armorTons * 16);
      for (const edition of ["manual-1987", "compendium-1990", "rules-of-warfare", "total-warfare"]) {
        const unit = magazineDesignOf(magazineDesignId(spec), edition, catalog) as VehicleRecord;
        expect(checkVehicle(unit, catalog).filter((finding) => finding.level === "error"), `${edition} ${spec.model}`).toEqual([]);
        expect([edition, vehicleOfficialState(unit).official]).toEqual([edition, edition !== "total-warfare"]);
      }
    }
  });

  it("reads every magazine vehicle of the Manual of 1987 with every check", () => {
    const vehicles = magazineListFor("manual-1987").filter((design) => design.family === "vehicle");
    expect(vehicles.length).toBeGreaterThan(5);
    for (const design of vehicles) {
      const found = checkVehicle(magazineDesignOf(design.id, "manual-1987", catalog) as VehicleRecord, catalog);
      expect(found.filter((finding) => finding.message.includes("could not read this unit")), design.name).toEqual([]);
    }
  });

  it("builds the Cavalier DropShips of Stardate as printed, and says by how much their parts are over the 600 tons", () => {
    const ships = MAGAZINE_AERO_DESIGNS.filter((spec) => spec.chassis === "Cavalier");
    const seen = ships.map((spec) => {
      const r = magazineAeroRecord(spec, "aerotech2", catalog);
      expect(aeroOfficialState(r), spec.model).toMatchObject({ official: true, page: spec.page });
      // The five printed areas add to 480 points, the 30 tons at 16 a ton, and the four facings to the same.
      expect(r.armor.points, spec.model).toEqual({ NO: 125, LW: 110, RW: 110, AF: 135 });
      expect(spec.slips, spec.model).toHaveLength(2);
      expect(spec.slips?.every((slip) => slip.startsWith("Undetermined: ")), spec.model).toBe(true);
      expect(checkAero(r, catalog).filter((finding) => finding.level === "error").map((finding) => finding.check), spec.model).toHaveLength(2);
      const { total, unknown } = craftTally(r, catalog);
      expect(unknown, spec.model).toEqual([]);
      return [spec.model, craftMaxThrust(r), craftHeat(r)?.total, total];
    });
    expect(seen).toEqual([["Courier", 8, 42, 626.16], ["Transport", 8, 47, 656.16]]);
    // The Compendium builds no DropShip; the later books list both as Licensed non-canon.
    const listed = (edition: string) => magazineAeroListFor(edition).filter((one) => one.name.endsWith("Cavalier")).map((one) => one.apocryphal === true);
    expect(["compendium-1990", "aerotech2", "aerotech2-revised", "tw-tm-so"].map(listed)).toEqual([[], [false, false], [true, true], [true, true]]);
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
    expect([cannon?.tons, cannon?.slots, cannon?.heat, cannon?.damage, cannon?.range]).toEqual([5, 2, 5, "10", [0, 3, 6, 9]]);
    expect(cannon?.printedNote).toContain("prints no range");
  });
});
