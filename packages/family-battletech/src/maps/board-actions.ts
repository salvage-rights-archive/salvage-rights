/**
 * Every change a player makes to the map board, as an order: the page runs it when it plays alone, and the table server
 * runs it for a shared table, so the two cannot differ. Pure: the dice come from the seed given, and the board given is
 * never changed.
 */
import { TURRET_CITE, turretDown, turretProblem, withTurret } from "./extendable-turret";
import { scenarioById } from "../scenarios/library";
import type { ClassicBoard } from "../table/games/classic";
import { weaponTable } from "../table/weapon-table";
import { checkUnit } from "./board-check";
import { clubOrder, type ClubOrder } from "./clubbing";
import { afterOrder, infantryOrder, type InfantryOrder } from "./infantry-attacks";
import { salvageOrder, type SalvageOrder } from "./salvage";
import { ejectionOrder, type EjectionOrder } from "./ejection";
import { airOrder, type AirOrder } from "./air-strikes";
import { boardMap, withLog } from "./board-state";
import { gyroState, legState, legsOf } from "./critical";
import { endPhase } from "./endphase";
import { shoot, shotProblem } from "./fire";
import { terrainAt, type HexCoord, type MapFile } from "./format";
import { movePending, fall, groundEvent, pilotingRoll } from "./pilot";
import { moveUnit, payTurn, remaining, stepCost, stuckProblem, turnProblem } from "./move";
import { groundedBy } from "./play-options";
import { rulesFor } from "./play-options-registry";
import { readSelection, type PlayOptionSelection, type PlayRules } from "./play-options";
import { endTurn, initiativeLine, rollInitiative, startTurn, type BoardTurn } from "./turn";
import { startModeChange } from "./modes";
import { addUnit, armlessBody, flipArms, flipProblem, normaliseFacing, placementProblem, rotateTurret, turnUnit, twistUnit, unitAt, withoutUnit, type BoardUnit, type Facing } from "./units";

export type Hex = HexCoord;

export type BoardOrder =
  | { kind: "place"; unit: BoardUnit; at: Hex; facing: Facing }
  | { kind: "remove"; at: Hex }
  | { kind: "clear" }
  | { kind: "map"; name: string; file?: MapFile }
  | { kind: "edition"; id: string }
  | { kind: "options"; selection: PlayOptionSelection }
  | { kind: "accept"; on: boolean }
  | { kind: "initiative" }
  | { kind: "endTurn" }
  | { kind: "move"; from: Hex; to: Hex; jump: boolean }
  | { kind: "turn"; at: Hex; sides: -1 | 1 }
  | { kind: "twist"; at: Hex; value: -1 | 0 | 1 }
  | { kind: "turret"; at: Hex; value: -1 | 1 }
  | { kind: "flip"; at: Hex }
  | { kind: "raise"; at: Hex; up: boolean }
  | { kind: "stand"; at: Hex }
  | { kind: "mode"; at: Hex; to: string }
  | { kind: "fire"; from: Hex; to: Hex }
  | ClubOrder
  | InfantryOrder
  | SalvageOrder
  | EjectionOrder
  | AirOrder;

export type BoardResult = { board: ClassicBoard; lines: string[] } | { error: string };

type PlayOrder = Extract<BoardOrder, { kind: "initiative" | "endTurn" | "move" | "turn" | "twist" | "turret" | "flip" | "raise" | "stand" | "mode" | "fire" }> | ClubOrder | InfantryOrder | SalvageOrder | EjectionOrder | AirOrder;
type SetupOrder = Exclude<BoardOrder, PlayOrder>;

/** What a play order reads and changes. */
export interface Play {
  map: MapFile;
  units: BoardUnit[];
  turn: BoardTurn;
  rules: PlayRules;
  names: [string, string];
}

/** What a play order leaves behind, or why it was refused. */
export type Played = { units?: BoardUnit[]; turn?: BoardTurn; lines?: string[]; /** True when a blow was struck at the target, hit or miss. */ struckAt?: true } | { error: string };

const sideNames = (map: MapFile): [string, string] => [map.deploy[0].name, map.deploy[1].name];

const replaced = (units: readonly BoardUnit[], at: Hex, next: BoardUnit): BoardUnit[] =>
  units.map((one) => (one.column === at.column && one.row === at.row ? next : one));

const inWater = (map: MapFile, at: Hex): boolean => /water/i.test(terrainAt(map, at.column, at.row)?.label ?? "");

