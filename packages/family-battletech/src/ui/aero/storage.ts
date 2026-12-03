// What the AeroTech pages keep on the device: saved units under `aero-unit:` in the family store, OmniFighter chassis (a base and its configurations) under `aero-omni:`, and the unit
// file with its chassis file (kinds `aero-unit` and `aero-omni`; see ../unitStorage.ts).
import { withDefaults } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { fighterChassisWithDefaults } from "../../rules/aero-omni";
import type { FighterChassis } from "../../rules/aero-omni";
import { unitStore } from "../unitStorage";
import type { UnitEntry, UnitStorage } from "../unitStorage";

export type AeroEntry = UnitEntry<AeroRecord, FighterChassis>;
export type AeroStorage = UnitStorage<AeroRecord, FighterChassis>;

/** The key prefix and file kind of an OmniFighter chassis. */
export const AERO_OMNI_KEY = "aero-omni";

export const {
  toFile: toAeroFile,
  fromFile: fromAeroFile,
  download: downloadAero,
  open: openAeroStorage,
} = unitStore<AeroRecord, "aero-unit", FighterChassis>({
  kind: "aero-unit",
  withDefaults,
  aUnit: "an aerospace unit",
  fileName: "aerospace-unit",
  extension: "aero",
  chassis: { kind: AERO_OMNI_KEY, fileKind: AERO_OMNI_KEY, withDefaults: fighterChassisWithDefaults },
});
