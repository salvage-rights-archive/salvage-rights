// Armour stress, worked out rather than simulated. A hit whose weapon rating (WR) is below a facing's defensive rating
// (DR) strips exactly one DR, so a facing opens after DR − WR hits; a weapon whose rating equals the DR opens it at
// once. Once open, integrity falls by the weapon's damage per hit. That makes the whole feel of the core rule a small
// table, which is what a playtest needs: if armour strips too fast, change the strip rate or the DR values, and read
// the new numbers here.
import { WEAPONS } from "./catalog";
import type { Defence, Weapon } from "./types";

/** Hits that only stress the armour before a weapon of this rating can get through. Zero means it opens at once. */
export const hitsToOpen = (
  weaponRating: number,
  defensiveRating: number,
): number => Math.max(0, defensiveRating - weaponRating);

/** Penetrating hits needed to take the integrity track down. */
export const hitsToDestroy = (integrity: number, damage: number): number =>
  damage <= 0
    ? Number.POSITIVE_INFINITY
    : Math.ceil(Math.max(0, integrity) / damage);

/** Every hit needed to destroy one facing, assuming the same weapon and no criticals. */
export const hitsToKill = (
  weaponRating: number,
  defence: Defence,
  damage: number,
): number =>
  hitsToOpen(weaponRating, defence.rating) +
  hitsToDestroy(defence.integrity, damage);

export interface StressRow {
  readonly weapon: string;
  readonly rating: number;
  readonly damage: number;
  readonly hitsToOpen: number;
  readonly hitsToKill: number;
}

/** One weapon against one facing, for a table or a test. */
export const stressRow = (weapon: Weapon, defence: Defence): StressRow => ({
  weapon: weapon.name,
  rating: weapon.rating,
  damage: weapon.damage,
  hitsToOpen: hitsToOpen(weapon.rating, defence.rating),
  hitsToKill: hitsToKill(weapon.rating, defence, weapon.damage),
});

/** The whole catalogue against one facing, strongest first. */
export const stressTable = (defence: Defence): StressRow[] =>
  WEAPONS.map((weapon) => stressRow(weapon, defence)).sort(
    (a, b) => b.rating - a.rating,
  );
