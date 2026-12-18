// A homebrew design (data/homebrew-designs.ts) as a unit, built by its own house's builder.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";
import { pleiadesSpecOf } from "../data/pleiades-designs";
import { pleiadesDesignOf } from "./pleiades-designs";
import { sampsonDesignOf } from "./sampson-designs";

/** The homebrew design with this id as a unit of `editionId`: Pleiades Mechworks' or Sampson Mechanized Industries'. */
export const homebrewDesignOf = (designId: string, editionId: string, catalog: Catalog): MechRecord | VehicleRecord =>
  pleiadesSpecOf(designId) === undefined ? sampsonDesignOf(designId, editionId, catalog) : pleiadesDesignOf(designId, editionId, catalog);
