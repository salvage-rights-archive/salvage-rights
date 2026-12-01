// The fleet layer: the capital-ship rules from `01-game-design.md` that the table had no code for. A warship is not a
// 'Mech with more armour — it is a set of sections, each with an armour value and a breach count, and it dies from
// three breaches in the right places rather than from a hit-location table.
//
// Everything here is the design document's, not a new rule: thrust is four points per tonne of fuel, a section dies at
// three breaches, a ship is lost when the reactor or bridge goes or when the fore section and two others are gone, a
// sensor lock is a Piloting (sensor) test against ECM, and point defence fires once per incoming salvo.
import { check, roll2D6, type CheckResult, type Rng } from "./dice";
import { arcsFor } from "./arcs";
import type { Arc, UnitDesign } from "./types";

/** One tonne of thruster fuel buys four thrust points. */
export const THRUST_PER_TONNE = 4;
/** A section is destroyed by three breaches. */
export const BREACHES_PER_SECTION = 3;

export type CapitalSystem =
  | "weapons"
  | "hangar"
  | "reactor"
  | "bridge"
  | "fuel"
  | "point-defence"
  | "spinal";

export interface CapitalCritical {
  /** The 2D6 range, inclusive. */
  readonly from: number;
  readonly to: number;
  readonly system: CapitalSystem;
}

/** The capital critical table: 2D6, one row per system, the spinal mount the rarest result. */
export const CAPITAL_CRITICALS: readonly CapitalCritical[] = [
  { from: 2, to: 4, system: "weapons" },
  { from: 5, to: 6, system: "point-defence" },
  { from: 7, to: 7, system: "hangar" },
  { from: 8, to: 8, system: "fuel" },
  { from: 9, to: 9, system: "reactor" },
  { from: 10, to: 10, system: "bridge" },
  { from: 11, to: 12, system: "spinal" },
];

export const capitalCriticalFor = (roll: number): CapitalSystem =>
  CAPITAL_CRITICALS.find((row) => roll >= row.from && roll <= row.to)?.system ?? "weapons";

export interface Section {
  readonly arc: Arc;
  readonly av: number;
  readonly breaches: number;
  readonly destroyed: boolean;
}

export interface Warship {
  readonly id: string;
  readonly design: UnitDesign;
  readonly sections: readonly Section[];
  /** Thrust points left in the tank. */
  readonly thrust: number;
  /** Systems hit by capital criticals; the reactor and the bridge each end a ship. */
  readonly systems: Readonly<Record<CapitalSystem, number>>;
  readonly lost: boolean;
}

const NO_SYSTEMS: Record<CapitalSystem, number> = {
  weapons: 0,
  hangar: 0,
  reactor: 0,
  bridge: 0,
  fuel: 0,
  "point-defence": 0,
  spinal: 0,
};

export const thrustOf = (design: UnitDesign): number => (design.fuelTons ?? 0) * THRUST_PER_TONNE;

export const warshipFor = (design: UnitDesign, id = design.id): Warship => ({
  id,
  design,
  sections: arcsFor(design).map((arc) => ({
    arc,
    av: design.defence[arc]?.rating ?? 0,
    breaches: 0,
    destroyed: false,
  })),
  thrust: thrustOf(design),
  systems: { ...NO_SYSTEMS },
  lost: false,
});

/** A ship is lost when the reactor or bridge is hit, or when the fore section and two others are destroyed. */
export const shipLost = (ship: Warship): boolean => {
  if (ship.systems.reactor > 0 || ship.systems.bridge > 0) return true;
  const fore = ship.sections.find((section) => section.arc === "fore" || section.arc === "front");
  const gone = ship.sections.filter((section) => section.destroyed).length;
  return fore?.destroyed === true && gone >= 3;
};

export interface CapitalHit {
  readonly ship: Warship;
  readonly breached: boolean;
  readonly sectionDestroyed: boolean;
  readonly critical?: CapitalSystem;
  readonly text: string;
}

