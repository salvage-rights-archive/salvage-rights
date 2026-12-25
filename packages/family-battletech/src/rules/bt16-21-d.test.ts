// The designs of BattleTechnology: The Early Years (1995) and The Lost Issues (1992), as units of each edition that offers them, with the totals the sheets print and the slips they carry.
import { beforeAll, describe, expect, it } from "vitest";
import { DESIGNS } from "../data/bt16-21/group-d";
import { magazineDesignId, magazineEditionsOf, magazineListFor } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { battletechnologyBook } from "../data/battletechnology-books";
import { EDITIONS, LEGACY_EDITIONS } from "../data/editions";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import { isPrintCorrection, isUndetermined } from "../data/print-correction";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { weights } from "./mech";
import type { MechRecord } from "./mech";
import { officialState } from "./official";
import { magazineDesignOf } from "./battletechnology-designs";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const MECHS = DESIGNS.filter((spec): spec is MagazineMechSpec => spec.family === "mech");
const VEHICLES = DESIGNS.filter((spec): spec is MagazineVehicleSpec => spec.family === "vehicle");
const specOf = (model: string, chassis: string) => DESIGNS.find((spec) => spec.model === model && spec.chassis === chassis) as MagazineMechSpec | MagazineVehicleSpec;
const unitOf = (model: string, chassis: string, edition: string) => magazineDesignOf(magazineDesignId(specOf(model, chassis)), edition, catalog);
const armorSum = (spec: MagazineMechSpec): number =>
  Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);
const ALL_EDITIONS = [...EDITIONS, ...LEGACY_EDITIONS].map((edition) => edition.id);
const idsOf = (edition: string): string[] => magazineListFor(edition).map((design) => design.id);

