// Homebrew designs kept in Pleiades-style specs, whoever made them: Pleiades Mechworks' (data/pleiades-designs.ts) and Sampson Mechanized
// Industries' (data/sampson-designs.ts). The pages that open a design by its id (the editors, the record sheets, the Alpha Strike card)
// look it up here, so a new house of designs needs no change to them.
import { pleiadesSpecOf } from "./pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "./pleiades-designs";
import { sampsonSpecOf } from "./sampson-designs";

/** The homebrew spec with this record id, from any house, when there is one. */
export const homebrewSpecOf = (designId: string): PleiadesMechSpec | PleiadesVehicleSpec | undefined => pleiadesSpecOf(designId) ?? sampsonSpecOf(designId);
