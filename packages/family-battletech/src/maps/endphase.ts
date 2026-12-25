/**
 * The end of one side's turn: the rolls the phase left waiting, the Heat Phase and the End Phase (Total Warfare pp. 60,
 * 158-161, 41-42).
 *
 * 1. Every unit's waiting piloting skill rolls and automatic falls are made, with the roll for 20 or more points of
 *    damage in the phase (p. 60; maps/pilot.ts `resolvePending`).
 * 2. The side whose turn ends adds its heat (maps/move.ts `endOfTurn`), and each of its 'Mechs meets the heat scale
 *    (pp. 159-160): at 19, 23 and 28 an ammunition explosion is avoided on 4, 6 and 8 or more, else the bin that does the
 *    most damage a shot explodes; at 14, 18, 22 and 26 a shutdown is avoided on 4, 6, 8 and 10 or more (an unconscious
 *    warrior cannot override it), and at 30 it cannot be. A 'Mech that shuts down falls (p. 60: a piloting skill roll
 *    for a shut-down 'Mech fails, and the warrior takes 1 point). A shut-down 'Mech restarts on a roll of the highest
 *    Avoid number its heat reaches, and by itself below 14 (p. 160). Life support hit: the warrior takes 1 point with
 *    heat 15 to 25, 2 at 26 or more (p. 127).
 * 3. An unconscious warrior of that side tries to wake (p. 42).
 * 4. A mode change ends, and with the ejection rule a trapped warrior, a cockpit fire and a warrior outside get their turn.
 *
 * Our readings: the board keeps one side's half of a turn at a time, so the Heat Phase and the End Phase work is done
 * for the side whose turn ends, and a warrior knocked out before its side's turn ended tries to wake at that end; the
 * explosion check comes before the shutdown check.
 */
import { finishModeChange } from "./modes";
import { rollDice } from "@salvage-rights/shared";
import { ammoExplosionAvoid, shutdownAvoid } from "../data/tw-damage-tables";
import { heatExplosion, hitsOn } from "./critical";
import { explode, isOut } from "./damage";
import { cockpitTurn, ejectionFor } from "./ejection";
import { terrainAt, type MapFile } from "./format";
import { endOfTurn } from "./move";
import { fall, resolvePending } from "./pilot";
import { NO_RULES, groundAt, turnHeatParts, type PlayRules } from "./play-options";
import { mechRules, type BoardUnit } from "./units";
import { hurtWarrior, wakeRoll } from "./warrior";

export interface EndPhase {
  units: BoardUnit[];
  seed: number;
  /** What happened, a sentence or more for each unit that rolled. */
  lines: string[];
}

const underwaterAt = (map: MapFile | undefined, unit: BoardUnit): boolean =>
  map !== undefined && /water/i.test(terrainAt(map, unit.column, unit.row)?.label ?? "");

/** One 'Mech's heat effects (pp. 159-160, 127). */
function heatEffects(unit: BoardUnit, seed: number, map: MapFile | undefined): { unit: BoardUnit; seed: number; lines: string[] } {
  let current = unit;
  let next = seed;
  const lines: string[] = [];
  const heat = current.heat ?? 0;
  if (current.shutdown === true) {
    const avoid = shutdownAvoid(heat);
    if (avoid === null) {
      current = { ...current, shutdown: false };
      lines.push(`${unit.name} restarts by itself, its heat ${String(heat)} below 14 (p. 160).`);
    } else if (Number.isFinite(avoid)) {
      const roll = rollDice(next);
      next = roll.seed;
      const up = roll.total >= avoid;
      if (up) current = { ...current, shutdown: false };
      lines.push(`${unit.name} tries to restart at heat ${String(heat)}: rolled ${String(roll.total)} against ${String(avoid)}, ${up ? "and restarts" : "and stays shut down"} (p. 160).`);
    } else lines.push(`${unit.name} stays shut down at heat ${String(heat)} (p. 160).`);
  } else {
    const ammo = ammoExplosionAvoid(heat);
    if (ammo !== null) {
      const roll = rollDice(next);
      next = roll.seed;
      const blast = roll.total >= ammo ? null : heatExplosion(current);
      if (roll.total >= ammo) lines.push(`${unit.name} at heat ${String(heat)} avoids an ammunition explosion: rolled ${String(roll.total)} against ${String(ammo)} (p. 160).`);
      else if (blast === null) lines.push(`${unit.name} at heat ${String(heat)} rolled ${String(roll.total)} against ${String(ammo)}, but carries no ammunition that can explode (p. 160).`);
      else {
        const boom = explode(blast.unit, blast.effects, next);
        current = boom.unit;
        next = boom.seed;
        lines.push(`${unit.name} at heat ${String(heat)} rolled ${String(roll.total)} against ${String(ammo)}: ${blast.phrase}.`, ...boom.notes);
      }
    }
    const avoid = shutdownAvoid(heat);
    if (avoid !== null && !isOut(current)) {
      let down: boolean;
      if (!Number.isFinite(avoid)) {
        down = true;
        lines.push(`${unit.name} shuts down at heat ${String(heat)}: it cannot be avoided at 30 (p. 160).`);
      } else if (current.unconscious === true) {
        down = true;
        lines.push(`${unit.name} shuts down at heat ${String(heat)}: its unconscious warrior cannot override it (p. 160).`);
      } else {
        const roll = rollDice(next);
        next = roll.seed;
        down = roll.total < avoid;
        lines.push(`${unit.name} at heat ${String(heat)} ${down ? "shuts down" : "stays running"}: rolled ${String(roll.total)} against ${String(avoid)} (p. 160).`);
      }
      if (down) {
        current = { ...current, shutdown: true };
        if (current.prone !== true) {
          const dropped = fall(current, next, 0, underwaterAt(map, current));
          current = dropped.unit;
          next = dropped.seed;
          lines.push(`A shut-down 'Mech fails its piloting skill roll (p. 60): ${dropped.line}`);
        }
      }
    }
  }
  if (hitsOn(current, "lifeSupport") > 0 && heat >= 15) {
    const hurt = hurtWarrior(current, heat >= 26 ? 2 : 1, next, `heat ${String(heat)} with life support hit (p. 127)`);
    current = hurt.unit;
    next = hurt.seed;
    if (hurt.line !== "") lines.push(hurt.line);
  }
  // Explosions in the Heat Phase may leave rolls of their own.
  const after = resolvePending(current, next, underwaterAt(map, current));
  if (after.line !== "") lines.push(after.line);
  return { unit: after.unit, seed: after.seed, lines };
}

