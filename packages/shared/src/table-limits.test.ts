import { describe, expect, it } from "vitest";
import {
  ACTION_LIMIT,
  CREATE_LIMIT,
  JOIN_LIMIT,
  MAX_TABLES,
  STATE_LIMIT,
  TABLE_TTL_MS,
  daysLeft,
  limitKey,
  overLimit,
  tableExpired,
  windowEnd,
  windowOver,
} from "./table-limits";

const NOW = 1_800_000_000_000;

describe("a rate limit", () => {
  it("allows the count up to the limit and refuses the next one", () => {
    expect(overLimit(0, CREATE_LIMIT)).toBe(false);
    expect(overLimit(CREATE_LIMIT - 1, CREATE_LIMIT)).toBe(false);
    expect(overLimit(CREATE_LIMIT, CREATE_LIMIT)).toBe(true);
    expect(overLimit(CREATE_LIMIT + 5, CREATE_LIMIT)).toBe(true);
  });

  it("ends when its window ends, and not a moment before", () => {
    const end = windowEnd(NOW, 60_000);
    expect(windowOver(end, NOW)).toBe(false);
    expect(windowOver(end, NOW + 59_999)).toBe(false);
    expect(windowOver(end, NOW + 60_000)).toBe(true);
  });

  it("keeps the three kinds of counter apart", () => {
    expect(limitKey("create", "1.2.3.4")).not.toBe(limitKey("join", "1.2.3.4"));
    expect(limitKey("state", "ABCDE")).toBe("state:ABCDE");
  });

  it("is set so a real game fits and guessing does not", () => {
    // A page reads every 2.5 seconds: two players, one minute, is 48 reads.
    expect(STATE_LIMIT).toBeGreaterThan(48);
    // A turn-based table cannot make 60 moves a minute by hand.
    expect(ACTION_LIMIT).toBeGreaterThan(10);
    // Guessing a five-character code from 32 letters needs far more than 30 tries.
    expect(JOIN_LIMIT).toBeLessThan(100);
    expect(MAX_TABLES).toBeGreaterThan(100);
  });
});

describe("the life of a table", () => {
  it("is not expired while it is young", () => {
    expect(tableExpired(NOW, NOW)).toBe(false);
    expect(tableExpired(NOW, NOW + TABLE_TTL_MS - 1)).toBe(false);
  });

  it("is expired once it has been left alone for the whole time", () => {
    expect(tableExpired(NOW, NOW + TABLE_TTL_MS)).toBe(true);
  });

  it("says how many days are left, and never a negative number", () => {
    expect(daysLeft(NOW, NOW)).toBe(14);
    expect(daysLeft(NOW, NOW + 13 * 24 * 60 * 60 * 1000)).toBe(1);
    expect(daysLeft(NOW, NOW + TABLE_TTL_MS + 1000)).toBe(0);
  });
});
