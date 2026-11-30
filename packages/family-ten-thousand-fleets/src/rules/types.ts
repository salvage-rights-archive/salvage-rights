// The shapes every Ten Thousand Fleets rule shares. A unit is plain data: its defensive rating by facing, the
// weapons mounted on it, and the mass budget it was built from. Nothing here knows about React or the host app.
export type Environment = "ground" | "space";
export type Side = "blue" | "red";
export type RangeBand =
  "knife" | "close" | "short" | "medium" | "long" | "extreme" | "strategic";
export type Facing = "front" | "side" | "rear";
/** A warship's arcs. A table game may use the simplified front/side/rear instead; see `arcsFor`. */
export type SpaceArc =
  "fore" | "aft" | "port" | "starboard" | "dorsal" | "ventral";
export type Arc = Facing | SpaceArc;
export type UnitClass = "mech" | "infantry" | "vehicle" | "air" | "spacecraft";
export type Quality = "green" | "regular" | "veteran" | "elite";
/** Which battlefield a piece of gear belongs to. A class is offered only the gear of its own domain. */
export type GearDomain = "ground" | "infantry" | "naval";
/** Ground plate fits every class; warship plate fits only a spacecraft. */
export type ArmourDomain = "ground" | "naval";
export type WeaponTrait =
  | "energy"
  | "ballistic"
  | "missile"
  | "anti-missile"
  | "anti-air"
  | "capital"
  | "psionic"
  | "stun"
  /** Can fire without line of sight when a spotter sees the target; minimum range applies. */
  | "indirect"
  /** May fire as an off-table barrage; see `support.ts`. */
  | "artillery"
  /** A hit forces a morale check even when it does not penetrate. */
  | "suppression"
  /** Damages every stand in the target hex, not just one. */
  | "area"
  /** May be laid as a hex marker instead of fired at a unit. */
  | "mine"
  /** A penetrating hit drains one battery charge from the target. */
  | "ion"
  /** +1 WR against infantry. */
  | "anti-personnel";

/** A weapon's rating is what it rolls against a target's defensive rating. Damage is what gets through. */
export interface Weapon {
  readonly id: string;
  /** ground: mechs, vehicles, aircraft. infantry: small arms and support weapons. naval: ship guns. */
  readonly domain: GearDomain;
  readonly name: string;
  readonly rating: number;
  /** Damage from a full salvo. A cluster weapon splits it across the groups that land. */
  readonly damage: number;
  /** Missile salvo split into this many cluster groups; a penetrating hit rolls the cluster chart. */
  readonly cluster?: number;
  readonly mass: number;
  /** Effective range in kilometres, by environment. A weapon with no entry cannot fire there. */
  readonly rangeKm: Partial<Record<Environment, number>>;
  /** Closest useful range in kilometres. Indirect weapons cannot hit inside it. */
  readonly minRangeKm?: number;
  /** Battery charge spent per shot; absent for ballistic and missile weapons. */
  readonly battery?: number;
  readonly ammoPerTon?: number;
  readonly traits?: readonly WeaponTrait[];
}

export interface ArmourType {
  readonly id: string;
  readonly domain: ArmourDomain;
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
  /** Only the arcs this record carries: front/side/rear, or a warship's six. */
  readonly defence: Readonly<Partial<Record<Arc, Defence>>>;
  /** The arcs to print and play with. Absent means the simplified front/side/rear. */
  readonly arcs?: readonly Arc[];
  readonly weapons: readonly MountedWeapon[];
  readonly batteries?: number;
  readonly fuelTons?: number;
  readonly transport?: number;
  readonly crew: number;
}
