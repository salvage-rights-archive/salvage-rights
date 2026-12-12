import { describe, expect, it } from "vitest";
import { hurtWarrior, wakeRoll, warriorDead } from "./warrior";
import type { BoardUnit } from "./units";

const mech: BoardUnit = { id: "m", name: "Wasp", tons: 20, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 6, spent: 0 };

describe("damage to the warrior (p. 41)", () => {
  it("rolls once for each point against the number for the damage reached, and stops rolling once he is out", () => {
    for (let seed = 1; seed < 50; seed += 1) {
      const hurt = hurtWarrior(mech, 2, seed, "the ammunition explosion");
      expect(hurt.unit.pilotHits).toBe(2);
      expect(hurt.line).toMatch(/Consciousness Rolls? \d+ against 3(, \d+ against 5)?/);
      if (hurt.unit.unconscious === true) expect(hurt.line).toContain("knocked unconscious");
    }
  });

  it("kills the warrior at the sixth point, and rolls nothing for an unconscious one", () => {
    const dead = hurtWarrior({ ...mech, pilotHits: 5 }, 1, 3, "the fall");
    expect(warriorDead(dead.unit)).toBe(true);
    expect(dead.line).toContain("killed");
    const out = hurtWarrior({ ...mech, pilotHits: 1, unconscious: true }, 1, 3, "the fall");
    expect(out.line).not.toContain("Consciousness");
    expect(out.unit.pilotHits).toBe(2);
  });

  it("wakes an unconscious warrior on a roll of the number for his damage (p. 42)", () => {
    let woke = false;
    let slept = false;
    for (let seed = 1; seed < 60; seed += 1) {
      const roll = wakeRoll({ ...mech, pilotHits: 4, unconscious: true }, seed);
      expect(roll.line).toContain("against 10");
      if (roll.unit.unconscious === true) slept = true;
      else woke = true;
    }
    expect(woke && slept).toBe(true);
  });
});
