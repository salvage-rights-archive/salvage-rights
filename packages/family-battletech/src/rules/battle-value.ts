// The Battle Value of a 'Mech record, by the record's edition: its own system where the edition has one built (`Edition.battleValue`, BV1 for Master
// Rules, Revised), TechManual's (BV2, rules/bv.ts) under every other edition, including an id the tool does not know. Every screen that shows a
// 'Mech's Battle Value goes through here, so a figure and its label (`bvLabel`) always come from the same system.
import { bvLabel } from "../data/editions";
import { battleValue } from "./bv";
import type { BvResult, PilotSkills } from "./bv";
import { battleValue1 } from "./bv1";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";

export function battleValueOf(record: MechRecord, catalog: Catalog, pilot?: PilotSkills): BvResult {
  return bvLabel(record.editionId) === "BV1" ? battleValue1(record, catalog, pilot) : battleValue(record, catalog, pilot);
}
