/** The compact weapon table (maps/weapon-rows.ts), as the board's checks read it. */
import type { WeaponRow } from "../maps/weapon-rows";
import rows from "./weapon-table.json";

export function weaponTable(): ReadonlyMap<string, readonly WeaponRow[]> {
  return new Map(Object.entries(rows as Record<string, WeaponRow[]>));
}
