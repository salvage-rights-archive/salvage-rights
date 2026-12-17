// Pleiades Mechworks' designs (r/NormalBattletech, CC BY-NC 4.0): the two current Classic editions offer them as Fan-made
// ready-made units, at the printed figures, with a slip wherever a sheet does not add up.
import { beforeAll, describe, expect, it } from "vitest";
import { PLEIADES_DESIGNS, offersPleiadesDesigns, pleiadesChassisId, pleiadesDesignId, pleiadesListFor, pleiadesSpecOf } from "../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../data/pleiades-designs";
import { PLEIADES_SUITS } from "../data/pleiades-suits";
import { battleValue as suitValue } from "./battlearmor/bv";
import { checkBa, officialState as suitOfficialState } from "./battlearmor/checks";
import { build } from "./battlearmor/construct";
import { battleValue } from "./bv";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { officialState } from "./official";
import { totalHeatSinks } from "./mech";
import { unitCost } from "./cost";
import { podSpace, resolveAll, resolveBase } from "./omni";
import { pleiadesDesignOf, pleiadesOmniOf } from "./pleiades-designs";
import { pleiadesSuitOf } from "./pleiades-suits";
import { pleiadesBuilder, readyMadeBuilder } from "./ready-made";
import { vehicleBv } from "./vehicle/bv";
import { checkVehicle, vehicleOfficialState } from "./vehicle/checks";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const EDITIONS = ["total-warfare", "bcr-tm"];
const MECHS = PLEIADES_DESIGNS.filter((spec): spec is PleiadesMechSpec => spec.family === "mech");
const VEHICLES = PLEIADES_DESIGNS.filter((spec): spec is PleiadesVehicleSpec => spec.family === "vehicle");
const armorSum = (spec: PleiadesMechSpec): number =>
  Object.values(spec.armor).reduce<number>((sum, plate) => sum + (typeof plate === "number" ? plate : plate.front + (plate.rear ?? 0)), 0);

describe("where Pleiades Mechworks' designs are offered", () => {
  it("offers all forty-eight, the OmniMech's two configurations as one unit, to the two current Classic editions and none to any other", () => {
    expect(PLEIADES_DESIGNS).toHaveLength(48);
    expect([MECHS.length, VEHICLES.length]).toEqual([41, 7]);
    expect(new Set([...PLEIADES_DESIGNS, ...PLEIADES_SUITS].map(pleiadesDesignId)).size).toBe(50);
    for (const edition of EDITIONS) {
      expect(pleiadesListFor(edition), edition).toHaveLength(47);
      expect(pleiadesBuilder(edition), edition).toBeDefined();
    }
    for (const edition of ["master-rules-revised", "master-rules-1998", "fourth-edition", "battledroids", "gothic"]) {
      expect(pleiadesListFor(edition), edition).toHaveLength(0);
      expect(pleiadesBuilder(edition), edition).toBeUndefined();
    }
    expect(offersPleiadesDesigns("total-warfare")).toBe(true);
    expect(readyMadeBuilder("total-warfare")).toBeUndefined();
  });

  it("lists each design under its post at page 1, never OFFICIAL, with its year and price", () => {
    for (const design of pleiadesListFor("total-warfare")) {
      expect([design.official, design.sheet, (design.book ?? "").length > 0]).toEqual([false, 1, true]);
      const spec = pleiadesSpecOf(design.id);
      const omni = spec?.family === "mech" && spec.omni === true;
      expect([design.name, design.family, design.year, design.cost]).toEqual([omni ? spec.chassis : spec?.name, omni ? "omni" : spec?.family, spec?.year, spec?.cost]);
    }
    expect(pleiadesListFor("bcr-tm").map((design) => design.name)).toEqual(pleiadesListFor("total-warfare").map((design) => design.name));
  });
});

