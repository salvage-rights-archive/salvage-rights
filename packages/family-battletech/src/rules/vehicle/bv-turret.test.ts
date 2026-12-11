// A turret's weapons are in no arc (TechManual Battle Value v4.1, "Calculating Vehicle BV", Turret-Mounted Weapons; v4.0 treated them as facing forward).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";
import { vehicleBv } from "./bv";
import type { VehicleRecord } from "./vehicle";

let catalog: Catalog;
let tank: VehicleRecord;
beforeAll(async () => {
  catalog = await loadCatalog();
  const made = fromBlk(TANK_BLK.replace("Frobnicator 9000\n", ""), catalog, "total-warfare", "2026-12-09T00:00:00.000Z", () => "id");
  if (!made.ok) throw new Error(made.message);
  tank = made.record;
});

const weaponLine = (record: VehicleRecord) => vehicleBv(record, catalog).lines.find((l) => l.label === "Weapons, ammunition and equipment")?.value;
const fitted = (...slots: [string, string][]): VehicleRecord => ({ ...tank, mounts: slots.map(([equipmentId, location], i) => ({ id: `w${i}`, equipmentId, name: equipmentId, location })) });

describe("turret-mounted weapons on a combat vehicle, Battle Value v4.1", () => {
  it("leave a turret out of the arc comparison: the forward weapon is halved when the rear ones outweigh it, the turret weapon stays whole", () => {
    // Medium laser 46, large laser 123. Forward 46 is worth less than the rear 92, so the forward is halved: 23 + 92 + 123 = 238 (v4.0 would have 215).
    expect(weaponLine(fitted(["medium-laser-is", "f"], ["medium-laser-is", "b"], ["medium-laser-is", "b"], ["large-laser-is", "t"]))).toBe(238);
  });

  it("halve the rear weapon only when the forward weapons (the turret excluded) are worth at least as much", () => {
    // Forward 123 beats the rear 46: the rear is halved (23), the turret's medium laser counts 46 whole: 123 + 23 + 46 = 192.
    expect(weaponLine(fitted(["large-laser-is", "f"], ["medium-laser-is", "b"], ["medium-laser-is", "t"]))).toBe(192);
  });
});
