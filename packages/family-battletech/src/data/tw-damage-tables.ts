/**
 * The Total Warfare tables the map board reads for critical hits, warrior damage, heat effects, Combat Vehicles and
 * conventional infantry. Every figure carries its printed page; each was read from the page.
 */

/** The page of the Determining Critical Hits Table. */
export const TW_DETERMINING_CRITICALS_PAGE = 124;

/**
 * The Determining Critical Hits Table (p. 124): 2-7 none, 8-9 one, 10-11 two, 12 a head or limb blown off, or three
 * critical hit locations if the hit struck a torso.
 */
export function determiningCriticals(roll: number, torso: boolean): { count: number; blownOff: boolean } {
  if (roll <= 7) return { count: 0, blownOff: false };
  if (roll <= 9) return { count: 1, blownOff: false };
  if (roll <= 11) return { count: 2, blownOff: false };
  return torso ? { count: 3, blownOff: false } : { count: 0, blownOff: true };
}

/** The page of the Consciousness Table. */
export const TW_CONSCIOUSNESS_PAGE = 41;

/** The Consciousness Table (p. 41): the roll a warrior needs to stay conscious after 1 to 5 points of damage. The sixth point kills. */
export const TW_CONSCIOUSNESS: readonly number[] = [3, 5, 7, 10, 11];

/** The roll to stay conscious with this much damage, or null when the warrior is dead (6 or more). */
export const consciousnessNumber = (hits: number): number | null => (hits >= 6 ? null : (TW_CONSCIOUSNESS[Math.max(0, hits - 1)] ?? 3));

/** The pages of the heat effects (the Heat Scale, pp. 159-160). */
export const TW_HEAT_PAGES = "pp. 159-160";

/** Walking MP lost to heat (p. 159): 1 at 5, 2 at 10, 3 at 15, 4 at 20, 5 at 25; not cumulative. */
export const heatMovementLoss = (heat: number): number => (heat >= 25 ? 5 : heat >= 20 ? 4 : heat >= 15 ? 3 : heat >= 10 ? 2 : heat >= 5 ? 1 : 0);

/**
 * The shutdown Avoid number for a heat level (p. 160): 4 at 14, 6 at 18, 8 at 22, 10 at 26; at 30 or more shutdown cannot
 * be avoided (Infinity). Null below 14.
 */
export function shutdownAvoid(heat: number): number | null {
  if (heat >= 30) return Number.POSITIVE_INFINITY;
  if (heat >= 26) return 10;
  if (heat >= 22) return 8;
  if (heat >= 18) return 6;
  if (heat >= 14) return 4;
  return null;
}

/** The ammunition explosion Avoid number for a heat level (p. 160): 4 at 19, 6 at 23, 8 at 28. Null below 19. */
export const ammoExplosionAvoid = (heat: number): number | null => (heat >= 28 ? 8 : heat >= 23 ? 6 : heat >= 19 ? 4 : null);

/** Heat a damaged engine adds every turn (Heat Point Table, p. 159): 5 after one hit, 10 after two. */
export const engineHeat = (hits: number): number => (hits >= 2 ? 10 : hits === 1 ? 5 : 0);

/** The pages of the Combat Vehicle tables. */
export const TW_VEHICLE_HIT_PAGE = 193;
export const TW_VEHICLE_CRITICAL_PAGE = 194;
export const TW_VTOL_PAGE = 196;

/** One entry of a vehicle hit location table: the location ("side" is the side the attack strikes), a critical chance, a motive roll. */
export interface VehicleHit {
  location: "front" | "rear" | "side" | "left" | "right" | "turret" | "rotor";
  critical?: true;
  motive?: true;
}

const H = (location: VehicleHit["location"], mark = ""): VehicleHit => ({ location, ...(mark.includes("c") ? { critical: true as const } : {}), ...(mark.includes("m") ? { motive: true as const } : {}) });

/**
 * The Ground Combat Vehicle Hit Location Table (p. 193), by attack direction and 2D6 roll. "c" a critical chance (2, 12,
 * and 8 from the side), "m" a roll on the Motive System Damage Table. A side attack's "side" is the side struck.
 */
export const TW_GROUND_VEHICLE_HITS: Record<"front" | "rear" | "side", readonly VehicleHit[]> = {
  front: [H("front", "c"), H("front", "m"), H("front", "m"), H("right", "m"), H("front"), H("front"), H("front"), H("left", "m"), H("turret"), H("turret"), H("turret", "c")],
  rear: [H("rear", "c"), H("rear", "m"), H("rear", "m"), H("left", "m"), H("rear"), H("rear"), H("rear"), H("right", "m"), H("turret"), H("turret"), H("turret", "c")],
  side: [H("side", "c"), H("side", "m"), H("side", "m"), H("front", "m"), H("side"), H("side"), H("side", "c"), H("rear", "m"), H("turret"), H("turret"), H("turret", "c")],
};

/**
 * The VTOL Combat Vehicle Hit Location Table (p. 196). Every rotor result is a rotor hit ("m" here marks the table's
 * dagger: Damage Value / 10, rounding up, and -1 Cruising MP).
 */