/** One hex of a walk, a run or a jump, with the piloting skill roll that entering water or rubble on foot needs (p. 60). */
function move({ map, units, turn, rules }: Play, walker: BoardUnit, to: Hex, jump: boolean): Played {
  // A jump costs 1 MP a hex whatever the ground, and a unit may not mix it with a walk or a run (p. 53).
  const jumping = (jump || walker.jumped === true) && walker.role === "mech";
  const step = stepCost(map, units, walker, to, jumping, rules);
  if (!step.ok) return { error: step.problem };
  // Moving lowers an extendable turret unless it is jammed (data/extendable-turret.ts, rule C).
  let next = moveUnit(units, walker, to, step, jumping).map((one) => (one.column === to.column && one.row === to.row ? turretDown(movePending(walker, one)) : one));
  const event = jumping ? null : groundEvent(terrainAt(map, to.column, to.row)?.label);
  const moved = unitAt(next, to.column, to.row);
  if (moved === undefined || moved.role !== "mech" || event === null) return { units: next };
  const check = pilotingRoll(moved, turn.seed, event);
  let { seed, line } = check;
  if (!check.passed) {
    // The 'Mech falls in the hex it entered: 0 levels (p. 68), and under the surface in water (p. 57).
    const dropped = fall(moved, seed, 0, inWater(map, to));
    seed = dropped.seed;
    next = replaced(next, to, dropped.unit);
    line = `${line} ${dropped.line}`;
  }
  return { units: next, turn: { ...turn, seed }, lines: [line] };
}

/**
 * A prone 'Mech tries to stand (p. 50): 2 MP and a piloting skill roll (p. 60), and 1 heat point an attempt (p. 159).
 * A four-legged 'Mech stands without the roll. A failed roll is a fall in its own hex (p. 68).
 */
function stand({ map, units, turn, rules }: Play, held: BoardUnit): Played {
  const left = remaining(held, rules);
  // A hexapod stands for no MP (data/hexapod.ts, rule B).
  const hexapod = held.body === "hexapod";
  const standCost = hexapod ? 0 : 2;
  const problem =
    stuckProblem(held) ??
    groundedBy(held, rules) ??
    (held.prone !== true ? `${held.name} is not prone.` : null) ??
    (gyroState(held).destroyed ? `${held.name} has lost its gyro and cannot stand (p. 126).` : null) ??
    (held.jumped === true ? `${held.name} jumped this turn, and a unit may not combine movement modes (p. 53).` : null) ??
    (left < standCost ? `Standing up costs 2 MP (p. 50); ${held.name} has ${String(left)} left.` : null);
  if (problem !== null) return { error: problem };
  const paid: BoardUnit = { ...held, spent: held.spent + standCost, ...(held.role === "mech" ? { heatBuilt: (held.heatBuilt ?? 0) + 1 } : {}) };
  const up: BoardUnit = { ...paid, prone: false };
  // A four-legged 'Mech stands without a roll only while it has all four legs (p. 122).
  const lostLegs = legsOf(held).filter((code) => legState(held, code).destroyed).length;
  if (held.body === "quad" && lostLegs === 0) return { units: replaced(units, held, up), lines: [`${held.name} stands up (2 MP, p. 50).`] };
  if (hexapod && lostLegs < 2) return { units: replaced(units, held, up), lines: [`${held.name} stands up at no MP cost (6 Legged mechs, rule B).`] };
  const check = pilotingRoll(paid, turn.seed, "stand");
  if (check.passed) return { units: replaced(units, held, up), turn: { ...turn, seed: check.seed }, lines: [check.line] };
  const dropped = fall({ ...paid, prone: true }, check.seed, 0, inWater(map, held));
  return { units: replaced(units, held, dropped.unit), turn: { ...turn, seed: dropped.seed }, lines: [`${check.line} ${dropped.line}`] };
}

