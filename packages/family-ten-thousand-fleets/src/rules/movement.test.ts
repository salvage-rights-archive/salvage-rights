import { describe, expect, it } from "vitest";
import { sampleUnitById } from "./data";
import { DEFAULT_RULESET, withExtension } from "./extensions";
import { baseMp, reachableHexes, type MoveGrid } from "./movement";

const grid = (cost = 1): MoveGrid => ({
  contains: (hex) =>
    hex.col >= 0 && hex.col <= 8 && hex.row >= 0 && hex.row <= 6,
  costAt: () => cost,
  passable: () => true,
});

describe("movement", () => {
  it("turns speed into MP and spacecraft into thrust", () => {
    expect(baseMp(sampleUnitById("t3-tyro")!)).toBe(1);
    // The Pronghorn is 72 km/h on the sheet and carries spare tonnage, so the spare-tonnage module lifts it to 5 MP;
    // with the module off it is the printed 4. That difference is the rule doing its job, not drift.
    expect(baseMp(sampleUnitById("pronghorn")!)).toBe(5);
    expect(baseMp(sampleUnitById("pronghorn")!, withExtension(DEFAULT_RULESET, "spare-tonnage", false))).toBe(4);
    expect(baseMp(sampleUnitById("saker")!)).toBe(17);
    expect(baseMp(sampleUnitById("iss-carrier")!)).toBe(2);
    expect(baseMp(sampleUnitById("marine-squad")!)).toBe(1);
  });

  it("reaches the six neighbours for one MP on clear ground", () => {
    const reach = reachableHexes({ col: 4, row: 3 }, 1, grid());
    expect(reach).toHaveLength(7);
    expect(reach.filter((entry) => entry.cost === 1)).toHaveLength(6);
  });

  it("pays terrain on entry and refuses impassable hexes", () => {
    const rough = reachableHexes({ col: 4, row: 3 }, 1, grid(2));
    expect(rough).toEqual([{ hex: { col: 4, row: 3 }, cost: 0 }]);
    const blocked = reachableHexes({ col: 4, row: 3 }, 3, {
      ...grid(),
      passable: (hex) => hex.col !== 5,
    });
    expect(blocked.some((entry) => entry.hex.col === 5 && entry.hex.row === 3)).toBe(false);
  });
});
