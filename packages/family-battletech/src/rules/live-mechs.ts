// The text-only 'Mechs of sites still online (data/live-mechs.ts) as Classic records, under the rules of their day: Master Rules, Revised, unless the site names others.
import { LIVE_MECHS, LIVE_MECHS_DIGEST } from "../data/live-mechs";
import type { LiveMechRow } from "../data/live-mechs";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import type { DigestReader } from "./solaris7-sheets";
import { unitFileText } from "./unit-file";

const BY_ID = new Map(LIVE_MECHS.map((row) => [row[0], row]));
export const isLiveMech = (id: string): boolean => BY_ID.has(id);

/** Unit files by id, in the form of the Solaris7 ones (rules/unit-file.ts). */
export interface LiveMechsDigest {
  readonly mechs: Readonly<Record<string, string>>;
}

const notesOf = ([, , , , site, page, by, remark]: LiveMechRow): string =>
  [
    `${by === undefined ? "From" : `Designed by ${by}, from`} the site ${site.maker}. It is still online, and its story is there: ${page}`,
    `Built here under ${site.edition === undefined ? "Master Rules, Revised" : "Total Warfare"}. Where the page does not say which slot an item is in, that is our choice.`,
    ...(remark === undefined ? [] : [remark]),
  ].join(" ");

/** One of them as an unsaved record; undefined for any other id. */
export async function liveMechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = BY_ID.get(id);
  const file = row === undefined ? undefined : (await read<LiveMechsDigest>(LIVE_MECHS_DIGEST)).mechs[id];
  if (row === undefined || file === undefined) return undefined;
  const result = fromMtf(unitFileText(row[1], row[2], file), catalog, row[4].edition ?? "master-rules-revised", new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  const unused = row[8];
  if (unused !== undefined) record.asDesigned = { unusedTons: unused };
  record.notes = { ...record.notes, overview: notesOf(row) };
  return record;
}
