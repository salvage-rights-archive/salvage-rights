import { describe, expect, it } from "vitest";
import {
  ALTITUDE_MAX,
  altitudeLabel,
  clampAltitude,
  climbCost,
  isVerticalAttack,
  spaceDistanceKm,
  verticalKm,
} from "./space3d";

describe("altitude bands", () => {
  it("clamps to the table's six bands", () => {
    expect(clampAltitude(-2)).toBe(0);
    expect(clampAltitude(9)).toBe(ALTITUDE_MAX);
    expect(clampAltitude(3.4)).toBe(3);
  });

  it("labels the plane, the middle and the ceiling", () => {
    expect(altitudeLabel(0)).toContain("plane");
    expect(altitudeLabel(3)).toContain("3 bands");
    expect(altitudeLabel(ALTITUDE_MAX)).toContain("ceiling");
  });

  it("counts half a hex of height per band", () => {
    expect(verticalKm(100, 0, 4)).toBe(200);
  });

  it("combines map distance and height", () => {
    const flat = spaceDistanceKm({ col: 0, row: 0 }, { col: 3, row: 0 }, 100);
    expect(flat).toBe(300);
    const dive = spaceDistanceKm(
      { col: 0, row: 0 },
      { col: 3, row: 0 },
      100,
      0,
      4,
    );
    expect(Math.round(dive)).toBe(361);
  });

  it("charges one point of thrust per band changed", () => {
    expect(climbCost(0, 3)).toBe(3);
    expect(climbCost(4, 1)).toBe(3);
    expect(isVerticalAttack(0, 2)).toBe(true);
    expect(isVerticalAttack(0, 1)).toBe(false);
  });
});
