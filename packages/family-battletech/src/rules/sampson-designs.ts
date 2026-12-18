// Sampson Mechanized Industries' designs (data/sampson-designs.ts) as units of each Classic edition that offers them (the book in force when the page
// was published and every later one), built as Pleiades Mechworks' are: the page's figures, at Fan-made level and never OFFICIAL, the Archaeology-TRO
// entry at page 1 as their source.
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import type { VehicleRecord } from "./vehicle/vehicle";
import { homebrewRecordOf } from "./pleiades-designs";
import { sampsonEditionsOf, sampsonSpecOf } from "../data/sampson-designs";

/** One of Sampson's designs as a unit of `editionId`, found by its design id. */
export function sampsonDesignOf(designId: string, editionId: string, catalog: Catalog): MechRecord | VehicleRecord {
  const spec = sampsonSpecOf(designId);
  if (spec === undefined) throw new Error(`${designId}: not one of Sampson Mechanized Industries' designs`);
  if (!sampsonEditionsOf(spec).includes(editionId)) throw new Error(`${designId}: ${editionId} does not offer Sampson Mechanized Industries' designs`);
  return homebrewRecordOf(spec, editionId, catalog);
}
