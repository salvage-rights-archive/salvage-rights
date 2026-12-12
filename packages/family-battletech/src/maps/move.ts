/**
 * Moving a unit on the map board.
 *
 * A move is one hex at a time, to a hex that shares an edge. A walk or run costs the ground's own cost, plus one point
 * for each level changed, up or down, plus one point for each hexside the unit turns to face the new hex (pp. 48-52).
 * Water's depth counts as levels below its ground (p. 48). A 'Mech changes at most 2 levels a hex, other units 1. A
 * unit may not enter ground it cannot stand on, a hex another unit holds, or a hex that costs more than it has left. The
 * unit faces the way it moved.
 *
 * Movement modes (p. 53): a unit walks up to its Walking MP and runs up to its Running MP, which is the Walking MP times
 * 1.5 rounding up (infantry has none). A unit that jumps spends its Jumping MP, 1 a hex whatever the ground, and lands
 * with any facing it likes; it may not walk or run in the same turn, nor jump after it has walked. A running unit may
 * not enter water of Depth 1 or deeper. Our reading: the board does not ask for the mode first, so a unit counts as
 * walking until it has spent more than its Walking MP, and as running after that.
 *
 * A unit's movement points are its Walking MP (`move`), its Jumping MP (`jump`) and the points it has spent (`spent`).
 */
import { centreOf, hexAt, neighbours, terrainAt, type HexCoord, type MapFile } from "./format";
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

/** A unit's Running MP (p. 53): its Walking MP times 1.5, rounding up. Infantry does not run. */
export const runningMP = (unit: Pick<BoardUnit, "move" | "role">): number => (unit.role === "infantry" ? unit.move : Math.ceil(unit.move * 1.5));

/** The movement points a unit may spend this turn: its Jumping MP once it has jumped, its Running MP otherwise. */
export const allowance = (unit: BoardUnit): number => (unit.jumped === true ? (unit.jump ?? 0) : runningMP(unit));

/** The movement points a unit has left this turn. */
export const remaining = (unit: BoardUnit): number => Math.max(0, allowance(unit) - unit.spent);

/** The way the unit has moved this turn, for the attacker movement modifier (p. 117) and its heat (p. 159). */
export function moveMode(unit: BoardUnit): "stationary" | "walked" | "ran" | "jumped" {
  if (unit.jumped === true) return "jumped";
  if (unit.spent <= 0) return "stationary";
  return unit.spent > unit.move ? "ran" : "walked";
}

/** Why a unit may not start a jump now, or null when it may (p. 53). */
export function jumpProblem(unit: BoardUnit): string | null {
  if (unit.role !== "mech" || (unit.jump ?? 0) <= 0) return `${unit.name} has no Jumping MP.`;
  if (unit.prone === true) return `${unit.name} is prone: a 'Mech must be standing at the start of the turn to jump (p. 53).`;
  if (unit.jumped !== true && unit.spent > 0) return `${unit.name} has already walked this turn, and a unit may not combine movement modes (p. 53).`;
  return null;
}

const isWater = (label: string | undefined): boolean => label !== undefined && /water/i.test(label);

/** The depth of a water hex, which counts as levels below its ground (p. 48). The board's deep water is Depth 2. */
const DEPTH: Partial<Record<string, number>> = { "depth-1": 1, "depth-2": 2 };

/** The level a unit standing in the hex stands at: the ground's level, less the water's depth (p. 48). */
export function levelOf(map: MapFile, place: HexCoord): number {
  const hex = hexAt(map, place.column, place.row);
  return (hex?.elevation ?? 0) - (DEPTH[hex?.terrain ?? ""] ?? 0);
}

/** What one step costs, and whether it may be taken. With `jumping`, the step is part of a jump (p. 53). The sentence says why not. */
export function stepCost(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, to: HexCoord, jumping = false): Step {
  const from = { column: unit.column, row: unit.row };
  if (!neighbours(map, from.column, from.row).some((place) => place.column === to.column && place.row === to.row)) {
    return { ok: false, problem: "A unit moves one hex at a time, to a hex that shares an edge." };
  }
  const ground = terrainAt(map, to.column, to.row);
  if (ground === null) return { ok: false, problem: "That hex is off the map." };
  if (ground.impassable) return { ok: false, problem: `A unit cannot enter ${ground.label.toLowerCase()}.` };
  const held = unitAt(units, to.column, to.row);
  if (held !== undefined) return { ok: false, problem: `Column ${String(to.column)}, row ${String(to.row)} already holds ${held.name}.` };
  const facing = facingBetween(from, to);

  if (jumping) {
    const problem = jumpProblem(unit);
    if (problem !== null) return { ok: false, problem };
    const left = Math.max(0, (unit.jump ?? 0) - unit.spent);
    if (left < 1) return { ok: false, problem: `${unit.name} has no Jumping MP left.` };
    if (unit.jumped !== true && levelOf(map, from) - (hexAt(map, from.column, from.row)?.elevation ?? 0) <= -2) {
      return { ok: false, problem: `${unit.name} stands in Depth 2 water, where jump jets cannot fire (p. 53).` };
    }
    // Our reading: a jump may pass over water and may end over it with a piloting skill roll (p. 53), but the board has
    // no "end of jump" to roll at, so it does not let a jump step into a water hex at all.
    if (isWater(ground.label)) return { ok: false, problem: `The board does not end a jump in water: a 'Mech cannot jump directly into water (p. 53).` };
    return { ok: true, cost: 1, facing };
  }
  if (unit.jumped === true) return { ok: false, problem: `${unit.name} jumped this turn, and a unit may not combine movement modes (p. 53).` };
  if (unit.prone === true) return { ok: false, problem: `${unit.name} is prone. A prone 'Mech cannot move into another hex until it stands (p. 49).` };

  const change = Math.abs(levelOf(map, to) - levelOf(map, from));
  const most = unit.role === "mech" ? 2 : 1;
  if (change > most) {
    return { ok: false, problem: `That hex is ${String(change)} levels away; ${unit.name} may change at most ${String(most)} level${most === 1 ? "" : "s"} a hex (p. 48).` };
  }
  const cost = Math.max(1, ground.cost) + change + turnSides(unit.facing, facing);
  const left = remaining(unit);
  if (cost > left) {
    return { ok: false, problem: `That move costs ${String(cost)} movement points; ${unit.name} has ${String(left)} left.` };
  }
  if (unit.role !== "infantry" && unit.spent + cost > unit.move && isWater(ground.label)) {
    return { ok: false, problem: `That step would make ${unit.name} run, and a running unit may not enter water of Depth 1 or deeper (p. 53).` };
  }
  return { ok: true, cost, facing };
}