/** The order for one unit, which its caller has found and checked the side of. */
function unitOrder(play: Play, order: Exclude<PlayOrder, AirOrder | { kind: "initiative" | "endTurn" | "salvage" }>, held: BoardUnit): Played {
  const { map, units, turn, rules } = play;
  const { column, row } = held;
  if (held.modes?.changing !== undefined) return { error: `${held.name} is changing to ${held.modes.changing}: it neither moves nor fires this turn (Salvage Rights Archive Team: Transformable Units, section 10.1).` };
  if (held.bailout?.at !== undefined && order.kind !== "eject" && order.kind !== "climb" && order.kind !== "return") return { error: `There is no one in the cockpit of ${held.name}.` };
  switch (order.kind) {
    case "move":
      return move(play, held, order.to, order.jump);
    case "stand":
      return stand(play, held);
    case "mode": {
      const started = startModeChange(units, held, order.to);
      if (started.problem !== null) return { error: started.problem };
      return { units: started.units, lines: [`${held.name} begins to change to ${order.to}: it stands still and fires nothing this turn, and changes in the End Phase (Salvage Rights Archive Team: Transformable Units, section 10.1).`] };
    }
    case "turn": {
      const problem = turnProblem(held, rules);
      if (problem !== null) return { error: problem };
      return { units: turnUnit(payTurn(units, held), column, row, order.sides) };
    }
    case "twist":
      if (held.role !== "mech") return { error: `${held.name} has no torso to twist.` };
      if (armlessBody(held.body) || held.prone === true) return { error: `${held.name} cannot twist its torso (pp. 98-99).` };
      return { units: twistUnit(units, column, row, order.value) };
    case "turret":
      if (held.turret === undefined) return { error: `${held.name} has no turret.` };
      return { units: rotateTurret(units, column, row, order.value) };
    case "raise": {
      const problem = turretProblem(held, order.up);
      if (problem !== null) return { error: problem };
      return { units: replaced(units, held, withTurret(held, order.up)), lines: [`${held.name} ${order.up ? "raises" : "lowers"} its turret (${TURRET_CITE}, rule C).`] };
    }
    case "flip": {
      const flip = held.armsFlipped !== true;
      const problem = flip ? flipProblem(held) : null;
      if (problem !== null) return { error: problem };
      return { units: flipArms(units, column, row, flip) };
    }
    case "fire": {
      const target = unitAt(units, order.to.column, order.to.row);
      if (target === undefined) return { error: "There is no unit on that hex." };
      const problem = shotProblem(map, units, held, target, rules);
      if (problem !== null) return { error: problem };
      const shot = shoot(units, held, target, turn.seed, map, rules);
      return { units: shot.units, turn: { ...turn, seed: shot.seed }, lines: [shot.line] };
    }
    case "grab":
    case "club":
    case "thaw":
      return clubOrder(play, order, held);
    case "assault":
    case "riders":
    case "shake":
    case "disperse":
      return infantryOrder(play, order, held);
    case "eject":
    case "climb":
    case "return":
      return ejectionOrder(play, order, held);
  }
}

function playOrder(play: Play, seat: 0 | 1, order: PlayOrder): Played {
  const { map, units, turn, rules, names } = play;
  if (seat !== turn.active) return { error: `It is ${names[turn.active]}'s turn.` };
  switch (order.kind) {
    case "initiative": {
      if (turn.initiative !== null) return { error: "Initiative has been rolled this turn." };
      const rolled = rollInitiative(turn);
      return { turn: rolled, lines: [initiativeLine(rolled, names)] };
    }
    case "endTurn": {
      // The waiting piloting skill rolls, the ending side's heat (with what a rule in force adds) and the End Phase
      // (endphase.ts); then the other side moves and fires afresh.
      const ended = endPhase(units, turn.active, turn.seed, map, rules);
      return { units: ended.units, turn: { ...endTurn(turn), seed: ended.seed }, lines: ended.lines };
    }
    case "salvage": {
      // Either side may search a wreck, its own or the other's.
      const wreck = unitAt(units, order.at.column, order.at.row);
      return wreck === undefined ? { error: "There is no unit on that hex." } : salvageOrder(play, order, wreck, seat);
    }
    case "airCall":
    case "airPick":
    case "airAttack":
      return airOrder(play, order, seat);
    default: {
      const where = "from" in order ? order.from : order.at;
      const held = unitAt(units, where.column, where.row);
      if (held === undefined) return { error: "There is no unit on that hex." };
      // Infantry on a 'Mech is ordered by its own side, on the hex of the 'Mech it climbs.
      const mover = order.kind === "riders" ? (held.riders?.unit ?? held) : held;
      if (mover.side !== seat) return { error: `${mover.name} belongs to ${names[mover.side]}. Your seat moves ${names[seat]}.` };
      if (order.kind === "riders") return infantryOrder(play, order, held);
      return unitOrder(play, order, held);
    }
  }
}

