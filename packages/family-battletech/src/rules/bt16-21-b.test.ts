// BattleTechnology issues 18 and 19 (both 1992; the covers date them January and May-June 3052): the Bushido, Achilles, two UrbanMech refits and the SuburbanMech, the Snowfire
// task force's nine 'Mechs and its modular vehicle families, the Sky Ranger and the Gryphon. Each built as a unit of the edition that offers it and checked against that edition's rules.
import { beforeAll, describe, expect, it } from "vitest";
import { DESIGNS, ITEMS, ROWS } from "../data/bt16-21/group-b";
import { issueYear, magazineDesignId, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { isPrintCorrection, isUndetermined } from "../data/print-correction";
import { rulesetOf } from "../data/rulesets";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { layout, weights } from "./mech";
import type { MechRecord } from "./mech";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { officialState } from "./official";
import { magazineDesignOf } from "./battletechnology-designs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const FASA = ["manual-1987", "compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"];
const LATER = ["master-rules-revised", "total-warfare", "bcr-tm"];
const MECHS = DESIGNS.filter((spec): spec is MagazineMechSpec => spec.family === "mech");
const VEHICLES = DESIGNS.filter((spec): spec is MagazineVehicleSpec => spec.family === "vehicle");
const nameOf = (spec: MagazineMechSpec | MagazineVehicleSpec): string => (spec.model === "" ? spec.chassis : spec.model);
const specOf = (name: string): MagazineMechSpec | MagazineVehicleSpec => DESIGNS.find((spec) => nameOf(spec) === name) as MagazineMechSpec | MagazineVehicleSpec;
const unitOf = (name: string, edition: string): MechRecord | VehicleRecord => magazineDesignOf(magazineDesignId(specOf(name)), edition, catalog);
const offeredIn = (edition: string): string[] => magazineListFor(edition).filter((one) => DESIGNS.some((spec) => magazineDesignId(spec) === one.id)).map((one) => one.id);
const armorSum = (spec: MagazineMechSpec): number =>
  Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
const slipsOf = (name: string): readonly string[] => specOf(name).slips ?? [];

describe("where issues 18 and 19 are offered", () => {
  it("dates both issues 1992, so no book before 1992 lists them, and each edition offers as canon only the designs whose parts its book has", () => {
    expect([issueYear("18"), issueYear("19")]).toEqual([1992, 1992]);
    for (const id of ["manual-1987", "compendium-1990", "battledroids", "second-edition"]) expect(offeredIn(id), id).toEqual([]);
    // The boxed sets build the standard biped's light parts only: the UrbanMechs are canon, the other 'Mechs apocryphal, and the vehicles are left out.
    const canonIn = (edition: string): string[] => { const own = offeredIn(edition); return magazineListFor(edition).filter((one) => own.includes(one.id) && one.apocryphal !== true).map((one) => one.id); };
    expect(canonIn("third-edition")).toEqual(["UM-R60 Design 1", "UM-R60 Design 2", "UM-R690"].map((model) => magazineDesignId(specOf(model))));
    // The vehicles come with the books that build vehicles: the Rules of Warfare of 1992 and after.
    expect(canonIn("fourth-edition")).toHaveLength(3);
    expect(offeredIn("fourth-edition")).toHaveLength(DESIGNS.length - VEHICLES.length);
    expect(offeredIn("rules-of-warfare").length).toBeGreaterThan(offeredIn("fourth-edition").length);
    for (const id of ["master-rules-1998", ...LATER]) expect(offeredIn(id).length, id).toBeGreaterThanOrEqual(offeredIn("rules-of-warfare").length);
  });

  it("makes a design OFFICIAL with its issue and page in a FASA-era book and Licensed non-canon, with the masthead's year, in a later one", () => {
    const canon = unitOf("UM-R60 Design 1", "master-rules-1998") as MechRecord;
    expect(officialState(canon)).toMatchObject({ official: true, book: "BattleTechnology Issue 18", page: 51 });
    expect(canon.rulesLevel).toBe("standard");
    const later = unitOf("UM-R60 Design 1", "total-warfare") as MechRecord;
    expect([officialState(later).official, later.rulesLevel, later.year]).toEqual([false, "licensed-noncanon", 3052]);
    const listed = magazineListFor("bcr-tm").find((one) => one.id === magazineDesignId(specOf("UM-R60 Design 1")));
    expect([listed?.official, listed?.apocryphal, listed?.sheet]).toEqual([false, true, 51]);
    const vehicle = unitOf("Sniper Mobile Artillery", "rules-of-warfare") as VehicleRecord;
    expect(vehicleOfficialState(vehicle)).toMatchObject({ official: true, book: "BattleTechnology Issue 19", page: 36 });
  });
});

describe("the 'Mechs of issues 18 and 19", () => {
  // [model, tons, the heat sinks the sheet counts, the armor points its locations add to, the weight the parts come to under the 1998 Master Rules].
  const TOTALS: [string, number, number, number, number][] = [
    ["BSD-7K", 75, 15, 231, 75],
    ["ACH-09S", 100, 10, 304, 99],
    ["UM-R60 Design 1", 30, 10, 96, 30],
    ["UM-R60 Design 2", 30, 13, 104, 30],
    ["UM-R690", 30, 13, 96, 30],
    ["BMR-100", 100, 12, 304, 100],
    ["KGR-00", 85, 13, 256, 85],
    ["KGR-W0", 85, 14, 256, 85],
    ["KGR-WA", 85, 21, 256, 85],
    ["KGR-000", 55, 12, 176, 55],
    ["KGR-BCT", 55, 15, 176, 55],
    ["KGY-BCS", 55, 10, 176, 55],
    ["KGY-WBT", 55, 10, 176, 55],
    ["KBA-01", 30, 10, 104, 30.5],
  ];

  it("reproduces each sheet's tonnage, heat sinks and armor, and weighs the parts as the slips say", () => {
    expect(MECHS.map((spec) => spec.model)).toEqual(TOTALS.map(([model]) => model));
    for (const [model, tons, sinks, armor, total] of TOTALS) {
      const spec = specOf(model) as MagazineMechSpec;
      const unit = unitOf(model, "master-rules-1998") as MechRecord;
      expect([model, unit.tons, unit.chassis.heatSinks.count, armorSum(spec), weights(unit, catalog.factsOf).total]).toEqual([model, tons, sinks, armor, total]);
    }
  });

  it("prints one armor factor its locations do not add to (the Bushido's 232 over 231 points), and keeps it as printed, undetermined", () => {
    expect(MECHS.filter((spec) => armorSum(spec) !== spec.armorFactor).map((spec) => spec.model)).toEqual(["BSD-7K"]);
    expect(slipsOf("BSD-7K").filter(isUndetermined).some((slip) => slip.includes("232"))).toBe(true);
    expect(slipsOf("BSD-7K").some(isPrintCorrection)).toBe(false);
  });

  it("corrects the print where the rules decide it (a slot count, a weight, an armor figure) and keeps it undetermined where they do not", () => {
    const corrections = (model: string): number => slipsOf(model).filter(isPrintCorrection).length;
    expect(TOTALS.map(([model]) => [model, corrections(model)])).toEqual([
      ["BSD-7K", 0], ["ACH-09S", 0], ["UM-R60 Design 1", 0], ["UM-R60 Design 2", 1], ["UM-R690", 0], ["BMR-100", 0], ["KGR-00", 1], ["KGR-W0", 0], ["KGR-WA", 1], ["KGR-000", 1], ["KGR-BCT", 1],
      ["KGY-BCS", 1], ["KGY-WBT", 1], ["KBA-01", 2],
    ]);
    // The Kangaroo's sinks, the Wallaby's arms, the Striped Bandicoot's rounds, the Dwarf Wombat's jet slot and the second UrbanMech's two machine guns are the figures the rules fix.
    const arms = unitOf("KGR-WA", "master-rules-1998") as MechRecord;
    expect([arms.armor.LA, arms.armor.RA]).toEqual([{ front: 28 }, { front: 28 }]);
    const rounds = (unitOf("KGY-BCS", "master-rules-1998") as MechRecord).mounts.filter((mount) => mount.equipmentId === "ammo-gauss-rifle-is");
    expect(rounds).toHaveLength(3);
    const jets = (unitOf("KGY-WBT", "master-rules-1998") as MechRecord).mounts.filter((mount) => mount.equipmentId === "jump-jet-is" && mount.location === "CT");
    expect(jets.map((mount) => mount.slot).filter((slot) => slot !== null)).toHaveLength(1);
    // The Achilles and the Kookaburra keep their print as undetermined: the Achilles a ton under with no CASE, the Kookaburra half a ton over with six jets for 8 jumping MP.
    for (const model of ["ACH-09S", "KBA-01"]) expect(slipsOf(model).some(isUndetermined), model).toBe(true);
    const kookaburra = unitOf("KBA-01", "master-rules-1998") as MechRecord;
    expect(kookaburra.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(6);
  });

  it("places the sheets' items without two in one slot, and leaves what has no room unplaced, named in a slip", () => {
    for (const spec of MECHS) {
      const unit = unitOf(spec.model, "master-rules-1998") as MechRecord;
      expect([spec.model, layout(unit, catalog.factsOf).conflicts]).toEqual([spec.model, []]);
    }
    const unplaced = (model: string): string[] => (unitOf(model, "master-rules-1998") as MechRecord).mounts.filter((mount) => mount.slot === null).map((mount) => mount.equipmentId ?? "").sort();
    expect(unplaced("KGR-WA")).toEqual(["double-heat-sink-is", "double-heat-sink-is", "double-heat-sink-is", "small-laser-is"]);
    expect(unplaced("KBA-01")).toEqual(["jump-jet-is", "jump-jet-is"]);
    expect(unplaced("BMR-100")).toEqual([]);
    // The Boomer's arms lack their lower arm and hand actuators (the sheet's note), so it can flip them.
    expect((unitOf("BMR-100", "master-rules-1998") as MechRecord).arms).toEqual({ LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } });
  });
});

describe("the vehicles of issue 19", () => {
  // [model, the weight the parts come to under the 1998 Master Rules (the Rules of Warfare agree), and the armor points of its locations].
  const TOTALS: [string, number, number][] = [
    ["Sniper Mobile Artillery", 100, 224],
    ["Long Tom Mobile Artillery", 100, 224],
    ["Arrow IV Mobile Artillery", 100, 240],
    ["Cargo Carrier (100 t)", 100, 224],
    ["Anti-Air or Anti-'Mech (100 t)", 100, 248],
    ["Improved Anti-Air or Anti-'Mech (100 t)", 100, 256],
    ["Assault Tank", 85, 240],
    ["Field Tank", 74, 240],
    ["Support Tank", 74.5, 240],
    ["Infantry Carrier", 49.5, 136],
    ["Cargo Carrier (50 t)", 49.5, 136],
    ["M.A.S.H.", 58, 72],
    ["Arrow IV Artillery (50 t)", 49.5, 112],
    ["Anti-Air (50 t)", 52.5, 248],
    ["Anti-'Mech (50 t)", 49.5, 160],
    ["", 75, 176],
    ["GRY-01", 35, 128],
  ];

  it("makes one chassis of each base with the packages as variants: six on the 100-ton tracked, three on the 75-ton tracked, six on the 50-ton hover, then the two scouts", () => {
    const byChassis = (chassis: string): number => VEHICLES.filter((spec) => spec.chassis === chassis).length;
    expect([byChassis("100-Ton Tracked Vehicle"), byChassis("75-Ton Tracked Tank"), byChassis("50-Ton Hover Vehicle")]).toEqual([6, 3, 6]);
    expect(VEHICLES).toHaveLength(17);
    expect(new Set(DESIGNS.map(magazineDesignId)).size).toBe(DESIGNS.length);
  });

  it("builds each package's weight and armor as the slips say, with the armor tons the points need except where the print is kept undetermined", () => {
    for (const [model, total, points] of TOTALS) {
      const spec = (model === "" ? VEHICLES.find((one) => one.chassis === "Sky Ranger High Scout Drone Carrier") : specOf(model)) as MagazineVehicleSpec;
      const unit = magazineDesignOf(magazineDesignId(spec), "master-rules-1998", catalog) as VehicleRecord;
      expect([spec.model || spec.chassis, vehicleTally(unit, catalog).total, Object.values(spec.armor).reduce((a, b) => a + b, 0)]).toEqual([spec.model || spec.chassis, total, points]);
    }
    // The armor tons are the half-ton lot the points need, but for the M.A.S.H. and the hover Anti-Air, whose print is kept and says so.
    const kept = VEHICLES.filter((spec) => Math.ceil((Object.values(spec.armor).reduce((a, b) => a + b, 0) / 16) * 2) / 2 !== spec.armorTons);
    expect(kept.map((spec) => spec.model)).toEqual(["M.A.S.H.", "Anti-Air (50 t)"]);
    for (const spec of kept) expect(spec.slips?.some((slip) => isUndetermined(slip) && slip.includes("armor")), spec.model).toBe(true);
    // The current books round a turret up to the half ton, so the two 100-ton packages whose sheet turret does not are half a ton over there.
    for (const model of ["Anti-Air or Anti-'Mech (100 t)", "Improved Anti-Air or Anti-'Mech (100 t)"]) {
      expect(vehicleTally(unitOf(model, "total-warfare") as VehicleRecord, catalog).total, model).toBe(100.5);
    }
  });

  it("carries the 300 XL engine at the half-ton weight the rules give (14.5, the sheet printing 14.25) and each package's printed price in a slip", () => {
    for (const spec of VEHICLES.filter((one) => one.chassis.includes("100-Ton") || one.chassis.includes("75-Ton"))) {
      expect(spec.engine, spec.model).toBe("xl");
      expect(spec.slips?.filter(isPrintCorrection).some((slip) => slip.includes("14.25")), spec.model).toBe(true);
    }
    for (const spec of VEHICLES.filter((one) => one.model !== "")) expect(spec.slips?.some((slip) => /C-bills|price/.test(slip)), spec.model).toBe(true);
  });
});

describe("every design of issues 18 and 19", () => {
  it("builds in every edition that offers it, and flags nothing but what its slips say", () => {
    const flagged: string[] = [];
    for (const edition of [...FASA, ...LATER]) {
      for (const design of magazineListFor(edition).filter((one) => offeredIn(edition).includes(one.id))) {
        const unit = magazineDesignOf(design.id, edition, catalog);
        expect(unit.editionId).toBe(edition);
        const found = ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level !== "note");
        for (const finding of found) flagged.push(`${edition} ${design.name} ${finding.check}`);
        // A finding is never left unexplained: the design carries a slip that says the print is kept.
        if (found.length > 0) expect(design.slips?.some((slip) => !isPrintCorrection(slip)) ?? false, `${edition} ${design.name}`).toBe(true);
      }
    }
    // These build clean everywhere they are offered.
    for (const model of ["BSD-7K", "UM-R60 Design 1", "UM-R60 Design 2", "UM-R690", "BMR-100", "KGR-00", "KGR-W0", "KGR-000", "KGR-BCT", "KGY-BCS", "KGY-WBT", "GRY-01"]) {
      expect(flagged.filter((line) => line.includes(model)), model).toEqual([]);
    }
    expect(flagged.some((line) => line.includes("Achilles weight"))).toBe(true);
  });

  it("gives every mount an id of its own", () => {
    for (const spec of DESIGNS) {
      const edition = spec.family === "mech" ? "master-rules-1998" : "rules-of-warfare";
      const ids = magazineDesignOf(magazineDesignId(spec), edition, catalog).mounts.map((mount) => mount.id);
      expect([nameOf(spec), new Set(ids).size]).toEqual([nameOf(spec), ids.length]);
    }
  });
});

describe("the vehicle gear of issue 19", () => {
  it("is weighed as its sheet prints it, cited to its page, and listed by the books of 1992 and after, not by the 1990 Compendium", () => {
    const gear: [string, number, number | string][] = [["hospital-equipment-is", 38, "chosen-tons"], ["sensor-comm-gear-is", 39, 5], ["drone-carrying-bay-is", 39, "chosen-tons"], ["scout-sensors-is", 39, 1]];
    expect(ROWS.flatMap((group) => group.items.map((item) => item.id))).toEqual(gear.map(([id]) => id));
    expect(ITEMS.map(([id, page]) => [id, page])).toEqual(gear.map(([id, page]) => [id, page]));
    for (const [id, page, tons] of gear) {
      const row = catalog.byId(id);
      expect([id, row?.tons, row?.cite]).toEqual([id, tons, { book: "BattleTechnology Issue 19", page }]);
      expect([id, rulesetOf("compendium-1990").equipment?.has(id)]).toEqual([id, false]);
      expect(rulesetOf("rules-of-warfare").equipment?.get(id), id).toEqual({ level: "standard", book: "BattleTechnology Issue 19", page });
    }
  });
});
