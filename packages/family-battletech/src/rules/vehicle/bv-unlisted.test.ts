// Equipment from TechManual or TO:AUE that is in none of the BV tables counts 0 for a combat vehicle too (TO:AUE p. 192: "a unit's Battle Value").
import { beforeAll, describe, expect, it } from "vitest";
import { convertClassicVehicle } from "../as-convert-all";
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

describe("an item the BV tables leave out, on a combat vehicle", () => {
  it("counts an infantry compartment (TechManual) as 0, and the Battle Value is complete", () => {
    expect(tank.mounts.some((m) => m.equipmentId === "compartment-infantry-is")).toBe(true);
    const bv = vehicleBv(tank, catalog);
    expect(bv.unvalued).toEqual([]);
    expect(bv.complete).toBe(true);
  });

  it("counts Artemis-capable rounds as the standard ammunition of their launcher, and the card counts their shots", () => {
    const armed = (...bins: Partial<VehicleRecord["mounts"][number]>[]): VehicleRecord => ({
      ...tank, mounts: [{ id: "l", equipmentId: "lrm-20-is", name: "LRM 20", location: "f" }, ...bins.map((bin, i) => ({ id: `a${String(i)}`, equipmentId: "ammo-lrm-20-is", name: "ammunition", location: "body", amount: 2, ...bin }))],
    });
    const artemis = armed({ equipmentId: "ammo-artemis-capable-is" });
    expect([vehicleBv(artemis, catalog).unvalued, vehicleBv(artemis, catalog).total]).toEqual([[], vehicleBv(armed({}), catalog).total]);
    expect(convertClassicVehicle(artemis, catalog).point).toEqual(convertClassicVehicle(armed({}), catalog).point);
  });

  it("still reports an item whose missing value has a reason of its own (the infantry TAG, A Time of War)", () => {
    const tagged: VehicleRecord = { ...tank, mounts: [...tank.mounts, { id: "tag", equipmentId: "inf-tag-is", name: "TAG (Infantry)", location: "f" }] };
    const bv = vehicleBv(tagged, catalog);
    expect(bv.unvalued).toContain("TAG (Infantry)");
    expect(bv.complete).toBe(false);
  });
});
