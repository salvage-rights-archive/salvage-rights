/**
 * The computer player: it takes any side of a war pack that no person is playing. It gives one order at a time,
 * through the same rules as a person, so it can do nothing a person could not.
 */
import {
  actingSide,
  legalTargets,
  retreatWorlds,
  warPackAction,
  type WarPackAction,
  type WarPackState,
} from "./war-packs";

/** A stop for a run of orders that never comes back to a person. No real turn comes near it. */
const MOST_ORDERS = 2000;

function total(counts: { mech: number; conventional: number; militia: number } | undefined): number {
  return counts === undefined ? 0 : counts.mech + counts.conventional + counts.militia;
}

/** The computer's next order for the side now choosing. */
export function computerOrder(state: WarPackState): WarPackAction {
  const battle = state.battle;
  if (battle) {
    const defending = total(state.regions.find((region) => region.id === battle.to));
    // It presses only while it outnumbers the defenders, and pulls its own defenders out when badly outnumbered.
    if (battle.step === "attacker") return total(battle.units) > defending ? { type: "fight-on" } : { type: "retreat" };
    const refuge = retreatWorlds(state)[0];
    return refuge !== undefined && total(battle.units) * 2 > defending * 3 ? { type: "retreat", to: refuge } : { type: "hold" };
  }
  if (state.trial !== null) return { type: "trial" };
  const money = state.pools[state.activeSide]?.money ?? 0;
  const buys = (["mech", "conventional", "militia"] as const).find((kind) => {
    const bought = warPackAction(state, { type: "build", kind });
    return bought.state !== undefined;
  });
  if (money > 0 && buys !== undefined) return { type: "build", kind: buys };
  const sources = [
    { from: "pool", units: total(state.pools[state.activeSide]) },
    ...state.regions.filter((region) => region.owner === state.activeSide).map((region) => ({ from: region.id, units: total(region) })),
  ].sort((a, b) => b.units - a.units);
  const strongest = sources[0];
  const targets = legalTargets(state)
    .map((id) => ({ id, units: total(state.regions.find((region) => region.id === id)) }))
    .sort((a, b) => a.units - b.units);
  const weakest = targets[0];
  if (strongest !== undefined && weakest !== undefined && strongest.units > weakest.units) {
    return { type: "attack", from: strongest.from, to: weakest.id };
  }
  return { type: "end-turn" };
}

/** Plays on for as long as the side choosing is one the computer holds. */
export function playComputer<S extends WarPackState>(state: S, isComputer: (side: string) => boolean): S {
  let now = state;
  for (let i = 0; i < MOST_ORDERS && now.winner === null && isComputer(actingSide(now)); i += 1) {
    const result = warPackAction(now, computerOrder(now));
    if (result.state === undefined) break;
    now = { ...now, ...result.state };
  }
  return now;
}
