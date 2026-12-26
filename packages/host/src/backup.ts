// The backup of everything kept on this device: the settings and every game's saved work. A game need not be placed on the site: one that was here
// once and left work behind is found by its database.
import { OWN_STORES, exportBackup, isModuleId, openStore, storedNamespaces } from "@salvage-rights/shared";
import type { BackupStore, ModuleDescription } from "@salvage-rights/shared";
import { saveFile } from "./save-file";

/** The keys to leave out of each store this build knows, by namespace. */
export const knownStores = (modules: readonly ModuleDescription[]): Map<string, readonly string[]> =>
  new Map([["host", []], ...modules.map(({ storage }) => [storage.name, storage.privateKeys] as const)]);

/** Of these namespaces, the saved work of games that are not on the site. What a game only downloaded is no work of the player's, so it stays out. */
export function unknownGames(namespaces: Iterable<string>, modules: readonly ModuleDescription[]): string[] {
  const known = new Set([...knownStores(modules).keys(), ...OWN_STORES, ...modules.flatMap(({ storage }) => storage.downloads ?? [])]);
  return [...namespaces].filter((name) => isModuleId(name) && !known.has(name));
}

export const openAll = (modules: readonly ModuleDescription[], others: string[]): Promise<BackupStore[]> =>
  Promise.all([...knownStores(modules), ...others.map((name) => [name, []] as const)].map(async ([name, omit]) => ({ store: await openStore(name), omit })));

/** Makes the backup file and hands it to the browser to save. */
export async function downloadBackup(modules: readonly ModuleDescription[]): Promise<void> {
  const file = await exportBackup(await openAll(modules, unknownGames(await storedNamespaces(), modules)));
  saveFile(`salvage-rights-backup-${file.exportedAt.slice(0, 10)}.json`, JSON.stringify(file));
}
