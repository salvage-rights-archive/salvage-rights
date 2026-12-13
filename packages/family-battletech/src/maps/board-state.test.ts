import { describe, expect, it } from "vitest";
import { BOARD_LOG_MAX, boardMap, newBoard, withLog } from "./board-state";
import { emptyMap, type MapFile } from "./format";

describe("a new board", () => {
  it("is in setup, with no units, nothing accepted, an empty log and turn one", () => {
    const board = newBoard({ map: "Crossing at Halden", edition: "total-warfare" }, 7);
    expect(board).toEqual({
      map: "Crossing at Halden",
      edition: "total-warfare",
      units: [],
      phase: "setup",
      accepted: [false, false],
      turn: { turn: 1, active: 0, seed: 7, initiative: null },
      log: [],
    });
  });
});

describe("the map of a board", () => {
  it("is the sample map of that name", () => {
    expect(boardMap(newBoard({ map: "Crossing at Halden" }, 1))?.name).toBe("Crossing at Halden");
  });

  it("is the map file the board carries, when it has one", () => {
    const mine = emptyMap("My field", 4, 3);
    expect(boardMap(newBoard({ map: "Crossing at Halden", mapFile: mine }, 1))).toEqual(mine);
  });

  it("is nothing for a name no sample map has", () => {
    expect(boardMap(newBoard({ map: "Nowhere" }, 1))).toBeNull();
  });

  it("is nothing for a map file that does not check out", () => {
    const short = { ...emptyMap("My field", 4, 3), hexes: [] };
    expect(boardMap(newBoard({ map: "Crossing at Halden", mapFile: short }, 1))).toBeNull();
    const junk = { name: "junk" } as unknown as MapFile;
    expect(boardMap(newBoard({ map: "Crossing at Halden", mapFile: junk }, 1))).toBeNull();
  });

  it("is the map file of a board on one device, which the page has already read", () => {
    const short = { ...emptyMap("My field", 4, 3), hexes: [] };
    expect(boardMap({ map: "My field", mapFile: short, units: [] })).toBe(short);
  });
});

describe("the board's log", () => {
  it("keeps the newest thirty lines, newest last", () => {
    const old = Array.from({ length: BOARD_LOG_MAX - 1 }, (_, at) => `old ${String(at)}`);
    const board = { ...newBoard({ map: "Crossing at Halden" }, 1), log: old };
    const log = withLog(board, ["a", "b", "c"]).log ?? [];
    expect(log).toHaveLength(30);
    expect(log.slice(-3)).toEqual(["a", "b", "c"]);
    expect(log[0]).toBe("old 2");
    expect(board.log).toHaveLength(29);
  });
});