/**
 * The heat the rules in force add to a 'Mech of the side whose turn ends (vacuum, for one), put with the heat it built
 * this turn so its heat sinks work on it as on any other (pp. 158-159). Each 'Mech that gains some gets a line.
 */
function rulesHeat(units: readonly BoardUnit[], ending: 0 | 1, map: MapFile | undefined, rules: PlayRules, lines: string[]): BoardUnit[] {
  if (rules.length === 0) return [...units];
  return units.map((unit) => {
    if (unit.side !== ending || !mechRules(unit) || isOut(unit)) return unit;
    const ground = map === undefined ? null : groundAt(map, unit.column, unit.row, rules);
    const parts = turnHeatParts(unit, ground, rules).filter((part) => part.value > 0);
    const heat = parts.reduce((sum, part) => sum + part.value, 0);
    if (heat <= 0) return unit;
    lines.push(`${unit.name} gains ${String(heat)} heat: ${parts.map((part) => `${part.label} ${String(part.value)}${part.cite === undefined ? "" : ` (${part.cite})`}`).join(", ")}.`);
    return { ...unit, heatBuilt: (unit.heatBuilt ?? 0) + heat };
  });
}

/** With the ejection rule on, whether the 'Mech has been damaged since its own last turn: noted as the other side's turn ends, dropped at the end of its own. */
function marked(unit: BoardUnit, ending: 0 | 1, rules: PlayRules): BoardUnit {
  if (unit.side !== ending) return (unit.phaseDamage ?? 0) > 0 && ejectionFor(rules, unit) !== null ? { ...unit, struck: true } : unit;
  if (unit.struck === undefined) return unit;
  const next = { ...unit };
  delete next.struck;
  return next;
}

/** The end of `ending`'s turn, on the turn's seed, with the rules in force. */
export function endPhase(units: readonly BoardUnit[], ending: 0 | 1, seed: number, map?: MapFile, rules: PlayRules = NO_RULES): EndPhase {
  let next = seed;
  const lines: string[] = [];
  // 1. The rolls the phase left waiting, for every unit (p. 60).
  const settled = units.map((one) => {
    const unit = marked(one, ending, rules);
    if (isOut(unit)) {
      const quiet = { ...unit };
      delete quiet.pending;
      delete quiet.phaseDamage;
      return quiet;
    }
    const done = resolvePending(unit, next, underwaterAt(map, unit), rules);
    next = done.seed;
    if (done.line !== "") lines.push(done.line);
    return done.unit;
  });
  const sleepers = new Set(settled.filter((unit) => unit.side === ending && unit.unconscious === true).map((unit) => unit.id + String(unit.column) + "," + String(unit.row)));
  // 2. Heat (pp. 158-160).
  const heated = endOfTurn(rulesHeat(settled, ending, map, rules, lines), ending).map((unit) => {
    if (unit.side !== ending || !mechRules(unit) || isOut(unit)) return unit;
    const effects = heatEffects(unit, next, map);
    next = effects.seed;
    lines.push(...effects.lines);
    return effects.unit;
  });
  // 3. Waking (p. 42): only a warrior out cold before this End Phase.
  const woken = heated.map((unit) => {
    if (!sleepers.has(unit.id + String(unit.column) + "," + String(unit.row)) || isOut(unit)) return unit;
    const wake = wakeRoll(unit, next);
    next = wake.seed;
    if (wake.line !== "") lines.push(wake.line);
    return wake.unit;
  });
  // 4. A transformable unit's mode change ends (maps/modes.ts): the new sheet, or a failed change after a critical hit.
  const changed = woken.map((unit) => {
    if (unit.side !== ending || isOut(unit) || unit.modes?.changing === undefined) return unit;
    const done = finishModeChange(unit);
    if (!done) return unit;
    lines.push(done.text);
    return done.unit;
  });
  // 5. What the way out of a cockpit left waiting (maps/ejection.ts).
  const left = cockpitTurn(changed, ending, next);
  return { units: left.units, seed: left.seed, lines: [...lines, ...left.lines] };
}
