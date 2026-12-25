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
import { bracketAt, weaponBarredBy, NO_RULES, type PlayRules, type RangeBracket } from "./play-options";
import type { BoardUnit } from "./units";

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
  /** The record's mount ids this weapon stands for, so a critical hit on one knocks out that one (p. 128). */
  mounts?: string[];
  /** The weapons table's Type column ("DE", "M, C, S"), for the damage against infantry (p. 216). */
  type?: string;
  /** How many of the mounts are destroyed on a vehicle (Weapon Destroyed, p. 195). */
  lost?: number;
  /** True while a vehicle's weapon is jammed (Weapon Malfunction, p. 195). */
  jammed?: boolean;
  /** Set on the one attack a conventional platoon makes with its own weapons (maps/platoon-fire.ts). */
  troops?: TroopFire;
  /** The troopers a platoon's field gun needs to fire (TO:AUE p. 123). */
  crew?: number;
}

/** How a platoon's own weapons attack (Total Warfare p. 215). */
export interface TroopFire {
  /** The to-hit modifier at 0, 1, 2 and more hexes, to the end of its range. */
  mods: number[];
  /** True for a Heavy Burst weapon: 1D6 more against conventional infantry. */
  burst?: true;
  /** True for a Non-Penetrating weapon: it affects only conventional infantry. */
  soft?: true;
  /** True for a platoon that moves or shoots, not both. */
  still?: true;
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
  /** The record's mount id. */
  id?: string;
  equipmentId: string | null;
  location?: string | null;
  rear?: boolean;
}

/**
 * The weapons a unit's mounts carry, read from the equipment table. Ammunition and other gear are left out. Two of the
 * same weapon in the same place count once: the board fires one weapon a shot, and they would fire the same way.
 */
export function readWeapons(mounts: readonly WeaponMount[], lookup: (id: string) => EquipmentRow | undefined): BoardWeapon[] {
  const seen = new Map<string, BoardWeapon>();
  const weapons: BoardWeapon[] = [];
  for (const mount of mounts) {
    const id = mount.equipmentId;
    if (id === null) continue;
    const key = `${id}|${mount.location ?? ""}|${mount.rear === true ? "rear" : ""}`;
    const twin = seen.get(key);
    if (twin !== undefined) {
      // The second of a pair fires the same way; the board keeps its mount, so a critical hit on one leaves the other.
      if (mount.id !== undefined) twin.mounts = [...(twin.mounts ?? []), mount.id];
      continue;
    }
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
    const weapon: BoardWeapon = {
      name: row.name,
      ...(minimum > 0 ? { minimum } : {}),
      short,
      medium,
      long,
      damage: points,
      ...(typeof row.heat === "number" ? { heat: row.heat } : {}),
      ...(perMissile && racks > 0 ? { missiles: racks } : {}),
      ...(group === null ? {} : { group }),
      ...(perMissile && racks > 0 && (/^streak/i.test(row.name) || row.allHit === true) ? { streak: true } : {}),
      ...(typeof mount.location === "string" && mount.location !== "" ? { location: mount.location } : {}),
      ...(mount.rear === true ? { rear: true } : {}),
      ...(mount.id === undefined ? {} : { mounts: [mount.id] }),
      ...(typeof row.type === "string" && row.type !== "" ? { type: row.type } : {}),
    };
    seen.set(key, weapon);
    weapons.push(weapon);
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

/**
 * The weapon that does the most damage at this distance, of those `allowed` lets fire, or null when none reaches it. With
 * the rules in force, the reach follows their brackets, and a weapon a rule bars for the unit is passed over.
 */
export function bestWeapon(
  weapons: readonly BoardWeapon[],
  distance: number,
  allowed: (weapon: BoardWeapon) => boolean = () => true,
  rules: PlayRules = NO_RULES,
  unit?: BoardUnit,
): BoardWeapon | null {
  let best: BoardWeapon | null = null;
  for (const weapon of weapons) {
    if (bracketAt(weapon, distance, rules, unit) === null || !allowed(weapon)) continue;
    if (unit !== undefined && weaponBarredBy(weapon, unit, rules) !== null) continue;
    if (best === null || weight(weapon) > weight(best)) best = weapon;
  }
  return best;
}
