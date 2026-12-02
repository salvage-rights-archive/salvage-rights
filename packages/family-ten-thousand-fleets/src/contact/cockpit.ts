// P4's instrument layer: what a 'Mech's cockpit reads off the sheet. It is pure and takes the same `PlayUnit` the
// table tracker writes, so the panel cannot show a number the sheet does not print — armour, batteries, ammunition
// and criticals come from the record; torso twist only changes which arc the target sits in.
//
// The twist is the cockpit's own control, not a rules change: it moves the nose within the hull's ±60° and the arc is
// computed from the resulting bearing, using the same band boundaries `rules/los.presentArc` uses.
import type { PlayUnit } from "../data/counters";
import { CRITICAL_EFFECT, disabledCount, gunneryPenalty, moralePenalty, mpPenalty } from "../rules/critical";
import { weaponById } from "../rules/catalog";
import {
  ejectionFor,
  ejectionLine,
  isAbandoned,
  type EjectionState,
} from "../rules/ejection";
import { hexToPixel, hexDistance, type Hex } from "../rules/hex";
import {
  HEADING_ANGLES,
  groundArcFor,
  normaliseHeading,
} from "../rules/los";
import type { Arc, Defence, UnitDesign } from "../rules/types";

/** How far the torso can swing off the hull's nose, either way. */
export const TWIST_LIMIT_DEG = 60;
/** One press of the twist control. */
export const TWIST_STEP_DEG = 15;

export const twistTo = (degrees: number): number =>
  Math.max(-TWIST_LIMIT_DEG, Math.min(TWIST_LIMIT_DEG, Math.round(degrees)));

export const twistBy = (degrees: number, delta: number): number => twistTo(degrees + delta);

