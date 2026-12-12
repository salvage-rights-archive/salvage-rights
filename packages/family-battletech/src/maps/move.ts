/**
 * Moving a unit on the map board.
 *
 * A move is one hex at a time, to a hex that shares an edge. The cost is the ground's own cost, plus one point for each
 * level climbed, plus one point for each side the unit turns to face the new hex. A unit may not enter ground it cannot
 * stand on, a hex another unit holds, or a hex that costs more than it has left. The unit faces the way it moved.
 *
 * A unit's movement points are its allowance for the turn (`move`, its walk; a unit that runs has one and a half times
 * that, rounded up) and the points it has spent (`spent`). The page gives every unit its points back at the start of a
 * new turn. The rules in force (maps/play-options.ts) may change the allowance, the cost of a step and the ground itself.
 */
import { centreOf, hexAt, neighbours, type HexCoord, type MapFile } from "./format";
import { NO_RULES, allowanceWith, groundAt, stepCostWith, type MoveMode, type PlayRules } from "./play-options";
import { normaliseFacing, unitAt, type BoardUnit, type Facing } from "./units";

/** What one step costs, and whether it may be taken. */
export type Step = { ok: true; cost: number; facing: Facing } | { ok: false; problem: string };

/** The facing that points from one hex to another: the side of the hex the move leaves by. */
export function facingBetween(from: HexCoord, to: HexCoord): Facing {
  const here = centreOf(from.column, from.row, 1);
  const there = centreOf(to.column, to.row, 1);
  const degrees = (Math.atan2(there.y - here.y, there.x - here.x) * 180) / Math.PI;
  return normaliseFacing(Math.round((degrees - 270) / 60));
}

/** The sides a unit turns to face a hex: 0 to 3, because turning three sides is the same as turning three the other way. */
export function turnSides(from: Facing, to: Facing): number {
  const gap = Math.abs(normaliseFacing(from) - normaliseFacing(to));
  return Math.min(gap, 6 - gap);
}

/** The movement points a unit has in a mode this turn: its walk, a run of one and a half times that (rounded up), or its jump, each changed by the rules in force. A unit set to run is read in the mode "run". */
export function allowanceOf(unit: BoardUnit, rules: PlayRules = NO_RULES, mode: MoveMode = unit.running === true ? "run" : "walk"): number {
  const base = mode === "walk" ? unit.move : mode === "run" ? Math.ceil(unit.move * 1.5) : (unit.jump ?? 0);
  return allowanceWith(unit, mode, base, rules);
}

/** The movement points a unit has left this turn. */
export const remaining = (unit: BoardUnit, rules: PlayRules = NO_RULES): number => Math.max(0, allowanceOf(unit, rules) - unit.spent);

/** What one step costs, and whether it may be taken. The sentence says why not. */
export function stepCost(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, to: HexCoord, rules: PlayRules = NO_RULES): Step {
  const from = { column: unit.column, row: unit.row };
  if (!neighbours(map, from.column, from.row).some((place) => place.column === to.column && place.row === to.row)) {
    return { ok: false, problem: "A unit moves one hex at a time, to a hex that shares an edge." };
  }
  const held = groundAt(map, to.column, to.row, rules);
  if (held === null) return { ok: false, problem: "That hex is off the map." };
  const ground = held.rule;
  if (ground.impassable) return { ok: false, problem: `A unit cannot enter ${ground.label.toLowerCase()}.` };
  const holder = unitAt(units, to.column, to.row);
  if (holder !== undefined) return { ok: false, problem: `Column ${String(to.column)}, row ${String(to.row)} already holds ${holder.name}.` };

  const climb = Math.max(0, (hexAt(map, to.column, to.row)?.elevation ?? 0) - (hexAt(map, from.column, from.row)?.elevation ?? 0));
  const facing = facingBetween(from, to);
  const turned = turnSides(unit.facing, facing);
  const cost = stepCostWith({ unit, ground, kind: held.kind, climb, turned, cost: Math.max(1, ground.cost) + climb + turned }, rules);
  const left = remaining(unit, rules);
  if (cost > left) {
    return { ok: false, problem: `That move costs ${String(cost)} movement points; ${unit.name} has ${String(left)} left.` };
  }
  return { ok: true, cost, facing };
}

/** The hexes a unit may move to now, with what each one costs. */
export function legalSteps(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, rules: PlayRules = NO_RULES): { place: HexCoord; cost: number; facing: Facing }[] {
  return neighbours(map, unit.column, unit.row).flatMap((place) => {
    const step = stepCost(map, units, unit, place, rules);
    return step.ok ? [{ place, cost: step.cost, facing: step.facing }] : [];
  });
}

/** The list with the unit moved one hex, facing the way it went, and the points spent. */
export function moveUnit(units: readonly BoardUnit[], unit: BoardUnit, to: HexCoord, step: { cost: number; facing: Facing }): BoardUnit[] {
  return units.map((held) =>
    held.column === unit.column && held.row === unit.row
      ? { ...held, column: to.column, row: to.row, facing: step.facing, spent: held.spent + step.cost }
      : held,
  );
}

/** The list with every unit's movement points back, for a new turn. A unit that ran walks again. */
export const resetMovement = (units: readonly BoardUnit[]): BoardUnit[] => units.map((unit) => ({ ...withoutRunning(unit), spent: 0 }));

/** The unit with no mode of move set: it walks. */
export function withoutRunning(unit: BoardUnit): BoardUnit {
  const copy = { ...unit };
  delete copy.running;
  return copy;
}

/** The list with the unit on a hex set to run or to walk. A unit that has spent points this turn keeps the mode it began in. */
export const setRunning = (units: readonly BoardUnit[], column: number, row: number, running: boolean): BoardUnit[] =>
  units.map((unit) => {
    if (unit.column !== column || unit.row !== row || unit.spent > 0) return unit;
    const rest = withoutRunning(unit);
    return running ? { ...rest, running: true } : rest;
  });
