import { describe, expect, it } from "vitest";
import { addLog, rollDice, TABLE_SEATS } from "./table";
import {
  actionProblem,
  cleanName,
  freeSeat,
  isCode,
  isToken,
  makeCode,
  MAX_STATE_BYTES,
  seatOf,
  stateTooLarge,
  type RoomSeat,
} from "./table-room";

const seat = (name: string, tokenHash: string, joined = true): RoomSeat => ({ name, tokenHash, joined });

describe("a room code", () => {
  it("is five characters from the readable alphabet", () => {
    const code = makeCode((max) => max - 1);
    expect(code).toBe("ZZZZZ");
    expect(isCode(code)).toBe(true);
  });

  it("refuses a code a player could not type", () => {
    expect(isCode("A0CDE")).toBe(false); // 0, 1, I and O are not in the alphabet
    expect(isCode("ABCIE")).toBe(false);
    expect(isCode("ABCD")).toBe(false);
    expect(isCode("abcde")).toBe(false);
    expect(isCode(12345)).toBe(false);
  });

  it("takes every character of a real code through the generator", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 200; i += 1) {
      const code = makeCode((max) => Math.floor((i / 200) * max));
      expect(isCode(code)).toBe(true);
      seen.add(code[0] ?? "");
    }
    expect(seen.size).toBeGreaterThan(10);
  });
});

describe("a seat token", () => {
  it("is 64 lowercase hex characters", () => {
    expect(isToken("a".repeat(64))).toBe(true);
    expect(isToken("A".repeat(64))).toBe(false);
    expect(isToken("a".repeat(63))).toBe(false);
  });
});

describe("a player's name", () => {
  it("is trimmed, and the spaces inside it are made single", () => {
    expect(cleanName("  Red   Lance ")).toBe("Red Lance");
  });

  it("is refused when it is empty", () => {
    expect(cleanName("   ")).toBeNull();
    expect(cleanName(7)).toBeNull();
  });

  it("is cut to 24 characters", () => {
    expect(cleanName("x".repeat(40))).toHaveLength(24);
  });
});

describe("the seats of a table", () => {
  it("gives the first free seat to a new player", () => {
    expect(freeSeat([])).toBe(0);
    expect(freeSeat([seat("Red", "a".repeat(64))])).toBe(1);
    expect(freeSeat([seat("Red", "a".repeat(64)), seat("Blue", "b".repeat(64))])).toBeNull();
  });

  it("finds the seat a token belongs to, and nobody for an empty seat", () => {
    const seats = [seat("Red", "a".repeat(64)), seat("", "", false)];
    expect(seatOf(seats, "a".repeat(64))).toBe(0);
    expect(seatOf(seats, "b".repeat(64))).toBeNull();
  });

  it("is two seats", () => {
    expect(TABLE_SEATS).toBe(2);
  });
});

describe("writing an action", () => {
  const room = { seats: [seat("Red", "a".repeat(64)), seat("Blue", "b".repeat(64))], version: 4 };

  it("is allowed at the current version, from a taken seat", () => {
    expect(actionProblem(room, 0, 4)).toBeNull();
    expect(actionProblem(room, 1, 4)).toBeNull();
  });

  it("is refused when another player moved first", () => {
    expect(actionProblem(room, 0, 3)).toMatch(/moved first/);
  });

  it("is refused from an empty seat or no seat", () => {
    expect(actionProblem({ ...room, seats: [seat("Red", "a".repeat(64)), seat("", "", false)] }, 1, 4)).toMatch(/not been taken/);
    expect(actionProblem(room, 2, 4)).toMatch(/no such seat/);
  });

  it("is refused for a state too large for a room", () => {
    expect(stateTooLarge({ blob: "x".repeat(MAX_STATE_BYTES) })).toBe(true);
    expect(stateTooLarge({ blob: "x".repeat(100) })).toBe(false);
  });
});

describe("the dice of a table", () => {
  it("gives the same dice and the same next seed on both devices", () => {
    const first = rollDice(1234);
    const second = rollDice(1234);
    expect(second).toEqual(first);
    expect(first.die[0]).toBeGreaterThanOrEqual(1);
    expect(first.die[0]).toBeLessThanOrEqual(6);
    expect(first.total).toBe(first.die[0] + first.die[1]);
    expect(first.seed).not.toBe(1234);
  });

  it("moves the seed on, so a second roll is a different roll", () => {
    const first = rollDice(1234);
    const second = rollDice(first.seed);
    expect(second.seed).not.toBe(first.seed);
  });
});

describe("the table's log", () => {
  it("puts the newest line first and keeps the table's history short", () => {
    const log = addLog(["old"], "new");
    expect(log).toEqual(["new", "old"]);
    const long = Array.from({ length: 50 }, (_, i) => `line ${String(i)}`);
    expect(addLog(long, "newest")).toHaveLength(40);
    expect(addLog(long, "newest")[0]).toBe("newest");
  });
});
