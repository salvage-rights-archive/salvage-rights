// Support Vehicle files (.blk) of MegaMek and MegaMekLab, read and written. The units here are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromSvBlk, toSvBlk } from "./blk";
import { itemFacts, newSvRecord, withDefaults } from "./sv";
import type { SupportVehicleRecord } from "./sv";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const file = (...blocks: string[]) => `#a made-up unit\n${blocks.join("\n\n")}\n`;

function read(text: string) {
  let n = 0;
  return fromSvBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => `id-${String((n += 1))}`);
}
function recordOf(text: string): { record: SupportVehicleRecord; notes: string[] } {
  const made = read(text);
  if (!made.ok) throw new Error(made.message);
  return made;
}
/** The mounts as short words: row or name, place, amount, count and marks. */
const mounts = (r: SupportVehicleRecord) =>
  r.mounts.map((m) => `${m.equipmentId ?? `?${m.name}`}@${m.location}${m.amount === undefined ? "" : ` x${String(m.amount)}`}${m.qty === undefined ? "" : ` n${String(m.qty)}`}${m.pintle ? " pintle" : ""}${m.sponson ? " sponson" : ""}${m.pod ? " pod" : ""}`);

const HAULER = file(
  block("UnitType", "SupportTank"),
  block("Name", "Testbed Hauler"),
  block("Model", "TH-1"),
  block("year", 2900),
  block("type", "IS Level 2"),
  block("motion_type", "Wheeled"),
  block("transporters", "standardseats:4.0:0:-1::-1:0", "cargobay:3.5:1:1::-1:0", "troopspace:2.0"),
  block("cruiseMP", 4),
  block("engine_type", 1),
  block("fuelType", "ALCOHOL"),
  block("armor_type", 45),
  block("armor_tech_rating", 2),
  block("armor_tech_level", 1),
  block("armor", 10, 8, 8, 6, 5),
  block("Body Equipment", "ISOffRoadChassis", "Armored Chassis", "Basic Fire Control", "IS Ammo MG - Full", "IS Ammo MG - Full", "Communications Equipment:SIZE:2.0", "PintleTurret Mystery Part"),
  block("Front Equipment"),
  block("Right Equipment", "PintleTurret", "Machine Gun (PT)"),
  block("Left Equipment"),
  block("Rear Equipment"),
  block("Turret Equipment", "ISMediumLaser"),
  block("barrating", 4),
  block("structural_tech_rating", 3),
  block("engine_tech_rating", 4),
  block("tonnage", "20.0"),
  block("fuel", "1.5"),
  block("quirks", "rugged_1"),
);

