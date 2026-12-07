// The Battle Value of a 'Mech record, by the record's edition: its own system where the edition has one built (`Edition.battleValue`, BV1 for Master
// Rules, Revised), TechManual's (BV2, rules/bv.ts) under every other edition, including an id the tool does not know. Every screen that shows a
// 'Mech's Battle Value goes through here, so a figure and its label (`bvLabel`) always come from the same system.
import { bvLabel } from "../data/editions";
import { battleValue } from "./bv";
import type { BvResult, PilotSkills } from "./bv";
import { battleValue1 } from "./bv1";
import { mechTypeOf } from "./mech";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";

/** A figure as a list line says it: with its thousands separator, and "at least" in front when an item had no figure to add (as the calculator panel and the OmniMech table say it). */
export const figureText = (bv: BvResult): string => `${bv.unvalued.length > 0 ? "at least " : ""}${bv.total.toLocaleString("en-US")}`;

export function battleValueOf(record: MechRecord, catalog: Catalog, pilot?: PilotSkills): BvResult {
  const label = bvLabel(record.editionId, mechTypeOf(record).id);
  // No figure of any kind is worked out for a book that prints none (the Fourth Edition, owner rulings 16 and 22): a screen hides the slot, and a caller that
  // forgot to ask `bvLabel` (or `hasBattleValue`) gets this error instead of a figure the book does not print.
  if (label === undefined) throw new Error(`No Battle Value: ${record.name.chassis} ${record.name.model} is a design of an edition whose book prints none; ask bvLabel or hasBattleValue before working one out.`);
  return label === "BV1" ? battleValue1(record, catalog, pilot) : battleValue(record, catalog, pilot);
}

/** Whether a 'Mech of this edition has a Battle Value at all: false where its book prints none of any kind (the Fourth Edition, owner rulings 16 and 22), so a
 * screen asks this once instead of each caller remembering to read `bvLabel` first. */
export const hasBattleValue = (editionId: string | undefined): boolean => bvLabel(editionId, "mech") !== undefined;
