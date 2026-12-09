// MegaMek and MegaMekLab's aerospace unit files (.blk): aerospace and conventional fighters, small craft, DropShips, JumpShips, WarShips and space
// stations. `isAeroBlk` says whether a file is one, `fromAeroBlk` reads it and `toAeroBlk` writes it back (FixedWingSupport is the Support Vehicle
// reader's). Nothing here throws whatever it is given.
import type { AeroRecord } from "./aero";
import { fighterOmni } from "./aero-omni";
import type { FighterChassis } from "./aero-omni";
import type { Catalog } from "./catalog";

export { fromAeroBlk, isAeroBlk } from "./aero-blk-read";
export type { AeroImport } from "./aero-blk-read";
export { toAeroBlk } from "./aero-blk-write";

/** An imported OmniFighter's file as a chassis of one configuration: `fixedIds` (from `fromAeroBlk`) stay on the base, the other items are pods,
 * and the file's pod heat sinks are the configuration's. */
export function aeroOmniChassis(record: AeroRecord, fixedIds: readonly string[], catalog: Catalog, newId: () => string): FighterChassis {
  const chassis = fighterOmni.split(record, [...fixedIds], newId, catalog);
  const pods = Math.min(record.megamek?.podHeatSinks ?? 0, chassis.base.heatSinks.count);
  const [first] = chassis.configurations;
  if (pods > 0 && first) {
    chassis.base.heatSinks.count -= pods;
    first.heatSinks = pods;
  }
  return chassis;
}
