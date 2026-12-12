/**
 * The weapons a unit fires on the map board.
 *
 * A shot uses one weapon from the unit's record. Its reach, its minimum range and its three range bands come from the
 * equipment table, so a medium laser reaches nine hexes and an LRM 20 reaches twenty-one but is harder to aim inside six.
 * A missile launcher fires all its missiles; two dice on the Cluster Hits Table decide how many land (p. 116), and the
 * damage arrives in the weapon's own Damage Value groupings (pp. 303-304): fives for an LRM, twos for an SRM.
 *
 * Each weapon keeps the location it is mounted in, so the board knows its firing arc (pp. 105-106).
 *
 * The damage reading is our own: the table prints "1/Msl" for a missile that does one point, and a missile launcher's
 * rack size is the number at the end of its name ("LRM 20" fires twenty).
 */
import type { EquipmentRow } from "../rules/catalog";
import { missileGrouping } from "../data/tw-tables";

/** One weapon as the board uses it: its name, its range bands in hexes, what one hit does, and where it sits. */
export interface BoardWeapon {
  name: string;
  /** The minimum range in hexes (0 when the table prints none): inside it the shot is harder (p. 118). */
  minimum?: number;
  /** The three range bands, in hexes. */
  short: number;
  medium: number;
  long: number;
  /** Points one shot does, or one missile where the weapon is a launcher. */
  damage: number;
  /** Missiles in one shot of a launcher; absent on a single-shot weapon. */
  missiles?: number;
  /** The most damage one Damage Value grouping of a launcher carries (pp. 303-304); absent when not entered. */
  group?: number;
  /** True for a Streak launcher: all its missiles hit, with no roll on the Cluster Hits Table (p. 138). */
  streak?: boolean;
  /** The heat one shot adds, from the equipment table. */
  heat?: number;
  /** The record's location code, for the firing arc. Absent on a board kept before locations were kept. */
  location?: string;
  /** True when the weapon is mounted to fire to the rear. */
  rear?: boolean;
}

/** The band a shot at this distance falls in, or null when the weapon cannot reach it. */
export function rangeBand(weapon: BoardWeapon, distance: number): "short" | "medium" | "long" | null {
  if (distance <= weapon.short) return "short";
  if (distance <= weapon.medium) return "medium";
  if (distance <= weapon.long) return "long";
  return null;
}

/** A mount's equipment id, and where it sits on the unit. */
export interface WeaponMount {
  equipmentId: string | null;
  location?: string | null;
  rear?: boolean;
}

/**
 * The weapons a unit's mounts carry, read from the equipment table. Ammunition and other gear are left out. Two of the
 * same weapon in the same place count once: the board fires one weapon a shot, and they would fire the same way.
 */
export function readWeapons(mounts: readonly WeaponMount[], lookup: (id: string) => EquipmentRow | undefined): BoardWeapon[] {
  const seen = new Set<string>();
  const weapons: BoardWeapon[] = [];
  for (const mount of mounts) {
    const id = mount.equipmentId;
    if (id === null) continue;
    const key = `${id}|${mount.location ?? ""}|${mount.rear === true ? "rear" : ""}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const row = lookup(id);
    if (row === undefined || row.kind !== "weapon" || row.range === undefined) continue;
    const [minimum, short, medium, long] = row.range;
    if (long <= 0) continue;
    const printed = row.damage ?? "";
    const perMissile = /(\d+)\s*\/\s*Msl/i.exec(printed);
    const points = perMissile ? Number(perMissile[1]) : Number(/^\d+/.exec(printed)?.[0] ?? 0);
    if (!Number.isFinite(points) || points <= 0) continue;
    const racks = perMissile ? Number(/(\d+)\s*$/.exec(row.name)?.[1] ?? 0) : 0;
    const group = perMissile && racks > 0 ? missileGrouping(row.name) : null;
    weapons.push({
      name: row.name,
      ...(minimum > 0 ? { minimum } : {}),
      short,
      medium,
      long,
      damage: points,
      ...(typeof row.heat === "number" ? { heat: row.heat } : {}),
      ...(perMissile && racks > 0 ? { missiles: racks } : {}),
      ...(group === null ? {} : { group }),
      ...(perMissile && racks > 0 && /^streak/i.test(row.name) ? { streak: true } : {}),
      ...(typeof mount.location === "string" && mount.location !== "" ? { location: mount.location } : {}),
      ...(mount.rear === true ? { rear: true } : {}),
    });
  }
  return weapons;
}

/** The most damage a weapon can do in one shot: a launcher's missiles each do their points. */
const weight = (weapon: BoardWeapon): number => weapon.damage * (weapon.missiles ?? 1);

/** The weapon that does the most damage at this distance, of those `allowed` lets fire, or null when none reaches it. */
export function bestWeapon(weapons: readonly BoardWeapon[], distance: number, allowed: (weapon: BoardWeapon) => boolean = () => true): BoardWeapon | null {
  let best: BoardWeapon | null = null;
  for (const weapon of weapons) {
    if (rangeBand(weapon, distance) === null || !allowed(weapon)) continue;
    if (best === null || weight(weapon) > weight(best)) best = weapon;
  }
  return best;
}
