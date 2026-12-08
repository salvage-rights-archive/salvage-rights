// What the simplified fighter's builder keeps on the device: saved fighters under `fighter:` in the family store (the Rules of Warfare's one-page
// system, pp. 70-75). A saved fighter is read back leniently (`fighterWithDefaults`), so one from an earlier or later version keeps what this version
// does not know; one that is not a fighter is reported, never thrown or dropped.
import { openStore } from "@salvage-rights/shared";
import { fighterWithDefaults } from "../../../rules/simplified-fighter";
import type { SimplifiedFighterRecord } from "../../../rules/simplified-fighter";

/** The prefix of the saved keys, with its colon. */
export const FIGHTER_KEY = "fighter";

export interface FighterEntry {
  id: string;
  record?: SimplifiedFighterRecord;
  savedAt?: string;
  unreadable?: string;
}

export interface FighterStorage {
  persistent: boolean;
  list(): Promise<FighterEntry[]>;
  get(id: string): Promise<FighterEntry | undefined>;
  save(record: SimplifiedFighterRecord): Promise<void>;
  remove(id: string): Promise<void>;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

export async function openFighterStorage(): Promise<FighterStorage> {
  const store = await openStore("battletech");
  const entryOf = (id: string, stored: unknown): FighterEntry => {
    if (!isObject(stored)) return { id, unreadable: "This saved fighter is not in a form the app understands." };
    const savedAt = typeof stored.savedAt === "string" ? stored.savedAt : undefined;
    const record = fighterWithDefaults(stored.record, id);
    return record ? { id, record, savedAt } : { id, savedAt, unreadable: "This saved fighter is damaged or from a later version." };
  };
  const prefix = `${FIGHTER_KEY}:`;
  return {
    persistent: store.persistent,
    list: async () => {
      const keys = (await store.keys()).filter((key) => key.startsWith(prefix));
      const entries = await Promise.all(keys.map(async (key) => entryOf(key.slice(prefix.length), await store.get<unknown>(key))));
      return entries.sort((a, b) => (b.savedAt ?? "").localeCompare(a.savedAt ?? ""));
    },
    get: async (id) => {
      const stored = await store.get<unknown>(prefix + id);
      return stored === undefined ? undefined : entryOf(id, stored);
    },
    save: async (record) => {
      const clean = fighterWithDefaults(record, "");
      if (clean === undefined || clean.id === "") throw new Error("This fighter is incomplete and cannot be saved.");
      await store.set(prefix + clean.id, { record: clean, savedAt: new Date().toISOString() });
    },
    remove: (id) => store.delete(prefix + id),
  };
}