/** The board a setup order leaves, before anyone is asked to accept it again. */
function setupChange(board: ClassicBoard, map: MapFile, seat: 0 | 1, order: Exclude<SetupOrder, { kind: "accept" }>): ClassicBoard | { error: string } {
  const names = sideNames(map);
  // A board with no phase is on one device, where one player sets up both sides.
  const shared = board.phase !== undefined;
  switch (order.kind) {
    case "place": {
      if (order.unit.side !== seat) return { error: `Your seat places ${names[seat]} units.` };
      const unit: BoardUnit = { ...order.unit, column: order.at.column, row: order.at.row, facing: normaliseFacing(order.facing) };
      const unsound = shared ? checkUnit(unit, weaponTable(), board.scenario === undefined ? undefined : scenarioById(board.scenario)) : null;
      const problem = unsound ?? placementProblem(map, board.units, unit.side, unit.column, unit.row);
      return problem === null ? { ...board, units: addUnit(board.units, unit) } : { error: problem };
    }
    case "remove": {
      const held = unitAt(board.units, order.at.column, order.at.row);
      if (held === undefined) return { error: "There is no unit on that hex." };
      if (shared && held.side !== seat) return { error: `${held.name} belongs to ${names[held.side]}. Your seat moves ${names[seat]}.` };
      return { ...board, units: withoutUnit(board.units, order.at.column, order.at.row) };
    }
    case "clear":
      return { ...board, units: shared ? board.units.filter((unit) => unit.side !== seat) : [] };
    case "map":
    case "edition":
    case "options": {
      if (shared && seat !== 0) return { error: "Only the player who opened the table chooses the map and the rules." };
      if (order.kind === "edition") return { ...board, edition: order.id };
      if (order.kind === "options") return { ...board, options: readSelection(order.selection) };
      // Another map starts an empty board, and leaves behind the scenario and the file that went with the old one.
      const next: ClassicBoard = { ...board, map: order.file?.name ?? order.name, units: [], ...(order.file === undefined ? {} : { mapFile: order.file }) };
      if (order.file === undefined) delete next.mapFile;
      delete next.scenario;
      return boardMap(next) === null ? { error: "The board's map cannot be read." } : next;
    }
  }
}

/** One seat's "Accept both forces", or its withdrawal. With both accepted, play begins. */
function accept(board: ClassicBoard, seat: 0 | 1, on: boolean): BoardResult {
  if (on && ([0, 1] as const).some((side) => !board.units.some((unit) => unit.side === side))) {
    return { error: "Each side needs at least one unit before the forces can be accepted." };
  }
  const accepted: [boolean, boolean] = [...(board.accepted ?? [false, false])];
  accepted[seat] = on;
  if (!accepted[0] || !accepted[1]) return { board: { ...board, accepted }, lines: [] };
  const lines = ["Both players accepted the forces. The game begins."];
  return { board: withLog({ ...board, accepted, phase: "play" }, lines), lines };
}

/** A setup order. Any change to the forces or the ground asks both players to accept again. */
function setupOrder(board: ClassicBoard, map: MapFile, seat: 0 | 1, order: SetupOrder): BoardResult {
  if (board.phase === "play") return { error: "The forces are fixed once the game has started." };
  if (order.kind === "accept") return board.phase === undefined ? { error: "That is not an order." } : accept(board, seat, order.on);
  const next = setupChange(board, map, seat, order);
  if ("error" in next) return next;
  if (board.accepted?.some(Boolean) !== true) return { board: next, lines: [] };
  const lines = [`${sideNames(map)[seat]} changed the forces; both players must accept again.`];
  return { board: withLog({ ...next, accepted: [false, false] }, lines), lines };
}

/** Plays one order for a seat: the new board and the lines that say what happened, or why the order is refused. */
export function playBoard(board: ClassicBoard, seat: 0 | 1, order: BoardOrder, seed: number): BoardResult {
  const map = boardMap(board);
  if (map === null) return { error: "The board's map cannot be read." };
  switch (order.kind) {
    case "place":
    case "remove":
    case "clear":
    case "map":
    case "edition":
    case "options":
    case "accept":
      return setupOrder(board, map, seat, order);
    default: {
      if (board.phase === "setup") return { error: "The game has not started: both players must accept the forces." };
      // The dice of this order come from the seed given, never from one a device has seen on the board.
      const turn = { ...(board.turn ?? startTurn(seed)), seed };
      const play: Play = { map, units: board.units, turn, rules: rulesFor(board.options, board.edition), names: sideNames(map) };
      const result = afterOrder(play, order, playOrder(play, seat, order));
      if ("error" in result) return result;
      const lines = result.lines ?? [];
      const next: ClassicBoard = {
        ...board,
        units: result.units ?? board.units,
        // An order that rolled nothing leaves the turn as it was, seed and all.
        ...(result.turn === undefined ? {} : { turn: result.turn }),
      };
      return { board: lines.length === 0 ? next : withLog(next, lines), lines };
    }
  }
}
