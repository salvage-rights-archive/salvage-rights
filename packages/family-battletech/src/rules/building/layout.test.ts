// Hex geometry of a building: cube coordinates as MegaMek writes them, neighbours, outer hexsides, shapes.
import { describe, expect, it } from "vitest";
import { adjacentIn, compactShape, connected, formatHex, hexDisc, neighbour, outerSides, parseHex, sameHex, toOrigin, uniqueHexes } from "./layout";

describe("cube coordinates", () => {
  it("writes the origin as MegaMek does and never writes a negative zero", () => {
    expect(formatHex({ q: 0, r: 0 })).toBe("0.0,0.0,0.0");
    expect(formatHex({ q: 1, r: 0 })).toBe("1.0,-1.0,0.0");
    expect(formatHex({ q: 0, r: -1 })).toBe("0.0,1.0,-1.0");
  });

  it("reads what it writes and refuses what is not cube coordinates", () => {
    expect(parseHex("1.0,-1.0,0.0")).toEqual({ q: 1, r: 0 });
    expect(parseHex("1,2,3")).toBeUndefined();
    expect(parseHex("guns")).toBeUndefined();
    expect(sameHex("1,-1,0", "1.0,-1.0,0.0")).toBe(true);
  });
});

describe("neighbours and outer sides", () => {
  it("has six neighbours, opposite sides undoing each other", () => {
    for (let side = 0; side < 6; side += 1) expect(neighbour(neighbour("0.0,0.0,0.0", side) ?? "", side + 3)).toBe("0.0,0.0,0.0");
  });

  it("finds the sides of a two-hex building that face outward (TO:AR p. 136, doors go on an outer hexside)", () => {
    const hexes = ["0.0,0.0,0.0", neighbour("0.0,0.0,0.0", 2) ?? ""];
    expect(outerSides(hexes[0] ?? "", hexes)).toEqual([0, 1, 3, 4, 5]);
    expect(adjacentIn(hexes[0] ?? "", hexes)).toEqual([hexes[1]]);
  });

  it("tells a one-piece building from two apart", () => {
    const a = "0.0,0.0,0.0";
    expect(connected([a, neighbour(a, 1) ?? ""])).toBe(true);
    expect(connected([a, formatHex({ q: 3, r: 0 })])).toBe(false);
    expect(connected([])).toBe(true);
  });
});

describe("shapes", () => {
  it("fills a disc from the middle out, and gives a compact shape of any count", () => {
    expect(hexDisc(1)).toHaveLength(7);
    expect(hexDisc(1)[0]).toBe("0.0,0.0,0.0");
    expect(compactShape(1)).toEqual(["0.0,0.0,0.0"]);
    expect(compactShape(6)).toHaveLength(6);
    expect(connected(compactShape(12))).toBe(true);
    expect(uniqueHexes(["0.0,0.0,0.0", "0,0,0"])).toHaveLength(1);
  });

  it("moves a building so its first hex is the origin", () => {
    const hexes = [formatHex({ q: 2, r: 1 }), formatHex({ q: 3, r: 1 })];
    const shift = toOrigin(hexes);
    expect(hexes.map(shift)).toEqual(["0.0,0.0,0.0", "1.0,-1.0,0.0"]);
  });
});