describe("reading a Support Vehicle file", () => {
  it("reads the chassis, equipment, quarters and bays of a Support Vehicle file", () => {
    {
      // reads the chassis, engine, armor and fire control
      const { record } = recordOf(HAULER);
      expect(record.name).toEqual({ chassis: "Testbed Hauler", model: "TH-1" });
      expect(record).toMatchObject({ motive: "wheeled", tons: 20, cruise: 4, year: 2900, techBase: "inner-sphere", rulesLevel: "standard", turret: true, fireControl: "basic", fuelTons: 1.5 });
      expect(record.structure).toEqual({ rating: "D", mods: ["off-road", "armored"] });
      expect(record.engine).toEqual({ type: "ice", rating: "E", alternateFuel: true });
      expect(record.armor).toEqual({ bar: 4, rating: "C", points: { f: 10, r: 8, l: 8, b: 6, t: 5 } });
      expect(record.quirks).toEqual([{ id: "rugged_1" }]);
    }
    {
      // reads equipment with its marks, ammunition of one kind as one bin, and the transporters
      const { record } = recordOf(HAULER);
      expect(mounts(record)).toEqual([
        "ammo-machine-gun-is@body x2",
        "communications-equipment-is@body x2",
        "?PintleTurret Mystery Part@body",
        "machine-gun-is@r pintle",
        "medium-laser-is@t",
        "seating-standard-is@body n4",
        "cargo-standard-is@body x3.5",
        "compartment-infantry-is@body x2",
      ]);
      expect(record.heatSinks.count).toBe(3);
    }
    {
      // reads quarters and bays by their count, and keeps a transporter we have no item for
      const { record, notes } = recordOf(
        HAULER.replace("standardseats:4.0:0:-1::-1:0", "2ndclassquarters:14.0:2\ninfantrybay:2.0:1:2:Jump:-1:0\nlightvehiclebay:1.0:1:3::-1:0:omni\nrefrigeratedcargobay:5.0:1:4::-1:0\nLiquidCargoBay:9.1:1:5::-1:0"),
      );
      expect(mounts(record).slice(5)).toEqual([
        "quarters-second-class-is@body n2",
        "bay-infantry-jump-is@body n2",
        "bay-vehicle-light-is@body n1 pod",
        "cargo-refrigerated-is@body x5.747",
        "cargo-liquid-is@body x10",
        "cargo-standard-is@body x3.5",
        "compartment-infantry-is@body x2",
      ]);
      expect(notes.join(" ")).not.toContain("refrigeratedcargobay");
    }
  });

  it("keeps pintle mounts, small bays and cargo lines as they are", () => {
    {
      // counts quarters by their tons where the file's count is 0, as MegaMek does; a weight that is not whole quarters is kept as it is
      const { record, notes } = recordOf(HAULER.replace("standardseats:4.0:0:-1::-1:0", "1stclassquarters:30.0:0:-1::-1:0:omni\ncrewquarters:21.0:0:-1::-1:0\nsteeragequarters:7.0:0:-1::-1:0"));
      expect(mounts(record).slice(5, 8)).toEqual(["quarters-first-class-is@body n3 pod", "quarters-second-class-is@body n3", "?steeragequarters@body x7"]);
      expect(notes.join(" ")).toContain("steeragequarters");
      expect(recordOf(toSvBlk(record, catalog).text).record).toEqual(record);
    }
    {
      // keeps an empty pintle mount, which weighs nothing, and writes it back with no warning
      const { record, notes } = recordOf(HAULER.replace("<Front Equipment>\n</Front Equipment>", "<Front Equipment>\nPintleTurret\n</Front Equipment>"));
      expect(mounts(record)).toContain("?PintleTurret@f");
      expect(notes.join(" ")).toContain("an empty pintle mount in the front");
      expect(notes.join(" ")).not.toMatch(/Not in our equipment table:[^.]*PintleTurret(?=[,.])/);
      const out = toSvBlk(record, catalog);
      expect(out.text).toContain("<Front Equipment>\nPintleTurret\n</Front Equipment>");
      expect(out.warnings.join(" ")).not.toMatch(/PintleTurret(?=[,.])/);
    }
    {
      // keeps a small cargo bay's own weight, and does not take a fraction for a count of seats
      const { record, notes } = recordOf(HAULER.replace("standardseats:4.0:0:-1::-1:0", "standardseats:0.45:0:-1::-1:0").replace("cargobay:3.5:", "cargobay:0.04:"));
      expect(mounts(record).slice(5)).toEqual(["?standardseats@body x0.45", "cargo-standard-is@body x0.04", "compartment-infantry-is@body x2"]);
      expect(notes.join(" ")).toContain("standardseats");
      expect(recordOf(toSvBlk(record, catalog).text).record).toEqual(record);
    }
    {
      // keeps a nine-kilogram bay, and a cargo line among the equipment where it was
      const { record } = recordOf(HAULER.replace("cargobay:3.5:", "cargobay:0.009:").replace("<Rear Equipment>\n", "<Rear Equipment>\nCargo:SIZE:5.0\n"));
      expect(mounts(record)).toContain("cargo-standard-is@b x5");
      expect(mounts(record)).toContain("cargo-standard-is@body x0.009");
      const text = toSvBlk(record, catalog).text;
      expect(text).toContain("<Rear Equipment>\nCargo:SIZE:5.0\n</Rear Equipment>");
      expect(recordOf(text).record).toEqual(record);
    }
  });

  it("reads Large units, submarines, VTOLs, barrier ratings, rail units and fixed-wing units", () => {
    {
      // reads a Large unit's six facings and its sponson weapons
      const { record } = recordOf(
        file(
          block("UnitType", "LargeSupportTank"),
          block("Name", "Testbed Crawler"),
          block("Model", ""),
          block("year", 3050),
          block("type", "IS Level 3"),
          block("motion_type", "Tracked"),
          block("cruiseMP", 2),
          block("engine_type", 0),
          block("armor_type", 49),
          block("armor", 20, 18, 17, 16, 15, 14),
          block("Front Right Equipment", "Machine Gun (ST)"),
          block("barrating", 8),
          block("structural_tech_rating", 4),
          block("tonnage", "120.0"),
          block("fuel", "0.0"),
        ),
      );
      expect(record.armor.points).toEqual({ f: 20, fr: 18, fl: 17, br: 16, bl: 15, b: 14 });
      expect(record.armor.rating).toBe("E");
      expect(record.engine).toEqual({ type: "fusion", rating: "E" });
      expect(record.turret).toBe(false);
      expect(mounts(record)).toEqual(["machine-gun-is@fr sponson"]);
    }
    {
      // reads a submarine as a naval unit with the submersible chassis, and a VTOL's rotor
      const sub = recordOf(HAULER.replace("Wheeled", "Submarine").replace("ISOffRoadChassis\n", "")).record;
      expect(sub.motive).toBe("naval");
      expect(sub.structure.mods).toEqual(["armored", "submersible"]);
      const vtol = recordOf(HAULER.replace("SupportTank", "SupportVTOL").replace("Wheeled", "VTOL").replace("10\n8\n8\n6\n5", "10\n8\n8\n6\n2").replace("<Turret Equipment>\nISMediumLaser\n</Turret Equipment>", "")).record;
      expect(vtol.armor.points).toEqual({ f: 10, r: 8, l: 8, b: 6, rot: 2 });
      expect(vtol.turret).toBe(false);
    }
    {
      // says so where the file names no barrier rating
      const { record, notes } = recordOf(HAULER.replace("<barrating>\n4\n</barrating>", "").replace("<armor_type>\n45", "<armor_type>\n0"));
      expect(record.armor.bar).toBe(0);
      expect(notes.join(" ")).toContain("barrier rating");
    }
    {
      // reads a rail unit (./rail-blk.test.ts) and refuses a unit that is not a Support Vehicle
      expect(read(HAULER.replace("Wheeled", "Rail"))).toMatchObject({ ok: true, record: { motive: "rail" } });
      expect(read(HAULER.replace("SupportTank", "Tank"))).toMatchObject({ ok: false });
    }
    {
      // reads Safe Thrust, the wings, the fuel points and what an Omni unit has
      const { record } = recordOf(PLANE);
      expect(record).toMatchObject({ motive: "fixed-wing", cruise: 4, turret: false, fireControl: "advanced", omniBase: { fireControlTons: 5.5 }, listedFuelPoints: 369 });
      expect(record.armor.points).toEqual({ f: 21, r: 20, l: 19, b: 18 });
      expect(record.structure.mods).toEqual(["omni", "prop"]);
      expect(mounts(record)).toEqual(["medium-laser-is@f pod"]);
      // A propeller unit with a fusion engine burns no fuel; the same unit without the propeller does.
      expect(record.fuelTons).toBe(0);
      const jet = recordOf(PLANE.replace("PropChassisMod\n", "")).record;
      expect(jet.fuelTons).toBeGreaterThan(0);
      expect(toSvBlk(jet, catalog).text).toContain("<fuel>\n369\n</fuel>");
    }
  });

});

