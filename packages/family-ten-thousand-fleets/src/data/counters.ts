// Ammunition and battery charge are tabletop counters marked off on the record sheet, not hidden game state. A battery
// counter is one bank; an energy weapon spends its `battery` cost per shot. An ammunition counter is the shots in one
// tonne of that weapon's feed, times the mounts. Both are pure data so the sheet, the tracker, and any later digital
// game read the same numbers.
import { weaponById } from "../rules/catalog";
import { arcsFor } from "../rules/arcs";
import type { CriticalEffect } from "../rules/combat";
import type { Hex } from "../rules/hex";
import type { MoraleState } from "../rules/morale";
import type { Arc, Defence, UnitDesign } from "../rules/types";

export interface UnitCounters {
  /** Battery banks left. Energy weapons spend `weapon.battery` per shot. */
  readonly battery: number;
  /** Shots left, by weapon id. Weapons with no ammunition are absent. */
  readonly ammo: Readonly<Record<string, number>>;
}

/** Shots in the feed for each ammunition weapon: one tonne per mount, times the mounts. */
export const ammoBinsFor = (design: UnitDesign): Record<string, number> => {
  const bins: Record<string, number> = {};
  for (const mounted of design.weapons) {
    const weapon = weaponById(mounted.weaponId);
    const perTon = weapon?.ammoPerTon ?? 0;
    if (perTon > 0)
      bins[mounted.weaponId] =
        (bins[mounted.weaponId] ?? 0) + perTon * mounted.count;
  }
  return bins;
};

export const initialCounters = (design: UnitDesign): UnitCounters => ({
  battery: Math.max(0, design.batteries ?? 0),
  ammo: ammoBinsFor(design),
});

export const batteryCost = (weaponId: string): number =>
  weaponById(weaponId)?.battery ?? 0;

export const spendBattery = (
  counters: UnitCounters,
  weaponId: string,
): UnitCounters => ({
  ...counters,
  battery: Math.max(0, counters.battery - batteryCost(weaponId)),
});

export const spendAmmo = (
  counters: UnitCounters,
  weaponId: string,
): UnitCounters => {
  const left = counters.ammo[weaponId];
  if (left === undefined) return counters;
  return {
    ...counters,
    ammo: { ...counters.ammo, [weaponId]: Math.max(0, left - 1) },
  };
};

/** The defence track a sheet starts with, one entry per arc the design carries. */
export const initialDefence = (design: UnitDesign): Record<string, Defence> => {
  const defence: Record<string, Defence> = {};
  for (const arc of arcsFor(design)) {
    const found = design.defence[arc];
    if (found) defence[arc] = found;
  }
  return defence;
};

/** The lasting consequences of penetrating hits. A critical stays on the record until the game ends. */
/** Why the pilot left the machine: their own nerve, a hit on the cockpit, or their hand on the handle. */
export type EjectionTrigger = "morale" | "cockpit" | "manual";

export interface CriticalState {
  readonly effects: readonly CriticalEffect[];
  /** Mounts disabled by weapon criticals, by weapon id. */
  readonly disabledWeapons: Readonly<Record<string, number>>;
  readonly destroyed: boolean;
  /** Set once the pilot is out of the machine. The hull remains on the table, inert. */
  readonly pilotEjected?: EjectionTrigger;
}

export const NO_CRITICALS: CriticalState = {
  effects: [],
  disabledWeapons: {},
  destroyed: false,
};

/** A fresh play record: full armour, full battery, full ammunition, and the design's own arcs. */
export interface PlayUnit {
  readonly defence: Readonly<Record<string, Defence>>;
  readonly counters: UnitCounters;
  readonly morale: MoraleState;
  readonly criticals: CriticalState;
  /** Where the unit stands on a scenario map. A table without a map leaves it absent. */
  readonly position?: Hex;
  readonly facing?: Arc;
  /** Which of the six hex directions the unit faces, 0 east round to 5 south-east. The board derives the arc from it. */
  readonly heading?: number;
  /** Altitude band in space play, 0 to 6; absent or zero on the ground. */
  readonly altitude?: number;
  readonly mpSpent?: number;
  readonly activated?: boolean;
  readonly moved?: boolean;
  readonly fired?: boolean;
}

export const playUnitFor = (design: UnitDesign): PlayUnit => ({
  defence: initialDefence(design),
  counters: initialCounters(design),
  morale: "steady",
  criticals: NO_CRITICALS,
  mpSpent: 0,
  activated: false,
  moved: false,
  fired: false,
});

export const withMorale = (
  unit: PlayUnit,
  morale: MoraleState,
): PlayUnit => ({ ...unit, morale });

export const withArcDefence = (
  unit: PlayUnit,
  arc: Arc,
  defence: Defence,
): PlayUnit => ({
  ...unit,
  defence: { ...unit.defence, [arc]: defence },
});

export const withCounters = (
  unit: PlayUnit,
  counters: UnitCounters,
): PlayUnit => ({ ...unit, counters });

export const withCriticalState = (
  unit: PlayUnit,
  criticals: CriticalState,
): PlayUnit => ({ ...unit, criticals });

export const withPosition = (unit: PlayUnit, position: Hex): PlayUnit => ({
  ...unit,
  position,
});

export const withFacing = (unit: PlayUnit, facing: Arc): PlayUnit => ({
  ...unit,
  facing,
});
