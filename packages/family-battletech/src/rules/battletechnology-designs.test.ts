// BattleTechnology magazine's designs of issues 0101 to 15 (1987-1991): canon in the FASA-era books printed in or after each issue's year, apocryphal in the
// FanPro and Catalyst books (owner ruling 2026-12-11), each built as a unit of the edition that offers it and checked against that edition's rules.
import { beforeAll, describe, expect, it } from "vitest";
import { MAGAZINE_DESIGNS, issueYear, magazineDesignId, magazineEditionsOf, magazineListFor, magazineOffer } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { checkVehicle } from "./vehicle/checks";
import { engineWeight, vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { vehicleOfficialState } from "./vehicle/checks";
import { BATTLETECHNOLOGY_0101 } from "../data/battletechnology-books";
import { apocryphalIn, rulesetOf } from "../data/rulesets";
import { isPrintCorrection } from "../data/print-correction";
import type { Catalog } from "./catalog";
import { layout, weights } from "./mech";
import type { MechRecord } from "./mech";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { officialState } from "./official";
import { magazineDesignOf } from "./battletechnology-designs";
import { magazineBuilder, readyMadeBuilder } from "./ready-made";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const FASA_1987 = ["manual-1987", "compendium-1990", "third-edition", "rules-of-warfare", "fourth-edition", "master-rules-1998"];
const LATER = ["master-rules-revised", "total-warfare", "bcr-tm"];
const MECHS = MAGAZINE_DESIGNS.filter((spec): spec is MagazineMechSpec => spec.family === "mech");
const VEHICLES = MAGAZINE_DESIGNS.filter((spec): spec is MagazineVehicleSpec => spec.family === "vehicle");
const armorSum = (spec: MagazineMechSpec): number =>
  Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);

describe("where BattleTechnology's designs are offered", () => {
  it("makes them canon in each FASA-era book printed in or after the issue's year, and apocryphal in each later book, and in no earlier one", () => {
    expect(magazineEditionsOf(1987)).toEqual({ canon: expect.arrayContaining(FASA_1987) as string[], apocryphal: expect.arrayContaining(LATER) as string[] });
    expect(magazineEditionsOf(1987).canon).toHaveLength(FASA_1987.length);
    // A 1988 issue: the Manual (1987) came out before it.
    expect(magazineEditionsOf(1988).canon).toEqual(expect.not.arrayContaining(["manual-1987"]));
    expect(magazineEditionsOf(1988).canon).toHaveLength(FASA_1987.length - 1);
    // Battledroids (1984) and the Second Edition (1985, CityTech 1986) came out before either year.
    for (const id of ["battledroids", "second-edition"]) expect(magazineListFor(id), id).toHaveLength(0);
    expect(magazineBuilder("battledroids")).toBeUndefined();
  });

  it("lists each design with its issue and page, OFFICIAL where canon and Licensed non-canon where not, and leaves each edition's own ready-made builder to its own list", () => {
    const manual = magazineListFor("manual-1987").filter((design) => design.id.startsWith("battletechnology-"));
    expect(manual.map((design) => design.name)).toEqual(["FLC-4N Falcon", "WVR/RFL Wolfman", "DVE-5B Mk III Devastator"]);
    expect(manual.every((design) => design.official !== false && design.apocryphal === undefined)).toBe(true);
    const falcon = magazineListFor("total-warfare").find((design) => design.name === "FLC-4N Falcon");
    expect([falcon?.book, falcon?.sheet, falcon?.official, falcon?.apocryphal]).toEqual(["BattleTechnology Issue 0101", 41, false, true]);
    // The Fourth Edition box builds no Land-Air Mech, so the Munin is apocryphal there (owner ruling 2026-12-25).
    expect(magazineListFor("fourth-edition").find((design) => design.name === "MN-1B Munin")).toMatchObject({ official: false, apocryphal: true });
    expect(readyMadeBuilder("master-rules-1998")).toBeUndefined();
    expect(magazineBuilder("master-rules-1998")).toBeDefined();
  });
});

