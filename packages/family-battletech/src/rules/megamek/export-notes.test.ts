// What a download for MegaMekLab says about a unit that will not convert cleanly. The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { STRIDER } from "../mordel-files.fixtures";
import { fromMtf } from "../mordel-files";
import type { MechRecord } from "../mech";
import { toBlk } from "../vehicle/blk";
import { newVehicleRecord } from "../vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "../vehicle/vehicle";
import { toMtf } from "./mtf-write";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A made-up 40-ton 'Mech, read from its made-up file. */
const strider = (): MechRecord => {
  const made = fromMtf(STRIDER, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", () => "id");
  if (!made.ok) throw new Error(made.message);
  return made.record;
};
const tank = (changes: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "t", chassis: "Test Roller", model: "TR-4", motive: "tracked", tons: 50, cruise: 4, year: 3070 }),
  ...changes,
});
const mount = (equipmentId: string | null, name: string, extra: Partial<VehicleMount> = {}): VehicleMount => ({ id: name, equipmentId, name, location: "f", ...extra });
const blk = (changes: Partial<VehicleRecord>) => toBlk(tank(changes), catalog).warnings.join(" ");

describe("the warnings of a download for MegaMekLab", () => {
  it("has none for a unit that converts cleanly, vehicle or 'Mech", () => {
    expect(toBlk(tank({ mounts: [mount("medium-laser-is", "Medium Laser")] }), catalog).warnings).toEqual([]);
    expect(toMtf({ ...strider(), year: 3050 }, catalog).warnings).toEqual([]);
  });

  it("warns above rules level 3 (Advanced), which MegaMek's files do not go past", () => {
    expect(blk({ rulesLevel: "advanced" })).toBe("");
    for (const rulesLevel of ["experimental", "licensed-noncanon", "fan-made", "unlimited"] as const) {
      expect(blk({ rulesLevel })).toMatch(/rules level 3 \(Advanced\)/);
      expect(toMtf({ ...strider(), year: 3050, rulesLevel }, catalog).warnings.join(" ")).toMatch(/rules level 3 \(Advanced\)/);
    }
  });

  it("writes a level above 4 as 5, not as the standard one", () => {
    expect(toBlk(tank({ rulesLevel: "unlimited" }), catalog).text).toMatch(/<type>\nIS Level 5\n/);
    expect(toMtf({ ...strider(), rulesLevel: "fan-made" }, catalog).text).toMatch(/^rules level:5$/m);
  });

  it("warns of items MegaMek has no name for, ours and ones not in our table, each once", () => {
    const warnings = blk({ mounts: [mount("ar-10-launcher-is", "AR-10 Launcher"), mount("ar-10-launcher-is", "AR-10 Launcher"), mount(null, "Frobnicator 9000")] });
    expect(warnings.match(/AR-10 Launcher/g)).toHaveLength(1);
    expect(warnings).toContain("Frobnicator 9000");
  });

  it("says which year it wrote for a unit that has none, as MegaMek opens no file without one", () => {
    expect(blk({ year: null })).toMatch(/3150/);
    const mech = toMtf({ ...strider(), year: null }, catalog);
    expect(mech.text).toMatch(/^era:3150$/m);
    expect(mech.warnings.join(" ")).toMatch(/3150/);
  });

  it("warns of what a vehicle file cannot hold: an engine or armor with no code, Level Three options, and part of a ton of ammunition", () => {
    expect(blk({ engine: { type: "mystery" } })).toMatch(/engine/);
    expect(blk({ armor: { type: "mystery", tons: 0, points: {} } })).toMatch(/armor/);
    expect(blk({ levelThree: { reinforced: true } })).toMatch(/Level Three/);
    expect(blk({ mounts: [mount("ammo-srm-2-is", "SRM 2 Ammo", { location: "body", amount: 1.5 })] })).toMatch(/SRM 2 Ammo/);
  });
});
