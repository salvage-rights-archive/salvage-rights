// Free heat sinks in a vehicle's cost: TechManual's Combat Vehicle Costs table (printed p. 279, read on the page image) prices heat sinks "with fusion engine" at 2,000 for each
// sink over 10 and "with non-fusion engine" at 2,000 for the total number of heat sinks. The fission engine and the fuel cell (TO:AUE p. 120) give some sinks no weight, but the
// cost table counts every sink for any engine that is not fusion. The unit here is made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { vehicleCost } from "./cost";
import { newVehicleRecord } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const tank = (engine: string, sinks: number): VehicleRecord => ({
  ...newVehicleRecord({ id: "v", editionId: "tw-tm-so", motive: "tracked", tons: 50, year: 3060, rulesLevel: "standard" }),
  engine: { type: engine },
  heatSinks: { type: "single", count: sinks },
});
const sinkLine = (record: VehicleRecord) => vehicleCost(record, catalog)?.lines.find((l) => l.label === "Heat sinks")?.cost ?? 0;

describe("a vehicle's heat sinks in the cost (TechManual p. 279)", () => {
  it("a fusion engine's first ten are not charged", () => {
    expect([sinkLine(tank("standard", 10)), sinkLine(tank("standard", 14)), sinkLine(tank("xl", 12))]).toEqual([0, 8_000, 4_000]);
  });

  it("any other engine pays for every sink, the five a fission engine and the one a fuel cell give without weight included", () => {
    expect([sinkLine(tank("ice", 3)), sinkLine(tank("fission", 7)), sinkLine(tank("fuel-cell", 4))]).toEqual([6_000, 14_000, 8_000]);
  });
});