describe("the designs as units", () => {
  it("builds every design under every edition that offers it, OFFICIAL with the issue and page where canon, at Licensed non-canon or Unlimited with no mark where not", () => {
    for (const edition of [...FASA_1987, ...LATER]) {
      for (const design of magazineListFor(edition)) {
        const unit = magazineDesignOf(design.id, edition, catalog);
        expect([edition, design.id, unit.editionId]).toEqual([edition, design.id, edition]);
        // A vehicle keeps no source line: its mark names the issue and page the same way.
        if (!("motive" in unit)) expect(unit.source?.kind === "book" ? unit.source.cite : undefined, design.id).toEqual({ book: design.book, page: design.sheet });
        const state = "motive" in unit ? vehicleOfficialState(unit) : officialState(unit);
        if (design.apocryphal === true) {
          expect([edition, design.id, state.official, unit.rulesLevel]).toEqual([edition, design.id, false, design.unlimited === true ? "unlimited" : "licensed-noncanon"]);
        } else {
          // The 1998 Master Rules builds 10 and 15 tons, and a vehicle that keeps its fractions, by Maximum Tech, at its level.
          const level = edition === "master-rules-1998" && ("motive" in unit ? unit.levelThree?.fractional === true : unit.tons < 20) ? "experimental" : "standard";
          expect([edition, design.id, state.official, unit.rulesLevel]).toEqual([edition, design.id, true, level]);
          expect(state).toMatchObject({ book: design.book, page: design.sheet });
        }
      }
    }
  });

  it("keeps the printed figures of the Falcon: 30 tons, a 180 engine, 12 sinks, six jets, and the armor of its stat block", () => {
    const falcon = magazineDesignOf("battletechnology-0101-flc-4n", "fourth-edition", catalog) as MechRecord;
    expect([falcon.tons, falcon.chassis.engine.rating, falcon.chassis.heatSinks.count]).toEqual([30, 180, 12]);
    expect(falcon.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(6);
    expect(falcon.mounts.filter((mount) => mount.equipmentId === "light-laser-is").map((mount) => mount.location).sort()).toEqual(["LA", "RA"]);
    expect(falcon.mounts.filter((mount) => mount.equipmentId === "machine-gun-is").every((mount) => mount.rear === true)).toBe(true);
    expect(falcon.armor.CT).toEqual({ front: 14, rear: 3 });
    expect(falcon.year).toBeNull();
    // A current book asks a Licensed non-canon unit for a year: the masthead's.
    expect(magazineDesignOf("battletechnology-0101-flc-4n", "total-warfare", catalog).year).toBe(3027);
    expect(magazineDesignOf("battletechnology-0204-wlf-1", "bcr-tm", catalog).year).toBe(3028);
  });

  it("flags nothing in any edition but what its slip says: the print's own slips, kept and named", () => {
    const flagged: string[] = [];
    for (const edition of [...FASA_1987, ...LATER]) {
      for (const design of magazineListFor(edition)) {
        const unit = magazineDesignOf(design.id, edition, catalog);
        const found = ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level !== "note");
        for (const finding of found) flagged.push(`${edition} ${design.name} ${finding.check}`);
        // A finding is never left unexplained: the design carries a slip that says the print is kept.
        if (found.length > 0) expect(design.slips?.length ?? 0, `${edition} ${design.name}`).toBeGreaterThan(0);
      }
    }
    // These build clean everywhere they are offered. The Battleax now closes at its 70 tons: its armor distribution adds to the sheet's factor of 128, a reconstruction its slip names.
    for (const model of ["FLC-4N", "BNC-3S", "CGR-SB", "WLF-1", "LYN-5X", "MLS-1A", "TI-1A", "BTX-7K"]) expect(flagged.filter((line) => line.includes(model)), model).toEqual([]);
  });

  it("adds each armor factor up as printed, except the nine sheets whose locations do not, each of which says so and keeps the print", () => {
    const off = MECHS.filter((spec) => armorSum(spec) !== spec.armorFactor).map((spec) => spec.model);
    // The empty model is the Monster, which the issue gives none.
    expect(off.sort()).toEqual(["", "ALI-1A", "BRN-1", "CGR-1A2", "CGR-SB", "CN-9-MAX", "FLE-14", "WLF-1", "WVR/RFL"]);
    for (const spec of MECHS.filter((one) => armorSum(one) !== one.armorFactor)) {
      const armorSlips = (spec.slips ?? []).filter((slip) => slip.includes("armor factor"));
      expect(armorSlips.length, spec.model).toBeGreaterThan(0);
      // The armor slip is no correction: the rules cannot say which location is the slip, so the print stands as undetermined.
      expect(armorSlips.some(isPrintCorrection), spec.model).toBe(false);
    }
  });

  it("keeps the 1988 sheets' torsos as printed (GLD-3R 24/6, Modified Griffin 20/8): no slip, a note that they follow the Manual of 1987, the alternative rule set, and clean where it reaches", () => {
    for (const [model, id] of [["GLD-3R", "battletechnology-0201-gld-3r"], ["GFN-1 RG", "battletechnology-09-gfn-1-rg"]] as const) {
      const spec = MECHS.find((one) => one.model === model);
      expect([model, spec?.rearArmorOwnMaximum, (spec?.slips ?? []).filter((slip) => slip.includes("structure boxes")).map((slip) => slip.startsWith("Not a slip: "))], model).toEqual([model, true, [true]]);
      // No slip of an armor limit is left, undetermined or corrected.
      expect((spec?.slips ?? []).some((slip) => /undetermined|corrected/i.test(slip.slice(0, 14))), model).toBe(false);
      for (const edition of [...FASA_1987, ...LATER]) {
        if (!magazineListFor(edition).some((design) => design.id === id)) continue;
        const unit = magazineDesignOf(id, edition, catalog) as MechRecord;
        expect([model, edition, unit.alternativeRules], `${model} ${edition}`).toEqual([model, edition, ["rear-armor-own-maximum"]]);
        const found = runChecks(unit, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.check);
        // Where the alternative rule reaches (Licensed non-canon) the sheet builds clean; in a FASA-era book that caps the two faces together the armor check says so.
        if (LATER.includes(edition)) expect(found, `${model} ${edition}`).toEqual([]);
        else if (edition !== "manual-1987") expect(found, `${model} ${edition}`).toContain("armor");
      }
    }
    // The GLD-3R's parts weigh the 55 tons it prints in every edition: the sheet's twelve sinks at 2 tons are no slip.
    for (const edition of [...FASA_1987.filter((id) => id !== "manual-1987"), ...LATER]) expect(weights(magazineDesignOf("battletechnology-0201-gld-3r", edition, catalog) as MechRecord, catalog.factsOf).total, edition).toBe(55);
  });

  it("keeps the torso slips of the designs of 1990 and 1991 (Rhino, Monster, Brian, Huntress, Centurion Maximus): they need parts the Manual of 1987 lacks, so they were built for the Compendium, which already caps a torso's front and rear together", () => {
    for (const model of ["RHN-10", "", "BRN-1", "HNT-1S", "CN-9-MAX"]) {
      const spec = MECHS.find((one) => one.model === model && ["Rhino", "Monster", "Brian", "Huntress", "Centurion Maximus"].includes(one.chassis));
      const slip = (spec?.slips ?? []).find((one) => /twice (their|the) structure|exceed twice|over twice|structure boxes/.test(one));
      expect(slip, model).toBeDefined();
      expect(slip?.startsWith("Not a slip"), model).toBe(false);
      expect(slip, model).toContain("Compendium of 1990 (p. 113)");
      expect(spec?.rearArmorOwnMaximum, model).toBeUndefined();
      const id = magazineDesignId(spec as MagazineMechSpec);
      // The Manual's own edition cannot build them (a quad body, double heat sinks, pulse lasers, a Gauss rifle or a split Thumper it lacks), and the later books' armor check reports the torso.
      const inManual = runChecks(magazineDesignOf(id, "manual-1987", catalog) as MechRecord, catalog).map((finding) => finding.check);
      expect(inManual.some((check) => ["availability", "parts", "configuration", "split"].includes(check)), model).toBe(true);
      const unit = magazineDesignOf(id, "rules-of-warfare", catalog) as MechRecord;
      expect(runChecks(unit, catalog).some((finding) => finding.check === "armor"), model).toBe(true);
    }
  });

  it("notes that the Wolfman is one of the first Frankenmechs, on the record's overview", () => {
    expect(magazineDesignOf("battletechnology-0102-wvr/rfl", "fourth-edition", catalog)).toMatchObject({ notes: { overview: expect.stringMatching(/first Frankenmechs/) as string } });
    expect(officialState(magazineDesignOf("battletechnology-0102-wvr/rfl", "fourth-edition", catalog) as MechRecord).official).toBe(true);
  });

  it("gives every mount an id of its own and every design an id of its own", () => {
    expect(new Set(MAGAZINE_DESIGNS.map(magazineDesignId)).size).toBe(MAGAZINE_DESIGNS.length);
    for (const spec of MAGAZINE_DESIGNS) {
      const ids = magazineDesignOf(magazineDesignId(spec), spec.family === "mech" ? "fourth-edition" : "total-warfare", catalog).mounts.map((mount) => mount.id);
      expect([spec.chassis, new Set(ids).size]).toEqual([spec.chassis, ids.length]);
    }
  });
});

