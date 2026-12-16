// The Atmosphere optional rule on the Classic map board (maps/options/atmosphere.ts): the team's thin-air house rule on the
// canon pressure rules, read from rules/atmosphere.ts.
import { describe, expect, it } from "vitest";
import { ATMOSPHERE, ATMOSPHERE_ID } from "./options/atmosphere";
import { allowance } from "./move";
import { groundedBy, withOption, withSetting } from "./play-options";
import { rulesFor } from "./play-options-registry";
import type { BoardUnit } from "./units";

describe("the Classic board option", () => {
  const vtol = (cruise: number, tandem = false): BoardUnit => ({
    id: "v1", name: "Test VTOL", tons: 30, side: 0, column: 1, row: 1, facing: 0, role: "vtol", move: cruise, spent: 0,
    vehicle: { motive: "vtol", fusion: true, cruise, ...(tandem ? { tandemRotor: true } : {}) },
  });
  const rules = (air: number) => rulesFor(withSetting(withOption({ enabled: [], settings: {} }, ATMOSPHERE_ID, true), ATMOSPHERE_ID, "air", air), "total-warfare");

  it("is offered in the current editions only, Fan-made, and plays the cruise and flank of thin air with flank rounded down", () => {
    expect(rulesFor(withOption({ enabled: [], settings: {} }, ATMOSPHERE_ID, true), "master-rules-revised")).toEqual([]);
    expect(ATMOSPHERE.level).toBe("fan-made");
    // Cruise 8: flank 12 in standard air; thin air leaves cruise 6 and flank 9.
    expect(allowance(vtol(8))).toBe(12);
    expect(allowance(vtol(8), rules(0))).toBe(9);
    // Cruise 6 with a tandem rotor: cruise 5, flank 7 (rounded down).
    expect(allowance(vtol(6, true), rules(0))).toBe(7);
  });

  it("keeps a grounded unit from moving at all, and says why", () => {
    expect(allowance(vtol(4), rules(0))).toBe(0);
    expect(groundedBy(vtol(4), rules(0))).toMatch(/cannot take off/);
    expect(allowance(vtol(10), rules(2))).toBe(0);
    expect(groundedBy(vtol(10), rules(2))).toMatch(/vacuum/);
    const mech: BoardUnit = { id: "m1", name: "Test 'Mech", tons: 50, side: 0, column: 2, row: 2, facing: 0, role: "mech", move: 5, spent: 0 };
    expect(allowance(mech, rules(2))).toBe(8);
    expect(groundedBy(mech, rules(2))).toBeNull();
  });
});
