// Super-heavy combat vehicles (TO:AUE p. 190): the weight limits, suspension factors, structure, the six facings, and reading MegaMek's file for one (a made-up
// vehicle in MegaMek's shape).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";
import { checkVehicle } from "./checks";
import { armorLocations, isSuperHeavy, mountLocations, newVehicleRecord, structurePoints, structureTons, suspensionFactor } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const vehicle = (motive: string, tons: number, extra: Partial<VehicleRecord> = {}): VehicleRecord => ({ ...newVehicleRecord({ id: "v", motive: "tracked", tons: 50 }), motive, tons, ...extra }) as VehicleRecord;

describe("super-heavy combat vehicles", () => {
  it("is super-heavy between the motive type's limit and the super-heavy one, never as a hydrofoil", () => {
    expect(isSuperHeavy(vehicle("tracked", 100))).toBe(false);
    expect(isSuperHeavy(vehicle("tracked", 101))).toBe(true);
    expect(isSuperHeavy(vehicle("tracked", 201))).toBe(false);
    expect(isSuperHeavy(vehicle("hydrofoil", 150))).toBe(false);
  });

  it("takes the Super-Heavy Combat Vehicle Table's suspension factors", () => {
    expect(suspensionFactor(vehicle("hover", 51))).toBe(280); // 235 + 45 for the fraction of 25 tons over 50
    expect(suspensionFactor(vehicle("hover", 100))).toBe(325);
    expect(suspensionFactor(vehicle("wheeled", 120))).toBe(40);
    expect(suspensionFactor(vehicle("vtol", 35))).toBe(185);
    expect(suspensionFactor(vehicle("vtol", 50))).toBe(185);
    expect(suspensionFactor(vehicle("vtol", 55))).toBe(230);
    expect(suspensionFactor(vehicle("vtol", 60))).toBe(230); // 140 + 45 x 2
    expect(suspensionFactor(vehicle("wige", 81))).toBe(175);
    expect(suspensionFactor(vehicle("naval", 301))).toBe(35); // 30.1, up to the nearest 5
  });

  it("weighs a non-naval one's structure at a fifth of its tons, gives each location a tenth, and has six facings (a VTOL four)", () => {
    expect(structureTons(vehicle("tracked", 150))).toBe(30);
    expect(structureTons(vehicle("vtol", 60))).toBe(12);
    expect(structureTons(vehicle("naval", 400))).toBe(40);
    expect(structurePoints(vehicle("tracked", 150))).toBe(15);
    expect(armorLocations(vehicle("tracked", 150, { turret: true }))).toEqual(["f", "fl", "fr", "bl", "br", "b", "t"]);
    expect(mountLocations(vehicle("tracked", 150))).toEqual(expect.arrayContaining(["fl", "fr", "bl", "br", "body"]));
    expect(armorLocations(vehicle("vtol", 50))).toEqual(["f", "l", "r", "b", "rot"]);
  });

  it("checks the super-heavy limit and the Advanced level", () => {
    const messages = (r: VehicleRecord) => checkVehicle(r, catalog).map((f) => f.message);
    expect(messages(vehicle("tracked", 210))).toContain("A Tracked vehicle weighs at most 200 tons as a super-heavy vehicle; this one is 210 tons.");
    expect(messages(vehicle("tracked", 150, { rulesLevel: "standard" }))).toContain("A Tracked vehicle over 100 tons is super-heavy, which needs Advanced rules.");
    expect(messages(vehicle("tracked", 150, { rulesLevel: "advanced" })).filter((m) => /super-heavy|weighs at most/.test(m))).toEqual([]);
  });

  it("caps a VTOL at 60 tons as super-heavy and allows it at Advanced rules", () => {
    expect(isSuperHeavy(vehicle("vtol", 35))).toBe(true);
    expect(isSuperHeavy(vehicle("vtol", 60))).toBe(true);
    const messages = (r: VehicleRecord) => checkVehicle(r, catalog).map((f) => f.message);
    expect(messages(vehicle("vtol", 60, { rulesLevel: "standard" })).some((m) => m.includes("over 30 tons is super-heavy"))).toBe(true);
    expect(messages(vehicle("vtol", 60, { rulesLevel: "advanced" })).filter((m) => /super-heavy|weighs at most/.test(m))).toEqual([]);
    expect(messages(vehicle("vtol", 65, { rulesLevel: "advanced" })).some((m) => /weighs at most 60 tons as a super-heavy vehicle/.test(m))).toBe(true);
  });

  it("reads MegaMek's file for one: six facings in its order, the corner blocks, and a dual turret after them", () => {
    const text = TANK_BLK.replace("Wheeled", "Tracked")
      .replace("<tonnage>\n30.0", "<tonnage>\n150.0")
      .replace("<armor>\n20\n14\n14\n10\n12", "<armor>\n60\n41\n42\n31\n32\n20\n15\n25")
      .replace("<Right Equipment>\n</Right Equipment>\n\n<Left Equipment>\n</Left Equipment>\n", "<Front Right Equipment>\nMedium Laser\n</Front Right Equipment>\n\n<Front Left Equipment>\n</Front Left Equipment>\n\n<Rear Right Equipment>\n</Rear Right Equipment>\n\n<Rear Left Equipment>\nISMediumLaser (ST)\n</Rear Left Equipment>\n")
      .replace("<Turret Equipment>\nISMG\nFrobnicator 9000\n</Turret Equipment>\n", "<Rear Turret Equipment>\nISMG\n</Rear Turret Equipment>\n\n<Front Turret Equipment>\nMedium Laser\n</Front Turret Equipment>\n");
    const made = fromBlk(text, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", () => "id");
    if (!made.ok) throw new Error(made.message);
    expect(made.record.armor.points).toMatchObject({ f: 60, fr: 41, fl: 42, br: 31, bl: 32, b: 20, t2: 15, t: 25 });
    expect(made.record.mounts.map((m) => `${m.equipmentId ?? "?"}@${m.location}`)).toEqual(expect.arrayContaining(["medium-laser-is@fr", "medium-laser-is@sl", "machine-gun-is@t2", "medium-laser-is@t", "dual-turret-is@body", "sponson-turret-is@body"]));
    expect(made.notes.join(" ")).not.toMatch(/armor values|location this tool does not know/);
  });
});
