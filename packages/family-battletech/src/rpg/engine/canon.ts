// Where RPG data is canon and where it is apocryphal, by the year it was printed (owner ruling 2026-12-11), the RPG twin of
// `magazineEditionsOf` in data/battletechnology-designs.ts: a FASA-era book printed in or after the year carries the item as canon, a
// later FASA-era book printed before it does not have it at all, and every book printed after FASA's licence ended carries it as
// Licensed non-canon. An item completed from outside references (reconstructed) is Licensed non-canon in every edition, never OFFICIAL.
import { rpgStandingOf } from "../../data/rpg-edition-years";
import { RPG_EDITIONS } from "../convert";
import type { RpgEditionId } from "../types";
import type { ItemDef } from "./module";

export type Standing = "canon" | "apocryphal";

/** What the app calls apocryphal data, wherever it is shown. */
export const LICENSED_NON_CANON = "Licensed non-canon";

/** The editions that print data of the given year as canon (a FASA-era edition counted in or after it) and as apocryphal (every later one). Editions counted before the year do not carry it. The years an
 * edition is placed by are the one table in data/rpg-edition-years.ts (MechWarrior, Second Edition counts its 1995 Companion, though its first printing is 1991). */
export function rpgEditionsOf(year: number): { canon: RpgEditionId[]; apocryphal: RpgEditionId[] } {
  const canon: RpgEditionId[] = [];
  const apocryphal: RpgEditionId[] = [];
  for (const edition of RPG_EDITIONS) {
    const standing = rpgStandingOf(edition.id, year);
    if (standing !== "hidden") (standing === "canon" ? canon : apocryphal).push(edition.id);
  }
  return { canon, apocryphal };
}

/** Whether an item has figures that its source does not print and that were added from the rules and outside references. */
export const isReconstructed = (item: ItemDef): boolean => Object.keys(item.completed ?? {}).length > 0;

/** An item's standing in an edition; undefined where the edition does not carry it (hidden, not marked). An item with no outside source is the edition's own and canon there. */
export function itemStanding(item: ItemDef, edition: RpgEditionId): Standing | undefined {
  if (isReconstructed(item)) return "apocryphal";
  if (item.source === undefined) return "canon";
  const { canon, apocryphal } = rpgEditionsOf(item.source.year);
  return canon.includes(edition) ? "canon" : apocryphal.includes(edition) ? "apocryphal" : undefined;
}
