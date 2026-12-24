// The fighters and ships of old sites (data/old-site-ships.ts) as BattleSpace records, figure for figure as the pages print them. Custom designs, so never OFFICIAL.
import type { BsDesign } from "../data/battlespace-types";
import { GAUSS_BEAR_SHIPS, GAUSS_BEAR_SHIPS_DIGEST, MARAUDER_SHIPS, MARAUDER_SHIPS_DIGEST, MARAUDER_SHIPS_PAGE, gaussBearShipPage } from "../data/old-site-ships";
import type { OldShipRow } from "../data/old-site-ships";
import type { AeroRecord } from "./aero";
import { bsRecordOf } from "./battlespace-ready-made";
import type { DigestReader } from "./solaris7-sheets";

export interface OldShipDigest {
  readonly units: Readonly<Record<string, { readonly design: Omit<BsDesign, "page">; readonly texts: { readonly overview: string } }>>;
}
const SITES: readonly { readonly rows: readonly OldShipRow[]; readonly digest: string; readonly by: string; readonly page: (row: OldShipRow) => string }[] = [
  { rows: GAUSS_BEAR_SHIPS, digest: GAUSS_BEAR_SHIPS_DIGEST, by: "the Gauss Bear", page: (row) => gaussBearShipPage(row[5]) },
  { rows: MARAUDER_SHIPS, digest: MARAUDER_SHIPS_DIGEST, by: "Marauder, for Marauder's BattleTech Site", page: () => MARAUDER_SHIPS_PAGE },
];
const siteOf = (id: string) => SITES.find((site) => site.rows.some((row) => row[0] === id));
export const isOldSiteShip = (id: string): boolean => siteOf(id) !== undefined;

/** One of the sites' vessels as an unsaved record; undefined for any other id. */
export async function oldSiteShipOf(id: string, read: DigestReader): Promise<AeroRecord | undefined> {
  const site = siteOf(id);
  const row = site?.rows.find((one) => one[0] === id);
  const unit = site === undefined ? undefined : (await read<OldShipDigest>(site.digest)).units[id];
  if (site === undefined || row === undefined || unit === undefined) return undefined;
  const { design, texts } = structuredClone(unit);
  const record = bsRecordOf({ ...design, page: 1 });
  delete record.official;
  record.id = id;
  const si = Number(design.extras?.["Structural Integrity"]);
  if (si > 0) record.si = si;
  record.notes = {
    ...record.notes,
    overview: texts.overview,
    credit: `Designed by ${site.by}. The site is gone from the web; a copy of the page: ${site.page(row)}`,
    ...(design.slips === undefined ? {} : { slips: design.slips.join(" ") }),
  };
  return record;
}