const PLANE = file(
  block("UnitType", "FixedWingSupport"),
  block("Name", "Testbed Courier"),
  block("Model", "B"),
  block("year", 3070),
  block("type", "IS Level 3"),
  block("motion_type", "Aerodyne"),
  block("SafeThrust", 4),
  block("heatsinks", 0),
  block("fuel", 369),
  block("engine_type", 0),
  block("armor_type", 51),
  block("armor_tech_rating", 4),
  block("omni", 1),
  block("armor", 21, 20, 19, 18),
  block("Nose Equipment", "ISMediumLaser:OMNI"),
  block("Body Equipment", "OmniChassisMod", "Advanced Fire Control", "PropChassisMod"),
  block("barrating", 10),
  block("structural_tech_rating", 4),
  block("engine_tech_rating", 4),
  block("tonnage", "50.0"),
  block("baseChassisFireConWeight", "5.5"),
);

describe("writing a Support Vehicle file", () => {
  it("writes a Support Vehicle file", () => {
    {
      // writes what it reads
      for (const text of [HAULER, PLANE, HAULER.replace("Wheeled", "Submarine").replace("ISOffRoadChassis\n", ""), HAULER.replace("standardseats:4.0:0:-1::-1:0", "2ndclassquarters:14.0:2\ninfantrybay:2.0:1:2:Jump:-1:0\nrefrigeratedcargobay:5.0:1:4::-1:0\nLiquidCargoBay:9.1:1:5::-1:0")]) {
        const first = recordOf(text).record;
        expect(recordOf(toSvBlk(first, catalog).text).record).toEqual(first);
      }
    }
    {
      // writes a unit made here, and says what the file cannot hold
      const record = newSvRecord({ id: "one", chassis: "Testbed Barge", model: "N-1", motive: "naval", tons: 40, year: 3000 });
      record.structure.mods = ["hydrofoil"];
      record.extraCrew = 2;
      record.heatSinks.count = 4;
      const written = toSvBlk(record, catalog);
      expect(written.fileName).toBe("Testbed Barge N-1.blk");
      expect(written.text).toContain("<UnitType>\nSupportTank\n</UnitType>");
      expect(written.text).toContain("<motion_type>\nHydrofoil\n</motion_type>");
      expect(written.warnings.join(" ")).toMatch(/extra crew/i);
      expect(written.warnings.join(" ")).toMatch(/heat sinks/i);
      expect(recordOf(written.text).record).toMatchObject({ motive: "naval", tons: 40, structure: { mods: ["hydrofoil"] } });
    }
  });

});

