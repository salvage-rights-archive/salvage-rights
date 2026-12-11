// The Sourcebook's catalog of BattleSpace (FASA 1680, 1993), printed pages 36-60: every fighter, DropShip, JumpShip, WarShip and space station it
// prints, in the book's order, as the figures the page gives (data/battlespace-catalog-a.ts to -d.ts, each read off the page images and then read
// again against them by a second pass). The page numbers are the Sourcebook's own (its pages are numbered afresh from 1 after the Rulebook's 1-85).
// The Sourcebook says that the Inner Sphere's currently operating large craft were not built by the Rulebook's construction rules, so these figures
// are not derived from them and the rules check does not hold a design to them.
import { BS_CATALOG_A } from "./battlespace-catalog-a";
import { BS_CATALOG_B } from "./battlespace-catalog-b";
import { BS_CATALOG_C } from "./battlespace-catalog-c";
import { BS_CATALOG_D } from "./battlespace-catalog-d";
import type { BsDesign } from "./battlespace-types";

export const BS_BOOK = "BattleSpace";
/** The half of the book the catalog is printed in. A page number in the list is a Sourcebook page. */
export const BS_SOURCEBOOK = "BattleSpace Sourcebook";

export const BS_CATALOG: readonly BsDesign[] = [...BS_CATALOG_A, ...BS_CATALOG_B, ...BS_CATALOG_C, ...BS_CATALOG_D];

/** A design's record id: stable, so a copy taken from the list can say which design it started from. */
export const bsDesignId = (design: Pick<BsDesign, "name" | "designation">): string =>
  `battlespace-printed-${`${design.name} ${design.designation ?? ""}`.trim().toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`;
