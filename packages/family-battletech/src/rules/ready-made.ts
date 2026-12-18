// Which builder turns a ready-made design of an edition's list (`rules.readyMade`) into a unit: each edition that prints such designs names its
// own here, so a list is never built by another edition's builder. An edition with a list and no builder offers no list (ui/fourth-edition/ReadyMadeList.tsx),
// and a test holds every edition with a list to having one.
import { battledroidDesignOf as battledroidsReadyMadeOf } from "./battledroids-extra";
import { magazineDesignOf } from "./battletechnology-designs";
import { magazineListFor } from "../data/battletechnology-designs";
import { pleiadesListFor } from "../data/pleiades-designs";
import { pleiadesDesignOf, pleiadesOmniOf } from "./pleiades-designs";
import { sampsonListFor } from "../data/sampson-designs";
import { sampsonDesignOf } from "./sampson-designs";
import { teamSampleListFor } from "../data/team-samples";
import { teamSampleRecordOf } from "./team-samples";
import type { Catalog } from "./catalog";
import { readyMadeOf as fourthEditionReadyMadeOf } from "./fourth-edition-ready-made";
import type { MechRecord } from "./mech";
import type { OmniChassis } from "./omni";
import { readyMadeOf as rulesOfWarfareReadyMadeOf } from "./rules-of-warfare-ready-made";
import { readyMadeOf as secondEditionReadyMadeOf } from "./second-edition-ready-made";
import { readyMadeOf as thirdEditionReadyMadeOf } from "./third-edition-ready-made";
import type { VehicleRecord } from "./vehicle/vehicle";

export type ReadyMadeUnit = MechRecord | VehicleRecord | OmniChassis;

const BUILDERS: Readonly<Record<string, (designId: string, catalog: Catalog) => ReadyMadeUnit>> = {
  "battledroids": battledroidsReadyMadeOf,
  "fourth-edition": fourthEditionReadyMadeOf,
  "rules-of-warfare": rulesOfWarfareReadyMadeOf,
  "second-edition": secondEditionReadyMadeOf,
  "third-edition": thirdEditionReadyMadeOf,
};

/** The builder of an edition's ready-made designs, or undefined for an edition that has none. */
export const readyMadeBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => ReadyMadeUnit) | undefined =>
  editionId === undefined || !Object.hasOwn(BUILDERS, editionId) ? undefined : BUILDERS[editionId];

/** The builder of the designs an edition takes from BattleTechnology magazine (data/battletechnology-designs.ts), or undefined where the edition offers none.
 * It is no edition's own list (the magazine is not the edition's book), so it is kept apart from `readyMadeBuilder`. */
export const magazineBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => ReadyMadeUnit) | undefined =>
  editionId === undefined || magazineListFor(editionId).length === 0 ? undefined : (designId, catalog) => magazineDesignOf(designId, editionId, catalog);

/** The builder of Pleiades Mechworks' designs (data/pleiades-designs.ts), which the two current Classic editions offer, or undefined for any other edition. */
export const pleiadesBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => ReadyMadeUnit) | undefined =>
  editionId === undefined || pleiadesListFor(editionId).length === 0 ? undefined : (designId, catalog) => pleiadesOmniOf(designId, editionId, catalog)?.chassis ?? pleiadesDesignOf(designId, editionId, catalog);

/** The builder of Sampson Mechanized Industries' designs (data/sampson-designs.ts, the Archaeology-TRO), offered by the Classic book in force when each page was published and every later one, or undefined for any other edition. */
export const sampsonBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => ReadyMadeUnit) | undefined =>
  editionId === undefined || sampsonListFor(editionId).length === 0 ? undefined : (designId, catalog) => sampsonDesignOf(designId, editionId, catalog);

/** The builder of the Salvage Rights Archive Team's transformable samples (data/team-samples.ts), which the two current Classic editions offer. */
export const teamSamplesBuilder = (editionId: string | undefined): ((designId: string, catalog: Catalog) => ReadyMadeUnit) | undefined =>
  editionId === undefined || teamSampleListFor(editionId).length === 0 ? undefined : (designId, catalog) => teamSampleRecordOf(designId, editionId, catalog) as ReadyMadeUnit;
