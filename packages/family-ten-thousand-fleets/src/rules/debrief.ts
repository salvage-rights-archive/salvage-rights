// What a finished scenario reports, the way the academy's simulations report one. Canon is specific about the shape:
// a scenario states its mission up front, the cadet plays it, and the score is read off afterwards — ch. 80: "the
// score earned in your single attempt will stand"; ch. 56 compares wins by time ("a much faster time… as fast as any
// time I'm aware of"); ch. 80's exam is scored on how many civilians made it out alive. Objectives, speed, losses.
//
// Nothing here decides whether the fight was won — that is the table's call, and the scenario's own objective text
// says what winning means. This is the arithmetic the referee would do afterwards, in one line.
import type { PlayUnit } from "../data/counters";

/** A scenario objective, as the brief lists it. */
export interface DebriefObjective {
  readonly id: string;
}

export interface DebriefInput {
  readonly objectives: readonly DebriefObjective[];
  readonly done: Readonly<Record<string, boolean>> | undefined;
  readonly turn: number;
  readonly turnLimit: number;
  readonly units: Readonly<Record<string, PlayUnit>>;
}

export interface Debrief {
  /** Objectives ticked off. */
  readonly met: number;
  /** Objectives the scenario set. */
  readonly total: number;
  readonly turn: number;
  readonly turnLimit: number;
  /** The turn limit has passed. Canon's scenarios are timed; past the limit the table calls the winner. */
  readonly overTime: boolean;
  /** Hulls off the table: destroyed, or abandoned by an ejected crew. */
  readonly wrecks: number;
  /** Every objective met. */
  readonly complete: boolean;
  /** The one line the debrief prints. */
  readonly line: string;
}

/** The count of hulls that are out of the fight, destroyed or abandoned. */
const wreckCount = (units: Readonly<Record<string, PlayUnit>>): number =>
  Object.values(units).filter(
    (unit) => unit.criticals.destroyed || unit.criticals.pilotEjected !== undefined,
  ).length;

const plural = (count: number, one: string, many: string): string =>
  `${String(count)} ${count === 1 ? one : many}`;

/**
 * Read the scenario's result off the table: objectives met, turns spent, hulls lost. It is deliberately blunt, and
 * it says the same thing the academy's simulations say — that the score stands once the attempt is over.
 */
export const scenarioDebrief = (input: DebriefInput): Debrief => {
  const total = input.objectives.length;
  const met = input.objectives.filter(
    (objective) => input.done?.[objective.id] ?? false,
  ).length;
  const overTime = input.turn > input.turnLimit;
  const wrecks = wreckCount(input.units);
  const complete = total > 0 && met === total;

  const parts = [
    `${String(met)} of ${String(total)} objectives`,
    `turn ${String(input.turn)} of ${String(input.turnLimit)}`,
    `${plural(wrecks, "hull", "hulls")} lost`,
  ];

  let verdict: string;
  if (total === 0) verdict = "No objectives set; the table calls it.";
  else if (overTime) verdict = "Time is up — the score stands as it reads.";
  else if (complete) verdict = "Every objective met.";
  else verdict = "Objectives outstanding.";

  return {
    met,
    total,
    turn: input.turn,
    turnLimit: input.turnLimit,
    overTime,
    wrecks,
    complete,
    line: `Debrief — ${parts.join(", ")}. ${verdict}`,
  };
};