describe("the designs as units", () => {
  it("builds every design under both editions at Fan-made level, never OFFICIAL, with the post as its source", () => {
    for (const edition of EDITIONS) {
      for (const design of pleiadesListFor(edition)) {
        const unit = pleiadesDesignOf(design.id, edition, catalog);
        expect([edition, design.id, unit.editionId, unit.rulesLevel]).toEqual([edition, design.id, edition, "fan-made"]);
        if (!("motive" in unit)) expect(unit.source?.kind === "book" ? unit.source.cite : undefined, design.id).toEqual({ book: design.book, page: 1 });
        const state = "motive" in unit ? vehicleOfficialState(unit) : officialState(unit);
        expect([edition, design.id, state.official]).toEqual([edition, design.id, false]);
      }
    }
  });

  it("keeps the printed figures: tons, engine, heat sinks, armor and mounts", () => {
    for (const edition of EDITIONS) {
      for (const spec of PLEIADES_DESIGNS) {
        const unit = pleiadesDesignOf(pleiadesDesignId(spec), edition, catalog);
        if (spec.family === "mech") {
          const mech = unit as MechRecord;
          expect([spec.name, mech.tons, mech.chassis.engine.rating]).toEqual([spec.name, spec.tons, spec.engine]);
          expect([spec.name, totalHeatSinks(mech.chassis.heatSinks)]).toEqual([spec.name, spec.heatSinks]);
          const points = Object.values(mech.armor).reduce((sum, plate) => sum + (plate?.front ?? 0) + (plate?.rear ?? 0), 0);
          expect([spec.name, points, spec.armorFactor]).toEqual([spec.name, armorSum(spec), spec.armorFactor]);
          const mounts = mech.mounts.filter((mount) => mount.part === undefined && !/^(double-)?heat-sink-|^jump-jet-/.test(mount.equipmentId ?? "")).map((mount) => mount.equipmentId).sort();
          const printed = spec.mounts.flatMap(([id, , count = 1]) => Array.from({ length: count }, () => id)).sort();
          expect([spec.name, mounts]).toEqual([spec.name, printed]);
        } else {
          const vehicle = unit as VehicleRecord;
          const points = Object.values(vehicle.armor.points).reduce((sum, n) => sum + (n ?? 0), 0);
          expect([spec.name, vehicle.tons, vehicle.cruise, points, vehicle.armor.tons]).toEqual([spec.name, spec.tons, spec.cruise, Object.values(spec.armor).reduce((sum, n) => sum + n, 0), spec.armorTons]);
          expect([spec.name, vehicle.mounts.map((mount) => mount.equipmentId).sort()]).toEqual([spec.name, spec.mounts.map(([id]) => id).sort()]);
        }
      }
    }
  });

  it("flags nothing but what a slip says: the print is kept and the slip names it", () => {
    const flagged: string[] = [];
    const missing: string[] = [];
    const flaggedDesigns = new Set<string>();
    for (const edition of EDITIONS) {
      for (const design of pleiadesListFor(edition)) {
        const unit = pleiadesDesignOf(design.id, edition, catalog);
        const found = ("motive" in unit ? checkVehicle(unit, catalog) : runChecks(unit, catalog)).filter((finding) => finding.level !== "note");
        for (const finding of found) flagged.push(`${edition} ${design.name} ${finding.check}: ${finding.message}`);
        if (found.length > 0) flaggedDesigns.add(`${edition} ${design.name}`);
        if (found.length > 0 && (design.slips?.length ?? 0) === 0) missing.push(`${edition} ${design.name}`);
      }
    }
    expect([...flaggedDesigns].sort()).toEqual([
      "bcr-tm Blackjack BJ-3XP \"Sandy\"", "bcr-tm Glassfish GFH", "bcr-tm Lugger Repair VTOL", "bcr-tm Piranha IIC", "bcr-tm Thagomizer THA-G",
      "total-warfare Blackjack BJ-3XP \"Sandy\"", "total-warfare Glassfish GFH", "total-warfare Lugger Repair VTOL", "total-warfare Piranha IIC", "total-warfare Thagomizer THA-G",
    ]);
    // The sheet's own slot layout is kept: no mount shares a cell.
    expect(flagged.filter((line) => line.includes("slots:"))).toEqual([]);
    for (const line of flagged.filter((one) => one.includes("Glassfish GFH"))) expect(line).toContain("unused");
    for (const line of flagged.filter((one) => one.includes("Lugger Repair VTOL"))) expect(line).toContain("armor");
    for (const line of flagged.filter((one) => one.includes("Piranha IIC"))) expect(line).toContain("Clan CASE");
    for (const line of flagged.filter((one) => one.includes("Blackjack"))) expect(line).toContain("10 heat sinks are placed and the engine can hold 10");
    for (const line of flagged.filter((one) => one.includes("THA-G"))) expect(line).toContain("70.5 tons");
    expect(missing).toEqual([]);
  });

  it("works out the Battle Value the sheets print, which shows that the figures were read right", () => {
    // The book prices no special Narc pod (Linnorn) or torpedo (Merman). The sheets of the Merman and both Thagomizers count the hatchet without the double
    // damage of Triple Strength Myomer; mordel.net's own 'Mechs (the Scarabus SCB-9T, 949) and MegaMek count it doubled, as we do.
    const off = MECHS.filter((spec) => battleValue(pleiadesDesignOf(pleiadesDesignId(spec), "total-warfare", catalog) as MechRecord, catalog).baseBv !== spec.bv).map((spec) => spec.name);
    expect(off.sort()).toEqual(["Linnorn LNN-2", "Merman MMN-1", "Thagomizer 2", "Thagomizer 2.5"]);
    for (const [name, printed] of [["Thagomizer 2", 1426], ["Thagomizer 2.5", 832]] as const) {
      const spec = MECHS.find((one) => one.name === name);
      if (spec === undefined) throw new Error(name);
      const { defensive, offensive } = battleValue(pleiadesDesignOf(pleiadesDesignId(spec), "total-warfare", catalog) as MechRecord, catalog);
      // The hatchet is the only offensive item: half of it back off gives the sheet's figure.
      expect([name, spec.bv, Math.round(defensive.rating + (offensive.weaponRating - offensive.equipment / 2) * offensive.speedFactor)]).toEqual([name, printed, printed]);
    }
  });

  it("works out the vehicles' printed Battle Values but for the WiGE's +1 and the Lugger's industrial armor", () => {
    const off = VEHICLES.flatMap((spec) => {
      const ours = vehicleBv(pleiadesDesignOf(pleiadesDesignId(spec), "total-warfare", catalog) as VehicleRecord, catalog).total;
      return ours === spec.bv ? [] : [[spec.name, spec.bv, ours]];
    });
    // Both Darts come to the printed figure exactly without the +1 for an airborne target. mordel.net's own WiGEs (the Hiryo, 687) and MegaMek count it, as we do.
    expect(off).toEqual([["Dart SCT", 167, 177], ["Dart SCT-I", 125, 132], ["Lugger Repair VTOL", 90, 112]]);
  });

  it("puts every part of a design in a slot, where its sheet prints them all", () => {
    for (const spec of MECHS.filter((one) => one.sinksAt !== undefined)) {
      const mech = pleiadesDesignOf(pleiadesDesignId(spec), "total-warfare", catalog) as MechRecord;
      expect([spec.name, mech.mounts.filter((mount) => mount.location === null).map((mount) => mount.equipmentId)]).toEqual([spec.name, []]);
      const at = (part: string) => mech.mounts.filter((mount) => mount.part === part).map((mount) => String(mount.location)).sort();
      const printed = (places: PleiadesMechSpec["sinksAt"]) => (places ?? []).flatMap(([location, count]) => Array.from({ length: count }, () => location)).sort();
      if (spec.structureAt !== undefined) expect([spec.name, at("structure")]).toEqual([spec.name, printed(spec.structureAt)]);
      if (spec.armorAt !== undefined) expect([spec.name, at("armor")]).toEqual([spec.name, printed(spec.armorAt)]);
      expect([spec.name, (spec.jetsAt ?? []).reduce((sum, [, count]) => sum + count, 0)]).toEqual([spec.name, spec.jump]);
    }
  });

  it("builds the Piranha IIC as an OmniMech: one base, and the Prime and the L as its pods", () => {
    for (const edition of EDITIONS) {
      const chassis = pleiadesOmniOf("pleiades-piranha-iic", edition, catalog)?.chassis;
      if (chassis === undefined) throw new Error("no chassis");
      expect([chassis.id, chassis.primaryId, chassis.configurations.map((one) => [one.id, one.code])]).toEqual(["pleiades-piranha-iic", "prime", [["prime", "Prime"], ["l", "L"]]]);
      // The base holds the frame and armor slots alone, and leaves room for pods.
      const base = resolveBase(chassis);
      expect(base.mounts.every((mount) => mount.part !== undefined)).toBe(true);
      expect(runChecks(base, catalog).filter((finding) => finding.level === "error")).toEqual([]);
      expect(podSpace(chassis, catalog).tons).toBeGreaterThan(0);
      for (const record of resolveAll(chassis)) {
        const spec = MECHS.find((one) => one.chassis === record.name.chassis && one.model === record.name.model);
        expect([record.unitType, spec?.omni, battleValue(record, catalog).baseBv, Math.round(unitCost(record, catalog).total ?? 0)]).toEqual(["omnimech", true, spec?.bv, spec?.cost]);
        expect(new Set(record.mounts.map((mount) => mount.id)).size).toBe(record.mounts.length);
        const errors = runChecks(record, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.message);
        if (record.name.model === "L") expect(errors).toEqual([]);
        else for (const message of errors) expect(message).toContain("CASE");
      }
      // A configuration's own id opens the same chassis at that configuration.
      expect(pleiadesOmniOf("pleiades-piranha-iic-l", edition, catalog)).toEqual({ chassis, configurationId: "l" });
      expect(pleiadesOmniOf("pleiades-thagomizer-2", edition, catalog)).toBeUndefined();
    }
    expect(PLEIADES_DESIGNS.some((spec) => spec.family === "mech" && pleiadesDesignId(spec) === pleiadesChassisId({ chassis: "Piranha IIC" }))).toBe(false);
  });

  it("builds the two suits at the sheet's figures: exactly the 400 kg a PA(L) may weigh, and no finding but the first one's date", () => {
    for (const edition of EDITIONS) {
      for (const spec of PLEIADES_SUITS) {
        const suit = pleiadesSuitOf(pleiadesDesignId(spec), edition, catalog);
        expect([spec.name, suit.rulesLevel, suitOfficialState(suit).official, build(suit, catalog).totalKg]).toEqual([spec.name, "fan-made", false, 400]);
        // The sheets print 63 and 84 for the squad, more than the TechManual formula gives; the design's note says so.
        expect([spec.name, suitValue(suit, catalog).total, spec.bv.squad]).toEqual(spec.motive.kind === "vtol" ? ["VTOL Hardsuit", 63, 84] : ["Hardsuit", 55, 63]);
        const findings = checkBa(suit, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.message);
        expect([spec.name, findings]).toEqual([spec.name, spec.mixed === true ? [] : ["Standard armor is not available in 2766. Prototype 3050, production 3054."]]);
      }
    }
  });

  it("adds each armor factor up as printed", () => {
    const off = MECHS.filter((spec) => armorSum(spec) !== spec.armorFactor).map((spec) => spec.name);
    expect(off).toEqual([]);
  });
});