describe("the Light Laser, as far as the magazine prints it", () => {
  it("is half a ton and one slot from issue 0101 p. 41, with no heat, damage or range invented, and is listed by each FASA-era book of 1987 and after at its issue's page, and reached at Licensed non-canon by the later books", () => {
    const row = catalog.byId("light-laser-is");
    expect([row?.tons, row?.slots, row?.cite]).toEqual([0.5, 1, { book: BATTLETECHNOLOGY_0101, page: 41 }]);
    expect([row?.heat, row?.damage, row?.range, row?.yearsInferred]).toEqual([undefined, undefined, undefined, true]);
    for (const id of FASA_1987) expect([id, rulesetOf(id).equipment?.get("light-laser-is")], id).toEqual([id, { level: "standard", book: BATTLETECHNOLOGY_0101, page: 41 }]);
    for (const id of ["battledroids", "second-edition"]) expect(rulesetOf(id).equipment?.has("light-laser-is"), id).toBe(false);
    expect(apocryphalIn("master-rules-revised").get("light-laser-is")?.listed).toEqual({ level: "licensed-noncanon", book: BATTLETECHNOLOGY_0101, page: 41 });
  });
});

describe("the vehicles", () => {
  const vehicle = (id: string, edition: string): VehicleRecord => magazineDesignOf(id, edition, catalog) as VehicleRecord;
  const offeredIn = (edition: string): string[] => magazineListFor(edition).filter((design) => design.family === "vehicle" && VEHICLES.some((spec) => magazineDesignId(spec) === design.id)).map((design) => design.name);

  it("offers a vehicle only where the edition builds vehicles, and each from the issue's year", () => {
    expect(VEHICLES.map((spec) => spec.chassis)).toEqual([
      "Devastator", "Whirlwind", "Harrier", "Predator", "Sniper (SP)", "Ammo Carrier (Sniper)", "Viking", "Athena FDC Carrier", "Beatie", "Ki-Rin VTOL Gunship", "Goshawk VTOL Gunship",
      "Iroquois Transport VTOL", "Lifesaver Medical-Evacuation VTOL", "Wyvern VTOL Gunship", "Leviathan Belfry", "Behemoth Belfry",
      "Roo Scout", "Guppy Scout Submarine", "Minnow Submarine", "Minnow Submarine", "Minnow Submarine", "Minnow Submarine",
    ]);
    // The Manual (1987) is older than the 1988 issues; the Third and Fourth Edition boxes and the older books have no vehicles.
    expect(offeredIn("manual-1987")).toEqual(["DVE-5B Mk III Devastator"]);
    for (const id of ["third-edition", "fourth-edition", "battledroids", "second-edition"]) expect(offeredIn(id), id).toEqual([]);
    // The Compendium (1990) is older than the 1991 Roo.
    expect(offeredIn("compendium-1990")).toHaveLength(VEHICLES.length - 1);
    for (const id of ["rules-of-warfare", "master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"]) expect(offeredIn(id), id).toHaveLength(VEHICLES.length);
  });

  it("builds the sheet's figures (motive, tonnage, cruising MP, armor, and the weights the rules agree with), and is OFFICIAL in the FASA-era books and Licensed non-canon with a year in the dated ones", () => {
    const viking = vehicle("battletechnology-0204-viking", "total-warfare");
    expect([viking.motive, viking.tons, viking.cruise, viking.engine.type]).toEqual(["hydrofoil", 50, 10, "standard"]);
    expect(Object.values(viking.armor.points).reduce((a, b) => a + b, 0)).toBe(128);
    // The armor tons are the half-ton lot the points need.
    for (const spec of VEHICLES) expect(Math.ceil((Object.values(spec.armor).reduce((a, b) => a + b, 0) / 16) * 2) / 2, spec.chassis).toBe(spec.armorTons);
    expect(vehicleTally(viking, catalog).total).toBe(50);
    // The Predator's printed rating of 240 is corrected to the rules' 225 (5 x 45), and its parts then make 45.
    expect(vehicleTally(vehicle("battletechnology-0203-predator", "rules-of-warfare"), catalog).total).toBe(45);
    for (const id of ["battletechnology-0202-harrier", "battletechnology-0204-sniper-sp", "battletechnology-0204-ammo-carrier-sniper"]) expect(vehicleTally(vehicle(id, "master-rules-1998"), catalog).total, id).toBe(50);
    expect(vehicleOfficialState(vehicle("battletechnology-0202-harrier", "compendium-1990"))).toMatchObject({ official: true, book: "BattleTechnology Issue 0202", page: 49 });
    const later = vehicle("battletechnology-0202-harrier", "total-warfare");
    expect([vehicleOfficialState(later).official, later.rulesLevel, later.year]).toEqual([false, "licensed-noncanon", 3028]);
    expect(vehicle("battletechnology-0202-harrier", "master-rules-revised").rulesLevel).toBe("licensed-noncanon");
  });

  it("builds clean except the designs whose print does not add up, whose slips say what is reported", () => {
    const flaggedNames = ["Devastator", "Whirlwind", "Goshawk", "Ki-Rin", "Iroquois", "Wyvern", "Behemoth", "Roo", "Guppy", "Minnow"];
    for (const edition of ["compendium-1990", "rules-of-warfare", "master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"]) {
      for (const design of magazineListFor(edition).filter((one) => one.family === "vehicle" && VEHICLES.some((spec) => magazineDesignId(spec) === one.id))) {
        const found = checkVehicle(vehicle(design.id, edition), catalog).filter((finding) => finding.level !== "note").map((finding) => finding.check);
        const heavy = flaggedNames.some((name) => design.name.includes(name));
        if (!heavy) expect([edition, design.name, found]).toEqual([edition, design.name, []]);
        else {
          // The current books also date the Roo's jump jets as extinct in its year, which its slip says.
          for (const check of found) expect(["weight", "heat", "armor", ...(design.name.includes("Behemoth") ? ["minimum-ammo"] : []), ...(design.name.includes("Roo") || design.name.includes("Behemoth") ? ["equipment"] : []), ...(design.name.includes("Roo") ? ["engine"] : [])], `${edition} ${design.name}`).toContain(check);
          expect(design.slips?.some((slip) => !isPrintCorrection(slip)), design.name).toBe(true);
        }
      }
    }
  });

  it("holds the Whirlwind's engine at the 9 tons every book's hover minimum gives (a fifth of 45), at the page each book prints it, and says what the print had where it corrects it, and keeps the Whirlwind's 45 tons against the scenario's 40", () => {
    const pages: Record<string, number> = { "compendium-1990": 124, "rules-of-warfare": 108, "master-rules-1998": 118, "master-rules-revised": 127 };
    for (const [edition, page] of Object.entries(pages)) {
      expect(rulesetOf(edition).rules?.vehicle?.hoverEngine, edition).toEqual({ share: 0.2, page });
      expect(engineWeight(vehicle("battletechnology-0202-whirlwind", edition)), edition).toBe(9);
    }
    // The earlier books print it too (the Manual p. 80, CityTech p. 31), and TechManual (p. 101) governs the editions with no vehicle rules of their own.
    expect(rulesetOf("manual-1987").rules?.vehicle?.hoverEngine).toEqual({ share: 0.2, page: 80 });
    expect(rulesetOf("second-edition").rules?.vehicle?.hoverEngine).toEqual({ share: 0.2, page: 31 });
    for (const edition of ["total-warfare", "bcr-tm"]) expect(engineWeight(vehicle("battletechnology-0202-whirlwind", edition)), edition).toBe(9);
    const slips = (model: string) => VEHICLES.find((spec) => spec.chassis === model)?.slips ?? [];
    expect(slips("Predator").filter(isPrintCorrection)).toHaveLength(2);
    expect(slips("Viking").filter(isPrintCorrection).join(" ")).toContain("2.6");
    expect(slips("Whirlwind").find((slip) => !isPrintCorrection(slip))).toContain("40");
    expect(vehicle("battletechnology-0202-whirlwind", "compendium-1990").tons).toBe(45);
  });
});

