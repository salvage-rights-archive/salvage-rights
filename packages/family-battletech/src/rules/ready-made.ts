// Which builder turns a ready-made design of an edition's list (`rules.readyMade`) into a unit: each edition that prints such designs names its
// own here, so a list is never built by another edition's builder. An edition with a list and no builder offers no list (ui/fourth-edition/ReadyMadeList.tsx),
// and a test holds every edition with a list to having one.
import { battledroidDesignOf as battledroidsReadyMadeOf } from "./battledroids-extra";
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
