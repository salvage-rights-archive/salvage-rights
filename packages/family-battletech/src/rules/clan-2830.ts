// The vehicles of Technical Readout 2830 (data/clan-2830.ts) as Classic records, under Master Rules, Revised: the rules
// James Shirley built them by, and the ones that give the Battle Values the book prints.
import { CLAN_2830_DIGEST, CLAN_2830_MODEL, CLAN_2830_UNITS, CLAN_2830_URL } from "../data/clan-2830";
import type { Clan2830Row } from "../data/clan-2830";
import type { Solaris7VehicleBuild } from "../data/solaris7-vehicle-files";
import type { Catalog } from "./catalog";
import type { DigestReader } from "./solaris7-sheets";
import { vehicleFromBuild } from "./solaris7-vehicles";
import type { VehicleRecord } from "./vehicle/vehicle";

const BY_ID = new Map(CLAN_2830_UNITS.map((row) => [row[0], row]));
export const clan2830Row = (id: string): Clan2830Row | undefined => BY_ID.get(id);

export interface Clan2830Digest {
  readonly vehicles: Readonly<Record<string, Solaris7VehicleBuild>>;
}

/** One of the book's vehicles as an unsaved record; undefined for any other id. */
export async function clan2830VehicleOf(id: string, catalog: Catalog, read: DigestReader): Promise<VehicleRecord | undefined> {
  const row = BY_ID.get(id);
  if (row === undefined) return undefined;
  const build = (await read<Clan2830Digest>(CLAN_2830_DIGEST)).vehicles[id];
  if (build === undefined) return undefined;
  const [, chassis, tons, remark, edition = "master-rules-revised"] = row;
  const record = vehicleFromBuild({ id, chassis, model: CLAN_2830_MODEL, tons }, build, catalog, edition);
  record.notes = {
    ...record.notes,
    notes: [
      `Designed by James Shirley for Technical Readout 2830, a fan book of the early Clans. The book is still online, and its story is there: ${CLAN_2830_URL}`,
      edition === "total-warfare" ? "Built here under Total Warfare, because its gear is not in Master Rules, Revised." : "Built here under Master Rules, Revised.",
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}