describe("the Early Years and Lost Issues designs, as printed", () => {
  // [model, chassis, edition it is built under, parts weight as the rules add it, heat sinks]: the sheets' own totals, with the slips named in the designs.
  const MECH_TOTALS: [string, string, string, number, number][] = [
    ["CH-1M", "Chimera", "total-warfare", 75, 10],
    ["SND-01", "Sandman", "compendium-1990", 35, 10],
    ["SND-02", "Sandman", "compendium-1990", 45, 10],
    ["WS-2P", "Wisp", "total-warfare", 10, 10],
    ["", "New Gladiator", "total-warfare", 50, 12],
    ["", "Trooper", "total-warfare", 55, 10],
    ["", "Cobra", "total-warfare", 20, 10],
    // The three jets weigh 3 tons the sheet does not add in: the parts come to 77 of its 80.
    ["", "Lumberer", "total-warfare", 77, 15],
  ];

  it("reproduces each Mech's tonnage tally, heat sinks and armor factor, the Sandmans through the Compendium (the one book that builds a Land-Air Mech)", () => {
    for (const [model, chassis, edition, total, sinks] of MECH_TOTALS) {
      const spec = specOf(model, chassis) as MagazineMechSpec;
      const unit = unitOf(model, chassis, edition) as MechRecord;
      expect([chassis, model, weights(unit, catalog.factsOf).total, unit.chassis.heatSinks.count, armorSum(spec)]).toEqual([chassis, model, total, sinks, spec.armorFactor]);
    }
    expect(MECH_TOTALS).toHaveLength(MECHS.length);
    // The Chimera is four-legged with a jump jet on each leg; the Wisp has MASC and endo steel; the Trooper's five jets and the Lumberer's three have no place on their sheets.
    const chimera = unitOf("CH-1M", "Chimera", "total-warfare") as MechRecord;
    expect([chimera.configuration, chimera.armor.FLL?.front, chimera.armor.RRL?.front, chimera.mounts.filter((mount) => mount.equipmentId === "jump-jet-is").map((mount) => mount.location).sort()]).toEqual(["quad", 24, 30, ["FLL", "FRL", "RLL", "RRL"]]);
    const wisp = unitOf("WS-2P", "Wisp", "total-warfare") as MechRecord;
    expect([wisp.chassis.myomer, wisp.chassis.structure, wisp.chassis.engine]).toEqual(["masc", "endo-steel", { type: "xl", rating: 100 }]);
    for (const [chassis, jets] of [["Trooper", 5], ["Lumberer", 3]] as const) {
      const unit = unitOf("", chassis, "total-warfare") as MechRecord;
      expect(unit.mounts.filter((mount) => mount.equipmentId === "jump-jet-is" && mount.slot === null), chassis).toHaveLength(jets);
    }
    const sandman = unitOf("SND-02", "Sandman", "compendium-1990") as MechRecord;
    expect(sandman.configuration).toBe("lam");
    expect(sandman.mounts.filter((mount) => mount.equipmentId === "rescue-pod-is")).toHaveLength(3);
  });

  it("builds each vehicle with the sheet's motive, speed, armor and weapons, and the weights the rules give them (the slips say where those differ from the print)", () => {
    // [model, chassis, parts weight, armor points]: the Sylphs and the two heavy AASS carriers weigh over the print, as their slips say.
    const TOTALS: [string, string, number, number][] = [
      ["SYH-A5", "Sylph", 38.5, 110],
      ["SYH-B2", "Sylph", 37.5, 110],
      ["APL-01", "Apocalypse", 71.5, 96],
      ["RGN-02", "Ragnarok", 71.5, 96],
      ["HLF-M5", "Hellfire", 70, 120],
    ];
    for (const [model, chassis, total, points] of TOTALS) {
      const unit = unitOf(model, chassis, "total-warfare") as VehicleRecord;
      expect([model, vehicleTally(unit, catalog).total, Object.values(unit.armor.points).reduce((a, b) => a + b, 0)]).toEqual([model, total, points]);
    }
    expect(TOTALS).toHaveLength(VEHICLES.length);
    const sylph = unitOf("SYH-A5", "Sylph", "total-warfare") as VehicleRecord;
    expect([sylph.motive, sylph.engine.type, sylph.armor.type, sylph.armor.tons, sylph.cruise]).toEqual(["hover", "xl", "ferro-fibrous", 6.5, 9]);
    const ragnarok = unitOf("RGN-02", "Ragnarok", "total-warfare") as VehicleRecord;
    expect([ragnarok.motive, ragnarok.engine.type]).toEqual(["tracked", "ice"]);
    expect(ragnarok.mounts.filter((mount) => mount.equipmentId === "srm-6-is")).toHaveLength(10);
  });

  it("offers each design from its book's year: the Lost Issues' four from 1992, the Early Years' from 1995, the Sandmans canon in the Compendium (the last FASA-era book that builds a Land-Air 'Mech) and Licensed non-canon in Total Warfare and BCR/TM", () => {
    const names = (edition: string): string[] => magazineListFor(edition).filter((design) => DESIGNS.some((spec) => magazineDesignId(spec) === design.id)).map((design) => design.name);
    const canon = (edition: string): string[] => names(edition).filter((name) => magazineListFor(edition).some((design) => design.name === name && design.apocryphal !== true));
    expect(canon("fourth-edition")).toEqual(["New Gladiator", "Trooper", "Cobra", "Lumberer"]);
    expect(names("fourth-edition")).toEqual(expect.arrayContaining(["CH-1M Chimera", "WS-2P Wisp", "SND-01 Sandman"]));
    for (const edition of ["manual-1987", "battledroids", "second-edition"]) expect(names(edition), edition).toEqual([]);
    expect(names("compendium-1990")).toEqual(["SND-01 Sandman", "SND-02 Sandman"]);
    // The Wisp, Chimera and vehicles come with the books of 1995 and after.
    expect(names("rules-of-warfare")).toEqual(expect.arrayContaining(["CH-1M Chimera", "WS-2P Wisp", "SYH-A5 Sylph", "HLF-M5 Hellfire"]));
    for (const edition of ALL_EDITIONS) {
      for (const model of ["SND-01", "SND-02"]) expect(names(edition).some((name) => name.startsWith(model)), `${edition} ${model}`).toBe(!["manual-1987", "battledroids", "second-edition", "third-edition"].includes(edition));
    }
    const sandman = magazineListFor("total-warfare").find((design) => design.name.startsWith("SND-01"));
    expect([sandman?.official, sandman?.apocryphal]).toEqual([false, true]);
    expect(magazineListFor("compendium-1990").find((design) => design.name.startsWith("SND-01"))?.official).not.toBe(false);
  });

  it("is OFFICIAL as printed in a FASA-era book that offers it, naming the book and page, and Licensed non-canon with the masthead's year in the current books", () => {
    const book = battletechnologyBook("EY");
    const canon = unitOf("CH-1M", "Chimera", "master-rules-1998") as MechRecord;
    expect(officialState(canon)).toMatchObject({ official: true, book, page: 62 });
    const apocryphal = unitOf("CH-1M", "Chimera", "total-warfare") as MechRecord;
    expect([officialState(apocryphal).official, apocryphal.rulesLevel, apocryphal.year]).toEqual([false, "licensed-noncanon", 3050]);
    expect(magazineListFor("total-warfare").find((design) => design.name === "CH-1M Chimera")).toMatchObject({ book, sheet: 62, official: false, apocryphal: true });
    // A vehicle keeps no source line: its mark names the book and page the same way.
    expect(vehicleOfficialState(unitOf("HLF-M5", "Hellfire", "master-rules-1998") as VehicleRecord)).toMatchObject({ official: true, book, page: 80 });
    expect(vehicleOfficialState(unitOf("HLF-M5", "Hellfire", "total-warfare") as VehicleRecord).official).toBe(false);
    // The Lost Issues' own book: 1992, so the Fourth Edition box of 1994 lists the Lumberer as printed.
    expect(officialState(unitOf("", "Lumberer", "fourth-edition") as MechRecord)).toMatchObject({ official: true, book: battletechnologyBook("LI"), page: 73 });
  });

  it("flags nothing in any edition but what its slip says, and says each slip as a correction or as undetermined", () => {
    // The checks each design may report, by name: the print's own slips, kept and named.
    const EXPECTED: Record<string, string[]> = {
      Sylph: ["weight"],
      Apocalypse: ["weight"],
      Ragnarok: ["weight"],
      // The 1998 and Revised books take the power amplifier at the exact 0.8.
      Hellfire: ["weight"],
      // A ten-ton Mech is Level Three in the 1998 Master Rules.
      Wisp: ["level"],
      Trooper: ["slots"],
      Cobra: ["armor"],
      Sandman: ["weight", "slots"],
      Lumberer: ["weight", "slots", "armor"],
    };
    for (const edition of ALL_EDITIONS) {
      for (const design of magazineListFor(edition)) {
        const spec = DESIGNS.find((one) => magazineDesignId(one) === design.id);
        if (spec === undefined) continue;
        const unit = magazineDesignOf(design.id, edition, catalog);
        const found = ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level !== "note").map((finding) => finding.check);
        const allowed = EXPECTED[spec.chassis] ?? [];
        expect([edition, design.name, found.filter((check) => !allowed.includes(check))]).toEqual([edition, design.name, []]);
        if (found.length > 0) expect(spec.slips?.length ?? 0, `${edition} ${design.name}`).toBeGreaterThan(0);
      }
    }
    // The Chimera, New Gladiator and Wisp (outside the 1998 book) build clean wherever they are offered.
    for (const edition of ALL_EDITIONS) {
      for (const design of magazineListFor(edition).filter((one) => /Chimera|^New Gladiator/.test(one.name))) {
        const unit = magazineDesignOf(design.id, edition, catalog) as MechRecord;
        expect(runChecks(unit, catalog).filter((finding) => finding.level !== "note"), `${edition} ${design.name}`).toEqual([]);
      }
    }
    // The Sandmans, built under the Compendium, report nothing (the Compendium lists their rescue pod as the Early Years print it).
    for (const model of ["SND-01", "SND-02"]) {
      const found = runChecks(unitOf(model, "Sandman", "compendium-1990") as MechRecord, catalog).filter((finding) => finding.level !== "note");
      expect(found, model).toEqual([]);
    }
    // Every slip is a correction or says it is undetermined, where it names a figure (the sheet-level notes are plain).
    const corrections = DESIGNS.flatMap((spec) => spec.slips ?? []).filter(isPrintCorrection);
    expect(corrections.length).toBeGreaterThanOrEqual(10);
    for (const spec of DESIGNS.filter((one) => one.chassis === "Lumberer" || one.chassis === "Cobra")) {
      expect((spec.slips ?? []).some((slip) => isUndetermined(slip) || !isPrintCorrection(slip)), spec.chassis).toBe(true);
      // Original to the book of 1992 (not the 1987 reprint inside it), so written under books that already cap a torso's two faces together: the slip stays, and says why.
      const torso = (spec.slips ?? []).find((slip) => slip.includes("structure boxes"));
      expect(torso?.startsWith("Not a slip"), spec.chassis).toBe(false);
      expect(torso, spec.chassis).toContain("original to The Lost Issues of 1992");
      expect(torso, spec.chassis).toContain("Compendium of 1990 (p. 113)");
    }
  });
});

