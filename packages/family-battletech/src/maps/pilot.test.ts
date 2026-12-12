import { describe, expect, it } from "vitest";
import { rollValue } from "@salvage-rights/shared";
import { TW_FACING_AFTER_FALL } from "../data/tw-tables";
import { armourLeft } from "./damage";
import { DEFAULT_PILOT, PILOTING_EVENTS, TW_FALLING_PAGE, TW_PILOTING_PAGE, fall, fallingDamage, groundEvent, pilotGunnery, pilotingRoll } from "./pilot";
import type { BoardUnit } from "./units";

describe("the pilot and its skill rolls", () => {
  it("gives a board with no pilot a regular one: Gunnery 4, Piloting 5", () => {
    expect(pilotGunnery({})).toBe(4);
    expect(DEFAULT_PILOT).toEqual({ gunnery: 4, piloting: 5 });
  });

  it("reads the pilot's own Gunnery when the board carries one", () => {
    expect(pilotGunnery({ pilot: { gunnery: 3, piloting: 4 } })).toBe(3);
  });

  it("rolls only for the events of the Piloting/Driving Skill Roll Table the board meets (p. 60)", () => {
    expect(TW_PILOTING_PAGE).toBe(60);
    expect(PILOTING_EVENTS.depthOne.modifier).toBe(-1);
    expect(PILOTING_EVENTS.depthTwo.modifier).toBe(0);
    expect(PILOTING_EVENTS.rubble.modifier).toBe(0);
    expect(PILOTING_EVENTS.stand.modifier).toBe(0);
    expect(groundEvent("Shallow water")).toBe("depthOne");
    expect(groundEvent("Deep water")).toBe("depthTwo");
    expect(groundEvent("Rubble")).toBe("rubble");
    expect(groundEvent("Clear")).toBeNull();
    expect(groundEvent("Woods")).toBeNull();
  });

  it("rolls the piloting skill roll and says the result", () => {
    const roll = pilotingRoll({ name: "Marauder MAD-3R" }, 11, "depthOne");
    expect(roll.line).toContain("for entering Depth 1 water (p. 60): Piloting 5 - 1 = 4");
    expect(roll.line).toMatch(/rolled \d+, /);
    expect(typeof roll.passed).toBe("boolean");
  });

  it("gives a four-legged 'Mech -2 (p. 59)", () => {
    expect(pilotingRoll({ name: "Goliath", body: "quad" }, 3, "rubble").line).toContain("Piloting 5 - 2 (four legs, p. 59) = 3");
  });

  it("does a fall's damage from p. 68: 1 point per 10 tons, rounding up, times levels plus 1, half under water (p. 57)", () => {
    expect(TW_FALLING_PAGE).toBe(68);
    expect(fallingDamage(75, 0)).toBe(8);
    expect(fallingDamage(75, 1)).toBe(16);
    expect(fallingDamage(20, 0)).toBe(2);
    expect(fallingDamage(100, 2)).toBe(30);
    expect(fallingDamage(75, 0, true)).toBe(4);
  });

  it("turns a falling 'Mech by the Facing After Fall Table and lays it prone with the damage on it (p. 68)", () => {
    const standing: BoardUnit = {
      id: "m1", name: "Marauder MAD-3R", tons: 75, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 4, spent: 0, twist: 1,
      locations: { HD: { armor: 9, structure: 3 }, CT: { armor: 30, rear: 10, structure: 23 }, LT: { armor: 20, rear: 8, structure: 16 }, RT: { armor: 20, rear: 8, structure: 16 },
        LA: { armor: 20, structure: 12 }, RA: { armor: 20, structure: 12 }, LL: { armor: 20, structure: 16 }, RL: { armor: 20, structure: 16 } },
    };
    for (let seed = 1; seed < 30; seed += 1) {
      const roll = rollValue(seed, 6).value + 1;
      const row = TW_FACING_AFTER_FALL.find((entry) => entry.roll === roll)!;
      const fell = fall(standing, seed, 0);
      expect(fell.unit.prone).toBe(true);
      expect(fell.unit.twist).toBe(0);
      expect(fell.unit.facing).toBe(((row.turn % 6) + 6) % 6);
      expect(fell.line).toContain(`the facing roll is ${String(roll)}`);
      expect(fell.line).toContain(`${row.column} column (p. 68). The fall does 8 points`);
      const before = armourLeft(standing);
      // 8 points in groupings of 5 and 3: all of it on armor, as no location here has less than 8.
      expect(armourLeft(fell.unit)).toBe(before - 8);
    }
  });
});