describe("the designs of issues 07 to 11", () => {
  const idOf = (chassis: string): string => magazineDesignId(MAGAZINE_DESIGNS.find((spec) => spec.chassis === chassis) as MagazineMechSpec | MagazineVehicleSpec);

  it("dates the issues 1988 (07 to 10) and 1989 (11), so the Manual of 1987 does not list them and the Compendium does, and offers the Land-Air Mech as canon only where its book builds it clean, the Compendium, and as apocryphal in the later books", () => {
    expect(issueYear("07")).toBe(1988);
    expect(issueYear("10")).toBe(1988);
    expect(issueYear("11")).toBe(1989);
    expect(magazineListFor("manual-1987").map((design) => design.id)).not.toContain(idOf("Alliance"));
    expect(magazineListFor("compendium-1990").map((design) => design.id)).toContain(idOf("Alliance"));
    const munin = idOf("Munin");
    for (const edition of ["compendium-1990"]) expect(magazineListFor(edition).map((design) => design.id), edition).toContain(munin);
    for (const edition of ["fourth-edition", "master-rules-1998", "master-rules-revised", "total-warfare", "bcr-tm"]) expect(magazineListFor(edition).find((design) => design.id === munin), edition).toMatchObject({ official: false, apocryphal: true });
    expect(magazineListFor("manual-1987").map((design) => design.id)).not.toContain(munin);
    const unit = magazineDesignOf(munin, "compendium-1990", catalog) as MechRecord;
    expect(unit.configuration).toBe("lam");
    expect(runChecks(unit, catalog).filter((finding) => finding.level === "error")).toEqual([]);
  });

  it("keeps what the sheet gives no slot for as mounts with no slot, and the mark OFFICIAL where canon, and lists the early double heat sink and the vehicle bays from the 1988 books and not before", () => {
    for (const chassis of ["Grand Dragon", "Dervish", "Modified Rifleman"]) {
      const spec = MECHS.find((one) => one.chassis === chassis || one.chassis.includes(chassis));
      expect(spec?.unplaced?.length, chassis).toBeGreaterThan(0);
      const unit = magazineDesignOf(magazineDesignId(spec as MagazineMechSpec), "compendium-1990", catalog) as MechRecord;
      expect(unit.mounts.filter((mount) => mount.slot === null).length, chassis).toBeGreaterThan(0);
      expect(officialState(unit).official, chassis).toBe(true);
    }
    for (const id of ["experimental-double-heat-sink-is", "communications-fire-direction-equipment-is", "passenger-bay-is", "medical-bay-is"]) {
      expect(catalog.byId(id), id).toBeDefined();
      expect(rulesetOf("manual-1987").equipment?.has(id) ?? false, id).toBe(false);
    }
    expect(rulesetOf("compendium-1990").equipment?.has("experimental-double-heat-sink-is")).toBe(true);
  });
});

