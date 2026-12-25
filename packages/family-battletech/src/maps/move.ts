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
 * The rules in force (maps/play-options.ts) may change the points of each mode, the cost of a step and the ground itself.
 *
 * Water by motive type (Movement Cost Table, p. 52): a naval vessel, hydrofoil or submarine moves only in water of Depth 1
 * or more (a submarine also over a sea floor), 1 MP a hex. A hovercraft, WiGE or VTOL crosses water of any depth on the
 * surface or above it, 1 MP a hex. A tracked or wheeled vehicle may not enter water of Depth 1 or more unless it has an
 * amphibious chassis or a flotation hull. Only a 'Mech is barred from running into water (p. 53); the board's other land
 * limits by motive type are not modelled.
 */
import { centreOf, hexAt, neighbours, type HexCoord, type MapFile } from "./format";
import { NO_RULES, allowanceWith, groundAt, groundedBy, stepCostWith, type MoveMode, type PlayRules } from "./play-options";
import { mechRules, normaliseFacing, unitAt, type BoardUnit, type Facing } from "./units";
import { engineHits, jumpLeft, legState, legsOf, sinksLost } from "./critical";
import { engineHeat, heatMovementLoss } from "../data/tw-damage-tables";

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

/** The fields a movement count reads: Walking MP and kind, and what damage and heat may take off them. */
type Movable = Pick<BoardUnit, "move" | "role"> & Partial<BoardUnit>;

/** What a 'Mech's legs leave it: legs destroyed, hips hit, other leg actuators hit (pp. 122, 126-128). */
function legDamage(unit: Movable): { lost: number; hips: number; actuators: number; legs: number } {
  if (unit.role !== "mech" || (unit.locations === undefined && unit.slots === undefined)) return { lost: 0, hips: 0, actuators: 0, legs: 0 };
  const full = unit as BoardUnit;
  const codes = legsOf(full);
  let lost = 0;
  let hips = 0;
  let actuators = 0;
  for (const code of codes) {
    const leg = legState(full, code);
    if (leg.destroyed) lost += 1;
    else {
      if (leg.hip) hips += 1;
      actuators += leg.actuators;
    }
  }
  return { lost, hips, actuators, legs: codes.length };
}

/**
 * A unit's Walking MP now (pp. 126-128, 159): each hip hit halves it, rounding up (a two-legged 'Mech's second hip, a
 * four-legged one's fourth, leave 0); each other leg actuator hit takes 1 off; heat takes 1 at 5, 2 at 10, 3 at 15, 4 at
 * 20 and 5 at 25 (p. 159). A two-legged 'Mech with a leg destroyed has 1 MP and none with both (p. 122); a four-legged
 * one loses 1 for one leg (in place of that leg's actuators), has 1 MP with two gone and none with three (p. 122). A
 * vehicle's `move` is its Cruising MP after its motive damage (p. 193).
 */
export function walkingMP(unit: Movable): number {
  if (unit.role !== "mech") return unit.move;
  const legs = legDamage(unit);
  const quad = legs.legs >= 4;
  let walk = unit.move;
  for (let hip = 0; hip < legs.hips; hip += 1) walk = Math.ceil(walk / 2);
  if ((!quad && legs.hips >= 2) || (quad && legs.hips >= 4)) walk = 0;
  walk -= legs.actuators;
  if (quad && legs.lost === 1) walk -= 1;
  walk -= heatMovementLoss(unit.heat ?? 0);
  if ((!quad && legs.lost >= 1) || (quad && legs.lost >= 2)) walk = Math.min(walk, 1);
  if ((!quad && legs.lost >= 2) || (quad && legs.lost >= 3)) walk = 0;
  return Math.max(0, walk);
}

/** True when the unit may run: not a 'Mech that has lost a leg (two on a quad, p. 122), nor a VTOL whose flight stabilizer is hit (p. 198). */
function mayRun(unit: Movable): boolean {
  const legs = legDamage(unit);
  if (unit.role === "mech" && ((legs.legs >= 4 && legs.lost >= 2) || (legs.legs < 4 && legs.lost >= 1))) return false;
  if ((unit.vehicle?.crits ?? []).includes("Flight Stabilizer Hit")) return false;
  // A stunned crew may move no faster than cruise (p. 195).
  if (unit.vehicle?.stunned === true) return false;
  return true;
}

/** A unit's Running MP (p. 53): its Walking MP times 1.5, rounding up. Infantry does not run. */
export const runningMP = (unit: Movable): number => (unit.role === "infantry" || !mayRun(unit) ? walkingMP(unit) : Math.ceil(walkingMP(unit) * 1.5));

