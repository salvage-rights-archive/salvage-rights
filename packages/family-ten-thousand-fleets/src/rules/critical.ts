// A critical is not just a word on a chart. Each result changes the record: a weapon mount is disabled, MP is
// lost, Gunnery falls, a battery bank is knocked out, or the crew is hurt. The effects are deliberately small
// and cumulative; a unit can survive one and be crippled by the third.
import type { PlayUnit } from "../data/counters";
import type { CriticalEffect } from "./combat";
import { autoEjectionFor } from "./ejection";
import type { UnitDesign } from "./types";

export const CRITICAL_EFFECT: Readonly<Record<CriticalEffect, string>> = {
  weapon: "A weapon mount is disabled.",
  mobility: "One MP is lost for the rest of the game.",
  sensors: "Gunnery is one lower for the rest of the game.",
  power: "One battery bank is knocked out.",
  crew: "The crew is hurt: +1 pressure on every morale check.",
  catastrophic: "The unit is destroyed.",
};

const count = (unit: PlayUnit, effect: CriticalEffect): number =>
  unit.criticals.effects.filter((entry) => entry === effect).length;

export const gunneryPenalty = (unit: PlayUnit): number =>
  count(unit, "sensors");

export const mpPenalty = (unit: PlayUnit): number => count(unit, "mobility");

export const moralePenalty = (unit: PlayUnit): number => count(unit, "crew");

export const disabledCount = (unit: PlayUnit, weaponId: string): number =>
  unit.criticals.disabledWeapons[weaponId] ?? 0;

/** Apply one critical, choosing the first still-working mount for a weapon result. */
export const applyCritical = (
  unit: PlayUnit,
  design: UnitDesign,
  effect: CriticalEffect,
  preferredWeaponId?: string,
): PlayUnit => {
  if (unit.criticals.destroyed) return unit;
  if (effect === "catastrophic") {
    return {
      ...unit,
      morale: "broken",
      criticals: {
        ...unit.criticals,
        effects: [...unit.criticals.effects, effect],
        destroyed: true,
      },
    };
  }
  if (effect === "weapon") {
    const ordered = preferredWeaponId
      ? [
          ...design.weapons.filter((entry) => entry.weaponId === preferredWeaponId),
          ...design.weapons.filter((entry) => entry.weaponId !== preferredWeaponId),
        ]
      : design.weapons;
    const mount = ordered.find(
      (entry) =>
        (unit.criticals.disabledWeapons[entry.weaponId] ?? 0) < entry.count,
    );
    if (mount !== undefined) {
      return {
        ...unit,
        criticals: {
          ...unit.criticals,
          effects: [...unit.criticals.effects, effect],
          disabledWeapons: {
            ...unit.criticals.disabledWeapons,
            [mount.weaponId]:
              (unit.criticals.disabledWeapons[mount.weaponId] ?? 0) + 1,
          },
        },
      };
    }
  }
  if (effect === "power") {
    return {
      ...unit,
      counters: {
        ...unit.counters,
        battery: Math.max(0, unit.counters.battery - 1),
      },
      criticals: {
        ...unit.criticals,
        effects: [...unit.criticals.effects, effect],
      },
    };
  }
  // A critical that reaches the cockpit fires the seat on its own: the automated eject system will not leave a pilot in a
  // machine it can no longer protect. Every other result leaves the pilot where they are.
  const ejection = autoEjectionFor({ morale: unit.morale, critical: effect });
  return {
    ...unit,
    criticals: {
      ...unit.criticals,
      effects: [...unit.criticals.effects, effect],
      ...(ejection === undefined ? {} : { pilotEjected: ejection }),
    },
  };
};

export const statusLines = (unit: PlayUnit): readonly string[] =>
  unit.criticals.effects.map((effect) => CRITICAL_EFFECT[effect]);
