// mordel.net's whole list of designs, for the list of every unit: fetched with the player's own key, never with ours, and kept on this device so the
// list opens at once next time. Only the light row is kept (name, type, tons, designer, and whether it is official and in the Master Unit List); the design itself
// stays on mordel.net and is loaded by the import page, with the same key, when the player asks for it.
import { createMordelClient } from "../mordel-client";
import type { MordelListRow, MordelResult } from "../mordel-client";

/** The kinds mordel.net serves, and the words the list uses for them. */
export const MORDEL_KINDS: Readonly<Record<string, string>> = { bm: "'Mech", im: "IndustrialMech", cv: "Vehicle", pm: "ProtoMech" };

export interface MordelList {
  /** When it was fetched, as an ISO date and time. */
  readonly fetched: string;
  readonly rows: readonly MordelListRow[];
  /** True when mordel.net had more pages than we read. */
  readonly truncated: boolean;
}

const DB = "salvage-rights-mordel-list";
const STORE = "list";
const KEY = "all";
/** A list older than this is offered for a refresh. */
export const MORDEL_LIST_DAYS = 7;

function open(): Promise<IDBDatabase | undefined> {
  if (typeof indexedDB === "undefined") return Promise.resolve(undefined);
  return new Promise((resolve) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      resolve(undefined);
    };
  });
}

/** The list kept on this device, if one is. A device that keeps nothing (private window) answers undefined. */
export async function storedMordelList(): Promise<MordelList | undefined> {
  const db = await open();
  if (db === undefined) return undefined;
  return new Promise((resolve) => {
    const request = db.transaction(STORE).objectStore(STORE).get(KEY);
    request.onsuccess = () => {
      const value: unknown = request.result;
      resolve(isList(value) ? value : undefined);
      db.close();
    };
    request.onerror = () => {
      resolve(undefined);
      db.close();
    };
  });
}

async function keep(list: MordelList | undefined): Promise<void> {
  const db = await open();
  if (db === undefined) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    if (list === undefined) tx.objectStore(STORE).delete(KEY);
    else tx.objectStore(STORE).put(list, KEY);
    tx.oncomplete = () => {
      resolve();
    };
    tx.onerror = () => {
      resolve();
    };
  });
  db.close();
}

/** Removes the kept list (the key's removal does it too). */
export const forgetMordelList = (): Promise<void> => keep(undefined);

const isList = (value: unknown): value is MordelList =>
  typeof value === "object" && value !== null && typeof (value as MordelList).fetched === "string" && Array.isArray((value as MordelList).rows);

/** Fetches the whole list with the player's key, page by page, and keeps it. `onProgress` gets the rows read so far. */
export async function fetchMordelList(options: { key: string; onProgress?: (rows: number) => void; fetch?: typeof fetch; wait?: (ms: number) => Promise<void> }): Promise<MordelResult<MordelList>> {
  const client = createMordelClient({ key: options.key, fetch: options.fetch, wait: options.wait });
  const result = await client.allUnits(options.onProgress);
  if (!result.ok) return result;
  const list: MordelList = { fetched: new Date().toISOString(), rows: result.value.rows, truncated: result.value.truncated };
  await keep(list);
  return { ok: true, value: list };
}

/** True when the kept list is older than a week. */
export const mordelListOld = (list: MordelList, now = Date.now()): boolean => now - Date.parse(list.fetched) > MORDEL_LIST_DAYS * 24 * 3600 * 1000;

export const mordelUnitPage = (row: Pick<MordelListRow, "unitType" | "id">): string => `https://www.mordel.net/tro.php?a=vt&ut=${row.unitType}&id=${String(row.id)}`;
/** Our import page, which asks for the player's key and loads the design from mordel.net. */
export const mordelImportHref = (row: Pick<MordelListRow, "unitType" | "id">): string => `/battletech/classic/import?ref=${encodeURIComponent(`${row.unitType} ${String(row.id)}`)}`;
export const mulPage = (mulId: number): string => `https://masterunitlist.info/Unit/Details/${String(mulId)}`;

/** Official: mordel.net marks the design canon, or knows its Master Unit List number. */
export const mordelOfficial = (row: Pick<MordelListRow, "canon" | "mulId">): boolean => row.canon === true || row.mulId !== undefined;

export type MordelShow = "all" | "official" | "fan";
export const MORDEL_SHOW: readonly (readonly [MordelShow, string])[] = [
  ["all", "Every design"],
  ["official", "Official designs only"],
  ["fan", "Fan-made designs only"],
];

/** The rows a search names: every word in the name, designer, kind or tonnage. At most `limit` are returned, official ones first. */
export function searchMordel(rows: readonly MordelListRow[], words: readonly string[], show: MordelShow = "all", limit = 100): { shown: MordelListRow[]; total: number } {
  if (words.length === 0) return { shown: [], total: 0 };
  const hits = rows.filter((row) => {
    if (show !== "all" && mordelOfficial(row) !== (show === "official")) return false;
    const text = `${row.name} ${row.designer} ${MORDEL_KINDS[row.unitType] ?? row.unitType} ${String(row.tons)} tons`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  hits.sort((a, b) => Number(mordelOfficial(b)) - Number(mordelOfficial(a)) || a.name.localeCompare(b.name, "en", { numeric: true }));
  return { shown: hits.slice(0, limit), total: hits.length };
}
