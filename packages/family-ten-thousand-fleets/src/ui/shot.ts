// What a resolved attack does to the record: the target's armour and criticals, the attacker's ammunition and
// battery, and the line in the log. It is one function because the battle console and the cockpit must not be able to
// disagree about what a hit costs.
import {
  applyCritical,
  moralePenalty,
} from "../rules/critical";
import { arcLabel } from "../rules/arcs";
import type { AttackResult } from "../rules/combat";
import { moraleCheck, nextMorale } from "../rules/morale";
import type { Arc, UnitDesign, Weapon } from "../rules/types";
import {
  spendAmmo,
  spendBattery,
  withArcDefence,
  withCounters,
  withMorale,
} from "../data/counters";
import type { BattleLogEntry, PlayState } from "./storage";

export interface ShotRequest {
  readonly play: PlayState;
  readonly attackerId: string;
  readonly attackerDesign: UnitDesign;
  readonly targetId: string;
  readonly targetDesign: UnitDesign;
  readonly weapon: Weapon;
  /** The arc of the target the shot strikes. */
  readonly facing: Arc;
  readonly distanceKm: number;
  readonly result: AttackResult;
}

export interface ShotOutcome {
  readonly play: PlayState;
  readonly text: string;
  readonly tone: "good" | "bad" | "note";
}

/** Apply a resolved attack. It invents nothing: every number comes from `result` or from the record. */
export const applyShot = (request: ShotRequest): ShotOutcome => {
  const { play, result } = request;
  const attacker = play.units[request.attackerId];
  const target = play.units[request.targetId];
  if (attacker === undefined || target === undefined) {
    return { play, text: "That shot names a unit the record does not have.", tone: "note" };
  }

  let nextTarget = withArcDefence(target, request.facing, result.defenceAfter);
  if (result.hit && result.ionDrain !== undefined) {
    nextTarget = withCounters(nextTarget, {
      ...nextTarget.counters,
      battery: Math.max(0, nextTarget.counters.battery - result.ionDrain),
    });
  }
  if (result.critical !== undefined) {
    nextTarget = applyCritical(
      nextTarget,
      request.targetDesign,
      result.critical,
      request.weapon.id,
    );
  }
  if (result.destroyed) {
    nextTarget = {
      ...nextTarget,
      morale: "broken",
      criticals: { ...nextTarget.criticals, destroyed: true },
    };
  }
  if (result.hit && result.suppression !== undefined) {
    const suppressionCheck = moraleCheck(
      request.targetDesign.quality,
      result.suppression + moralePenalty(nextTarget),
    );
    nextTarget = withMorale(nextTarget, nextMorale(nextTarget.morale, suppressionCheck));
  }

  const attackerCounters = spendAmmo(
    spendBattery(attacker.counters, request.weapon.id),
    request.weapon.id,
  );
  const units = {
    ...play.units,
    [request.attackerId]: {
      ...attacker,
      counters: attackerCounters,
      fired: true,
      activated: true,
    },
    [request.targetId]: nextTarget,
  };

  const outcome = !result.inRange
    ? "out of range"
    : !result.hit
      ? `missed (${String(result.roll.total)} against ${String(result.targetNumber)})`
      : !result.penetrated
        ? `hit and wore 0.1 AV off (${String(result.roll.total)} against ${String(result.targetNumber)})`
        : result.destroyed
          ? `destroyed the ${arcLabel(request.facing)} facing`
          : `penetrated for ${String(result.damage)}${result.critical === undefined ? "" : ` and a ${result.critical} critical`}${result.cluster === undefined ? "" : ` (${String(result.cluster.hits)} cluster${result.cluster.hits === 1 ? "" : "s"})`}`;
  const text = `${request.attackerDesign.name} fires ${request.weapon.name} at ${request.targetDesign.name} (${arcLabel(request.facing)}, ${String(request.distanceKm)} km): ${outcome}.${result.area === true ? " Area weapon: every unit in the target hex takes the same result." : ""}`;

  const entry: BattleLogEntry = {
    id: crypto.randomUUID(),
    turn: play.turn,
    text,
    tone: result.penetrated ? "good" : result.hit ? "note" : "bad",
  };

  return {
    play: { ...play, units, log: [entry, ...(play.log ?? [])].slice(0, 80) },
    text,
    tone: entry.tone ?? "note",
  };
};