/** The hexes a unit may move to now, with what each one costs. */
export function legalSteps(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, jumping = false): { place: HexCoord; cost: number; facing: Facing }[] {
  return neighbours(map, unit.column, unit.row).flatMap((place) => {
    const step = stepCost(map, units, unit, place, jumping);
    return step.ok ? [{ place, cost: step.cost, facing: step.facing }] : [];
  });
}

/** The list with the unit moved one hex, facing the way it went, the points spent and one more hex moved. */
export function moveUnit(units: readonly BoardUnit[], unit: BoardUnit, to: HexCoord, step: { cost: number; facing: Facing }, jumping = false): BoardUnit[] {
  return units.map((held) =>
    held.column === unit.column && held.row === unit.row
      ? {
          ...held,
          column: to.column,
          row: to.row,
          facing: step.facing,
          spent: held.spent + step.cost,
          hexes: (held.hexes ?? 0) + 1,
          ...(jumping ? { jumped: true } : {}),
        }
      : held,
  );
}

/** Why a unit may not turn one hexside now, or null when it may: a turn costs 1 MP (p. 50), free once it has jumped (it lands with any facing, p. 53). */
export function turnProblem(unit: BoardUnit): string | null {
  if (unit.role === "infantry") return `${unit.name} has no facing (p. 49).`;
  if (unit.jumped === true) return null;
  if (remaining(unit) < 1) return `${unit.name} has no movement points left to turn: a facing change costs 1 MP per hexside (p. 50).`;
  return null;
}

/** The list with the unit turned one hexside, and the point paid unless it jumped. */
export function payTurn(units: readonly BoardUnit[], unit: BoardUnit): BoardUnit[] {
  if (unit.jumped === true) return [...units];
  return units.map((held) => (held.column === unit.column && held.row === unit.row ? { ...held, spent: held.spent + 1 } : held));
}

/** The heat a 'Mech builds by moving this turn (Heat Point Table, p. 159): walking 1, running 2, jumping 1 a hex, at least 3. */
export function moveHeat(unit: BoardUnit): number {
  if (unit.role !== "mech") return 0;
  switch (moveMode(unit)) {
    case "walked":
      return 1;
    case "ran":
      return 2;
    case "jumped":
      return Math.max(3, unit.hexes ?? 0);
    default:
      return 0;
  }
}

/**
 * Our reading: a 'Mech whose record gave no heat sinks sinks 10 heat a turn, the fewest a fusion-engined 'Mech carries.
 */
const DEFAULT_SINKS = 10;

/**
 * The list at the end of one side's turn. Our reading: the board keeps one side's half of a game turn at a time, so the
 * End Phase work is split by side. The side whose turn ends adds this turn's heat, less its heat sinks, to its heat level
 * (pp. 158-159, 'Mechs only), and its torso twists and flipped arms return to forward (pp. 99, 106). The side whose turn
 * starts gets its movement points back and may fire again; its moves are kept until then, so the other side's shots read
 * them for the target movement modifier (p. 107).
 */
export function endOfTurn(units: readonly BoardUnit[], ending: 0 | 1): BoardUnit[] {
  return units.map((unit) => {
    if (unit.side === ending) {
      const heat = unit.role === "mech" ? Math.max(0, (unit.heat ?? 0) + (unit.heatBuilt ?? 0) + moveHeat(unit) - (unit.sinks ?? DEFAULT_SINKS)) : unit.heat;
      const settled: BoardUnit = {
        ...unit,
        ...(heat === undefined ? {} : { heat }),
        ...(unit.twist === undefined ? {} : { twist: 0 as const }),
        ...(unit.armsFlipped === undefined ? {} : { armsFlipped: false }),
      };
      delete settled.heatBuilt;
      return settled;
    }
    const fresh: BoardUnit = { ...unit, spent: 0, jumped: false, fired: false };
    delete fresh.hexes;
    return fresh;
  });
}

/** The list with every unit's movement for the turn cleared: points, hexes and mode. */
export const resetMovement = (units: readonly BoardUnit[]): BoardUnit[] =>
  units.map((unit) => {
    const fresh: BoardUnit = { ...unit, spent: 0, jumped: false };
    delete fresh.hexes;
    return fresh;
  });
