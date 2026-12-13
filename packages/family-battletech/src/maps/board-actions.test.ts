import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { emptyMap, setHex, type MapFile } from "./format";
import { weaponTable } from "../table/weapon-table";
import { SAMPLE_MAPS } from "./sample-maps";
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

  it("has no torso twist for a vehicle or a platoon", () => {
    for (const role of ["vehicle", "vtol", "artillery", "infantry"] as const) {
      expect(refused(board([red({ role }), blue()]), { kind: "twist", at: where, value: 1 })).toBe("Red Hunchback has no torso to twist.");
    }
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

describe("setup", () => {
  const sample = SAMPLE_MAPS[0]!;
  const redHex = sample.deploy[0].hexes[0]!;
  const blueHex = sample.deploy[1].hexes[0]!;
  const laserRow = weaponTable().get("Medium Laser")![0]!;
  const fresh = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "f", name: "Fresh", side: 0, weapons: [laserRow], ...patch });
  const setup = (patch: Partial<ClassicBoard> = {}): ClassicBoard => ({ ...newBoard({ map: sample.name }, 1), ...patch });
  const place = (unit: BoardUnit = fresh(), where = redHex): BoardOrder => ({ kind: "place", unit, at: where, facing: 1 });
  const bluePlace = place(fresh({ id: "g", name: "Other", side: 1 }), blueHex);
  const both = (): ClassicBoard => played(played(setup(), place()).board, bluePlace, 5, 1).board;
  const changed = (side: string): string => `${side} changed the forces; both players must accept again.`;
  const fixed = "The forces are fixed once the game has started.";

  it("places a unit of the seat on its starting hex, facing as ordered", () => {
    const placed = played(setup(), place(fresh({ column: 9, row: 9, facing: 0 })));
    expect(placed.board.units).toEqual([fresh({ column: redHex.column, row: redHex.row, facing: 1 })]);
    expect(placed.lines).toEqual([]);
  });

  it("refuses the other side's unit, its starting hex and a unit that does not check out", () => {
    expect(refused(setup(), bluePlace)).toBe("Your seat places Red units.");
    expect(refused(setup(), place(fresh(), blueHex))).toContain("is not a Red starting hex");
    expect(refused(setup(), place(fresh({ damage: 3 })))).toContain("Fresh: it is not fresh");
  });

  it("removes a unit of the seat only", () => {
    expect(refused(both(), { kind: "remove", at: blueHex })).toBe("Other belongs to Blue. Your seat moves Red.");
    expect(refused(both(), { kind: "remove", at: { column: 5, row: 5 } })).toBe("There is no unit on that hex.");
    expect(played(both(), { kind: "remove", at: redHex }).board.units.map((one) => one.name)).toEqual(["Other"]);
  });

  it("clears the seat's own side only", () => {
    expect(played(both(), { kind: "clear" }, 5, 1).board.units.map((one) => one.name)).toEqual(["Fresh"]);
  });

  it("lets the player who opened the table choose the map, which empties the board", () => {
    const other = SAMPLE_MAPS[1]!;
    const moved = played(both(), { kind: "map", name: other.name });
    expect(moved.board).toMatchObject({ map: other.name, units: [] });
    const mine = emptyMap("Mine", 4, 3);
    expect(played(setup(), { kind: "map", name: "Mine", file: mine }).board.mapFile).toEqual(mine);
    expect(played(setup({ mapFile: mine, map: "Mine" }), { kind: "map", name: other.name }).board.mapFile).toBeUndefined();
    expect(refused(setup(), { kind: "map", name: "Nowhere" })).toBe("The board's map cannot be read.");
  });

  it("lets the player who opened the table choose the edition and the optional rules", () => {
    expect(played(setup(), { kind: "edition", id: "third-edition" }).board.edition).toBe("third-edition");
    const selection = { enabled: ["low-gravity"], settings: {} };
    expect(played(setup(), { kind: "options", selection }).board.options).toEqual(selection);
    const theirs = "Only the player who opened the table chooses the map and the rules.";
    expect(refused(setup(), { kind: "map", name: sample.name }, 1)).toBe(theirs);
    expect(refused(setup(), { kind: "edition", id: "third-edition" }, 1)).toBe(theirs);
    expect(refused(setup(), { kind: "options", selection }, 1)).toBe(theirs);
  });

  it("starts the game once both players accept", () => {
    const one = played(both(), { kind: "accept", on: true });
    expect(one.board).toMatchObject({ phase: "setup", accepted: [true, false] });
    expect(played(one.board, { kind: "accept", on: false }).board.accepted).toEqual([false, false]);
    const two = played(one.board, { kind: "accept", on: true }, 5, 1);
    expect(two.board).toMatchObject({ phase: "play", accepted: [true, true], turn: { turn: 1, active: 0, initiative: null } });
    expect(two.board.log).toEqual(["Both players accepted the forces. The game begins."]);
  });

  it("refuses acceptance while a side has no unit", () => {
    expect(refused(played(setup(), place()).board, { kind: "accept", on: true })).toBe("Each side needs at least one unit before the forces can be accepted.");
  });

  it("asks both players again after any change to the forces", () => {
    const accepted = played(both(), { kind: "accept", on: true }).board;
    const changes: [BoardOrder, 0 | 1][] = [
      [{ kind: "remove", at: redHex }, 0],
      [{ kind: "clear" }, 1],
      [place(fresh({ id: "f2" }), sample.deploy[0].hexes[1]!), 0],
      [{ kind: "map", name: sample.name }, 0],
      [{ kind: "edition", id: "third-edition" }, 0],
      [{ kind: "options", selection: { enabled: [], settings: {} } }, 0],
    ];
    for (const [order, seat] of changes) {
      const after = played(accepted, order, 5, seat);
      expect([order.kind, after.board.accepted, after.lines]).toEqual([order.kind, [false, false], [changed(seat === 0 ? "Red" : "Blue")]]);
      expect(after.board.log).toContain(changed(seat === 0 ? "Red" : "Blue"));
    }
  });

  it("refuses every setup order once the game has started", () => {
    const started = played(played(both(), { kind: "accept", on: true }).board, { kind: "accept", on: true }, 5, 1).board;
    const orders: BoardOrder[] = [place(), { kind: "remove", at: redHex }, { kind: "clear" }, { kind: "map", name: sample.name }, { kind: "edition", id: "third-edition" }, { kind: "options", selection: { enabled: [], settings: {} } }, { kind: "accept", on: false }];
    for (const order of orders) expect([order.kind, refused(started, order)]).toEqual([order.kind, fixed]);
  });
});

describe("a board with no phase, on one device", () => {
  const sample = SAMPLE_MAPS[0]!;
  const redHex = sample.deploy[0].hexes[0]!;
  const blueHex = sample.deploy[1].hexes[0]!;
  const local = (units: BoardUnit[] = []): ClassicBoard => ({ map: sample.name, units });
  const standing = [testMech({ side: 0, column: redHex.column, row: redHex.row }), testMech({ name: "Blue", side: 1, column: blueHex.column, row: blueHex.row })];

  it("places, removes and clears as the page does, with no checks on the unit and no acceptance", () => {
    const hurt = testMech({ side: 0, damage: 3 });
    expect(played(local(), { kind: "place", unit: hurt, at: redHex, facing: 0 }).board.units).toHaveLength(1);
    expect(played(local(standing), { kind: "remove", at: blueHex }).board.units).toHaveLength(1);
    expect(played(local(standing), { kind: "clear" }).board.units).toEqual([]);
    expect(played(local(standing), { kind: "clear" }).lines).toEqual([]);
    expect(refused(local(standing), { kind: "accept", on: true })).toBe("That is not an order.");
  });
});
