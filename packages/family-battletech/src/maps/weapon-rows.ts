/**
 * Every weapon of the equipment catalog as the board reads it, by name. The table server holds this and not the catalog
 * (table/weapon-table.json, made by scripts/build-weapon-table.mjs), to check the weapons of a unit a player places.
 */
import type { Catalog } from "../rules/catalog";
import { readWeapons, type BoardWeapon } from "./weapons";

/** The figures of a weapon: what a unit's weapon carries apart from where it is mounted. */
export type WeaponRow = Pick<BoardWeapon, "name" | "minimum" | "short" | "medium" | "long" | "damage" | "heat" | "missiles" | "group" | "streak" | "type">;

/** One name may stand for more than one weapon (an Inner Sphere and a Clan laser), so each name keeps them all. */
export function weaponRows(catalog: Catalog): Record<string, WeaponRow[]> {
  const rows: Record<string, WeaponRow[]> = {};
  const seen = new Set<string>();
  for (const { id } of catalog.all()) {
    // One mount with no id or location: the row's figures and nothing else.
    for (const weapon of readWeapons([{ equipmentId: id }], (one) => catalog.byId(one))) {
      const key = JSON.stringify(weapon);
      if (seen.has(key)) continue;
      seen.add(key);
      (rows[weapon.name] ??= []).push(weapon);
    }
  }
  return Object.fromEntries(Object.entries(rows).sort(([a], [b]) => (a < b ? -1 : 1)));
}
