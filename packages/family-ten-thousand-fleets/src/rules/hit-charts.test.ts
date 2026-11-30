import { describe, expect, it } from "vitest";
import {
  GUNNERY_LEVELS,
  HIT_MODIFIERS,
  TO_HIT_TABLE,
  toHitNumber,
} from "./hit-charts";

describe("the to-hit chart", () => {
  it("is 8 + band − Gunnery, clamped to 2–12", () => {
    expect(toHitNumber("knife", 4)).toBe(4);
    expect(toHitNumber("medium", 4)).toBe(7);
    expect(toHitNumber("extreme", 1)).toBe(12);
    expect(toHitNumber("knife", 6)).toBe(2);
  });

  it("adds movement and cover before the clamp", () => {
    expect(toHitNumber("short", 4, 2, 1)).toBe(9);
    expect(toHitNumber("strategic", 6, 3, 3)).toBe(12);
  });

  it("prints a row per band and a column per Gunnery", () => {
    expect(TO_HIT_TABLE).toHaveLength(7);
    for (const row of TO_HIT_TABLE) {
      expect(row.targets).toHaveLength(GUNNERY_LEVELS.length);
    }
    expect(TO_HIT_TABLE.map((row) => row.band)).toEqual([
      "knife",
      "close",
      "short",
      "medium",
      "long",
      "extreme",
      "strategic",
    ]);
  });

  it("gets harder with range and easier with skill", () => {
    for (const row of TO_HIT_TABLE) {
      for (let index = 1; index < row.targets.length; index += 1) {
        expect(row.targets[index]).toBeLessThanOrEqual(
          row.targets[index - 1]!,
        );
      }
    }
  });

  it("lists the modifiers a table adds", () => {
    expect(HIT_MODIFIERS.map((entry) => entry.id)).toContain("cover");
    expect(HIT_MODIFIERS.map((entry) => entry.id)).toContain("gunnery");
  });
});