/**
 * A penetrating capital hit: one breach on the struck section, and — when the breach takes the section — a roll on
 * the capital critical table. A non-penetrating hit costs nothing but does not pass through, which is the AV doing its
 * job.
 */
export const capitalHit = (
  ship: Warship,
  arc: Arc,
  penetrated: boolean,
  rng: Rng,
): CapitalHit => {
  if (!penetrated) {
    return { ship, breached: false, sectionDestroyed: false, text: "The armour holds." };
  }
  let critical: CapitalSystem | undefined;
  let sectionDestroyed = false;
  const sections = ship.sections.map((section) => {
    if (section.arc !== arc || section.destroyed) return section;
    const breaches = Math.min(BREACHES_PER_SECTION, section.breaches + 1);
    const destroyed = breaches >= BREACHES_PER_SECTION;
    if (destroyed && !sectionDestroyed) {
      sectionDestroyed = true;
      critical = capitalCriticalFor(roll2D6(rng));
    }
    return { ...section, breaches, destroyed };
  });
  const systems = { ...ship.systems };
  if (critical !== undefined) systems[critical] += 1;
  const next: Warship = { ...ship, sections, systems };
  const lost = shipLost(next);
  return {
    ship: { ...next, lost },
    breached: true,
    sectionDestroyed,
    ...(critical === undefined ? {} : { critical }),
    text:
      critical === undefined
        ? `Breach on the ${arc} section (${String(sections.find((section) => section.arc === arc)?.breaches ?? 0)} of ${String(BREACHES_PER_SECTION)}).`
        : `The ${arc} section is gone; a ${critical} critical.`,
  };
};

/** Four thrust points a minute, one a turn's manoeuvre: spend what the hull has, never more. */
export const burnThrust = (ship: Warship, points: number): Warship => ({
  ...ship,
  thrust: Math.max(0, ship.thrust - Math.max(0, points)),
});

/**
 * A sensor lock: a Piloting (sensor) test against the target's ECM. The table's 2D6 check is the whole mechanism; a
 * lock is what lets a missile launch at Long and again at impact.
 */
export const sensorLock = (
  piloting: number,
  ecm: number,
  rng: Rng,
): CheckResult => check(8 + Math.max(0, ecm) - Math.max(0, piloting), 0, rng);

export interface PointDefenceResult {
  readonly intercepted: boolean;
  readonly check: CheckResult;
  readonly text: string;
}

/**
 * Point defence against one incoming salvo, once, in the knife band. The document calls it "the same AP/AV maths
 * against the missile's AV"; expressed as the table's check that is 8 + the missile's rating − the turrets' rating,
 * which is the judgement this file makes and no more.
 */
export const interceptSalvo = (
  pointDefenceRating: number,
  salvoRating: number,
  rng: Rng,
): PointDefenceResult => {
  const result = check(
    Math.max(2, Math.min(12, 8 + salvoRating - pointDefenceRating)),
    0,
    rng,
  );
  return {
    intercepted: result.success,
    check: result,
    text: result.success
      ? `Point defence breaks the salvo up (${String(result.total)} against ${String(result.targetNumber)}).`
      : `The salvo gets through the point defence (${String(result.total)} against ${String(result.targetNumber)}).`,
  };
};

/** A squadron is a flagship and its escorts; the formation only sets who is where, never a combat bonus. */
export interface Squadron {
  readonly id: string;
  readonly name: string;
  readonly ships: readonly Warship[];
  /** The order ships fly in: line ahead, or a screen around the flagship. */
  readonly formation: "line" | "screen";
}

export const squadronFor = (
  id: string,
  name: string,
  designs: readonly UnitDesign[],
  formation: Squadron["formation"] = "line",
): Squadron => ({
  id,
  name,
  ships: designs.map((design, index) => warshipFor(design, `${design.id}-${String(index)}`)),
  formation,
});
