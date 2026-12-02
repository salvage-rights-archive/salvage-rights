// Armour stress, worked out rather than simulated. A hit whose Armor Penetration (AP) is below a facing's Armor
// Value (AV) wears 0.1 AV off it, so a facing opens after ten times the AP-to-AV gap in hits; a weapon whose AP
// reaches the AV opens it at once. Once open, integrity falls by the weapon's damage per hit. That makes the whole
// feel of the core rule a small table, which is what a playtest needs: if armour wears too fast, change the wear
// rate or the AV values, and read the new numbers here.
import { WEAPONS } from "./catalog";
import { ARMOUR_WEAR } from "./combat";
import type { Defence, Weapon } from "./types";

/** Non-penetrating hits before a weapon of this AP gets through. Zero means it opens at once. */
export const hitsToOpen = (weaponAp: number, armourAv: number): number =>
  weaponAp >= armourAv
    ? 0
    : Math.ceil((armourAv - weaponAp) / ARMOUR_WEAR - 1e-9);

/** Penetrating hits needed to take the integrity track down. */
export const hitsToDestroy = (integrity: number, damage: number): number =>
  damage <= 0
    ? Number.POSITIVE_INFINITY
    : Math.ceil(Math.max(0, integrity) / damage);

/** Every hit needed to destroy one facing, assuming the same weapon and no criticals. */
export const hitsToKill = (
  weaponAp: number,
  defence: Defence,
  damage: number,
): number =>
  hitsToOpen(weaponAp, defence.av) +
  hitsToDestroy(defence.integrity, damage);

export interface StressRow {
  readonly weapon: string;
  readonly ap: number;
  readonly damage: number;
  readonly hitsToOpen: number;
  readonly hitsToKill: number;
}

/** One weapon against one facing, for a table or a test. */
export const stressRow = (weapon: Weapon, defence: Defence): StressRow => ({
  weapon: weapon.name,
  ap: weapon.ap,
  damage: weapon.damage,
  hitsToOpen: hitsToOpen(weapon.ap, defence.av),
  hitsToKill: hitsToKill(weapon.ap, defence, weapon.damage),
});

/** The whole catalogue against one facing, strongest first. */
export const stressTable = (defence: Defence): StressRow[] =>
  WEAPONS.map((weapon) => stressRow(weapon, defence)).sort(
    (a, b) => b.ap - a.ap,
  );
