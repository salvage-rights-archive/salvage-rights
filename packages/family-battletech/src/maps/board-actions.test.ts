import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { emptyMap, setHex, type MapFile } from "./format";
import { seedForTotal, testMech } from "./test-mech";
import type { BoardUnit } from "./units";

const field = emptyMap("Field", 8, 8);
const laser = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, heat: 3 };

/** Red stands south of Blue, each facing the other. */
const red = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "r", name: "Red Hunchback", side: 0, column: 4, row: 6, facing: 0, weapons: [laser], ...patch });
const blue = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "b", name: "Blue Hunchback", side: 1, column: 4, row: 3, facing: 3, weapons: [laser], ...patch });

const board = (units: BoardUnit[] = [red(), blue()], patch: Partial<ClassicBoard> = {}, map: MapFile = field): ClassicBoard => ({
  ...newBoard({ map: map.name, mapFile: map }, 1),
  phase: "play",
  accepted: [true, true],
  units,
  ...patch,
});

/** The order's result, which must be accepted. */
function played(from: ClassicBoard, order: BoardOrder, seed = 5, seat: 0 | 1 = 0): { board: ClassicBoard; lines: string[] } {
  const result = playBoard(from, seat, order, seed);
  if ("error" in result) throw new Error(result.error);
  return result;
}

/** The sentence an order is refused with. */
function refused(from: ClassicBoard, order: BoardOrder, seat: 0 | 1 = 0): string {
  const result = playBoard(from, seat, order, 5);
  return "error" in result ? result.error : "accepted";
}

const at = (from: { board: ClassicBoard }, column: number, row: number): BoardUnit | undefined => from.board.units.find((one) => one.column === column && one.row === row);

const step: BoardOrder = { kind: "move", from: { column: 4, row: 6 }, to: { column: 4, row: 5 }, jump: false };
const volley: BoardOrder = { kind: "fire", from: { column: 4, row: 6 }, to: { column: 4, row: 3 } };

describe("who may order", () => {
  it("refuses a play order in setup", () => {
    expect(refused(board(undefined, { phase: "setup" }), step)).toBe("The game has not started: both players must accept the forces.");
    expect(refused(board(undefined, { phase: "setup" }), { kind: "initiative" })).toBe("The game has not started: both players must accept the forces.");
  });

  it("refuses the side that does not have the turn", () => {
    for (const order of [step, volley, { kind: "initiative" }, { kind: "endTurn" }] as BoardOrder[]) {
      expect(refused(board(), order, 1)).toBe("It is Red's turn.");
    }
  });

  it("refuses an order for the other side's unit", () => {
    const blueTurn = board(undefined, { turn: { turn: 1, active: 1, seed: 1, initiative: null } });
    const orders: BoardOrder[] = [
      step,
      volley,
      { kind: "turn", at: { column: 4, row: 6 }, sides: 1 },
      { kind: "twist", at: { column: 4, row: 6 }, value: 1 },
      { kind: "turret", at: { column: 4, row: 6 }, value: 1 },
      { kind: "flip", at: { column: 4, row: 6 } },
      { kind: "stand", at: { column: 4, row: 6 } },
    ];
    for (const order of orders) expect(refused(blueTurn, order, 1)).toBe("Red Hunchback belongs to Red. Your seat moves Blue.");
  });

  it("refuses an order for a hex with no unit", () => {
    expect(refused(board(), { kind: "stand", at: { column: 1, row: 1 } })).toBe("There is no unit on that hex.");
  });

  it("refuses a board whose map cannot be read", () => {
    expect(refused(board(undefined, { mapFile: { ...field, hexes: [] } }), step)).toBe("The board's map cannot be read.");
  });
});

describe("a move", () => {
  it("spends the movement points and moves the unit", () => {
    const moved = played(board(), step);
    expect(at(moved, 4, 6)).toBeUndefined();
    expect(at(moved, 4, 5)).toMatchObject({ id: "r", spent: 1, hexes: 1 });
    expect(moved.lines).toEqual([]);
    expect(moved.board.turn).toEqual(board().turn);
  });

  it("is refused with the movement rule's sentence, and leaves the board alone", () => {
    const from = board();
    const kept = structuredClone(from);
    expect(refused(from, { ...step, to: { column: 4, row: 4 } })).toBe("A unit moves one hex at a time, to a hex that shares an edge.");
    expect(from).toEqual(kept);
  });

  it("jumps when the order says so", () => {
    expect(at(played(board(), { ...step, jump: true }), 4, 5)).toMatchObject({ jumped: true, spent: 1 });
  });

  it("rolls piloting from the seed on entering water", () => {
    const wet = setHex(field, 4, 5, { terrain: "depth-1" });
    const from = board(undefined, {}, wet);
    const passed = played(from, step, seedForTotal(12));
    expect(passed.lines).toHaveLength(1);
    expect(passed.board.log).toEqual(passed.lines);
    expect(passed.board.turn?.seed).not.toBe(seedForTotal(12));
    expect(at(passed, 4, 5)?.prone).not.toBe(true);
    expect(at(played(from, step, seedForTotal(2)), 4, 5)?.prone).toBe(true);
  });
});

