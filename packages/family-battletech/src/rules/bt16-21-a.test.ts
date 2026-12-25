// BattleTechnology issues 16 and 17 (1992; slice A of data/battletechnology-16-21.ts): the twelve designs with full stat blocks, each as a unit of the editions that offer it,
// canon in the FASA-era books printed in or after 1992 and apocryphal in the later ones, with the slips each print carries.
import { beforeAll, describe, expect, it } from "vitest";
import { ALL_MAGAZINE_DESIGNS, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { DESIGNS } from "../data/bt16-21/group-a";
import { isPrintCorrection } from "../data/print-correction";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";
import { magazineDesignOf } from "./battletechnology-designs";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

// The FASA-era books that offer these designs (printed 1992 or later, past the Third and Fourth Edition boxes, which lack their parts) and the later books that offer them as Licensed non-canon.
const CANON = ["master-rules-1998", "rules-of-warfare"];
const LATER = ["master-rules-revised", "total-warfare", "bcr-tm"];
const id = (issue: string, model: string): string => `battletechnology-${issue}-${model}`;
const sumOf = (spec: MagazineMechSpec): number =>
  Object.values(spec.armor).reduce<number>((total, plate) => total + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
const specOf = (design: string) => DESIGNS.find((spec) => id(spec.issue, spec.model.toLowerCase()) === design) as MagazineMechSpec | MagazineVehicleSpec;

// [design id, armor factor kept, the weight the parts come to in the 1998 Master Rules, the sheet's heat sinks, how many slips are corrections]
const TOTALS: readonly (readonly [string, number, number, number, number])[] = [
  [id("16", "rmp-1c"), 280, 100, 10, 3],
  [id("16", "ws3-l"), 80, 30.5, 10, 3],
  [id("16", "ws3-l2"), 80, 25.5, 10, 1],
  [id("16", "urs-12a"), 128, 35.5, 0, 2],
  [id("16", "mct-5c"), 192, 76.5, 0, 2],
  [id("17", "kgt-2"), 64, 10.5, 10, 1],
  [id("17", "tia-1d"), 304, 100, 16, 1],
  [id("17", "tia-2d"), 304, 100, 16, 1],
  [id("17", "tia-1ad"), 304, 102, 15, 1],
  [id("17", "ldr-1a"), 168, 49, 10, 0],
  [id("17", "pls-1a"), 153, 45, 10, 1],
  [id("17", "rgr-1a"), 201, 60, 10, 2],
];

describe("BattleTechnology issues 16 and 17", () => {
  it("builds each design to the printed totals (armor, weight, heat sinks) with the slips named: corrected where the rules decide, undetermined where they cannot", () => {
    for (const [design, armor, tons, sinks, corrections] of TOTALS) {
      const spec = specOf(design);
      expect(ALL_MAGAZINE_DESIGNS.includes(spec), design).toBe(true);
      const unit = magazineDesignOf(design, "master-rules-1998", catalog);
      if ("motive" in unit) {
        const vehicle = spec as MagazineVehicleSpec;
        expect([design, Object.values(vehicle.armor).reduce((a, b) => a + b, 0), vehicleTally(unit, catalog).total]).toEqual([design, armor, tons]);
        expect(unit.heatSinks.count).toBe(sinks);
      } else {
        const mech = spec as MagazineMechSpec;
        expect([design, mech.armorFactor, weights(unit, catalog.factsOf).total]).toEqual([design, armor, tons]);
        expect(unit.chassis.heatSinks.count).toBe(sinks);
      }
      expect([design, (spec.slips ?? []).filter(isPrintCorrection).length]).toEqual([design, corrections]);
      expect((spec.slips ?? []).length, design).toBeGreaterThan(0);
    }
    // The armor locations of the three sheets whose factor the locations do not reach keep the print (undetermined) or carry the corrected figure.
    const off = DESIGNS.filter((spec): spec is MagazineMechSpec => spec.family === "mech" && sumOf(spec) !== spec.armorFactor).map((spec) => spec.model);
    expect(off.sort()).toEqual(["LDR-1A", "WS-3-1A", "WS3-L", "WS3-L2"]);
  });

  it("is canon (OFFICIAL, Standard, cited to the issue and page) in the FASA-era books of 1992 and after, Licensed non-canon with the masthead's year in the later ones, and offered by none of the older books", () => {
    for (const design of [id("16", "rmp-1c"), id("16", "mct-5c"), id("17", "rgr-1a")]) {
      const spec = specOf(design);
      for (const edition of [...CANON, ...LATER]) {
        const listed = magazineListFor(edition).find((one) => one.id === design);
        expect(listed, `${edition} ${design}`).toBeDefined();
        const unit = magazineDesignOf(design, edition, catalog);
        const state = "motive" in unit ? vehicleOfficialState(unit) : officialState(unit);
        if (CANON.includes(edition)) {
          expect([state.official, unit.rulesLevel, listed?.apocryphal]).toEqual([true, "standard", undefined]);
          expect(state).toMatchObject({ book: `BattleTechnology Issue ${spec.issue}`, page: spec.page });
        } else {
          expect([state.official, unit.rulesLevel, listed?.apocryphal]).toEqual([false, "licensed-noncanon", true]);
        }
      }
      for (const edition of ["compendium-1990", "manual-1987", "second-edition"]) expect(magazineListFor(edition).some((one) => one.id === design), `${edition} ${design}`).toBe(false);
      // The boxes of 1992 and 1996 lack these designs' parts: a 'Mech is apocryphal there, and a vehicle is left out, the boxes having none.
      for (const edition of ["third-edition", "fourth-edition"]) expect(magazineListFor(edition).find((one) => one.id === design)?.apocryphal, `${edition} ${design}`).toBe(spec.family === "vehicle" ? undefined : true);
    }
    expect(magazineDesignOf(id("16", "rmp-1c"), "total-warfare", catalog).year).toBe(3050);
    expect(magazineDesignOf(id("17", "pls-1a"), "bcr-tm", catalog).year).toBe(3051);
  });

  it("builds every design in every edition that offers it and flags only what its slips explain", () => {
    const allowed: Record<string, string[]> = {
      [id("16", "rmp-1c")]: ["slots", "split"], [id("16", "ws3-l")]: ["weight", "slots"], [id("16", "ws3-l2")]: ["weight"], [id("16", "urs-12a")]: ["weight"], [id("16", "mct-5c")]: ["weight"],
      [id("17", "kgt-2")]: ["weight"], [id("17", "tia-1d")]: [], [id("17", "tia-2d")]: [], [id("17", "tia-1ad")]: ["weight"], [id("17", "ldr-1a")]: ["weight"], [id("17", "pls-1a")]: [], [id("17", "rgr-1a")]: ["slots"],
    };
    let built = 0;
    for (const edition of [...CANON, ...LATER]) {
      for (const design of magazineListFor(edition).filter((one) => one.id in allowed)) {
        built += 1;
        const unit = magazineDesignOf(design.id, edition, catalog);
        const found = ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level !== "note").map((finding) => finding.check);
        for (const check of found) expect(allowed[design.id], `${edition} ${design.name}`).toContain(check);
        if (found.length > 0) expect(design.slips?.some((slip) => !isPrintCorrection(slip)), `${edition} ${design.name}`).toBe(true);
      }
    }
    // Twelve designs in each of the five editions that build their parts.
    expect(built).toBe(12 * (CANON.length + LATER.length));
  });

  it("carries the triple-strength myomer, the MASC, the ferro-fibrous armor and the vehicle parts as the sheets print them", () => {
    const rampage = magazineDesignOf(id("16", "rmp-1c"), "master-rules-1998", catalog) as MechRecord;
    expect([rampage.chassis.myomer, rampage.mounts.filter((mount) => mount.equipmentId === "tsm-is").length, rampage.mounts.filter((mount) => mount.equipmentId === "tsm-is" && mount.slot === null).length]).toEqual(["tsm", 6, 3]);
    const ranger = magazineDesignOf(id("17", "rgr-1a"), "master-rules-1998", catalog) as MechRecord;
    expect([ranger.chassis.myomer, ranger.chassis.armorType, ranger.chassis.structure, ranger.mounts.find((mount) => mount.equipmentId === "masc-is")?.slot, ranger.mounts.find((mount) => mount.equipmentId === "hatchet-is")?.location]).toEqual(["masc", "ferro-fibrous", "endo-steel", null, "LA"]);
    expect(weights(ranger, catalog.factsOf).lines.find((line) => line.label === "Armor")?.tons).toBe(11.5);
    expect((magazineDesignOf(id("17", "pls-1a"), "master-rules-1998", catalog) as MechRecord).mounts.filter((mount) => mount.equipmentId === "c3-computer-slave-is").map((mount) => mount.location)).toEqual(["HD"]);
    const weasel = magazineDesignOf(id("16", "ws3-l"), "rules-of-warfare", catalog) as MechRecord;
    expect(weasel.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(9);
    const mauler = magazineDesignOf(id("16", "mct-5c"), "total-warfare", catalog);
    expect(["motive" in mauler ? mauler.mounts.find((mount) => mount.equipmentId === "compartment-infantry-is")?.amount : undefined, "motive" in mauler ? mauler.mounts.filter((mount) => mount.equipmentId === "machine-gun-is").length : 0]).toEqual([1.5, 11]);
  });

  it("adds the dual combat cockpit (a ton and a head slot, issue 17 p. 11) beside the heavier seat of the issue 15 Ventilator, the Interloper's bracing, and lists them from the books of 1992 and not before", () => {
    const dcc = catalog.byId("dual-combat-cockpit-is");
    expect([dcc?.tons, dcc?.slots, dcc?.locations, dcc?.cite]).toEqual([1, 1, ["HD"], { book: "BattleTechnology Issue 17", page: 11 }]);
    expect([catalog.byId("dual-cockpit-seat-is")?.tons, catalog.byId("dual-cockpit-seat-is")?.slots]).toEqual([3, 0]);
    expect(catalog.byId("structural-bracing-is")?.tons).toBe(0.5);
    for (const edition of CANON) {
      expect(rulesetOf(edition).equipment?.get("dual-combat-cockpit-is"), edition).toEqual({ level: "standard", book: "BattleTechnology Issue 17", page: 11 });
      expect(rulesetOf(edition).equipment?.get("structural-bracing-is"), edition).toEqual({ level: "standard", book: "BattleTechnology Issue 16", page: 47 });
    }
    expect(rulesetOf("compendium-1990").equipment?.has("dual-combat-cockpit-is")).toBe(false);
    expect(apocryphalIn("master-rules-revised").get("dual-combat-cockpit-is")?.listed).toEqual({ level: "licensed-noncanon", book: "BattleTechnology Issue 17", page: 11 });
  });
});
