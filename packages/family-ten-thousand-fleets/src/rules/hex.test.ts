import { describe, expect, it } from "vitest";
import {
  gridHexes,
  hexDistance,
  hexKey,
  hexLabel,
  neighbours,
} from "./hex";

describe("hex geometry", () => {
  it("gives every hex six in-map neighbours and a distance of one", () => {
    const centre = { col: 4, row: 3 };
    const around = neighbours(centre);
    expect(around).toHaveLength(6);
    expect(around.every((hex) => hexDistance(centre, hex) === 1)).toBe(true);
    expect(new Set(around.map(hexKey)).size).toBe(6);
  });

  it("measures across the odd rows without counting a diagonal as two", () => {
    expect(hexDistance({ col: 0, row: 0 }, { col: 2, row: 0 })).toBe(2);
    expect(hexDistance({ col: 0, row: 0 }, { col: 0, row: 2 })).toBe(2);
    expect(hexDistance({ col: 0, row: 1 }, { col: 1, row: 2 })).toBe(1);
  });

  it("labels columns A–Z and builds a rectangular grid", () => {
    expect(hexLabel({ col: 0, row: 0 })).toBe("A1");
    expect(hexLabel({ col: 8, row: 6 })).toBe("I7");
    expect(gridHexes(9, 7)).toHaveLength(63);
  });
});
