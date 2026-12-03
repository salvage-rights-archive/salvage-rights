// The Battle Value of a ProtoMech record, by the record's edition: its own system where the edition has one built for ProtoMechs (`Edition.battleValue`, BV1 for Master Rules, Revised), TechManual's (BV2,
// rules/protomech/rating.ts) under every other edition, including an id the tool does not know. Every screen that shows a ProtoMech's Battle Value goes through here, so a figure and its label
// (`bvLabel`) always come from the same system, as for a 'Mech (rules/battle-value.ts) and a vehicle (rules/vehicle/battle-value.ts).
import { bvLabel } from "../../data/editions";
import type { PilotSkills } from "../bv";
import type { Catalog } from "../catalog";
import { protoBattleValue1 } from "./bv1";
import { protoBattleValue } from "./rating";
import type { ProtoBv } from "./rating";
import type { ProtoRecord } from "./record";

export function protoBattleValueFor(record: ProtoRecord, catalog: Catalog, pilot?: PilotSkills): ProtoBv {
  return bvLabel(record.editionId, "protomech") === "BV1" ? protoBattleValue1(record, catalog, pilot) : protoBattleValue(record, catalog);
}
