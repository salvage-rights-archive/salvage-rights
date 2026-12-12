/**
 * The weapons a unit fires on the map board.
 *
 * A shot uses one weapon from the unit's record. Its reach and its three range bands come from the equipment table, so a
 * medium laser reaches nine hexes and an LRM 20 reaches twenty-one. A missile launcher fires all its missiles; two dice
 * decide how many land, and the damage arrives in clusters of five.
 *
 * The damage reading is our own: the table prints "1/Msl" for a missile that does one point, and a missile launcher's
 * rack size is the number at the end of its name ("LRM 20" fires twenty).
 */
import type { EquipmentRow } from "../rules/catalog";
import { bracketAt, weaponBarredBy, NO_RULES, type PlayRules, type RangeBracket } from "./play-options";
import type { BoardUnit } from "./units";

/** One weapon as the board uses it: its name, its three range bands in hexes, and what one hit does. */
export interface BoardWeapon {
  name: string;
  /** The three range bands, in hexes. */
  short: number;
  medium: number;
  long: number;
  /** Points one shot does, or one missile where the weapon is a launcher. */
  damage: number;
  /** Missiles in one shot of a launcher; absent on a single-shot weapon. */
  missiles?: number;
  /** The heat one shot adds, from the equipment table. */
  heat?: number;
}

/** The band a shot at this distance falls in, or null when the weapon cannot reach it. */
export function rangeBand(weapon: BoardWeapon, distance: number): "short" | "medium" | "long" | null {
  if (distance <= weapon.short) return "short";
  if (distance <= weapon.medium) return "medium";
  if (distance <= weapon.long) return "long";
  return null;
}

/** A mount's equipment id, and the table's row for it. */
export interface WeaponMount {
  equipmentId: string | null;
}

/** The weapons a unit's mounts carry, read from the equipment table. Ammunition and other gear are left out. */
export function readWeapons(mounts: readonly WeaponMount[], lookup: (id: string) => EquipmentRow | undefined): BoardWeapon[] {
  const seen = new Set<string>();
  const weapons: BoardWeapon[] = [];
  for (const mount of mounts) {
    const id = mount.equipmentId;
    if (id === null || seen.has(id)) continue;
    seen.add(id);
    const row = lookup(id);
    if (row === undefined || row.kind !== "weapon" || row.range === undefined) continue;
    const [, short, medium, long] = row.range;
    if (long <= 0) continue;
    const printed = row.damage ?? "";
    const perMissile = /(\d+)\s*\/\s*Msl/i.exec(printed);
    const points = perMissile ? Number(perMissile[1]) : Number(/^\d+/.exec(printed)?.[0] ?? 0);
    if (!Number.isFinite(points) || points <= 0) continue;
    const racks = perMissile ? Number(/(\d+)\s*$/.exec(row.name)?.[1] ?? 0) : 0;
    weapons.push({
      name: row.name,
      short,
      medium,
      long,
      damage: points,
      ...(typeof row.heat === "number" ? { heat: row.heat } : {}),
      ...(perMissile && racks > 0 ? { missiles: racks } : {}),
    });
  }
  return weapons;
}

/** The kinds of weapon a rule may tell apart, read from the equipment name. Anything a rule has no figure for is "other". */
export type WeaponKind = "laser" | "ppc" | "ac" | "lrm" | "srm" | "mg" | "flamer" | "other";

/** The kind of a weapon, from its name ("Medium Pulse Laser", "AC/10", "LRM 20"). */
export function weaponKind(weapon: Pick<BoardWeapon, "name">): WeaponKind {
  const name = weapon.name.toLowerCase();
  if (/laser/.test(name)) return "laser";
  if (/\bppc\b|particle/.test(name)) return "ppc";
  if (/\blrm\b|long.range missile/.test(name)) return "lrm";
  if (/\bsrm\b|short.range missile/.test(name)) return "srm";
  if (/\bac\s*\/?\s*\d|autocannon/.test(name)) return "ac";
  if (/machine gun|\bmg\b/.test(name)) return "mg";
  if (/flamer/.test(name)) return "flamer";
  return "other";
}

/** The bracket a shot at this distance falls in, with the rules in force, or null when the weapon cannot reach it. */
export const rangeBracket = (weapon: BoardWeapon, distance: number, rules: PlayRules = NO_RULES): RangeBracket | null => bracketAt(weapon, distance, rules);

/** The most damage a weapon can do in one shot: a launcher's missiles each do their points. */
const weight = (weapon: BoardWeapon): number => weapon.damage * (weapon.missiles ?? 1);

/** The weapon that does the most damage at this distance, or null when none reaches it. With the rules in force, a weapon a rule bars for the unit is passed over. */
export function bestWeapon(weapons: readonly BoardWeapon[], distance: number, rules: PlayRules = NO_RULES, unit?: BoardUnit): BoardWeapon | null {
  let best: BoardWeapon | null = null;
  for (const weapon of weapons) {
    if (bracketAt(weapon, distance, rules, unit) === null) continue;
    if (unit !== undefined && weaponBarredBy(weapon, unit, rules) !== null) continue;
    if (best === null || weight(weapon) > weight(best)) best = weapon;
  }
  return best;
}

/**
 * What a shot does with a launcher's salvo and where a hit lands are printed tables, and the Classic package does not
 * hold them yet. Nothing here stands in for them: the board's figures live in data/tw-attack-modifiers.ts and
 * data/tw-tables.ts, each with the page it is read from.
 */
