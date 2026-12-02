// The attack sequence. Roll 2D6 + Gunnery against 8 + range band + movement + cover. A hit then compares the
// weapon's Armor Penetration (AP) with the facing's Armor Value (AV): equal or higher gets through. A hit that
// does not get through still wears the armour, taking 0.1 AV off that location, so repeated smaller weapons can
// eventually open heavier plate — the setting owner's own rule. Armour is a threshold that erodes, not a pool.
import { weaponById } from "./catalog";
import { isClusterWeapon, rollCluster, type ClusterResult } from "./cluster";
import {
  check,
  clampTargetNumber,
  defaultRng,
  roll2D6,
  type Rng,
} from "./dice";
import { locationForCritical, type MechLocation } from "./locations";
import { bandFor, inRange, rangeModifier } from "./ranges";
import type {
  Arc,
  Defence,
  Environment,
  RangeBand,
  UnitDesign,
  Weapon,
} from "./types";

export type CriticalEffect =
  "weapon" | "mobility" | "sensors" | "power" | "crew" | "catastrophic";

export interface AttackInput {
  readonly weaponId: string;
  readonly attackerGunnery: number;
  readonly distanceKm: number;
  readonly environment: Environment;
  readonly target: UnitDesign;
  readonly facing: Arc;
  /** The target's movement modifier, already worked out by the table. */
  readonly targetMovement?: number;
  /** Terrain and smoke modifier, already worked out by the table. */
  readonly cover?: number;
  readonly rng?: Rng;
}

export interface AttackResult {
  readonly weapon: Weapon | undefined;
  readonly inRange: boolean;
  readonly band: RangeBand;
  readonly targetNumber: number;
  readonly roll: ReturnType<typeof check>;
  readonly hit: boolean;
  readonly penetrated: boolean;
  readonly damage: number;
  /** The weapon's rating after situational traits such as anti-personnel or anti-air. */
  readonly effectiveAp?: number;
  /** A suppression hit forces a morale check at 8 + this value, even if it did not penetrate. */
  readonly suppression?: number;
  /** Battery charge the target loses on a hit from an ion weapon. */
  readonly ionDrain?: number;
  /** An area weapon hits every stand or unit in the target hex. */
  readonly area?: boolean;
  readonly defenceBefore: Defence;
  readonly defenceAfter: Defence;
  readonly destroyed: boolean;
  readonly critical?: CriticalEffect;
  /** Where that critical landed: a crew hit is the centre torso, a sensor hit the head. */
  readonly criticalLocation?: MechLocation;
  /** Present on a penetrating hit from a missile salvo or another multi-warhead weapon. */
  readonly cluster?: ClusterResult;
}

/**
 * A non-penetrating hit takes this much AV off the location. The setting owner's rule is 0.1 per hit, so a
 * heavier plate can be worn down by smaller weapons, and ten hits cost a full point.
 */
export const ARMOUR_WEAR = 0.1;

/** AV after one non-penetrating hit, kept to one decimal place so repeated wear cannot drift. */
export const wearArmour = (av: number): number =>
  Math.max(0, Math.round((av - ARMOUR_WEAR) * 10) / 10);

const noRoll = (targetNumber: number): ReturnType<typeof check> => ({
  die: 0,
  modifier: 0,
  total: 0,
  targetNumber,
  success: false,
  margin: 0,
});

/** The critical table for a penetrating hit. */
export const criticalFor = (rng: Rng = defaultRng): CriticalEffect => {
  const roll = roll2D6(rng);
  if (roll <= 3) return "weapon";
  if (roll <= 5) return "mobility";
  if (roll <= 7) return "sensors";
  if (roll === 8) return "power";
  if (roll <= 10) return "crew";
  return "catastrophic";
};

export const attackTargetNumber = (
  band: RangeBand,
  gunnery: number,
  targetMovement = 0,
  cover = 0,
): number =>
  clampTargetNumber(8 + rangeModifier(band) + targetMovement + cover - gunnery);

/**
 * Resolve one weapon against one arc. A missing weapon, or an arc the record does not carry, returns
 * undefined; an out-of-range shot returns a result with `inRange: false` so the caller can report it
 * without treating it as a miss.
 */
