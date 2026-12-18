// Thunder's extendable turret on the Classic map board (data/extendable-turret.ts, rules C to F).
//
// The board traces line of sight by levels (fire.ts lineOfSight, pp. 99-102). A raised turret puts its weapons one level
// above the 'Mech's eyes, and is seen one level above them: the line is traced again with that end lifted by 1.
// Everything else is Thunder's mechanics as we wrote them out:
//   C  raised or lowered in the 'Mech's own turn; moving lowers it, a prone 'Mech cannot raise it, a fall lowers it;
//   D  a shot that needs the shooter's raised turret to see is made with a turret weapon only;
//   E  a shot that sees only the target's raised turret takes the partial cover modifier, and only the turret's location can be hit;
//   F  a critical hit on the turret jams it as it is.
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";

/** Where the rules are cited in a line the board writes. */
export const TURRET_CITE = "Extendable turret";

/** What a 'Mech's record gives the board about its extendable turret: its location, its mount and the weapon mounts linked to it. */
export interface ExtendableTurret {
  location: string;
  mount: string;
  weapons: string[];
}

/** True once a critical hit has struck one of the turret's slots (rule F): it stays as it is. */
export function turretJammed(unit: Pick<BoardUnit, "extTurret" | "slots">): boolean {
  const turret = unit.extTurret;
  if (turret === undefined || unit.slots === undefined) return false;
  return Object.values(unit.slots).some((slots) => (slots ?? []).some((slot) => slot.mount === turret.mount && slot.hit === true));
}

/** True while the unit's turret is up. */
export const turretUp = (unit: Pick<BoardUnit, "extTurret" | "turretRaised">): boolean => unit.extTurret !== undefined && unit.turretRaised === true;

/** True when the weapon sits in the unit's extendable turret. */
export function inTurret(unit: Pick<BoardUnit, "extTurret">, weapon: BoardWeapon): boolean {
  const held = unit.extTurret?.weapons ?? [];
  return held.length > 0 && (weapon.mounts ?? []).some((mount) => held.includes(mount));
}

/** Why the turret cannot be raised (`up`) or lowered now, or null (rules C and F). */
export function turretProblem(unit: BoardUnit, up: boolean): string | null {
  if (unit.extTurret === undefined) return `${unit.name} has no extendable turret.`;
  if ((unit.turretRaised === true) === up) return `The turret of ${unit.name} is already ${up ? "raised" : "lowered"}.`;
  if (turretJammed(unit)) return `The turret of ${unit.name} is jammed ${unit.turretRaised === true ? "raised" : "lowered"} by a critical hit (${TURRET_CITE}, rule F).`;
  if (up && unit.prone === true) return `${unit.name} is prone and cannot raise its turret (${TURRET_CITE}, rule C).`;
  if (up && (unit.shutdown === true || unit.unconscious === true)) return `${unit.name} cannot work its turret now.`;
  return null;
}

/** The unit with its turret raised or lowered. */
export function withTurret(unit: BoardUnit, up: boolean): BoardUnit {
  if (up) return { ...unit, turretRaised: true };
  const rest = { ...unit };
  delete rest.turretRaised;
  return rest;
}

/** The unit after it moves or falls: the turret comes down unless it is jammed (rule C). */
export function turretDown(unit: BoardUnit): BoardUnit {
  return turretUp(unit) && !turretJammed(unit) ? withTurret(unit, false) : unit;
}

/** How a shot sees its target: plainly, or only over a raised turret at one end or both. */
export interface TurretSight {
  /** The shooter must fire a turret weapon (rule D). */
  turretWeaponsOnly: boolean;
  /** Only the target's turret is seen (rule E). */
  targetTurretOnly: boolean;
  /** Levels added to the shooter's eyes: 1 when its raised turret is used. */
  shooterLift: 0 | 1;
  /** Levels added to the target's eyes: 1 when only its raised turret is seen. */
  targetLift: 0 | 1;
}

/**
 * The ways a blocked line may still be seen with a raised turret, best first: to the target's turret (any weapon), from the
 * shooter's (turret weapons only), turret to turret. The caller traces each with its lifts and takes the first that is clear.
 */
export function turretSights(shooter: BoardUnit, target: BoardUnit): TurretSight[] {
  const out: TurretSight[] = [];
  const mine = turretUp(shooter) && shooter.extTurret !== undefined && shooter.extTurret.weapons.length > 0;
  const theirs = turretUp(target);
  if (theirs) out.push({ turretWeaponsOnly: false, targetTurretOnly: true, shooterLift: 0, targetLift: 1 });
  if (mine) out.push({ turretWeaponsOnly: true, targetTurretOnly: false, shooterLift: 1, targetLift: 0 });
  if (mine && theirs) out.push({ turretWeaponsOnly: true, targetTurretOnly: true, shooterLift: 1, targetLift: 1 });
  return out;
}
