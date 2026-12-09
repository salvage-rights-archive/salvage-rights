// A robotic or drone control system on a combat vehicle: no Battle Value of its own; it multiplies the whole BV (IO:AE p. 190).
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

const withSystem = (id: string): VehicleRecord => ({ ...tank, mounts: [...tank.mounts, { id: "srcs", equipmentId: id, name: catalog.byId(id)?.name ?? id, location: "body" }] });

describe("a control system on a combat vehicle", () => {
  it("multiplies the whole Battle Value by its figure and is not left unvalued", () => {
    const plain = vehicleBv(tank, catalog);
    const robot = vehicleBv(withSystem("smart-robotic-control-system-is"), catalog);
    expect(robot.unvalued).toEqual(plain.unvalued);
    expect(robot.total).toBe(Math.round((plain.defensive + plain.offensive) * 0.85));
    expect(robot.lines.find((l) => l.label === "Control system")?.value).toBe(0.85);
  });
});
