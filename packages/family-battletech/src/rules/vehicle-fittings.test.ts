// The fittings Support Vehicle and combat vehicle files name beside their weapons (TechManual pp. 216-217, 239, 245, 247, 292-293, 344) and the
// infantry weapons, TAG and armor kit the catalog did not hold (A Time of War p. 275, A Time of War Companion pp. 174-176 and 195, Handbook: House
// Liao pp. 146-147, TO:AUE p. 153, IO:AE pp. 31, 47, 51-52). The units here are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { INFANTRY_WEAPON_BV } from "../data/infantry-bv";
import { armorKitOf } from "../data/infantry-tables";
import { loadCatalog, mountableOn } from "./catalog";
import type { Catalog } from "./catalog";
import { priceOf } from "./cost";
import { CARGO_BAYS } from "./megamek/blocks";
import { megamekName, megamekRow } from "./megamek/names";
import { TANK_BLK } from "./mordel-files.fixtures";
import { fromSvBlk, toSvBlk } from "./support-vehicle/blk";
import { fromBlk, toBlk } from "./vehicle/blk";
import { slotTally } from "./vehicle/vehicle";
import { checkVehicle } from "./vehicle/checks";
import { checkSv } from "./support-vehicle/checks";
import { itemFacts, newSvRecord } from "./support-vehicle/sv";
import { fittingProblems } from "./vehicle-fittings";
import type { Fitted } from "./vehicle-fittings";
import { eachRow } from "./each-row";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const price = (id: string) => {
  const row = catalog.byId(id);
  return row === undefined ? undefined : priceOf(row, "total-warfare")?.price;
};
const bases = ["is", "clan"] as const;

describe("vehicle fittings in the catalog", () => {
  eachRow([
    ["external-stores-hardpoint", 0.2, 5_000, 1950, ["vehicle"]],
    ["manipulator", 0.01, 7_500, 2200, ["vehicle"]],
    ["refueling-drogue", 1, 25_000, 1950, ["vehicle", "aero", "smallcraft"]],
    ["fluid-suction-system", 1, 25_000, 1950, ["industrialmech", "vehicle", "aero", "smallcraft"]],
  ])("holds %s for both tech bases", (stem, tons, cost, year, units) => {
    for (const base of bases) {
      const row = catalog.byId(`${stem}-${base}`);
      expect(row).toMatchObject({ tons, slots: 1, availability: [{ from: year }], units, checked: "page" });
      expect(price(`${stem}-${base}`)).toEqual(cost);
    }
  });

  it("vehicle fittings in the catalog", () => {
    // holds refrigerated and livestock cargo, sold by the ton
    {
      for (const base of bases) {
        expect(catalog.byId(`cargo-refrigerated-${base}`)).toMatchObject({ name: "Cargo, Refrigerated", tons: "chosen-tons", units: ["vehicle"] });
        expect(catalog.byId(`cargo-livestock-${base}`)).toMatchObject({ name: "Cargo, Livestock", tons: "chosen-tons", units: ["vehicle"] });
        expect(price(`cargo-refrigerated-${base}`)).toEqual({ perTon: 200 });
        expect(price(`cargo-livestock-${base}`)).toEqual({ perTon: 2_500 });
      }
      expect(CARGO_BAYS["refrigeratedcargobay"]).toEqual({ row: "Cargo, Refrigerated", factor: 0.87 });
      expect(CARGO_BAYS["livestockcargobay"]).toEqual({ row: "Cargo, Livestock", factor: 0.83 });
    }
    // reads the Clan laser rifle by MegaMek's name, and no Inferno form
    {
      expect(megamekRow("Laser Rifle (Mauser IIC IAS)", "clan", catalog)?.id).toBe("inf-laser-rifle-mauser-iic-clan");
      expect(megamekRow("InfantryStandardSRMInferno", "inner-sphere", catalog)).toBeUndefined();
      expect(megamekRow("InfantryAutoGLInferno", "inner-sphere", catalog)).toBeUndefined();
    }
  });

  eachRow([
    ["External Stores Hardpoint", "external-stores-hardpoint-is"],
    ["Manipulator (Non-Mech/Non-Battle Armor)", "manipulator-is"],
    ["RefuelingDrogue", "refueling-drogue-is"],
    ["Fluid Suction System (Standard)", "fluid-suction-system-is"],
    ["InfantryTAG", "inf-tag-is"],
    ["InfantryStandardSRM", "inf-srm-launcher-standard-two-shot-is"],
    ["InfantryAutoGL", "inf-grenade-launcher-automatic-is"],
    ["Plasma Rifle (Man-Portable)", "inf-plasma-rifle-man-portable-is"],
    ["Wire-Guided Missile Launcher", "inf-wire-guided-missile-launcher-is"],
    ["Rifle (Striker Carbine)", "inf-rifle-striker-carbine-is"],
    ["Gauss Rifle (Gungnir Heavy Support)", "inf-gauss-rifle-gungnir-heavy-support-is"],
    ["Support PPC (Snub-Nose)", "inf-support-ppc-snub-nose-is"],
  ])("reads and writes MegaMek's %s", (name, id) => {
    const row = megamekRow(name, "inner-sphere", catalog);
    expect(row?.id).toBe(id);
    expect(megamekName(row!)).toBe(name);
  });
});