/** Why a unit cannot move at all now, or null when it can (pp. 41, 160, 193-195). */
export function stuckProblem(unit: Movable): string | null {
  const name = unit.name ?? "The unit";
  if (unit.shutdown === true) return `${name} is shut down and cannot move (p. 160).`;
  if (unit.unconscious === true) return `The warrior of ${name} is unconscious, so it cannot move (p. 41).`;
  if (unit.vehicle?.immobile === true) return `${name} is immobile (pp. 193-194).`;
  if (unit.planted === true) return `${name} has fired weapons it cannot move with in the same turn (p. 213; TO:AUE p. 123).`;
  if (unit.bailout?.hatch === true) return `The warrior of ${name} has climbed out or in, and it does nothing more this turn.`;
  if (unit.arms === "spent") return `${name} has used its arms, and does nothing more this turn.`;
  return null;
}

/** The Jumping MP the unit has now: its jump jets less those hit (p. 127). */
export const jumpingMP = (unit: BoardUnit): number => (unit.role === "mech" ? jumpLeft(unit) : (unit.jump ?? 0));

/** The Jumping MP with the rules in force (low gravity adds to it). */
export const jumpAllowance = (unit: BoardUnit, rules: PlayRules = NO_RULES): number => {
  const base = jumpingMP(unit);
  return base > 0 ? allowanceWith(unit, "jump", base, rules) : 0;
};

/**
 * The movement points a unit may spend this turn: its Jumping MP once it has jumped, its Running MP otherwise, each with
 * the rules in force. A unit that may not run (infantry, a 'Mech without its leg) is read in the mode "walk", so a rule
 * that adds to running gives it nothing.
 */
export function allowance(unit: BoardUnit, rules: PlayRules = NO_RULES): number {
  if (stuckProblem(unit) !== null || groundedBy(unit, rules) !== null) return 0;
  if (unit.jumped === true) return jumpAllowance(unit, rules);
  const runs = unit.role !== "infantry" && mayRun(unit);
  const mode: MoveMode = runs ? "run" : "walk";
  return allowanceWith(unit, mode, runs ? runningMP(unit) : walkingMP(unit), rules);
}

/** The movement points a unit has left this turn. */
export const remaining = (unit: BoardUnit, rules: PlayRules = NO_RULES): number => Math.max(0, allowance(unit, rules) - unit.spent);

/** The way the unit has moved this turn, for the attacker movement modifier (p. 117) and its heat (p. 159). */
export function moveMode(unit: Pick<BoardUnit, "move" | "role" | "spent"> & Partial<BoardUnit>): "stationary" | "walked" | "ran" | "jumped" {
  if (unit.jumped === true) return "jumped";
  if (unit.spent <= 0) return "stationary";
  return unit.spent > walkingMP(unit) ? "ran" : "walked";
}

/** Why a unit may not start a jump now, or null when it may (p. 53). */
export function jumpProblem(unit: BoardUnit): string | null {
  if (unit.role !== "mech" || (unit.jump ?? 0) <= 0) return `${unit.name} has no Jumping MP.`;
  const stuck = stuckProblem(unit);
  if (stuck !== null) return stuck;
  if (jumpingMP(unit) <= 0) return `${unit.name} has no jump jets left (p. 127).`;
  if (unit.prone === true) return `${unit.name} is prone: a 'Mech must be standing at the start of the turn to jump (p. 53).`;
  if (unit.jumped !== true && unit.spent > 0) return `${unit.name} has already walked this turn, and a unit may not combine movement modes (p. 53).`;
  return null;
}

const isWater = (label: string | undefined): boolean => label !== undefined && /water/i.test(label);

/** Water a vessel or a surface craft may be in: Depth 1 or more. */
const WET: ReadonlySet<string> = new Set(["depth-1", "depth-2", "water"]);
const NAVAL: ReadonlySet<string> = new Set(["naval", "hydrofoil", "submarine"]);
const OVER_WATER: ReadonlySet<string> = new Set(["hover", "wige", "vtol"]);

/** How a unit's motive type treats water (p. 52): "naval" moves only in it, "surface" crosses it at 1 MP, "barred" may not enter Depth 1+. */
export function waterMotive(unit: Pick<BoardUnit, "role" | "vehicle">): "naval" | "surface" | "barred" | undefined {
  const motive = unit.role === "vehicle" ? unit.vehicle?.motive : undefined;
  if (motive === undefined) return undefined;
  if (NAVAL.has(motive)) return "naval";
  if (OVER_WATER.has(motive)) return "surface";
  if ((motive === "tracked" || motive === "wheeled") && unit.vehicle?.amphibious !== true) return "barred";
  return undefined;
}

