// The vehicles of sites still online (data/live-vehicles.ts) as Classic records, under the rules their pages were made for: Total Warfare, or Master Rules, Revised where the site names no other.
import { LIVE_VEHICLES, LIVE_VEHICLES_DIGEST, LIVE_VEHICLES_PAGE, liveVehicleSite } from "../data/live-vehicles";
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
  const [, chassis, model, tons, remark, page = LIVE_VEHICLES_PAGE, by] = row;
  const site = liveVehicleSite(row);
  const record = vehicleFromBuild({ id, chassis, model, tons }, build, catalog, site.edition ?? "master-rules-revised");
  record.notes = {
    ...record.notes,
    notes: [
      `${by === undefined ? "From" : `Designed by ${by}, from`} the site ${site.maker}. It is still online, and its page for this vehicle is there: ${page}`,
      `Built here under ${site.edition === undefined ? "Master Rules, Revised" : "Total Warfare"}.`,
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}
