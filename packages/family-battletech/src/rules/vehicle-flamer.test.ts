// Vehicle flamers fire as energy weapons but need no power amplifiers and no heat sinks (TechManual p. 218), on any unit that would otherwise want
// them: IndustrialMechs and support vehicles as well as combat vehicles (which have their own test). The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord } from "./fixtures";
import { weights } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { amplifierTons, energyHeat } from "./support-vehicle/sv";
import type { SupportVehicleRecord } from "./support-vehicle/sv";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mounts = (...ids: string[]) => ids.map((equipmentId, i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location: "RT", slot: i }) as unknown as Mount);

const industrial = (...ids: string[]): MechRecord => {
  const base = bipedRecord();
  return { ...base, unitType: "industrialmech", chassis: { ...base.chassis, engine: { type: "ice", rating: 200 }, structure: "industrial" }, mounts: mounts(...ids) };
};
const amplifiers = (record: MechRecord) => weights(record, catalog.factsOf).lines.find((l) => l.label === "Power amplifiers")?.tons;

const supportVehicle = (...ids: string[]) =>
  ({ editionId: "total-warfare", tons: 50, motive: "wheeled", engine: { type: "ice" }, mounts: ids.map((equipmentId, i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location: "f" })) }) as unknown as SupportVehicleRecord;

describe("Nova CEWS heat on a support vehicle", () => {
  it("is 2 points the heat sinks must take (IO errata v1.21, p. 66)", () => {
    expect(energyHeat(supportVehicle("nova-cews-clan"), catalog)).toBe(2);
    expect(energyHeat(supportVehicle("nova-cews-clan", "er-medium-laser-clan"), catalog)).toBe(7);
  });
});

describe("vehicle flamers", () => {
  it("add no power amplifiers to an IndustrialMech with an internal combustion engine, where a laser does", () => {
    expect(amplifiers(industrial("vehicle-flamer-is", "vehicle-flamer-is", "vehicle-flamer-is", "vehicle-flamer-is"))).toBeUndefined();
    expect(amplifiers(industrial("medium-laser-is", "vehicle-flamer-is"))).toBe(0.5);
  });

  it("add no power amplifiers and no heat sinks to a support vehicle, where a laser does", () => {
    expect(amplifierTons(supportVehicle("vehicle-flamer-is", "vehicle-flamer-is"), catalog)).toBe(0);
    expect(energyHeat(supportVehicle("vehicle-flamer-is", "vehicle-flamer-is"), catalog)).toBe(0);
    expect(energyHeat(supportVehicle("medium-laser-is", "vehicle-flamer-is"), catalog)).toBe(3);
  });
});
