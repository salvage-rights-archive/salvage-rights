// The Battle Value of a combat vehicle record, by the record's edition: its own system where the edition has one built for vehicles (`Edition.battleValue`, BV1 for Master Rules, Revised), TechManual's
// (BV2, rules/vehicle/bv.ts) under every other edition, including an id the tool does not know. Every screen that shows a vehicle's Battle Value goes through here, so a figure and its label
// (`bvLabel`) always come from the same system, as for a 'Mech (rules/battle-value.ts).
import { bvLabel } from "../../data/editions";
import type { PilotSkills } from "../bv";
import type { Catalog } from "../catalog";
import { vehicleBv } from "./bv";
import type { VehicleBvResult } from "./bv";
import { vehicleBattleValue1 } from "./bv1";
import type { VehicleRecord } from "./vehicle";

export function vehicleBattleValue(record: VehicleRecord, catalog: Catalog, pilot?: PilotSkills): VehicleBvResult {
  return bvLabel(record.editionId, "vehicle") === "BV1" ? vehicleBattleValue1(record, catalog, pilot) : vehicleBv(record, catalog, pilot);
}