describe("the designs of issues 12 to 15", () => {
  const idOf = (chassis: string): string => magazineDesignId(MAGAZINE_DESIGNS.find((spec) => spec.chassis === chassis) as MagazineMechSpec | MagazineVehicleSpec);
  const offers = (edition: string, chassis: string): string | undefined => magazineOffer(MAGAZINE_DESIGNS.find((spec) => spec.chassis === chassis) as MagazineMechSpec | MagazineVehicleSpec, edition);
  const mech = (chassis: string, edition: string): MechRecord => magazineDesignOf(idOf(chassis), edition, catalog) as MechRecord;

  it("dates issues 12 and 13 to 1990 and 14 and 15 to 1991, so the 1990 Compendium lists only the first two, and makes a design apocryphal in a book that lacks a part or an item it is built of", () => {
    expect(["12", "13", "14", "15"].map(issueYear)).toEqual([1990, 1990, 1991, 1991]);
    expect([offers("compendium-1990", "Charger-KH"), offers("compendium-1990", "Omega"), offers("rules-of-warfare", "Omega")]).toEqual(["canon", undefined, "canon"]);
    // The boxed sets build standard bipeds only, and list no Thumper at their own level.
    for (const edition of ["third-edition", "fourth-edition"]) {
      expect([edition, offers(edition, "Charger-KH"), offers(edition, "Rhino"), offers(edition, "Templar"), offers(edition, "Huntress")]).toEqual([edition, "canon", "unlimited", "licensed-noncanon", "licensed-noncanon"]);
    }
    // Reinforced structure comes with Maximum Tech's rules, so no older book lends it and only Unlimited reaches it before.
    expect([offers("compendium-1990", "Rhino"), offers("rules-of-warfare", "Rhino"), offers("master-rules-1998", "Rhino")]).toEqual(["unlimited", "unlimited", "canon"]);
    // The unit carries the level, is never OFFICIAL, and the check does not refuse the parts the level reaches.
    for (const [chassis, level] of [["Rhino", "unlimited"], ["Templar", "licensed-noncanon"]] as const) {
      const unit = mech(chassis, "third-edition");
      expect([chassis, unit.rulesLevel, officialState(unit).official]).toEqual([chassis, level, false]);
      expect(runChecks(unit, catalog).filter((finding) => finding.message.includes("may not use it")), chassis).toEqual([]);
    }
    expect(magazineListFor("third-edition").find((design) => design.id === idOf("Rhino"))).toMatchObject({ official: false, apocryphal: true, unlimited: true });
  });

  it("carries the Osprey as the issue 18 reprint corrects it, still cited to its first printing, builds the four-legged Rhino and lays an extralight engine and a gun over two locations without two items in one slot, and lists the 1991 second cockpit seat in no book of 1990", () => {
    const osprey = mech("Osprey", "rules-of-warfare");
    expect(osprey.mounts.filter((one) => one.equipmentId === "jump-jet-is").map((one) => one.location).sort()).toEqual(["LA", "LL", "RA", "RL"]);
    expect(officialState(osprey)).toMatchObject({ official: true, book: "BattleTechnology Issue 12", page: 55 });
    const rhino = mech("Rhino", "master-rules-1998");
    expect([rhino.configuration, rhino.armor.FLL?.front, rhino.armor.LA]).toEqual(["quad", 18, undefined]);
    for (const [chassis, edition] of [["Brawler", "rules-of-warfare"], ["Huntress", "total-warfare"], ["Templar", "rules-of-warfare"], ["Rhino", "total-warfare"]] as const) {
      expect(layout(mech(chassis, edition), catalog.factsOf).conflicts, chassis).toEqual([]);
    }
    expect(mech("Huntress", "total-warfare").mounts.filter((one) => one.equipmentId === "thumper-artillery-is").map((one) => one.location).sort()).toEqual(["LT", "RT"]);
    expect([rulesetOf("compendium-1990").equipment?.has("dual-cockpit-seat-is"), rulesetOf("rules-of-warfare").equipment?.has("dual-cockpit-seat-is")]).toEqual([false, true]);
    expect(rulesetOf("compendium-1990").equipment?.get("ram-plate-is")).toEqual({ level: "standard", book: "BattleTechnology Issue 12", page: 57 });
  });
});