describe("the Rescue Pod row", () => {
  it("is half a ton and one slot from The Early Years p. 65, listed by the books of 1995 and after at the page, and reached at Licensed non-canon by the current books", () => {
    const book = battletechnologyBook("EY");
    const row = catalog.byId("rescue-pod-is");
    expect([row?.tons, row?.slots, row?.cite]).toEqual([0.5, 1, { book, page: 65 }]);
    const { canon, apocryphal } = magazineEditionsOf(1995);
    expect(canon).toContain("master-rules-1998");
    for (const id of canon) expect([id, rulesetOf(id).equipment?.get("rescue-pod-is")], id).toEqual([id, { level: "standard", book, page: 65 }]);
    expect(apocryphal).toContain("master-rules-revised");
    expect(apocryphalIn("master-rules-revised").get("rescue-pod-is")?.listed).toEqual({ level: "licensed-noncanon", book, page: 65 });
    // The Compendium lists it too, for the Sandmans it carries as canon (the last FASA-era book that builds a Land-Air Mech).
    for (const id of ["third-edition", "manual-1987"]) expect(rulesetOf(id).equipment?.has("rescue-pod-is") ?? false, id).toBe(false);
    expect(rulesetOf("compendium-1990").equipment?.get("rescue-pod-is")).toEqual({ level: "standard", book, page: 65 });
    expect(idsOf("battledroids")).toEqual([]);
  });
});