describe("the infantry weapons and kit the catalog gains", () => {
  eachRow([
    ["inf-rifle-striker-carbine-is", 0.003, 3066, 875, { rating: "D", size: "Small", mode: "Standard", damageType: "B", baseRange: 1, damage: 0.29, ammoKg: 0.34, shots: "60/2", crew: "1", clip: 8 }],
    ["inf-gauss-rifle-gungnir-heavy-support-is", 0.06, 3080, 15_000, { rating: "E", size: "Medium", mode: "Support", damageType: "B", baseRange: 3, damage: 1.23, ammoKg: 20, shots: "10", crew: "3", clip: 50 }],
    ["inf-support-ppc-snub-nose-is", 1.6, 3082, 60_000, { rating: "E", size: "Medium", mode: "Support", damageType: "E", baseRange: 5, damage: 1.58, ammoKg: 25, shots: "150", crew: "3", clip: "cells" }],
    ["inf-wire-guided-missile-launcher-is", 0.095, 2200, 800_000, { rating: "C", size: "Medium", mode: "Support", damageType: "M", baseRange: 2, damage: 1.08, ammoKg: 22, shots: "1", crew: "4", clip: 2500 }],
    ["inf-wire-guided-missile-launcher-clan", 0.095, 2200, 800_000, { rating: "C" }],
  ])("holds %s", (id, tons, year, cost, infantry) => {
    expect(catalog.byId(id)).toMatchObject({ tons, availability: [{ from: year }], units: ["infantry"], infantry });
    expect(price(id)).toEqual(cost);
  });

  it("the infantry weapons and kit the catalog gains", () => {
    // gives a Battle Value only where one is printed
    {
      expect(INFANTRY_WEAPON_BV["inf-rifle-striker-carbine"]).toBe(0.29);
      for (const stem of ["inf-gauss-rifle-gungnir-heavy-support", "inf-support-ppc-snub-nose", "inf-wire-guided-missile-launcher", "inf-tag"]) expect(INFANTRY_WEAPON_BV[stem]).toBeUndefined();
    }
    // holds the infantry TAG with its printed weight, price and ranges
    {
      expect(catalog.byId("inf-tag-is")).toMatchObject({ tons: 0.02, range: [0, 3, 6, 9], availability: [{ from: 2610, to: 2770 }, { from: 3051 }], units: ["vehicle", "infantry"] });
      for (const unit of ["mech", "battlearmor", "protomech"] as const) expect(mountableOn(catalog.byId("inf-tag-is")!, unit)).toBe(false);
      expect(catalog.byId("inf-tag-clan")).toMatchObject({ tons: 0.02, availability: [{ from: 2610 }] });
      expect(price("inf-tag-is")).toEqual(40_000);
    }
    // holds the SLDF armor kit, and says its price is not printed
    {
      expect(armorKitOf("kit-sldf")).toMatchObject({ divisor: 1, rating: "E", availability: "C-E-F", year: 2575, techBase: "both", cost: 0, costUnprinted: true });
      expect(armorKitOf("kit-sldf")?.name).toContain("price not printed");
    }
  });
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const hauler = (...transporters: string[]) =>
  [
    block("UnitType", "SupportTank"), block("Name", "Testbed Carrier"), block("Model", "TC-1"), block("year", 3070), block("type", "IS Level 2"), block("motion_type", "Wheeled"),
    block("transporters", ...transporters), block("cruiseMP", 3), block("engine_type", 1), block("armor_type", 45), block("armor", 5, 5, 5, 5), block("barrating", 4), block("tonnage", "80.0"),
  ].join("\n\n");
const readSv = (text: string) => {
  let n = 0;
  const made = fromSvBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => `id-${String((n += 1))}`);
  if (!made.ok) throw new Error(made.message);
  return made;
};

describe("cargo and battle armor bays in files", () => {
  it("cargo and battle armor bays in files", () => {
    // reads refrigerated and livestock cargo on a Support Vehicle by the bay's weight, and writes them back
    {
      const lines = ["refrigeratedcargobay:8.7:1:1::-1:0", "livestockcargobay:8.3:2:2::-1:0"];
      const { record, notes } = readSv(hauler(...lines));
      expect(record.mounts.map((m) => [m.equipmentId, m.amount, m.doors])).toEqual([["cargo-refrigerated-is", 10, 1], ["cargo-livestock-is", 10, 2]]);
      expect(notes.join(" ")).not.toContain("transporter");
      const written = toSvBlk(record, catalog).text;
      for (const line of lines) expect(written).toContain(line);
    }
    // reads them on a combat vehicle too
    {
      // Into the file's one transporters block: a second block of the same tag is not read (MegaMek reads the first).
      const made = fromBlk(TANK_BLK.replace("Frobnicator 9000\n", "").replace("<transporters>\n", "<transporters>\nrefrigeratedcargobay:0.87:1:1::-1:0\nlivestockcargobay:0.83:1:2::-1:0\n"), catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => "id");
      if (!made.ok) throw new Error(made.message);
      expect(made.record.mounts.filter((m) => m.equipmentId?.startsWith("cargo-")).map((m) => [m.equipmentId, m.amount])).toEqual([["cargo-refrigerated-is", 1], ["cargo-livestock-is", 1]]);
    }
    // reads battle armor bays as squads, the kind by its bits, and writes them back
    {
      const lines = ["battlearmorbay:2.0:1:1::-1:0", "battlearmorbay:1.0:1:2::-1:1", "battlearmorbay:3.0:2:3::-1:2"];
      const { record, notes } = readSv(hauler(...lines));
      expect(record.mounts.map((m) => [m.equipmentId, m.qty, m.doors])).toEqual([["bay-battle-armor-4-is", 2, 1], ["bay-battle-armor-6-is", 1, 1], ["bay-battle-armor-5-clan", 3, 2]]);
      expect(notes.join(" ")).not.toContain("transporter");
      const written = toSvBlk(record, catalog).text;
      for (const line of lines) expect(written).toContain(line);
      expect(readSv(written).record.mounts).toEqual(record.mounts);
    }
    // counts half a squad, and keeps a bay kind it does not know
    {
      const { record, notes } = readSv(hauler("battlearmorbay:4.5:1:1::-1:0", "battlearmorbay:1.0:1:2::-1:7"));
      expect(record.mounts[0]).toMatchObject({ equipmentId: "bay-battle-armor-4-is", qty: 4.5 });
      expect(record.mounts[1]).toMatchObject({ equipmentId: null, transporter: "battlearmorbay:1.0:1:2::-1:7" });
      expect(notes.join(" ")).not.toContain("4.5 squads");
      expect(toSvBlk(record, catalog).text).toContain("battlearmorbay:4.5:1:1::-1:0");
    }
  });
});

const fitted = (support: boolean, motive: string, tons: number, ...mounts: [id: string, location: string][]): Fitted => ({ support, motive, tons, mounts: mounts.map(([equipmentId, location]) => ({ equipmentId, location, name: equipmentId })) });
const said = (unit: Fitted) => fittingProblems(unit).map((p) => p.message).join(" | ");

describe("the limits of the fittings", () => {
  const hardpoint: [string, string] = ["external-stores-hardpoint-is", "body"];

  it("allows a fixed-wing Support Vehicle a hardpoint for each ten tons", () => {
    expect(said(fitted(true, "fixed-wing", 25, hardpoint, hardpoint))).toBe("");
    expect(said(fitted(true, "fixed-wing", 25, hardpoint, hardpoint, hardpoint))).toContain("2 external stores hardpoints");
    expect(said(fitted(true, "wheeled", 25, hardpoint))).toContain("fixed-wing Support Vehicles only");
    expect(said(fitted(false, "fixed-wing", 25, hardpoint))).toContain("fixed-wing Support Vehicles only");
  });

  it("the limits of the fittings", () => {
    // allows two manipulators a location, and none in the rotor
    {
      const arm: [string, string] = ["manipulator-is", "f"];
      expect(said(fitted(false, "tracked", 20, arm, arm, ["manipulator-is", "b"]))).toBe("");
      expect(said(fitted(false, "tracked", 20, arm, arm, arm))).toContain("2 manipulators");
      expect(said(fitted(false, "vtol", 20, ["manipulator-is", "rot"]))).toContain("rotor");
    }
    // asks for liquid or refrigerated cargo with a drogue or a suction system
    {
      for (const id of ["refueling-drogue-is", "fluid-suction-system-clan"]) {
        expect(said(fitted(true, "vtol", 20, [id, "b"]))).toContain("liquid or refrigerated cargo");
        for (const cargo of ["cargo-liquid-is", "cargo-refrigerated-clan"]) expect(said(fitted(true, "vtol", 20, [id, "b"], [cargo, "body"]))).toBe("");
        expect(said(fitted(true, "vtol", 20, [id, "b"], ["cargo-insulated-is", "body"]))).toContain("liquid or refrigerated cargo");
      }
    }
    // keeps the infantry TAG to Support Vehicles
    {
      expect(said(fitted(true, "wheeled", 4, ["inf-tag-is", "f"]))).toBe("");
      expect(said(fitted(false, "wheeled", 20, ["inf-tag-is", "f"]))).toContain("Support Vehicle");
    }
    // is part of the combat vehicle check
    {
      const made = fromBlk(TANK_BLK.replace("Frobnicator 9000\n", "").replace("<Front Equipment>\n", "<Front Equipment>\nExternal Stores Hardpoint\n"), catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => "id");
      if (!made.ok) throw new Error(made.message);
      expect(checkVehicle(made.record, catalog).map((f) => f.message).join(" ")).toContain("fixed-wing Support Vehicles only");
    }
  });

  it("allows a drogue only on VTOLs, airships and fixed-wing units", () => {
    const cargo: [string, string] = ["cargo-liquid-is", "body"];
    for (const [support, motive] of [[true, "fixed-wing"], [true, "airship"], [false, "vtol"]] as const) expect(said(fitted(support, motive, 20, ["refueling-drogue-is", "b"], cargo))).toBe("");
    expect(said(fitted(true, "wheeled", 20, ["refueling-drogue-is", "b"], cargo))).toContain("VTOL");
    expect(said(fitted(false, "vtol", 20, ["fluid-suction-system-is", "rot"], cargo))).toContain("rotor");
  });
});

describe("the Support Vehicle check and bays", () => {
  const truck = () => newSvRecord({ id: "s", year: 3070, motive: "wheeled", tons: 20, rulesLevel: "standard" });

  it("the Support Vehicle check and bays", () => {
    // reports a fitting where it may not go
    {
      const record = { ...truck(), mounts: [{ id: "a", equipmentId: "external-stores-hardpoint-is", name: "External Stores Hardpoint", location: "f" }] };
      expect(checkSv(record, catalog).filter((f) => f.level === "error").map((f) => f.message)).toContain("External stores hardpoints are for fixed-wing Support Vehicles only.");
    }
    // counts half squads of a battle armor bay, and only of that bay
    {
      const record = truck();
      expect(itemFacts({ id: "b", equipmentId: "bay-battle-armor-4-is", name: "Bay", location: "body", qty: 1.5 }, record, catalog).qty).toBe(1.5);
      expect(itemFacts({ id: "c", equipmentId: "external-stores-hardpoint-is", name: "Hardpoint", location: "f", qty: 1.5 }, record, catalog).qty).toBe(1);
    }
  });
});

describe("MASH theaters in combat vehicle files (TechManual p. 228)", () => {
  const read = (line: string) => {
    const made = fromBlk(TANK_BLK.replace("Frobnicator 9000\n", "").replace("<Body Equipment>\n", `<Body Equipment>\n${line}\n`), catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => "id");
    if (!made.ok) throw new Error(made.message);
    return made.record;
  };
  const mashOf = (record: ReturnType<typeof read>) => record.mounts.map((m) => m.equipmentId ?? "").filter((id) => id.startsWith("mash"));

  it("MASH theaters in combat vehicle files (TechManual p. 228)", () => {
    // reads a line's size as its theaters, and writes the one line back
    {
      const record = read("MASH Equipment:SIZE:3.0");
      expect(mashOf(record)).toEqual(["mash-core-unit-is", "mash-added-theater-is", "mash-added-theater-is"]);
      const text = toBlk(record, catalog).text;
      expect(text.match(/MASH Equipment.*$/gm)?.map((l) => l.trim())).toEqual(["MASH Equipment:SIZE:3.0"]);
    }
    // counts the whole MASH as one item
    {
      const one = slotTally(read("MASH Equipment:SIZE:1.0"), catalog).used;
      expect(slotTally(read("MASH Equipment:SIZE:5.0"), catalog).used).toBe(one);
    }
  });
});
