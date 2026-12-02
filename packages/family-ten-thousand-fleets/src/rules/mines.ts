// Minefields. A mine weapon is not fired at a unit: it is laid as a hex marker and waits. When a unit enters the
// hex, one mine goes off. There is no attack roll — the mine is already underfoot — so the weapon's AP is
// compared with the facing's AV exactly as a hit would be, and a mine that fails to penetrate wears the plate by
// the same 0.1 AV as any other hit. A field that loses its last mine is spent.
import { weaponById, WEAPONS } from "./catalog";
import { criticalFor, wearArmour, type CriticalEffect } from "./combat";
import { locationForCritical, type MechLocation } from "./locations";
import type { Rng } from "./dice";
import type {
  Arc,
  Defence,
  Environment,
  UnitDesign,
  Weapon,
} from "./types";

export interface Minefield {
  readonly id: string;
  readonly weaponId: string;
  /** The side that laid it; free text so a table can use Blue, Red or a unit's name. */
  readonly side: string;
  readonly environment: Environment;
  /** The table's own hex label, such as D4. */
  readonly hex: string;
  /** Mines left in the field. One is consumed by each triggering unit. */
  readonly strength: number;
  readonly armed: boolean;
  readonly revealed: boolean;
}

export interface LayMinefieldInput {
  readonly weaponId: string;
  readonly side: string;
  readonly environment: Environment;
  readonly hex: string;
  /** Mines in the field; one is spent per trigger. Defaults to six. */
  readonly strength?: number;
  readonly id?: string;
}

export interface MineTriggerInput {
  readonly minefield: Minefield;
  readonly target: UnitDesign;
  readonly facing: Arc;
  readonly rng?: Rng;
}

export interface MineTriggerResult {
  /** The field after one mine has been consumed and the position revealed. */
  readonly minefield: Minefield;
  readonly weapon: Weapon;
  readonly defenceBefore: Defence;
  readonly defenceAfter: Defence;
  readonly penetrated: boolean;
  readonly damage: number;
  readonly destroyed: boolean;
  readonly critical?: CriticalEffect;
  /** Where that critical landed: a crew hit is the centre torso, a sensor hit the head. */
  readonly criticalLocation?: MechLocation;
}

export const isMine = (weapon: Weapon): boolean =>
  weapon.traits?.includes("mine") ?? false;

/** The environment a mine belongs to: naval mines are laid in space, everything else on the ground. */
export const mineEnvironment = (weapon: Weapon): Environment =>
  weapon.domain === "naval" ? "space" : "ground";

// The catalogue is fixed, so the mine list is filtered once at load rather than on every render.
const MINE_WEAPONS: readonly Weapon[] = WEAPONS.filter(isMine);

export const mineWeapons = (): readonly Weapon[] => MINE_WEAPONS;

export const canLayMine = (
  weaponId: string,
  environment: Environment,
): boolean => {
  const weapon = weaponById(weaponId);
  return (
    weapon !== undefined &&
    isMine(weapon) &&
    mineEnvironment(weapon) === environment
  );
};

/** Lays a minefield, or returns undefined when the weapon is not a mine or belongs to the other environment. */
export const layMinefield = (
  input: LayMinefieldInput,
): Minefield | undefined => {
  const weapon = weaponById(input.weaponId);
  if (!weapon || !isMine(weapon)) return undefined;
  if (mineEnvironment(weapon) !== input.environment) return undefined;
  const side = input.side.trim();
  const hex = input.hex.trim();
  const strength = Math.floor(input.strength ?? 6);
  if (side === "" || hex === "" || strength < 1) return undefined;
  return {
    id: input.id ?? crypto.randomUUID(),
    weaponId: weapon.id,
    side,
    environment: input.environment,
    hex,
    strength,
    armed: true,
    revealed: false,
  };
};

/**
 * Resolve one mine against one unit in its hex. A mine does not roll to hit: it compares its AP with the facing's
 * AV. A lower AP wears the AV by 0.1; an equal or higher AP does the mine's damage and may roll a critical. The field
 * loses one mine and is revealed. Resolve every unit in an area-mine hex separately.
 */
export const triggerMinefield = (
  input: MineTriggerInput,
): MineTriggerResult | undefined => {
  const { minefield, target, facing } = input;
  const weapon = weaponById(minefield.weaponId);
  const defenceBefore = target.defence[facing];
  if (
    !weapon ||
    !isMine(weapon) ||
    !minefield.armed ||
    minefield.strength < 1 ||
    !defenceBefore
  )
    return undefined;

  const strength = minefield.strength - 1;
  const after: Minefield = {
    ...minefield,
    strength,
    armed: strength > 0,
    revealed: true,
  };

  if (weapon.ap < defenceBefore.av) {
    return {
      minefield: after,
      weapon,
      defenceBefore,
      defenceAfter: {
        av: wearArmour(defenceBefore.av),
        integrity: defenceBefore.integrity,
      },
      penetrated: false,
      damage: 0,
      destroyed: false,
    };
  }

  const integrity = Math.max(0, defenceBefore.integrity - weapon.damage);
  let destroyed = integrity === 0;
  let critical: CriticalEffect | undefined;
  let criticalLocation: MechLocation | undefined;
  if (!destroyed && weapon.damage >= 2) {
    critical = criticalFor(input.rng);
    criticalLocation = locationForCritical(critical);
    if (critical === "catastrophic") destroyed = true;
  }
  return {
    minefield: after,
    weapon,
    defenceBefore,
    defenceAfter: {
      av: defenceBefore.av,
      integrity: destroyed ? 0 : integrity,
    },
    penetrated: true,
    damage: weapon.damage,
    destroyed,
    ...(critical === undefined ? {} : { critical }),
    ...(criticalLocation === undefined ? {} : { criticalLocation }),
  };
};