/** The world bearing from one hex to another, in screen degrees with east at zero. */
export const bearingBetween = (from: Hex, to: Hex): number => {
  const start = hexToPixel(from, 1);
  const end = hexToPixel(to, 1);
  return (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
};

const normalise = (degrees: number): number => ((degrees + 540) % 360) - 180;

/** Where the hull's nose points, in world degrees. */
export const hullHeadingDeg = (heading: number): number =>
  HEADING_ANGLES[normaliseHeading(heading)] ?? 0;

/**
 * The angle from the nose *after twist* to a target bearing, -180 to 180. Positive is the 'Mech's right, which is
 * what `presentArc` reads for starboard and port.
 */
export const relativeBearing = (
  bearing: number,
  heading: number,
  twist: number,
): number => normalise(bearing - hullHeadingDeg(heading) - twist);

export interface CockpitTarget {
  /** The angle from the (twisted) nose to the target. */
  readonly bearingDeg: number;
  /** The arc of our 'Mech the target's fire would strike / we present. */
  readonly arc: Arc;
  readonly hexes: number;
  readonly distanceKm: number;
}

/** The arc of *our* hull that faces the target, which is the arc the target's return fire strikes. */
export const targetFacing = (
  from: Hex,
  to: Hex,
  heading: number,
  twist: number,
  hexKm: number,
): CockpitTarget => {
  const bearingDeg = relativeBearing(bearingBetween(from, to), heading, twist);
  return {
    bearingDeg,
    arc: groundArcFor(bearingDeg),
    hexes: hexDistance(from, to),
    distanceKm: hexDistance(from, to) * hexKm,
  };
};

export interface CockpitWeapon {
  readonly weaponId: string;
  readonly name: string;
  readonly mounted: number;
  /** Mounts knocked out by a weapon critical. */
  readonly disabled: number;
  readonly rounds?: number;
  readonly live: boolean;
}

export interface CockpitBattery {
  readonly charged: number;
  readonly total: number;
  readonly cells: readonly boolean[];
}

export interface CockpitPanel {
  readonly id: string;
  readonly label: string;
  readonly dead: boolean;
  readonly detail?: string;
}

export interface CockpitArc {
  readonly arc: Arc;
  readonly defence: Defence | undefined;
  /** The pristine AV, so the panel can say how much armour has been worn away. */
  readonly original: Defence | undefined;
}

export interface Cockpit {
  readonly design: UnitDesign;
  readonly unit: PlayUnit;
  readonly headingDeg: number;
  readonly twistDeg: number;
  readonly arcs: readonly CockpitArc[];
  readonly batteries: CockpitBattery;
  readonly weapons: readonly CockpitWeapon[];
  readonly panels: readonly CockpitPanel[];
  /** The seat: where the pilot sits, whether it can fire, and whether they are already out. */
  readonly ejection: EjectionState;
  /** Criticals as the sheet words them, plus the penalties they impose. */
  readonly status: readonly string[];
  readonly gunnery: number;
  readonly mp: number;
  readonly destroyed: boolean;
}

export interface CockpitOptions {
  readonly twist?: number;
  /** The pilot's gunnery before penalties; the page passes the effective skill it already resolved. */
  readonly gunnery?: number;
}

export const cockpitFor = (
  design: UnitDesign,
  unit: PlayUnit,
  options: CockpitOptions = {},
): Cockpit => {
  const twistDeg = twistTo(options.twist ?? 0);
  const arcs: readonly Arc[] = design.arcs ?? ["front", "side", "rear"];

  const weapons = design.weapons.map<CockpitWeapon>((mounted) => {
    const weapon = weaponById(mounted.weaponId);
    const rounds = unit.counters.ammo[mounted.weaponId];
    const disabled = disabledCount(unit, mounted.weaponId);
    return {
      weaponId: mounted.weaponId,
      name: weapon?.name ?? mounted.weaponId,
      mounted: mounted.count,
      disabled,
      ...(rounds === undefined ? {} : { rounds }),
      live: disabled < mounted.count && (rounds === undefined || rounds > 0),
    };
  });

  const effects = unit.criticals.effects;
  const ejection = ejectionFor(design.class, unit.criticals);
  const panels: readonly CockpitPanel[] = [
    ...arcs.map<CockpitPanel>((arc) => {
      const defence = unit.defence[arc];
      const dead = defence !== undefined && defence.integrity <= 0;
      return {
        id: `armour-${arc}`,
        label: `${arc[0]?.toUpperCase() ?? ""}${arc.slice(1)} armour`,
        dead,
        detail:
          defence === undefined
            ? "no arc on the record"
            : `${String(defence.av)}/${String(defence.integrity)}${dead ? " — integrity gone" : ""}`,
      };
    }),
    ...weapons.map<CockpitPanel>((weapon) => ({
      id: `weapon-${weapon.weaponId}`,
      label: weapon.name,
      dead: !weapon.live,
      detail:
        weapon.disabled > 0
          ? `${String(weapon.disabled)} of ${String(weapon.mounted)} mounts out`
          : weapon.rounds === undefined
            ? "energy mount"
            : `${String(weapon.rounds)} rounds`,
    })),
    ...effects.map<CockpitPanel>((effect, index) => ({
      id: `critical-${String(index)}`,
      label: CRITICAL_EFFECT[effect],
      dead: true,
      detail: `${effect} critical`,
    })),
    {
      id: "power",
      label: "Power",
      dead: unit.counters.battery <= 0,
      detail: `${String(unit.counters.battery)} charge`,
    },
    {
      id: "centre-torso",
      label: "Centre torso — cockpit (pilot)",
      dead: !ejection.available,
      detail: ejectionLine(ejection, unit),
    },
  ];

  const totalBatteries = design.batteries ?? 0;
  const charged = Math.max(0, Math.min(unit.counters.battery, totalBatteries));
  return {
    design,
    unit,
    headingDeg: hullHeadingDeg(unit.heading ?? 0),
    twistDeg,
    arcs: arcs.map((arc) => ({
      arc,
      defence: unit.defence[arc],
      original: design.defence[arc],
    })),
    batteries: {
      charged,
      total: totalBatteries,
      cells: Array.from({ length: totalBatteries }, (_, index) => index < charged),
    },
    weapons,
    panels,
    ejection,
    status: [
      ...effects.map((effect) => `${CRITICAL_EFFECT[effect]} (${effect})`),
      ...(gunneryPenalty(unit) > 0 ? [`Gunnery −${String(gunneryPenalty(unit))}`] : []),
      ...(mpPenalty(unit) > 0 ? [`Movement −${String(mpPenalty(unit))} MP`] : []),
      ...(moralePenalty(unit) > 0 ? [`Morale −${String(moralePenalty(unit))}`] : []),
      ...(unit.criticals.destroyed ? ["Hull destroyed"] : []),
      ...(isAbandoned(unit) ? ["Pilot out — the machine cannot move or fire"] : []),
    ],
    gunnery: Math.max(1, (options.gunnery ?? 4) - gunneryPenalty(unit)),
    mp: mpPenalty(unit),
    destroyed: unit.criticals.destroyed,
  };
};