describe("a weapon quirk in a Support Vehicle file", () => {
  const armed = (...quirks: string[]) =>
    file(
      block("UnitType", "SupportTank"),
      block("Name", "Testbed Guard"),
      block("year", 2900),
      block("type", "IS Level 2"),
      block("motion_type", "Wheeled"),
      block("cruiseMP", 4),
      block("tonnage", "20.0"),
      block("Front Equipment", "ISMediumLaser", "Machine Gun (ST)", "Machine Gun"),
      block("weaponQuirks", ...quirks),
    );
  const read = (...quirks: string[]) => {
    const made = recordOf(armed(...quirks));
    return { quirks: made.record.mounts.map((m) => m.quirks?.join(",") ?? ""), notes: made.notes.filter((n) => /quirk/i.test(n)) };
  };

  it("places a weapon quirk in a Support Vehicle file", () => {
    {
      // goes to the slot it names when that line is the weapon, marks and case aside
      expect(read("accurate:FR:2:machine gun")).toEqual({ quirks: ["", "", "accurate"], notes: [] });
      expect(read("accurate:FR:1:Machine Gun")).toEqual({ quirks: ["", "accurate", ""], notes: [] });
    }
    {
      // goes to the first weapon of that name, with a note, when the slot holds another
      expect(read("accurate:FR:0:Machine Gun")).toEqual({
        quirks: ["", "accurate", ""],
        notes: ["A weapon quirk (accurate) names Machine Gun in FR slot 0, but that slot does not hold it; it went to the first Machine Gun in FR. Check it."],
      });
    }
    {
      // is left out, with a note, when the location has no such weapon
      expect(read("accurate:FR:0:ISLargeLaser")).toEqual({
        quirks: ["", "", ""],
        notes: ["A weapon quirk (accurate) names ISLargeLaser in FR slot 0, where the file has no such weapon; it is left out."],
      });
    }
  });

});

