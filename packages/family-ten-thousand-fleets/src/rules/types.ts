// The shapes every Ten Thousand Fleets rule shares. A unit is plain data: its defensive rating by facing, the
// weapons mounted on it, and the mass budget it was built from. Nothing here knows about React or the host app.
import type { ExtensionId } from "./extensions";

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
  /** +1 AP against infantry. */
  | "anti-personnel";

/** The weapon's Armor Penetration (AP). Damage is what gets through when AP reaches the target's AV. */
export interface Weapon {
  readonly id: string;
  /** ground: mechs, vehicles, aircraft. infantry: small arms and support weapons. naval: ship guns. */
  readonly domain: GearDomain;
  readonly name: string;
  readonly ap: number;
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
  /** The optional module this belongs to; absent means core. See `extensions.ts`. */
  readonly extension?: ExtensionId;
}

export interface Equipment {
  readonly id: string;
  readonly name: string;
  readonly mass: number;
  /** What it does at the table, in one line. */
  readonly effect: string;
  /** The optional module this belongs to; absent means core. See `extensions.ts`. */
  readonly extension?: ExtensionId;
}

export interface ArmourType {
  readonly id: string;
  readonly domain: ArmourDomain;
  readonly name: string;
  /** Tonnes per point of Armor Value. */
  readonly massPerAv: number;
  readonly maxAv: number;
  /** The optional module this belongs to; absent means core. See `extensions.ts`. */
  readonly extension?: ExtensionId;
}

export interface Defence {
  readonly av: number;
  readonly integrity: number;
}

/** Where a mount sits on the frame. Absent means centre: turret, torso or internal bay. */
export type MountSide = "left" | "right" | "centre";

/** A non-weapon system bolted to the frame, such as the IMT plasma shield generator. */
export interface MountedEquipment {
  readonly equipmentId: string;
  /** One by default. */
  readonly count?: number;
  /** Arm or bay it is fitted to; see `loadBalance` in `construction.ts`. */
  readonly side?: MountSide;
}

export interface MountedWeapon {
  readonly weaponId: string;
  readonly count: number;
  /**
   * `fixed` is part of the chassis — cast into the frame or built into the limbs — and cannot be re-selected.
   * `pod` is open tonnage the pilot and the maintenance crew load for the mission. Absent means pod, because most
   * of a 'Mech's armament is chosen rather than built in.
   */
  readonly mount?: "fixed" | "pod";
  /** Arm or bay it is fitted to; see `loadBalance` in `construction.ts`. Absent means centre. */
  readonly side?: MountSide;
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
  /** Fitted systems that are not guns: shields, designators, sensor packages. Mass counts against the budget. */
  readonly equipment?: readonly MountedEquipment[];
  readonly batteries?: number;
  readonly fuelTons?: number;
  readonly transport?: number;
  readonly crew: number;
  /** The optional module this belongs to; absent means core. See `extensions.ts`. */
  readonly extension?: ExtensionId;
}
