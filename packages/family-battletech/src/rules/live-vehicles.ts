// The vehicles of sites still online (data/live-vehicles.ts) as Classic records, under Total Warfare, the rules their sheets were made for.
import { LIVE_VEHICLES, LIVE_VEHICLES_DIGEST, LIVE_VEHICLES_PAGE, LIVE_VEHICLES_SITE } from "../data/live-vehicles";
import type { Solaris7VehicleBuild } from "../data/solaris7-vehicle-files";
import type { Catalog } from "./catalog";
import type { DigestReader } from "./solaris7-sheets";
import { vehicleFromBuild } from "./solaris7-vehicles";
import type { VehicleRecord } from "./vehicle/vehicle";

const BY_ID = new Map(LIVE_VEHICLES.map((row) => [row[0], row]));
export const isLiveVehicle = (id: string): boolean => BY_ID.has(id);

export interface LiveVehiclesDigest {
  readonly vehicles: Readonly<Record<string, Solaris7VehicleBuild>>;
}

/** One of them as an unsaved record; undefined for any other id. */
export async function liveVehicleOf(id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> {
  const row = BY_ID.get(id);
  const build = row === undefined ? undefined : (await read<LiveVehiclesDigest>(LIVE_VEHICLES_DIGEST)).vehicles[id];
  if (row === undefined || build === undefined) return undefined;
  const [, chassis, model, tons, remark] = row;
  const record = vehicleFromBuild({ id, chassis, model, tons }, build, catalog, "total-warfare");
  record.notes = {
    ...record.notes,
    notes: [
      `From the site ${LIVE_VEHICLES_SITE.maker}. It is still online, and its rules for this vehicle are there: ${LIVE_VEHICLES_PAGE}`,
      "Built here under Total Warfare from its printed sheet.",
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}
