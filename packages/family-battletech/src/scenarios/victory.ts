/**
 * Scores a scenario's result against its victory tiers.
 *
 * The outcome is what the players (or a later engine) report: the turn the game ended on, which units are destroyed or
 * left by an edge, and any judgement flags ("the captain is rescued"). Each side's best tier is the one with the highest
 * score whose tests all hold; no tier met is no result for that side (the page's "draw" or "no victory").
 */
import type { Condition, Edge, Scenario, VictoryTier } from "./types";

export interface Outcome {
  /** The turn the game ended on. */
  turn: number;
  /** Roster keys of units destroyed. */
  destroyed: string[];
  /** Roster keys of units that left by an edge, with the edge and the turn. */
  exited?: Record<string, { edge: Edge; turn: number }>;
  /** Judgement flags that hold. */
  flags?: string[];
}

export interface Scored {
  /** Each side's best tier, or null. */
  tiers: [VictoryTier | null, VictoryTier | null];
  /** Each side's score: the tier's, or 0 where none is met. */
  scores: [number, number];
}

const keysOf = (scenario: Scenario, side: 0 | 1): string[] => scenario.sides[side].roster.map((entry) => entry.key);

function holds(scenario: Scenario, outcome: Outcome, condition: Condition): boolean {
  const gone = new Set(outcome.destroyed);
  const left = outcome.exited ?? {};
  switch (condition.kind) {
    case "destroyed": {
      const among = condition.units ?? keysOf(scenario, condition.side);
      const count = among.filter((key) => gone.has(key)).length;
      return count >= (condition.min ?? 0) && count <= (condition.max ?? Number.POSITIVE_INFINITY);
    }
    case "operational": {
      const among = condition.units ?? keysOf(scenario, condition.side);
      return among.filter((key) => !gone.has(key)).length >= (condition.min ?? among.length);
    }
    case "destroyed-more": {
      const other: 0 | 1 = condition.side === 0 ? 1 : 0;
      const count = (side: 0 | 1): number => keysOf(scenario, side).filter((key) => gone.has(key)).length;
      return count(other) > count(condition.side);
    }
    case "exited": {
      const among = condition.units ?? keysOf(scenario, condition.side);
      const out = among.filter((key) => {
        const one = left[key];
        return one !== undefined && (condition.edge === undefined || one.edge === condition.edge) && (condition.byTurn === undefined || one.turn <= condition.byTurn);
      });
      return out.length >= (condition.min ?? among.length);
    }
    case "turn":
      return outcome.turn >= (condition.atLeast ?? 0) && outcome.turn <= (condition.atMost ?? Number.POSITIVE_INFINITY);
    case "flag":
      return (outcome.flags ?? []).includes(condition.flag);
  }
}

export function scoreScenario(scenario: Scenario, outcome: Outcome): Scored {
  const best = (side: 0 | 1): VictoryTier | null =>
    scenario.victory
      .filter((tier) => tier.side === side && tier.all.every((condition) => holds(scenario, outcome, condition)))
      .reduce<VictoryTier | null>((top, tier) => (top === null || tier.score > top.score ? tier : top), null);
  const a = best(0);
  const b = best(1);
  return { tiers: [a, b], scores: [a?.score ?? 0, b?.score ?? 0] };
}
