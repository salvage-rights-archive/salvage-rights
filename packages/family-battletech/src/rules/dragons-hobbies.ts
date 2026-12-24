// The 'Mechs of the Dragon's Hobbies web site (data/dragons-hobbies-units.ts) as Classic records, under Master Rules, Revised: the rules they were drawn up by, and
// the ones that give the Battle Values their pages print. The unit files are in the site's Dig Digest, fetched when a design is opened. An OmniMech is
// one unit, its base with every configuration the site has.
import { DRAGONS_HOBBIES_DIGEST, dragonsHobbiesPage } from "../data/dragons-hobbies";
import { DRAGONS_HOBBIES_OMNIS, DRAGONS_HOBBIES_UNITS } from "../data/dragons-hobbies-units";
import type { DragonsHobbiesOmniRow, DragonsHobbiesRow } from "../data/dragons-hobbies-units";
import type { Catalog } from "./catalog";
import type { MechRecord } from "./mech";
import { fromMtf } from "./mordel-files";
import { unmarkOfficial } from "./official";
import { defaultFixedMounts, resolveConfiguration, splitRecord } from "./omni";
import type { OmniChassis } from "./omni";
import type { DigestReader } from "./solaris7-sheets";
import { unitFileText } from "./unit-file";

const BY_ID = new Map(DRAGONS_HOBBIES_UNITS.map((row) => [row[0], row]));
const OMNI_OF = new Map<string, DragonsHobbiesOmniRow>(DRAGONS_HOBBIES_OMNIS.flatMap((row) => [row[0], ...row[1]].map((id) => [id, row] as const)));
export const dragonsHobbiesRow = (id: string): DragonsHobbiesRow | undefined => BY_ID.get(id);
export const dragonsHobbiesOmniRow = (id: string): DragonsHobbiesOmniRow | undefined => OMNI_OF.get(id);

/** The site's digest: the unit file of each design by its id, in the form of the Solaris7 ones (rules/unit-file.ts). */
export interface DragonsHobbiesDigest {
  readonly mechs: Readonly<Record<string, string>>;
}

/** Whose design it is, where it is from, and what we chose. */
function notes(row: DragonsHobbiesRow): string {
  const [, , , , by, page, unused, remark] = row;
  return [
    `Designed by ${by}, for the BattleTechnical pages of the Dragon's Hobbies web site. The site is still online, and its story and pictures are there: ${dragonsHobbiesPage(page)}`,
    "Built here under Master Rules, Revised.",
    "The page says what each location holds, not in which slot, so the order of the slots is our choice.",
    ...(unused > 0 ? [`The design leaves ${String(unused)} ${unused === 1 ? "ton" : "tons"} unused, as its page prints it.`] : []),
    ...(remark === undefined ? [] : [remark]),
  ].join(" ");
}

function recordOf(row: DragonsHobbiesRow, file: string, catalog: Catalog): MechRecord {
  const [id, chassis, model, , , , unused, , kept] = row;
  const result = fromMtf(unitFileText(chassis, model, file), catalog, "master-rules-revised", new Date().toISOString(), () => id);
  if (!result.ok) throw new Error(`${id}: ${result.message}`);
  const { record } = result;
  // It did not come from mordel.net, so it carries no credit to it.
  delete record.source;
  unmarkOfficial(record);
  record.rulesLevel = "fan-made";
  if (unused > 0 || kept !== undefined) record.asDesigned = { ...(unused > 0 ? { unusedTons: unused } : {}), ...(kept === undefined ? {} : { kept: [...kept] }) };
  record.notes = { ...record.notes, overview: notes(row) };
  return record;
}

export interface DragonsHobbiesOmni {
  readonly chassis: OmniChassis;
  /** The configuration asked for by its own id; undefined where the OmniMech itself was. */
  readonly configurationId: string | undefined;
}
/** An OmniMech with this id, or the one this configuration belongs to; undefined for any other id. */
export async function dragonsHobbiesOmniOf(id: string, catalog: Catalog, read: DigestReader): Promise<DragonsHobbiesOmni | undefined> {
  const omni = OMNI_OF.get(id);
  if (omni === undefined) return undefined;
  const { mechs } = await read<DragonsHobbiesDigest>(DRAGONS_HOBBIES_DIGEST);
  const parts = omni[1].flatMap((layout) => {
    const row = BY_ID.get(layout);
    const file = mechs[layout];
    if (row === undefined || file === undefined) return [];
    const record: MechRecord = { ...recordOf(row, file, catalog), id: omni[0], unitType: "omnimech" };
    // Each mount's id is its layout's own: two layouts of one chassis then never share one.
    record.mounts = record.mounts.map((mount, i) => ({ ...mount, id: `${layout}-${String(i + 1)}` }));
    return [splitRecord(record, defaultFixedMounts(record, catalog), () => layout)];
  });
  const [chassis] = parts;
  if (chassis === undefined) return undefined;
  // Every layout is on the first one's base, and goes by the name its page gives it.
  chassis.configurations = parts.flatMap((part) =>
    part.configurations.map((configuration) => {
      const named = { ...configuration, code: BY_ID.get(configuration.id)?.[2] ?? configuration.code, notes: part.notes };
      delete named.name;
      return named;
    }),
  );
  return { chassis, configurationId: id === omni[0] ? undefined : id };
}

/** One of the site's designs as an unsaved record (a configuration of an OmniMech on its base); undefined for any other id. */
export async function dragonsHobbiesMechOf(id: string, catalog: Catalog, read: DigestReader): Promise<MechRecord | undefined> {
  const row = BY_ID.get(id);
  if (row === undefined) return undefined;
  const omni = await dragonsHobbiesOmniOf(id, catalog, read);
  if (omni !== undefined) return resolveConfiguration(omni.chassis, id);
  const file = (await read<DragonsHobbiesDigest>(DRAGONS_HOBBIES_DIGEST)).mechs[id];
  return file === undefined ? undefined : recordOf(row, file, catalog);
}
