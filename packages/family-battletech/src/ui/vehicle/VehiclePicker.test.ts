// What the vehicle's equipment picker offers under each edition: a row only another edition prints is not there.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import { vehiclePickerSource } from "./VehiclePicker";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the vehicle's equipment picker", () => {
  const offered = (editionId: string) => vehiclePickerSource(newVehicleRecord({ id: "v", motive: "tracked", tons: 50, year: 3060, editionId }), catalog).offered(true).map((row) => row.id);

  it("does not offer the Long Tom, a row only Master Rules, Revised prints, under Total Warfare or the Core Rulebook", () => {
    expect(offered("total-warfare")).not.toContain("long-tom-artillery-is");
    expect(offered("bcr-tm")).not.toContain("long-tom-artillery-is");
    expect(offered("total-warfare").length).toBeGreaterThan(50);
  });
});
