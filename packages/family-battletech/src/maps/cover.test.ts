import { describe, expect, it } from "vitest";
import { partialCoverOf } from "./fire";

describe("partial cover (Total Warfare p. 117)", () => {
  it("adds +1 when the target stands in depth 1 water, so its legs are hidden", () => {
    expect(partialCoverOf({ label: "Depth 1 water" })).toBe(1);
  });

  it("adds +1 for ground the map calls partial cover", () => {
    expect(partialCoverOf({ label: "Partial cover" })).toBe(1);
  });

  it("adds nothing on open ground, in woods or on a hill", () => {
    expect(partialCoverOf({ label: "Clear" })).toBe(0);
    expect(partialCoverOf({ label: "Woods" })).toBe(0);
    expect(partialCoverOf({ label: "Level 1 hill" })).toBe(0);
  });

  it("adds nothing when the board is not given a map", () => {
    expect(partialCoverOf(null)).toBe(0);
  });
});
