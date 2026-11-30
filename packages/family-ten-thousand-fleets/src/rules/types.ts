// The shapes every Ten Thousand Fleets rule shares. A unit is plain data: its defensive rating by facing, the
// weapons mounted on it, and the mass budget it was built from. Nothing here knows about React or the host app.
export type Environment = "ground" | "space";
export type RangeBand = "knife" | "close" | "short" | "medium" | "long" | "extreme" | "strategic";
export type Facing = "front" | "side" | "rear";
export type UnitClass = "mech" | "infantry" | "vehicle" | "air" | "spacecraft";
export type Quality = "green" | "regular" | "veteran" | "elite";
export type WeaponTrait = "energy" | "ballistic" | "missile" | "anti-missile" | "anti-air" | "capital";

/** A weapon's rating is what it rolls against a target's defensive rating. Damage is what gets through. */
export interface Weapon {
  readonly id: string;
  readonly name: string;
  readonly rating: number;
  readonly damage: number;
  readonly mass: number;
  /** Effective range in kilometres, by environment. A weapon with no entry cannot fire there. */
  readonly rangeKm: Partial<Record<Environment, number>>;
  /** Battery charge spent per shot; absent for ballistic and missile weapons. */
  readonly battery?: number;
  readonly ammoPerTon?: number;
  readonly traits?: readonly WeaponTrait[];
}

export interface ArmourType {
  readonly id: string;
  readonly name: string;
  /** Tonnes per point of defensive rating. */
  readonly massPerRating: number;
  readonly maxRating: number;
}

export interface Defence {
  readonly rating: number;
  readonly integrity: number;
}

export interface MountedWeapon {
  readonly weaponId: string;
  readonly count: number;
}

export interface UnitDesign {
  readonly id: string;
  readonly name: string;
  readonly class: UnitClass;
  /** The mass budget in tonnes. The parts may use less; they may never use more. */
  readonly mass: number;
  readonly quality: Quality;
  readonly speedKph?: number;
  readonly thrust?: number;
  /** A space frame: no legs, so the chassis is lighter and fuel replaces walking. */
  readonly zeroG?: boolean;
  readonly armourTypeId: string;
  readonly defence: Readonly<Record<Facing, Defence>>;
  readonly weapons: readonly MountedWeapon[];
  readonly batteries?: number;
  readonly fuelTons?: number;
  readonly transport?: number;
  readonly crew: number;
}