/** The level a vessel or surface craft moves at: the hex's own ground for water and land alike, since it rides the surface. */
const surfaceLevel = (map: MapFile, place: HexCoord): number => hexAt(map, place.column, place.row)?.elevation ?? 0;

/** The depth of a water hex, which counts as levels below its ground (p. 48). The board's deep water is Depth 2. */
const DEPTH: Partial<Record<string, number>> = { "depth-1": 1, "depth-2": 2 };

/** The level a unit standing in the hex stands at: the ground's level, less the water's depth (p. 48). */
export function levelOf(map: MapFile, place: HexCoord): number {
  const hex = hexAt(map, place.column, place.row);
  return (hex?.elevation ?? 0) - (DEPTH[hex?.terrain ?? ""] ?? 0);
}

/** What one step costs, and whether it may be taken. With `jumping`, the step is part of a jump (p. 53). The rules in force may change the ground and the cost. The sentence says why not. */
export function stepCost(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, to: HexCoord, jumping = false, rules: PlayRules = NO_RULES): Step {
  const from = { column: unit.column, row: unit.row };
  if (!neighbours(map, from.column, from.row).some((place) => place.column === to.column && place.row === to.row)) {
    return { ok: false, problem: "A unit moves one hex at a time, to a hex that shares an edge." };
  }
  const held = groundAt(map, to.column, to.row, rules);
  if (held === null) return { ok: false, problem: "That hex is off the map." };
  const ground = held.rule;
  const water = jumping ? undefined : waterMotive(unit);
  const wet = WET.has(held.kind);
  if (water === "naval" && !wet && !(unit.vehicle?.motive === "submarine" && held.kind === "seafloor")) {
    return { ok: false, problem: `${unit.name} is a ${unit.vehicle?.motive ?? "naval"} unit and moves only in water of Depth 1 or more (p. 52).` };
  }
  if (water === "barred" && wet) return { ok: false, problem: `A ${unit.vehicle?.motive ?? "ground"} vehicle may not enter water of Depth 1 or more without an amphibious chassis (p. 52).` };
  const afloat = (water === "naval" || water === "surface") && (wet || held.kind === "seafloor");
  if (ground.impassable && !afloat) return { ok: false, problem: `A unit cannot enter ${ground.label.toLowerCase()}.` };
  const holder = unitAt(units, to.column, to.row);
  if (holder !== undefined) return { ok: false, problem: `Column ${String(to.column)}, row ${String(to.row)} already holds ${holder.name}.` };
  const facing = facingBetween(from, to);

  if (jumping) {
    const problem = jumpProblem(unit);
    if (problem !== null) return { ok: false, problem };
    const left = Math.max(0, jumpAllowance(unit, rules) - unit.spent);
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
  const stuck = stuckProblem(unit);
  if (stuck !== null) return { ok: false, problem: stuck };

  // A vessel or surface craft rides the water's surface, so the depth is no level change for it.
  const levelAt = water === "naval" || water === "surface" ? surfaceLevel : levelOf;
  const change = Math.abs(levelAt(map, to) - levelAt(map, from));
  // A hexapod changes up to 3 levels a hex, each change 1 MP cheaper (data/hexapod.ts, rule C).
  const hexapod = unit.role === "mech" && unit.body === "hexapod";
  const most = hexapod ? 3 : unit.role === "mech" ? 2 : 1;
  if (change > most) {
    return { ok: false, problem: `That hex is ${String(change)} levels away; ${unit.name} may change at most ${String(most)} level${most === 1 ? "" : "s"} a hex (p. 48).` };
  }
  const turned = turnSides(unit.facing, facing);
  const base = afloat ? 1 : Math.max(1, ground.cost);
  const climb = hexapod ? Math.max(0, change - 1) : change;
  const cost = stepCostWith({ unit, ground, kind: held.kind, climb, turned, cost: base + climb + turned }, rules);
  const left = remaining(unit, rules);
  if (cost > left) {
    return { ok: false, problem: `That move costs ${String(cost)} movement points; ${unit.name} has ${String(left)} left.` };
  }
  if (unit.role !== "infantry" && water !== "naval" && water !== "surface" && unit.spent + cost > walkingMP(unit) && isWater(ground.label)) {
    return { ok: false, problem: `That step would make ${unit.name} run, and a running unit may not enter water of Depth 1 or deeper (p. 53).` };
  }
  return { ok: true, cost, facing };
}

/** The hexes a unit may move to now, with what each one costs. */
export function legalSteps(map: MapFile, units: readonly BoardUnit[], unit: BoardUnit, jumping = false, rules: PlayRules = NO_RULES): { place: HexCoord; cost: number; facing: Facing }[] {
  return neighbours(map, unit.column, unit.row).flatMap((place) => {
    const step = stepCost(map, units, unit, place, jumping, rules);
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
export function turnProblem(unit: BoardUnit, rules: PlayRules = NO_RULES): string | null {
  if (unit.role === "infantry") return `${unit.name} has no facing (p. 49).`;
  const stuck = stuckProblem(unit);
  if (stuck !== null) return stuck;
  if (unit.jumped === true) return null;
  if (remaining(unit, rules) < 1) return `${unit.name} has no movement points left to turn: a facing change costs 1 MP per hexside (p. 50).`;
  return null;
}

/** The list with the unit turned one hexside, and the point paid unless it jumped. */
export function payTurn(units: readonly BoardUnit[], unit: BoardUnit): BoardUnit[] {
  if (unit.jumped === true) return [...units];
  return units.map((held) => (held.column === unit.column && held.row === unit.row ? { ...held, spent: held.spent + 1 } : held));
}

/**
 * The heat a 'Mech builds by moving this turn (Heat Point Table, p. 159): walking 1, running 2, jumping 1 a hex, at least 3.
 * Improved jump jets halve a jump's heat, rounded up, still at least 3. An XXL engine makes 2 standing still, 4 walking, 6
 * running and 2 a hex jumped, at least 6; it and improved jump jets cancel each other out (TO:AUE, XXL Fusion Engine).
 */
export function moveHeat(unit: BoardUnit): number {
  if (!mechRules(unit)) return 0;
  const hot = unit.hotEngine === true;
  const improved = unit.improvedJets === true;
  const hexes = unit.hexes ?? 0;
  switch (moveMode(unit)) {
    case "walked":
      return hot ? 4 : 1;
    case "ran":
      return hot ? 6 : 2;
    case "jumped":
      return hot && !improved ? Math.max(6, 2 * hexes) : Math.max(3, improved && !hot ? Math.ceil(hexes / 2) : hexes);
    default:
      return hot ? 2 : 0;
  }
}

/**
 * Our reading: a 'Mech whose record gave no heat sinks sinks 10 heat a turn, the fewest a fusion-engined 'Mech carries.
 */
const DEFAULT_SINKS = 10;

/**
 * A 'Mech's heat after this turn (pp. 158-159): its heat, plus what it built moving and firing and what its damaged
 * engine adds (5 for one hit, 10 for two), less what its heat sinks still sink. A shut-down 'Mech builds none of its own,
 * not even from its engine (p. 160), but its heat sinks still work.
 */
export function heatAfter(unit: BoardUnit): number {
  const built = unit.shutdown === true ? 0 : (unit.heatBuilt ?? 0) + moveHeat(unit) + engineHeat(engineHits(unit));
  const sinks = Math.max(0, (unit.sinks ?? DEFAULT_SINKS) - sinksLost(unit) - (unit.foam ?? 0));
  return Math.max(0, (unit.heat ?? 0) + built - sinks);
}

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
      const heat = mechRules(unit) ? heatAfter(unit) : unit.heat;
      const settled: BoardUnit = {
        ...unit,
        ...(heat === undefined ? {} : { heat }),
        ...(unit.twist === undefined ? {} : { twist: 0 as const }),
        ...(unit.armsFlipped === undefined ? {} : { armsFlipped: false }),
      };
      delete settled.heatBuilt;
      // A stunned crew, a jammed weapon and a jammed turret are cleared by the vehicle's own turn (p. 195, our reading).
      if (settled.vehicle !== undefined && (settled.vehicle.stunned === true || settled.vehicle.crits?.includes("Turret Jam") === true)) {
        const vehicle = { ...settled.vehicle, ...(settled.vehicle.crits === undefined ? {} : { crits: settled.vehicle.crits.filter((one) => one !== "Turret Jam") }) };
        delete vehicle.stunned;
        settled.vehicle = vehicle;
      }
      if (settled.weapons?.some((weapon) => weapon.jammed === true) === true) {
        settled.weapons = settled.weapons.map((weapon) => {
          if (weapon.jammed !== true) return weapon;
          const cleared = { ...weapon };
          delete cleared.jammed;
          return cleared;
        });
      }
      return settled;
    }
    const fresh: BoardUnit = { ...unit, spent: 0, jumped: false, fired: false };
    delete fresh.hexes;
    delete fresh.arms;
    delete fresh.dispersed;
    delete fresh.planted;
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
