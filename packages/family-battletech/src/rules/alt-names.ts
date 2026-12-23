// Other tools' names for our rows (data/alt-names.ts, and MegaMek's generated list in data/megamek-names.ts): the row a name stands for, for
// the converters, and every name a row goes by, for the pages that show them.
import { ALT_NAMES, ALT_SOURCE_NAMES } from "../data/alt-names";
import type { AltName, AltSource } from "../data/alt-names";
import { MEGAMEK_ALIASES, MEGAMEK_INTERNAL } from "../data/megamek-names";
import type { Catalog, EquipmentRow } from "./catalog";
import type { LocationCode, TechBase } from "./mech";

const normalize = (name: string) => name.toLowerCase().replace(/[\s\-/.]/g, "");

const index = new Map<string, AltName[]>();
for (const [source, names] of Object.entries(ALT_NAMES) as [AltSource, AltName[]][]) {
  for (const entry of names) {
    if (entry.writeOnly) continue;
    const key = `${source}|${normalize(entry.name)}`;
    index.set(key, [...(index.get(key) ?? []), entry]);
  }
}

/** The row an entry names in one tech base: its id as given, or the id with that tech base's ending. */
function rowOf(id: string, tech: TechBase, catalog: Catalog): EquipmentRow | undefined {
  const exact = catalog.byId(id);
  if (exact) return exact.techBase === tech ? exact : undefined;
  return catalog.byId(`${id}-${tech === "clan" ? "clan" : "is"}`);
}

/** The row a tool's name stands for in one tech base, by the hand-kept table; `year` picks between rows a name covers by date. */
export function altRow(source: AltSource, name: string, tech: TechBase, catalog: Catalog, year?: number | null): EquipmentRow | undefined {
  for (const entry of index.get(`${source}|${normalize(name)}`) ?? []) {
    if (year != null && ((entry.from !== undefined && year < entry.from) || (entry.to !== undefined && year > entry.to))) continue;
    const row = entry.bothSides ? catalog.byId(entry.id) : rowOf(entry.id, tech, catalog);
    if (row) return row;
  }
  return undefined;
}

/** The locations whose part faces the rear, for a tool's name that says how an item faces (data/alt-names.ts `rear`); undefined for any other name. */
export function altRear(source: AltSource, name: string): LocationCode[] | undefined {
  return index.get(`${source}|${normalize(name)}`)?.find((entry) => entry.rear !== undefined)?.rear;
}

/** The tool's name for a row whose name says how it faces, given the locations of its mounts that face the rear: the name whose locations are the
 * same, else one with as many (one group of each facing, whichever side). Undefined where the row has no such names. */
export function altNameFacing(source: AltSource, rowId: string, rear: readonly LocationCode[]): string | undefined {
  const stem = rowId.replace(/-(is|clan)$/, "");
  const named = ALT_NAMES[source].filter((entry) => entry.rear !== undefined && (entry.id === rowId || entry.id === stem));
  const same = (a: readonly LocationCode[]) => a.length === rear.length && a.every((code) => rear.includes(code));
  return (named.find((entry) => same(entry.rear ?? [])) ?? named.find((entry) => entry.rear?.length === rear.length))?.name;
}

/** The tool's id for a row from the hand-kept table, for writing: the first plain entry naming the row (not one told apart by facing). */
export function altWritten(source: AltSource, row: EquipmentRow): AltName | undefined {
  const stem = row.id.replace(/-(is|clan)$/, "");
  return ALT_NAMES[source].find((entry) => (entry.id === row.id || entry.id === stem) && (entry.kind ?? "id") === "id" && entry.rear === undefined);
}

/** One other name a row goes by, and whose it is. */
export interface RowAltName {
  source: AltSource | "ours" | "sheet";
  sourceName: string;
  name: string;
  kind: "id" | "name";
  from?: number;
  to?: number;
}

/** Every other name a row goes by: our own aliases and record sheet spellings first, then each tool's, MegaMek's written id first. */
export function altNamesOf(row: EquipmentRow, sheetAliases: readonly string[] = []): RowAltName[] {
  const out: RowAltName[] = [];
  const seen = new Set<string>();
  const add = (n: RowAltName) => {
    const key = `${n.source}|${normalize(n.name)}|${String(n.from)}|${String(n.to)}`;
    if (seen.has(key) || normalize(n.name) === normalize(row.name)) return;
    seen.add(key);
    out.push(n);
  };
  for (const name of row.aliases) add({ source: "ours", sourceName: "Also called", name, kind: "name" });
  for (const name of sheetAliases) add({ source: "sheet", sourceName: "Record sheets", name, kind: "name" });
  const written = Object.hasOwn(MEGAMEK_INTERNAL, row.id) ? MEGAMEK_INTERNAL[row.id] : undefined;
  if (written) add({ source: "megamek", sourceName: ALT_SOURCE_NAMES.megamek, name: written, kind: "id" });
  const tech = row.techBase === "clan" ? "clan" : "inner-sphere";
  for (const [key, id] of Object.entries(MEGAMEK_ALIASES)) {
    if (id === row.id && key.startsWith(`${tech}|`)) add({ source: "megamek", sourceName: ALT_SOURCE_NAMES.megamek, name: key.slice(tech.length + 1), kind: "name" });
  }
  const stem = row.id.replace(/-(is|clan)$/, "");
  for (const [source, names] of Object.entries(ALT_NAMES) as [AltSource, AltName[]][]) {
    for (const entry of names) {
      if (entry.id !== row.id && entry.id !== stem) continue;
      add({ source, sourceName: ALT_SOURCE_NAMES[source], name: entry.name, kind: entry.kind ?? "id", ...(entry.from === undefined ? {} : { from: entry.from }), ...(entry.to === undefined ? {} : { to: entry.to }) });
    }
  }
  return out;
}
