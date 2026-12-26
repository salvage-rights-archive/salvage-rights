// The groups of the Fan equipment page. Every item has one kind, and every kind is in one group (data/gear-kinds.ts).
import { GEAR_KIND_IDS } from "../../data/gear-kinds";
import type { EquipmentRow } from "../../rules/catalog";

export const GEAR_GROUPS = [
  { name: "Weapons", kinds: ["Energy", "Ballistic", "Missile", "Artillery", "Melee", "Thrown, placed and pods"] },
  { name: "Ship equipment", kinds: ["Ship weapons", "Ship systems"] },
  { name: "Ammo", kinds: ["Special rounds"] },
  { name: "Protection", kinds: ["Armor and shields", "Defensive systems"] },
  { name: "Power and movement", kinds: ["Heat", "Jump, boosters and drives"] },
  { name: "Electronics", kinds: ["Targeting", "ECM and probes", "Command and comms", "Cockpits"] },
  { name: "Personnel gear", kinds: ["Personal weapons", "Armor", "Infantry gear", "Pilots"] },
  { name: "Special", kinds: ["Weapon add-ons", "Drones", "Field gear and lights"] },
  { name: "Not sorted yet", kinds: ["Other items"] },
] as const satisfies readonly { readonly name: string; readonly kinds: readonly (keyof typeof GEAR_KIND_IDS | "Other items")[] }[];
export type GearKind = (typeof GEAR_GROUPS)[number]["kinds"][number];
export const PERSONNEL_KINDS: readonly GearKind[] = GEAR_GROUPS[6].kinds;

const KIND_OF = new Map<string, GearKind>(Object.entries(GEAR_KIND_IDS).flatMap(([kind, ids]) => ids.map((id) => [id, kind as GearKind] as const)));
export const kindOfGear = (id: string): GearKind => KIND_OF.get(id) ?? "Other items";

/** Ammunition whose name is not its weapon's. */
const WEAPON_OF: Readonly<Record<string, string>> = {
  "ammo-recoilless-rifle-vehicle-is": "recoilless-rifle-vehicle-is",
  "ammo-mech-buster-light-is": "mech-buster-light-is",
  "ammo-mech-buster-heavy-is": "mech-buster-heavy-is",
  "ammo-hm-support-machine-gun-34-is": "hm-support-machine-gun-is",
};
interface MadeRow {
  readonly row: EquipmentRow;
  readonly maker: string;
}
/** The weapon each plain ammunition is for, by its id. Ammunition for a weapon that is not a fan's is a special round, and has a place of its own. */
export function weaponsOfAmmo(gear: readonly MadeRow[]): Map<string, string> {
  const pairs = new Map<string, string>();
  for (const { row, maker } of gear) {
    if (row.kind !== "ammunition" || KIND_OF.has(row.id)) continue;
    const name = row.name.replace(/\s*\(?ammo(nition)?\)?.*$/i, "").trim().toLowerCase();
    const same = gear.filter((one) => one.maker === maker && one.row.kind !== "ammunition" && one.row.name.toLowerCase() === name);
    const weapon = WEAPON_OF[row.id] ?? (same.find((one) => one.row.techBase === row.techBase) ?? same[0])?.row.id;
    if (weapon !== undefined) pairs.set(row.id, weapon);
  }
  return pairs;
}
