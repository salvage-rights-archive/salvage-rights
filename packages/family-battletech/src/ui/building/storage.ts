// What the building pages keep on the device: saved gun emplacements and buildings under `building-unit:` in the family store, and the unit file (see ../unitStorage.ts).
import { withDefaults } from "../../rules/building/normal";
import type { BuildingRecord } from "../../rules/building/building";
import { unitStore } from "../unitStorage";
import type { UnitEntry, UnitStorage } from "../unitStorage";

export type BuildingEntry = UnitEntry<BuildingRecord>;
export type BuildingStorage = UnitStorage<BuildingRecord>;

export const { download: downloadBuilding, open: openBuildingStorage } = unitStore({ kind: "building-unit", withDefaults, aUnit: "a gun emplacement or building", fileName: "building", extension: "building", pictures: false });