export const TW_VTOL_HITS: Record<"front" | "rear" | "side", readonly VehicleHit[]> = {
  front: [H("front", "c"), H("rotor", "m"), H("rotor", "m"), H("right"), H("front"), H("front"), H("front"), H("left"), H("rotor", "m"), H("rotor", "m"), H("rotor", "cm")],
  rear: [H("rear", "c"), H("rotor", "m"), H("rotor", "m"), H("left"), H("rear"), H("rear"), H("rear"), H("right"), H("rotor", "m"), H("rotor", "m"), H("rotor", "cm")],
  side: [H("side", "c"), H("rotor", "m"), H("rotor", "m"), H("front"), H("side"), H("side"), H("side", "c"), H("rear"), H("rotor", "m"), H("rotor", "m"), H("rotor", "cm")],
};

/** The Motive System Damage Table (p. 193): the effect of a modified 2D6 roll. */
export type MotiveEffect = "none" | "minor" | "moderate" | "heavy" | "major";

export function motiveEffect(roll: number): MotiveEffect {
  if (roll <= 5) return "none";
  if (roll <= 7) return "minor";
  if (roll <= 9) return "moderate";
  if (roll <= 11) return "heavy";
  return "major";
}

/** The Motive System Damage Table's modifiers (p. 193): +1 from the rear, +2 from the sides; by motive type. */
export function motiveModifier(direction: "front" | "rear" | "side", motive: string): number {
  const from = direction === "rear" ? 1 : direction === "side" ? 2 : 0;
  const type = /wheel/i.test(motive) ? 2 : /hover|hydrofoil/i.test(motive) ? 3 : /wige/i.test(motive) ? 4 : 0;
  return from + type;
}

/** The Ground Combat Vehicle Critical Hits Table (p. 194), rows 6 to 12 by location column. */
export const TW_GROUND_VEHICLE_CRITICALS: Record<"front" | "side" | "rear" | "turret", readonly string[]> = {
  front: ["Driver Hit", "Weapon Malfunction", "Stabilizer", "Sensors", "Commander Hit", "Weapon Destroyed", "Crew Killed"],
  side: ["Cargo/Infantry Hit", "Weapon Malfunction", "Crew Stunned", "Stabilizer", "Weapon Destroyed", "Engine Hit", "Fuel Tank"],
  rear: ["Weapon Malfunction", "Cargo/Infantry Hit", "Stabilizer", "Weapon Destroyed", "Engine Hit", "Ammunition", "Fuel Tank"],
  turret: ["Stabilizer", "Turret Jam", "Weapon Malfunction", "Turret Locks", "Weapon Destroyed", "Ammunition", "Turret Blown Off"],
};

/** The VTOL Combat Vehicle Critical Hits Table (p. 196), rows 6 to 12 by location column. */
export const TW_VTOL_CRITICALS: Record<"front" | "side" | "rear" | "rotor", readonly string[]> = {
  front: ["Co-Pilot Hit", "Weapon Malfunction", "Stabilizer", "Sensors", "Pilot Hit", "Weapon Destroyed", "Crew Killed"],
  side: ["Weapon Malfunction", "Cargo/Infantry Hit", "Stabilizer", "Weapon Destroyed", "Engine Damage", "Ammunition", "Fuel Tank"],
  rear: ["Cargo/Infantry Hit", "Weapon Malfunction", "Stabilizer", "Weapon Destroyed", "Sensors", "Engine Damage", "Fuel Tank"],
  rotor: ["Rotor Damage", "Rotor Damage", "Rotor Damage", "Flight Stabilizer Hit", "Flight Stabilizer Hit", "Rotors Destroyed", "Rotors Destroyed"],
};

/** The pages of the conventional infantry damage rules. */
export const TW_INFANTRY_DAMAGE_PAGES = "pp. 215-217";

/**
 * The Non-Infantry Weapon Damage Against Infantry Table (p. 216): troopers eliminated by one hit, by weapon type, from
 * the weapon's full Damage Value (a cluster weapon's maximum, p. 215), all fractions rounded up. A weapon of several
 * types uses the type that eliminates the most. Burst-fire weapons (AI) roll dice instead (p. 217); null here.
 */
export function troopersHit(damage: number, types: readonly string[]): number | null {
  if (types.includes("AI")) return null;
  const options: number[] = [];
  const ballistic = types.includes("DB") || types.includes("B");
  if (types.includes("DE") || ballistic) options.push(Math.ceil(damage / 10));
  if (types.includes("C") && types.includes("M")) options.push(Math.ceil(damage / 5));
  if (types.includes("C") && !types.includes("M")) options.push(Math.ceil(damage / 10 + 1));
  if (types.includes("P")) options.push(Math.ceil(damage / 10 + 2));
  if (types.includes("AE")) options.push(Math.ceil(damage / 0.5));
  // Our reading: a weapon whose type the table does not list (a flamer's H, a missile with no C) counts as direct fire.
  if (options.length === 0) options.push(Math.ceil(damage / 10));
  return Math.max(...options);
}

/** The dice a burst-fire weapon of a 'Mech or vehicle rolls against conventional infantry (p. 217), by name. Null when not listed. */
export function burstDice(name: string): number | null {
  if (/AP Gauss/i.test(name)) return 2;
  if (/light machine gun/i.test(name)) return 1;
  if (/heavy machine gun/i.test(name)) return 3;
  if (/machine gun/i.test(name)) return 2;
  if (/(small|micro).*pulse/i.test(name)) return 2;
  if (/flamer/i.test(name)) return 4;
  return null;
}

/** TO:AUE p. 129 (Conventional Infantry Armor): damage is divided by the armor's Damage Divisor and rounded up. */
export const TO_AUE_DIVISOR_PAGE = 129;
