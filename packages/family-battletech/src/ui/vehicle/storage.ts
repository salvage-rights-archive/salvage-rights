// What the vehicle pages keep on the device (see ../unitStorage.ts): saved units under `vehicle-unit:` in the family store, and OmniVehicle chassis (a base and its
// configurations) under `vehicle-omni:`, each with its file (kind `vehicle` and `vehicle-omni`).
import { vehicleChassisWithDefaults } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import { withDefaults } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { unitStore } from "../unitStorage";
import type { UnitEntry, UnitStorage } from "../unitStorage";

export type VehicleEntry = UnitEntry<VehicleRecord, VehicleChassis>;
export type VehicleStorage = UnitStorage<VehicleRecord, VehicleChassis>;

/** The key prefixes of what is saved: a plain vehicle, and a chassis. */
export const VEHICLE_KEY = "vehicle-unit";
export const VEHICLE_OMNI_KEY = "vehicle-omni";

export const {
  download: downloadVehicle,
  open: openVehicleStorage,
  toFile: toVehicleFile,
  fromFile: fromVehicleFile,
} = unitStore<VehicleRecord, typeof VEHICLE_KEY, VehicleChassis>({
  kind: VEHICLE_KEY,
  withDefaults,
  aUnit: "a vehicle",
  fileName: "vehicle",
  extension: "vehicle",
  chassis: { kind: VEHICLE_OMNI_KEY, fileKind: VEHICLE_OMNI_KEY, withDefaults: vehicleChassisWithDefaults },
});
