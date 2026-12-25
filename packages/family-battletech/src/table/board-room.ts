/**
 * The Classic map board as a room of the table server: a new board from what the host asked for, and one seat's order,
 * which came over the network and is read field by field before the board's rules see it.
 */
import { randomSeed } from "@salvage-rights/shared";
import { playBoard, type BoardOrder } from "../maps/board-actions";
import { boardMap, newBoard } from "../maps/board-state";
import type { MapFile } from "../maps/format";
import { readSelection } from "../maps/play-options";
import { scenarioById } from "../scenarios/library";
import { classicTable, type ClassicState } from "./games/classic";

type Loose = Record<string, unknown>;

const object = (value: unknown): value is Loose => typeof value === "object" && value !== null && !Array.isArray(value);
const whole = (value: unknown): boolean => typeof value === "number" && Number.isInteger(value);
const text = (value: unknown): value is string => typeof value === "string" && value !== "";
const oneOf = (value: unknown, allowed: readonly unknown[]): boolean => allowed.includes(value);
const hex = (value: unknown): boolean => object(value) && whole(value.column) && whole(value.row);

/** The fields of a placed unit that the rules read without asking first. The sanity checks (maps/board-check.ts) read the rest. */
function unitShape(value: unknown): boolean {
  if (!object(value)) return false;
  const list = (field: unknown): boolean => field === undefined || (Array.isArray(field) && field.every(object));
  const map = (field: unknown): boolean => field === undefined || (object(field) && Object.values(field).every((one) => typeof one === "object" && one !== null));
  return text(value.id) && text(value.name) && oneOf(value.side, [0, 1]) && typeof value.tons === "number" && text(value.role) && whole(value.move) && value.spent === 0 && list(value.weapons) && list(value.pending) && map(value.locations) && map(value.slots);
}

const SHAPES: Record<BoardOrder["kind"], (order: Loose) => boolean> = {
  place: (order) => unitShape(order.unit) && hex(order.at) && oneOf(order.facing, [0, 1, 2, 3, 4, 5]),
  remove: (order) => hex(order.at),
  clear: () => true,
  map: (order) => text(order.name) && (order.file === undefined || object(order.file)),
  edition: (order) => text(order.id),
  options: (order) => object(order.selection),
  accept: (order) => typeof order.on === "boolean",
  initiative: () => true,
  endTurn: () => true,
  move: (order) => hex(order.from) && hex(order.to) && typeof order.jump === "boolean",
  turn: (order) => hex(order.at) && oneOf(order.sides, [-1, 1]),
  twist: (order) => hex(order.at) && oneOf(order.value, [-1, 0, 1]),
  turret: (order) => hex(order.at) && oneOf(order.value, [-1, 1]),
  flip: (order) => hex(order.at),
  raise: (order) => hex(order.at) && typeof order.up === "boolean",
  stand: (order) => hex(order.at),
  mode: (order) => hex(order.at) && text(order.to),
  fire: (order) => hex(order.from) && hex(order.to),
  grab: (order) => hex(order.at),
  club: (order) => hex(order.from) && hex(order.to) && typeof order.overhead === "boolean",
  thaw: (order) => hex(order.at) && whole(order.heat),
  assault: (order) => hex(order.from) && hex(order.to) && oneOf(order.how, ["sinks", "foam", "actuators", "swarm"]) && oneOf(order.leg, [undefined, "left", "right"]),
  riders: (order) => hex(order.at) && oneOf(order.target, ["mech", "warrior"]),
  shake: (order) => hex(order.at),
  disperse: (order) => hex(order.at),
  salvage: (order) => hex(order.at),
  eject: (order) => hex(order.at) && oneOf(order.pivot, [-1, 0, 1]),
  climb: (order) => hex(order.at),
  return: (order) => hex(order.at),
  airCall: () => true,
  airPick: (order) => Array.isArray(order.wings) && order.wings.length <= 40 && order.wings.every((wing) => object(wing) && text(wing.id) && whole(wing.bombs)),
  airAttack: (order) => whole(order.wing) && oneOf(order.how, ["strafe", "strike", "bomb"]) && hex(order.at) && oneOf(order.side, [0, 1, 2, 3, 4, 5]) && whole(order.count),
};

const readOrder = (value: unknown): BoardOrder | null =>
  object(value) && typeof value.kind === "string" && Object.hasOwn(SHAPES, value.kind) && SHAPES[value.kind as BoardOrder["kind"]](value) ? (value as unknown as BoardOrder) : null;

/** A new room's table: the players, and a board in setup. Null when the map asked for cannot be read. */
export function startBoardRoom(names: [string, string], options: unknown): ClassicState | null {
  if (!object(options) || !text(options.map)) return null;
  const mapFile = object(options.mapFile) ? (options.mapFile as unknown as MapFile) : undefined;
  const scenario = text(options.scenario) && scenarioById(options.scenario) !== undefined ? options.scenario : undefined;
  const board = newBoard(
    {
      map: mapFile === undefined ? options.map : String(mapFile.name),
      ...(mapFile === undefined ? {} : { mapFile }),
      ...(text(options.edition) ? { edition: options.edition } : {}),
      ...(options.options === undefined ? {} : { options: readSelection(options.options) }),
      ...(scenario === undefined ? {} : { scenario }),
    },
    randomSeed(),
  );
  return boardMap(board) === null ? null : { ...classicTable.create(names), board };
}

/** One seat's order on a room's board, with dice from a seed no device has seen. */
export function playBoardRoom(state: ClassicState, seat: number, value: unknown): { state: ClassicState } | { error: string } {
  const refusal = { error: "That is not an order." };
  const order = readOrder(value);
  if (order === null || state.board === undefined || (seat !== 0 && seat !== 1)) return refusal;
  try {
    const result = playBoard(state.board, seat, order, randomSeed());
    return "error" in result ? result : { state: { ...state, board: result.board } };
  } catch {
    // A field the shape check let through that the rules could not read.
    return refusal;
  }
}
