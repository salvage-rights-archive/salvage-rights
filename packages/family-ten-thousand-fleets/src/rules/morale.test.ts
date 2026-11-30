import { describe, expect, it } from "vitest";
import type { CheckResult } from "./dice";
import {
  MORALE_BASE,
  moraleCheck,
  moraleTarget,
  nextMorale,
  reactionFor,
  reactionModifier,
  rollReaction,
} from "./morale";

const result = (success: boolean, margin: number): CheckResult => ({
  die: success ? 10 : 4,
  modifier: 0,
  total: success ? 10 : 4,
  targetNumber: 8,
  success,
  margin,
});

describe("the reaction table", () => {
  it("runs from hostile at the bottom to ignores at the top", () => {
    expect(reactionFor(2)).toBe("hostile");
    expect(reactionFor(3)).toBe("hostile");
    expect(reactionFor(4)).toBe("closes");
    expect(reactionFor(5)).toBe("closes");
    expect(reactionFor(6)).toBe("watches");
    expect(reactionFor(8)).toBe("watches");
    expect(reactionFor(9)).toBe("withdraws");
    expect(reactionFor(10)).toBe("withdraws");
    expect(reactionFor(11)).toBe("ignores");
    expect(reactionFor(12)).toBe("ignores");
  });

  it("adds quality, numbers, wounds and a parley", () => {
    expect(reactionModifier()).toBe(0);
    expect(reactionModifier({ quality: "elite" })).toBe(2);
    expect(reactionModifier({ quality: "green" })).toBe(-1);
    expect(reactionModifier({ outnumbered: true })).toBe(-2);
    expect(reactionModifier({ parley: true, wounded: true })).toBe(1);
  });

  it("reports the die, the total and the band together", () => {
    // 0.99 twice is a 6 and a 6: a natural 12 before modifiers.
    const rolled = rollReaction({}, () => 0.99);
    expect(rolled.die).toBe(12);
    expect(rolled.total).toBe(12);
    expect(rolled.band).toBe("ignores");
    expect(rolled.text).toContain("no interest");
  });
});

describe("morale", () => {
  it("rolls against 8 plus pressure", () => {
    expect(moraleTarget()).toBe(MORALE_BASE);
    expect(moraleTarget(2)).toBe(10);
    expect(moraleTarget(20)).toBe(12);
  });

  it("gives veterans and elites an easier check than green troops", () => {
    const green = moraleCheck("green", 0, () => 0.5);
    const elite = moraleCheck("elite", 0, () => 0.5);
    expect(green.targetNumber).toBe(8);
    expect(green.modifier).toBe(-1);
    expect(elite.modifier).toBe(2);
    expect(elite.total).toBe(green.total + 3);
  });

  it("holds on a success, shakes on a near failure and breaks on a bad one", () => {
    expect(nextMorale("steady", result(true, 4))).toBe("steady");
    expect(nextMorale("shaken", result(true, 1))).toBe("steady");
    expect(nextMorale("steady", result(false, -1))).toBe("shaken");
    expect(nextMorale("steady", result(false, -3))).toBe("broken");
  });

  it("does not rally a broken unit", () => {
    expect(nextMorale("broken", result(true, 6))).toBe("broken");
  });
});
