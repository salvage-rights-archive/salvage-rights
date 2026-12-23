// The Narrow Hull and its second generation: a house rule by Coalition, in an article on the old Solaris7 site (7 August 2005). Slots move from the side
// torsos to the center torso, and the 'Mech is harder to hit from the front and the rear. The slot tables are in data/chassis.ts (SHEET.configurations);
// what the article leaves open is settled by the Salvage Rights Archive Team and said to be ours (docs/house-rule-solaris7-mechs.md).
// This file imports no code: the map board reads it.
import type { Cite } from "./chassis";

export type NarrowHullId = "narrow-hull" | "extreme-narrow-hull";

export interface NarrowHull {
  name: string;
  /** Added to the to-hit number of a shot from the front or the rear, and of one from a side. */
  frontRear: number;
  side: number;
  /** The whole 'Mech's price is multiplied by this. */
  costFactor: number;
  /** Ours: what the hull counts for in the Battle Value's Target Movement Modifier. */
  bvModifier: number;
}

export const NARROW_HULL_CITE: Cite = { book: "Solaris7: Narrow Hulls, by Coalition; house rule written by the Salvage Rights Archive Team", page: 1 };

export const NARROW_HULLS: Readonly<Record<NarrowHullId, NarrowHull>> = {
  "narrow-hull": { name: "Narrow Hull", frontRear: 1, side: 0, costFactor: 1.2, bvModifier: 1 },
  "extreme-narrow-hull": { name: "Narrow Hull, second generation", frontRear: 2, side: -1, costFactor: 1.4, bvModifier: 1 },
};

/** The narrow hull a body type names, or undefined for any other body. */
export const narrowHullOf = (configuration: string | undefined): NarrowHull | undefined =>
  configuration !== undefined && Object.hasOwn(NARROW_HULLS, configuration) ? NARROW_HULLS[configuration as NarrowHullId] : undefined;

/** The die results that name each group of six slots in a center torso of three or four groups. With four, a 5 or 6 is rolled again. */
export const HULL_GROUP_MARKS: Readonly<Record<number, readonly string[]>> = { 3: ["1-2", "3-4", "5-6"], 4: ["1", "2", "3", "4"] };
