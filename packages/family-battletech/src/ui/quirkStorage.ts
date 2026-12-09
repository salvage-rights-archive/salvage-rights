// The device's own list of custom quirks, kept in the family store beside the saved units. Deleting one here does not touch the
// units that use it: each carries its own copy of the definition.
import { openStore } from "@salvage-rights/shared";
import type { CustomQuirk } from "../data/quirks";
import { isCustomQuirk } from "../rules/quirk-shape";

const PREFIX = "custom-quirk:";

export interface QuirkStorage {
  list(): Promise<CustomQuirk[]>;
  save(quirk: CustomQuirk): Promise<void>;
  remove(id: string): Promise<void>;
}

export async function openQuirkStorage(): Promise<QuirkStorage> {
  const store = await openStore("battletech");
  return {
    async list() {
      const keys = (await store.keys()).filter((key) => key.startsWith(PREFIX));
      const kept = await Promise.all(keys.map((key) => store.get<unknown>(key)));
      return (kept.filter(isCustomQuirk) as CustomQuirk[]).sort((a, b) => a.name.localeCompare(b.name));
    },
    save: (quirk) => store.set(PREFIX + quirk.id, quirk),
    remove: (id) => store.delete(PREFIX + id),
  };
}