describe("what a download must not change", () => {
  const again = (record: SupportVehicleRecord) => {
    const written = toSvBlk(record, catalog);
    return { ...written, record: recordOf(written.text).record };
  };
  const NO_BAR = HAULER.replace("<barrating>\n4\n</barrating>", "").replace("<armor_type>\n45", "<armor_type>\n0");

  it("keeps armor, MASH, searchlights and barrier ratings through a download", () => {
    {
      // keeps standard military armor, which has no barrier rating, and writes it back
      const { record, notes } = recordOf(NO_BAR);
      expect(record.armor).toMatchObject({ bar: 0, fileType: 0 });
      expect(notes.join(" ")).toMatch(/standard military armor.*Support Vehicles have no rule/i);
      const back = again(record);
      expect(back.text).toContain("<armor_type>\n0\n</armor_type>");
      expect(back.text).not.toContain("<barrating>");
      expect(back.record).toEqual(record);
      expect(back.warnings.join(" ")).not.toMatch(/barrier rating/i);
    }
    {
      // warns about a barrier rating a file cannot hold
      for (const bar of [0, 1, 11]) {
        const record = recordOf(HAULER).record;
        record.armor.bar = bar;
        expect(toSvBlk(record, catalog).warnings.join(" ")).toMatch(new RegExp(`barrier rating of ${String(bar)}.*standard military armor`, "i"));
      }
      expect(toSvBlk(recordOf(HAULER).record, catalog).warnings.join(" ")).not.toMatch(/barrier rating/i);
    }
    {
      // splits a MASH of several theaters into the core unit and the added theaters, and joins them again
      const { record } = recordOf(HAULER.replace("Communications Equipment:SIZE:2.0", "MASH Equipment:SIZE:3.0\nMASH Equipment:SIZE:1.0"));
      expect(mounts(record).filter((m) => m.startsWith("mash"))).toEqual(["mash-core-unit-is@body", "mash-added-theater-is@body n2", "mash-core-unit-is@body"]);
      const facts = record.mounts.filter((m) => m.equipmentId?.startsWith("mash")).map((m) => itemFacts(m, record, catalog));
      expect(facts.reduce((sum, f) => sum + (f.tons ?? 0) * f.qty, 0)).toBe(3.5 + 2 + 3.5);
      // The whole MASH is one item of equipment space (TechManual p. 228).
      expect(facts.map((f) => f.slots)).toEqual([1, 0, 1]);
      const back = again(record);
      expect(back.text).toContain("MASH Equipment:SIZE:3.0\nMASH Equipment:SIZE:1.0");
      expect(back.text).not.toMatch(/Added Theater/);
      expect(back.record).toEqual(record);
    }
    {
      // reads a hand-held searchlight as its own 5 kg item
      const { record } = recordOf(HAULER.replace("Communications Equipment:SIZE:2.0", "HHSearchlight"));
      const light = record.mounts.find((m) => m.equipmentId === "searchlight-handheld-is");
      expect(light && itemFacts(light, record, catalog)).toMatchObject({ tons: 0.005, slots: 0 });
      const back = again(record);
      expect(back.text).toContain("\nHHSearchlight\n");
      expect(back.record).toEqual(record);
    }
  });

  it("keeps cargo, quarters, chassis bases, Tech Ratings and wrong-kind facts through a download", () => {
    {
      // writes a cargo bay made here as a bay line with a door, and a standard hold as the Cargo item
      const record = newSvRecord({ id: "one", chassis: "Testbed Tanker", model: "T-1", motive: "wheeled", tons: 40, year: 3000 });
      const hold = (id: string, name: string, amount: number) => ({ id, equipmentId: `${id}-is`, name, location: "body", amount });
      record.mounts = [hold("cargo-insulated", "Cargo, Insulated", 2), hold("cargo-liquid", "Cargo, Liquid", 3), hold("cargo-standard", "Cargo, Standard", 4), hold("cargo-refrigerated", "Cargo, Refrigerated", 2), hold("cargo-livestock", "Cargo, Livestock", 2)];
      const back = again(record);
      expect(back.text).toContain("insulatedcargobay:1.74:1:1::-1:0");
      expect(back.text).toContain("liquidcargobay:2.73:1:2::-1:0");
      expect(back.text).toContain("refrigeratedcargobay:1.74:1:3::-1:0");
      expect(back.text).toContain("livestockcargobay:1.66:1:4::-1:0");
      expect(back.text).toContain("\nCargo:SIZE:4.0\n");
      expect(mounts(back.record).sort()).toEqual(["cargo-insulated-is@body x2", "cargo-liquid-is@body x3", "cargo-livestock-is@body x2", "cargo-refrigerated-is@body x2", "cargo-standard-is@body x4"]);
    }
    {
      // keeps a liquid cargo that the file lists among the equipment where it was
      const { record } = recordOf(HAULER.replace("Communications Equipment:SIZE:2.0", "Liquid Storage:SIZE:2.0"));
      const back = again(record);
      expect(back.text).toContain("\nLiquid Storage:SIZE:2.0\n");
      expect(back.record).toEqual(record);
    }
    {
      // keeps crew quarters as crew quarters
      const { record } = recordOf(HAULER.replace("standardseats:4.0:0:-1::-1:0", "crewquarters:14.0:2\n2ndclassquarters:7.0:1"));
      const back = again(record);
      expect(back.text).toContain("crewquarters:14.0:2");
      expect(back.text).toContain("2ndclassquarters:7.0:1");
      expect(back.record).toEqual(record);
    }
    {
      // keeps the chassis base of a mixed unit and the word for its fuel
      const { record } = recordOf(HAULER.replace("IS Level 2", "Mixed (Clan Chassis) Advanced").replace("ALCOHOL", "NATURAL_GAS"));
      const back = again(record);
      expect(back.text).toContain("Mixed (Clan Chassis) Advanced");
      expect(back.text).toContain("<fuelType>\nNATURAL_GAS\n</fuelType>");
      expect(back.record).toEqual(record);
      record.engine.alternateFuel = false;
      expect(toSvBlk(record, catalog).text).toContain("<fuelType>\nPETROCHEMICALS\n</fuelType>");
    }
    {
      // warns about a Tech Rating a file has no code for
      const record = recordOf(HAULER).record;
      record.armor.rating = "X";
      expect(toSvBlk(record, catalog).warnings.join(" ")).toMatch(/Tech Rating "X" of the armor/);
    }
    {
      // drops stored facts of the wrong kind, so that a download still works
      const stored = { ...recordOf(PLANE).record, quirks: "rugged_1", omniBase: "5", listedFuelPoints: "369" };
      const record = withDefaults(stored)!;
      expect(record.quirks).toBeUndefined();
      expect(record.omniBase).toBeUndefined();
      expect(record.listedFuelPoints).toBeUndefined();
      expect(() => toSvBlk(record, catalog)).not.toThrow();
      expect(withDefaults({ ...stored, omniBase: { fireControlTons: 5.5, pintleTons: "x" }, listedFuelPoints: 369 })).toMatchObject({ omniBase: { fireControlTons: 5.5 }, listedFuelPoints: 369 });
    }
  });

});
