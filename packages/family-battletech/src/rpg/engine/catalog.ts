// The equipment catalog: what an edition's equipment steps offer and what a character's sheet reads. Each module holds its own weapons,
// armor and gear (`module.catalog`); the gear printed in magazines (rpg/gear) is one shared table that every module reads through the
// canon table (canon.ts), so a record is written once and an edition overlay holds only what that edition changes.
import { SHARED_GEAR } from "../gear";
import { itemStanding } from "./canon";
import type { Standing } from "./canon";
import type { GearCategory, ItemDef, RpgModule } from "./module";

export interface CatalogEntry {
  /** The item as this edition reads it: the edition's overlay and any completed figures applied. */
  def: ItemDef;
  standing: Standing;
}

/** The item as one edition reads it: the base record, the figures completed from outside references, then that edition's overlay. */
export function resolveItem(def: ItemDef, edition: RpgModule["id"]): ItemDef {
  const overlay = def.edition?.[edition];
  if (overlay === undefined && def.completed === undefined) return def;
  const resolved: ItemDef = { ...def, ...overlay, stats: { ...def.stats, ...def.completed, ...overlay?.stats } };
  delete resolved.edition;
  return resolved;
}

const nativeItems = (module: RpgModule): ItemDef[] => [...(module.items ?? []), ...(module.catalog?.weapons ?? []), ...(module.catalog?.armor ?? []), ...(module.catalog?.gear ?? [])];

/** Every item the module could read, legal here or not (a saved character keeps what it took; the rules check reports it). */
export function findItem(module: RpgModule, id: string): ItemDef | undefined {
  const def = nativeItems(module).find((i) => i.id === id) ?? SHARED_GEAR.find((i) => i.id === id);
  return def === undefined ? undefined : resolveItem(def, module.id);
}

/** The items a step of the given list offers in this edition: its own, and the shared gear where the canon table carries it (canon, or Licensed non-canon). Players' own gear comes along only when `fan` asks for it. */
export function catalogFor(module: RpgModule, list: string, category?: GearCategory, fan = false): CatalogEntry[] {
  return [...nativeItems(module), ...SHARED_GEAR]
    .filter((i) => i.list === list && (category === undefined || i.category === category))
    .flatMap((def): CatalogEntry[] => {
      const standing = itemStanding(def, module.id);
      return standing === undefined || (standing === "fan-made" && !fan) ? [] : [{ def: resolveItem(def, module.id), standing }];
    });
}
