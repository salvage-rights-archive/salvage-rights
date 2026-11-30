// The answers a Combat Vehicle and a Support Vehicle share. Each family keeps its own construction
// tables (data/vehicle.ts, data/support-vehicle.ts); these two do not depend on them. Plain values:
// nothing here runs beyond the lookup, and nothing throws.

/** The catalog id of a weapon's ammunition bin: `ammo-` and the weapon's id. */
export const ammoIdOf = (weaponId: string): string => `ammo-${weaponId}`;

/** Words that make a machine gun or nail and rivet gun bin a half ton at least (TM pp. 107, 137). */
export const SMALL_BIN = /(^|-)(machine-gun|nail-rivet|nail|rivet)(-|$)/;