describe("a shot", () => {
  it("gives the shot's line, writes it in the log and marks the unit as having fired", () => {
    const shot = played(board(), volley);
    expect(shot.lines).toHaveLength(1);
    expect(shot.lines[0]).toContain("Red Hunchback");
    expect(shot.board.log).toEqual(shot.lines);
    expect(at(shot, 4, 6)?.fired).toBe(true);
    expect(refused(shot.board, volley)).toBe("Red Hunchback has fired this turn.");
  });

  it("rolls the same from the same seed, and can differ from another", () => {
    expect(played(board(), volley, seedForTotal(12))).toEqual(played(board(), volley, seedForTotal(12)));
    expect(played(board(), volley, seedForTotal(12)).lines).not.toEqual(played(board(), volley, seedForTotal(2)).lines);
  });

  it("is refused at a unit of the same side, and at an empty hex", () => {
    const friends = board([red(), red({ id: "r2", name: "Second", column: 4, row: 3 })]);
    expect(refused(friends, volley)).toBe("Second is on your own side.");
    expect(refused(board(), { ...volley, to: { column: 1, row: 1 } })).toBe("There is no unit on that hex.");
  });
});

describe("turning, twisting, the turret and the arms", () => {
  const where = { column: 4, row: 6 };

  it("turns a unit one hexside for 1 MP", () => {
    expect(at(played(board(), { kind: "turn", at: where, sides: 1 }), 4, 6)).toMatchObject({ facing: 1, spent: 1 });
    expect(refused(board([red({ spent: 6 }), blue()]), { kind: "turn", at: where, sides: 1 })).toContain("no movement points left to turn");
  });

  it("twists the torso, which a four-legged or prone 'Mech cannot", () => {
    expect(at(played(board(), { kind: "twist", at: where, value: -1 }), 4, 6)).toMatchObject({ twist: -1 });
    expect(refused(board([red({ body: "quad" }), blue()]), { kind: "twist", at: where, value: 1 })).toBe("Red Hunchback cannot twist its torso (pp. 98-99).");
    expect(refused(board([red({ prone: true }), blue()]), { kind: "twist", at: where, value: 1 })).toBe("Red Hunchback cannot twist its torso (pp. 98-99).");
  });

  it("rotates a turret, on a unit that has one", () => {
    const tank = board([red({ role: "vehicle", turret: 0 }), blue()]);
    expect(at(played(tank, { kind: "turret", at: where, value: -1 }), 4, 6)).toMatchObject({ turret: 5 });
    expect(refused(board(), { kind: "turret", at: where, value: 1 })).toBe("Red Hunchback has no turret.");
  });

  it("flips the arms and puts them back, when the 'Mech may", () => {
    const able = board([red({ canFlip: true }), blue()]);
    const flipped = played(able, { kind: "flip", at: where });
    expect(at(flipped, 4, 6)?.armsFlipped).toBe(true);
    expect(at(played(flipped.board, { kind: "flip", at: where }), 4, 6)?.armsFlipped).toBe(false);
    expect(refused(board(), { kind: "flip", at: where })).toContain("cannot flip its arms");
  });
});

describe("standing up", () => {
  const order: BoardOrder = { kind: "stand", at: { column: 4, row: 6 } };

  it("costs 2 MP and 1 heat, and rolls piloting from the seed", () => {
    const down = board([red({ prone: true }), blue()]);
    const up = played(down, order, seedForTotal(12));
    expect(at(up, 4, 6)).toMatchObject({ prone: false, spent: 2, heatBuilt: 1 });
    expect(up.lines).toHaveLength(1);
    expect(at(played(down, order, seedForTotal(2)), 4, 6)?.prone).toBe(true);
  });

  it("is refused for a unit that is standing", () => {
    expect(refused(board(), order)).toBe("Red Hunchback is not prone.");
  });
});

describe("initiative and the end of a turn", () => {
  it("rolls initiative once a turn, from the seed", () => {
    const rolled = played(board(), { kind: "initiative" }, 11);
    expect(rolled.board.turn?.initiative).not.toBeNull();
    expect(rolled.lines).toHaveLength(1);
    expect(rolled.lines[0]).toContain("Red rolled");
    expect(refused(rolled.board, { kind: "initiative" }, rolled.board.turn?.active ?? 0)).toBe("Initiative has been rolled this turn.");
  });

  it("runs the End Phase and passes the turn", () => {
    const fired = played(board([red(), blue({ spent: 3, fired: true })]), volley, seedForTotal(2));
    const ended = played(fired.board, { kind: "endTurn" });
    expect(ended.board.turn).toMatchObject({ turn: 2, active: 1, initiative: null });
    // The side that now has the turn moves and fires afresh.
    expect(at(ended, 4, 3)).toMatchObject({ spent: 0, fired: false });
    expect(ended.board.log?.slice(0, 1)).toEqual(fired.lines);
  });
});
