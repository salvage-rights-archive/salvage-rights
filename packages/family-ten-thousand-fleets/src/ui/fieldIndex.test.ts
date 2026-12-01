import { describe, expect, it } from "vitest";
import { buildFieldIndex, FIELD_CELL, nearestFieldStar } from "./fieldIndex";

const points = [
  { x: 10, y: 10 },
  { x: 200, y: 200 },
  { x: 205, y: 200 },
  { x: 500, y: 900 },
];

describe("the field index", () => {
  it("finds the star under the click", () => {
    const index = buildFieldIndex(points);
    expect(nearestFieldStar(index, { x: 201, y: 201 }, 8)).toBe(1);
    expect(nearestFieldStar(index, { x: 204, y: 199 }, 8)).toBe(2);
  });

  it("returns nothing when the click lands on empty sky", () => {
    const index = buildFieldIndex(points);
    expect(nearestFieldStar(index, { x: 400, y: 400 }, 8)).toBeUndefined();
    // Just outside the reach of a star that is there.
    expect(nearestFieldStar(index, { x: 10, y: 30 }, 8)).toBeUndefined();
  });

  it("prefers the nearer of two candidates and respects the reach", () => {
    const index = buildFieldIndex(points);
    expect(nearestFieldStar(index, { x: 203.5, y: 200 }, 8)).toBe(2);
    expect(nearestFieldStar(index, { x: 200, y: 200 }, 2)).toBe(1);
    expect(nearestFieldStar(index, { x: 197, y: 200 }, 2)).toBeUndefined();
  });

  it("searches across cell edges", () => {
    const index = buildFieldIndex(points, FIELD_CELL);
    // 200 and 205 sit either side of a 24-unit boundary; a click between them must still find one.
    expect(nearestFieldStar(index, { x: 203, y: 200 }, 6)).toBe(2);
  });
});
