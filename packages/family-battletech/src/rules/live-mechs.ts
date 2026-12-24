// The text-only 'Mechs of sites still online (data/live-mechs.ts) as Classic records, under the rules of their day: Master Rules, Revised, unless the site names others.
// An OmniMech is one unit: its base with every configuration the site has, opened by its own id or by the id of a configuration.
import { LIVE_MECHS, LIVE_MECHS_DIGEST } from "../data/live-mechs";
import type { LiveMechRow } from "../data/live-mechs";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import { resolveConfiguration, splitRecord } from "./omni";
import type { OmniChassis } from "./omni";
import type { Solaris7Omni } from "./solaris7-omnis";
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

/** The record, and on an OmniMech the mounts its file does not mark as pods: the base's. */
function recordOf(row: LiveMechRow, file: string, catalog: Catalog): { record: MechRecord; fixedIds: readonly string[] } {
  const [id, chassis, model, , site, , , , unused] = row;
  const result = fromMtf(unitFileText(chassis, model, file), catalog, site.edition ?? "master-rules-revised", new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = site.joke === true ? "unlimited" : "fan-made";
  if (unused !== undefined) record.asDesigned = { unusedTons: unused };
  record.notes = { ...record.notes, overview: notesOf(row) };
  return { record, fixedIds: result.fixedIds ?? [] };
}

/** An OmniMech with this id, or the one this configuration belongs to; undefined for any other id. */
export async function liveOmniMechOf(id: string, catalog: Catalog, read: DigestReader): Promise<Solaris7Omni<OmniChassis> | undefined> {
  const omni = BY_ID.get(id)?.[9] ?? id;
  const rows = LIVE_MECHS.filter((row) => row[9] === omni);
  if (rows.length === 0) return undefined;
  const { mechs } = await read<LiveMechsDigest>(LIVE_MECHS_DIGEST);
  const parts = rows.flatMap((row) => {
    const file = mechs[row[0]];
    if (file === undefined) return [];
    const { record, fixedIds } = recordOf(row, file, catalog);
    // Each mount's id is its configuration's own: two configurations of one chassis then never share one.
    const idOf = (mount: string): string => `${row[0]}-${mount}`;
    const own: MechRecord = { ...record, id: omni, unitType: "omnimech", mounts: record.mounts.map((mount) => ({ ...mount, id: idOf(mount.id) })) };
    return [{ code: row[2], part: splitRecord(own, fixedIds.map(idOf), () => row[0]) }];
  });
  const chassis = parts[0]?.part;
  if (chassis === undefined) return undefined;
  // Every configuration is on the first one's base, and goes by the name its page gives it.
  chassis.configurations = parts.flatMap(({ code, part }) =>
    part.configurations.map((configuration) => {
      const named = { ...configuration, code, notes: part.notes };
      delete named.name;
      return named;
    }),
  );
  return { chassis, configurationId: BY_ID.has(id) ? id : undefined };
}

/** One of them as an unsaved record (a configuration of an OmniMech on its base); undefined for any other id. */
export async function liveMechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = BY_ID.get(id);
  if (row === undefined) return undefined;
  const omni = await liveOmniMechOf(id, catalog, read);
  if (omni !== undefined) return resolveConfiguration(omni.chassis, id);
  const file = (await read<LiveMechsDigest>(LIVE_MECHS_DIGEST)).mechs[id];
  return file === undefined ? undefined : recordOf(row, file, catalog).record;
}