export const resolveAttack = (input: AttackInput): AttackResult | undefined => {
  const weapon = weaponById(input.weaponId);
  if (!weapon) return undefined;
  const band = bandFor(input.distanceKm, input.environment);
  // A record only carries the arcs it prints; an attack on an arc it does not have is not a shot we can resolve.
  const defenceBefore = input.target.defence[input.facing];
  if (!defenceBefore) return undefined;
  const targetNumber = attackTargetNumber(
    band,
    input.attackerGunnery,
    input.targetMovement,
    input.cover,
  );
  const traits = weapon.traits ?? [];
  const effectiveAp =
    weapon.ap +
    (traits.includes("anti-personnel") && input.target.class === "infantry" ? 1 : 0) +
    (traits.includes("anti-air") && input.target.class === "air" ? 1 : 0);
  const suppression = traits.includes("suppression") ? weapon.damage : undefined;
  const ionDrain = traits.includes("ion") ? 1 : undefined;
  const area = traits.includes("area") || undefined;

  if (!inRange(weapon, input.distanceKm, input.environment)) {
    return {
      weapon,
      inRange: false,
      band,
      targetNumber,
      roll: noRoll(targetNumber),
      hit: false,
      penetrated: false,
      damage: 0,
      effectiveAp,
      ...(suppression === undefined ? {} : { suppression }),
      ...(ionDrain === undefined ? {} : { ionDrain }),
      ...(area === undefined ? {} : { area }),
      defenceBefore,
      defenceAfter: defenceBefore,
      destroyed: false,
    };
  }

  const roll = check(targetNumber, 0, input.rng ?? defaultRng);
  if (!roll.success) {
    return {
      weapon,
      inRange: true,
      band,
      targetNumber,
      roll,
      hit: false,
      penetrated: false,
      damage: 0,
      effectiveAp,
      ...(suppression === undefined ? {} : { suppression }),
      ...(ionDrain === undefined ? {} : { ionDrain }),
      ...(area === undefined ? {} : { area }),
      defenceBefore,
      defenceAfter: defenceBefore,
      destroyed: false,
    };
  }

  // A weapon whose AP reaches the facing's AV gets through; otherwise the hit only wears the armour.
  if (effectiveAp < defenceBefore.av) {
    const defenceAfter: Defence = {
      av: wearArmour(defenceBefore.av),
      integrity: defenceBefore.integrity,
    };
    return {
      weapon,
      inRange: true,
      band,
      targetNumber,
      roll,
      hit: true,
      penetrated: false,
      damage: 0,
      effectiveAp,
      ...(suppression === undefined ? {} : { suppression }),
      ...(ionDrain === undefined ? {} : { ionDrain }),
      ...(area === undefined ? {} : { area }),
      defenceBefore,
      defenceAfter,
      destroyed: false,
    };
  }

  const rng = input.rng ?? defaultRng;
  // A missile salvo rolls its cluster chart after the hit; everything else lands as one strike.
  const cluster = isClusterWeapon(weapon) ? rollCluster(weapon, rng) : undefined;
  const damage = cluster?.damage ?? weapon.damage;
  const integrity = Math.max(0, defenceBefore.integrity - damage);
  let destroyed = integrity === 0;
  let critical: CriticalEffect | undefined;
  let criticalLocation: MechLocation | undefined;
  if (!destroyed && (damage >= 2 || roll.margin >= 5)) {
    critical = criticalFor(rng);
    criticalLocation = locationForCritical(critical);
    if (critical === "catastrophic") destroyed = true;
  }
  return {
    weapon,
    inRange: true,
    band,
    targetNumber,
    roll,
    hit: true,
    penetrated: true,
    damage,
    effectiveAp,
    ...(suppression === undefined ? {} : { suppression }),
    ...(ionDrain === undefined ? {} : { ionDrain }),
    ...(area === undefined ? {} : { area }),
    defenceBefore,
    defenceAfter: {
      av: defenceBefore.av,
      integrity: destroyed ? 0 : integrity,
    },
    destroyed,
    critical,
    ...(criticalLocation === undefined ? {} : { criticalLocation }),
    ...(cluster === undefined ? {} : { cluster }),
  };
};

/** Replace one arc's defence after an attack, leaving the rest of the record untouched. */
export const withDefence = (
  unit: UnitDesign,
  facing: Arc,
  defence: Defence,
): UnitDesign => ({
  ...unit,
  defence: { ...unit.defence, [facing]: defence },
});