describe("the audit fixes and the left-out items of issues 13 to 15", () => {
  const spec = (chassis: string) => MAGAZINE_DESIGNS.find((one) => one.chassis === chassis) as MagazineMechSpec | MagazineVehicleSpec;
  const designId = (chassis: string): string => magazineDesignId(spec(chassis));

  it("weighs the Behemoth's flamer at the vehicle flamer's half ton, so the design is 78.5 tons, and cites the torpedo rows to Chart 3 on p. 43", () => {
    const behemoth = magazineDesignOf(designId("Behemoth Belfry"), "rules-of-warfare", catalog) as VehicleRecord;
    expect(behemoth.mounts.some((mount) => mount.equipmentId === "vehicle-flamer-is")).toBe(true);
    expect(vehicleTally(behemoth, catalog).total).toBe(78.5);
    expect(rulesetOf("compendium-1990").equipment?.get("srt-2-is")).toMatchObject({ book: "BattleTechnology Issue 12", page: 43 });
  });

  it("carries the Wolfman's printed year and the Devastator's lasers to port and starboard", () => {
    expect(magazineDesignOf("battletechnology-0102-wvr/rfl", "manual-1987", catalog).year).toBe(2986);
    const devastator = magazineDesignOf("battletechnology-0102-dve-5b-mk-iii", "manual-1987", catalog) as VehicleRecord;
    expect(devastator.mounts.filter((mount) => mount.equipmentId === "small-laser-is").map((mount) => mount.location).sort()).toEqual(["l", "r"]);
  });

  it("builds the variants the magazine only describes (three Titans, Guardian, Shadow Hawk-K, Marauder) as Licensed non-canon in every edition that offers them, never OFFICIAL, each saying it is completed", () => {
    const variants = MECHS.filter((one) => one.apocryphal === true);
    expect(variants.map((one) => one.chassis)).toEqual(["Titan", "Titan", "Titan", "Guardian", "Shadow Hawk-K", "Modified Marauder"]);
    for (const one of variants) {
      expect(one.slips?.[0], one.chassis).toContain("not printed in the magazine");
      const editions = [...FASA_1987, ...LATER].filter((edition) => magazineListFor(edition).some((design) => design.id === magazineDesignId(one)));
      expect(editions.length, one.chassis).toBeGreaterThan(0);
      for (const edition of editions) {
        const unit = magazineDesignOf(magazineDesignId(one), edition, catalog) as MechRecord;
        expect([edition, officialState(unit).official, unit.rulesLevel]).toEqual([edition, false, "licensed-noncanon"]);
      }
    }
  });

  it("builds the four Dragonfly configurations as Clan 'Mechs of 40 tons with eight jump jets, free of errors where a book has Clan technology", () => {
    const configs = MECHS.filter((one) => one.chassis === "Dragonfly");
    expect(configs.map((one) => one.model)).toEqual(["Configuration A", "Configuration B", "Configuration C", "Configuration D"]);
    const edition = [...FASA_1987, ...LATER].find((id) => magazineListFor(id).some((design) => design.id === magazineDesignId(configs[0] as MagazineMechSpec) && design.unlimited !== true));
    expect(edition).toBeDefined();
    for (const one of configs) {
      const unit = magazineDesignOf(magazineDesignId(one), edition as string, catalog) as MechRecord;
      expect([unit.techBase, unit.tons, unit.mounts.filter((mount) => mount.equipmentId === "jump-jet-clan").length]).toEqual(["clan", 40, 8]);
      expect(layout(unit, catalog.factsOf).conflicts).toEqual([]);
      expect(runChecks(unit, catalog).filter((finding) => finding.level === "error").map((finding) => finding.check), one.model).toEqual(one.model === "Configuration C" ? ["weight"] : []);
    }
  });

  it("states the Roo Scout's and the Templar's weights as sound print plus the rules' corrections, not as a slip of the sheet, and the Osprey's errata stage", () => {
    for (const chassis of ["Roo Scout", "Templar"]) expect((spec(chassis).slips ?? []).some((slip) => slip.includes("sound as arithmetic")), chassis).toBe(true);
    expect((spec("Osprey").slips ?? []).some((slip) => slip.includes("errata notice")), "Osprey").toBe(true);
  });

  it("lists the chin turret, lobster claws and Icewind from the 1988 books on, each cited to its page, the claws at a fifth of the 'Mech", () => {
    expect([catalog.byId("chin-turret-is")?.cite?.page, catalog.byId("lobster-claws-is")?.cite?.page, catalog.byId("icewind-cooling-is")?.cite?.page]).toEqual([49, 59, 20]);
    expect(catalog.byId("lobster-claws-is")?.tons).toBe("lobster-claws");
    for (const id of ["chin-turret-is", "lobster-claws-is", "icewind-cooling-is"]) expect(rulesetOf("compendium-1990").equipment?.has(id), id).toBe(true);
  });
});
