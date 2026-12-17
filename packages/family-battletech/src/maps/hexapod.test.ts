// The fan-made hexapod (Thunder's six-legged 'Mech, data/hexapod.ts) on the Classic map board: the leg roll, Piloting Skill rolls,
// falls and leg weapon arcs. Its construction and Alpha Strike card are tested in rules/hexapod.test.ts.
import { describe, expect, it } from "vitest";
import { rollValue } from "@salvage-rights/shared";
import { HEXAPOD_LEGS } from "../data/hexapod";
import { weaponArcs } from "./arcs";
import { hexapodLegRoll } from "./damage";
import { damageTerms, fall } from "./pilot";
import { testMech } from "./test-mech";

describe("the hexapod on the Classic board", () => {
  it("picks a leg on 1D6, -1 from the front and +1 from the rear (rule F)", () => {
    for (let seed = 1; seed < 200; seed += 1) {
      const roll = rollValue(seed, 6).value + 1;
      const leg = (total: number, side: readonly string[]) => (total <= 2 ? side[0] : total <= 4 ? side[1] : side[2]);
      expect(hexapodLegRoll("FLL", "left", seed).code).toBe(leg(roll, ["FLL", "MLL", "RLL"]));
      expect(hexapodLegRoll("RRL", "front", seed).code).toBe(leg(roll - 1, ["FRL", "MRL", "RRL"]));
      expect(hexapodLegRoll("FRL", "rear", seed).code).toBe(leg(roll + 1, ["FRL", "MRL", "RRL"]));
    }
  });

  const sixLegs = (lost: number) => {
    const locations = Object.fromEntries([["HD", 3], ["CT", 10], ["LT", 8], ["RT", 8], ...HEXAPOD_LEGS.map((leg, i) => [leg, i < lost ? 0 : 5])].map(([code, structure]) => [code, { armor: 0, structure: structure as number }]));
    return testMech({ body: "hexapod", slots: undefined, locations });
  };

  it("takes -2 to Piloting Skill rolls until it has lost two legs, and counts lost legs in pairs (rules H and I)", () => {
    expect(damageTerms(sixLegs(0))).toEqual([{ label: "six legs (6 Legged mechs, rule H)", value: -2 }]);
    expect(damageTerms(sixLegs(1))).toEqual([{ label: "six legs (6 Legged mechs, rule H)", value: -2 }]);
    expect(damageTerms(sixLegs(2))).toEqual([{ label: "2 legs destroyed, counted as 1 (6 Legged mechs, rule I)", value: 5 }]);
    expect(damageTerms(sixLegs(4))[0]?.value).toBe(10);
  });

  it("takes half the damage of a fall on a failed roll, rounded up (rule K)", () => {
    const six = fall(sixLegs(0), 7, 0);
    const two = fall({ ...sixLegs(0), body: "biped" }, 7, 0);
    expect(six.line).toContain("halved for six legs");
    expect(two.line).not.toContain("halved for six legs");
  });

  it("fires its front legs forward, its rear legs rearward and its middle legs as marked (rule O)", () => {
    const shooter = { role: "mech", body: "hexapod" } as const;
    expect(weaponArcs(shooter, { location: "FLL", rear: true }).arcs).toEqual(["front"]);
    expect(weaponArcs(shooter, { location: "RRL" }).arcs).toEqual(["rear"]);
    expect(weaponArcs(shooter, { location: "MLL" }).arcs).toEqual(["front"]);
    expect(weaponArcs(shooter, { location: "MRL", rear: true }).arcs).toEqual(["rear"]);
    expect(weaponArcs({ role: "mech", body: "quad" }, { location: "RRL" }).arcs).toEqual(["front"]);
  });
});
