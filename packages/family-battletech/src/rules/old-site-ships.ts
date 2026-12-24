// The Gauss Bear's fighters and ships (data/old-site-ships.ts) as BattleSpace records, figure for figure as its pages print them. Custom designs, so never OFFICIAL.
import type { BsDesign } from "../data/battlespace-types";
import { GAUSS_BEAR_SHIPS, GAUSS_BEAR_SHIPS_DIGEST, gaussBearShipPage } from "../data/old-site-ships";
import type { OldShipRow } from "../data/old-site-ships";
import type { AeroRecord } from "./aero";
import { bsRecordOf } from "./battlespace-ready-made";
import type { DigestReader } from "./solaris7-sheets";

export interface OldShipDigest {
  readonly units: Readonly<Record<string, { readonly design: Omit<BsDesign, "page">; readonly texts: { readonly overview: string } }>>;
}
const rowOf = (id: string): OldShipRow | undefined => GAUSS_BEAR_SHIPS.find((row) => row[0] === id);
export const isOldSiteShip = (id: string): boolean => rowOf(id) !== undefined;

/** One of the site's vessels as an unsaved record; undefined for any other id. */
export async function oldSiteShipOf(id: string, read: DigestReader): Promise<AeroRecord | undefined> {
  const row = rowOf(id);
  const unit = row === undefined ? undefined : (await read<OldShipDigest>(GAUSS_BEAR_SHIPS_DIGEST)).units[id];
  if (row === undefined || unit === undefined) return undefined;
  const { design, texts } = structuredClone(unit);
  const record = bsRecordOf({ ...design, page: 1 });
  delete record.official;
  record.id = id;
  const si = Number(design.extras?.["Structural Integrity"]);
  if (si > 0) record.si = si;
  record.notes = {
    ...record.notes,
    overview: texts.overview,
    credit: `Designed by the Gauss Bear. The site is gone from the web; a copy of the page: ${gaussBearShipPage(row[5])}`,
    ...(design.slips === undefined ? {} : { slips: design.slips.join(" ") }),
  };
  return record;
}
