// What the vehicle's equipment picker offers under each edition: a row only another edition prints is not there.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { newVehicleRecord } from "../../rules/vehicle/vehicle";
import { munitionChoices } from "./edit";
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

describe("the mine types a vehicle's dispenser is offered", () => {
  it("are those its year and level reach under the current editions: the choice rows are read as the unit's own, not as the edition's row, which is never mounted", () => {
    for (const editionId of ["total-warfare", "bcr-tm"]) {
      const record = { ...newVehicleRecord({ id: "v", motive: "tracked", tons: 40, year: 3060, editionId }), rulesLevel: "advanced" as const };
      const host = catalog.rowFor("vehicular-mine-dispenser-is", editionId);
      expect(munitionChoices(record, catalog, host!, undefined).map((c) => c.id), editionId).toEqual(["mine-active-is", "mine-command-detonated-is", "mine-inferno-is", "mine-standard-is", "mine-vibrabomb-is"]);
    }
  });
});
