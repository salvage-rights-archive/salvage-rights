import { describe, expect, it } from "vitest";
import { arcOf, hitColumn } from "./arcs";
import type { BoardUnit } from "./units";

/** A target facing north (0) on column 5, row 5. */
const target = (twist: -1 | 0 | 1 = 0): Pick<BoardUnit, "column" | "row" | "facing" | "twist"> => ({
  column: 5,
  row: 5,
  facing: 0,
  twist,
});

describe("the arc a shot comes from (p. 119)", () => {
  it("reads the three hexes in front of the facing as the front arc", () => {
    expect(arcOf(target(), { column: 5, row: 4 })).toBe("front");
    expect(arcOf(target(), { column: 6, row: 5 })).toBe("front");
    expect(arcOf(target(), { column: 4, row: 5 })).toBe("front");
  });

  it("reads the hex to each hand as that side", () => {
    expect(arcOf(target(), { column: 6, row: 6 })).toBe("right");
    expect(arcOf(target(), { column: 4, row: 6 })).toBe("left");
  });

  it("reads the hex behind as the rear arc", () => {
    expect(arcOf(target(), { column: 5, row: 6 })).toBe("rear");
  });

  it("turns the front arc with a torso twist (p. 98)", () => {
    expect(arcOf(target(1), { column: 6, row: 6 })).toBe("front");
    expect(arcOf(target(-1), { column: 4, row: 6 })).toBe("front");
    expect(arcOf(target(1), { column: 4, row: 6 })).toBe("rear");
  });

  it("reads the front column for a rear shot, because the table prints them together", () => {
    expect(hitColumn("rear")).toBe("front");
    expect(hitColumn("left")).toBe("left");
    expect(hitColumn("right")).toBe("right");
  });
});
