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
  return bvLabel(record.editionId, mechTypeOf(record).id) === "BV1" ? battleValue1(record, catalog, pilot) : battleValue(record, catalog, pilot);
}
