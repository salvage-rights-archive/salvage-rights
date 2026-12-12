import { describe, expect, it } from "vitest";
import { DEFAULT_PILOT, TW_FALLING_PAGE, fallingDamage, moveKind, pilotGunnery, pilotingModifier, pilotingRoll } from "./pilot";

describe("the pilot and its skill rolls", () => {
  it("gives a board with no pilot a regular one: Gunnery 4, Piloting 5", () => {
    expect(pilotGunnery({})).toBe(4);
    expect(DEFAULT_PILOT).toEqual({ gunnery: 4, piloting: 5 });
  });

  it("reads the pilot's own Gunnery when the board carries one", () => {
    expect(pilotGunnery({ pilot: { gunnery: 3, piloting: 4 } })).toBe(3);
  });

  it("adds +1 for a run and +2 for a jump (p. 43)", () => {
    expect(pilotingModifier("walked")).toBe(0);
    expect(pilotingModifier("ran")).toBe(1);
    expect(pilotingModifier("jumped")).toBe(2);
  });

  it("calls a move past half the allowance a run", () => {
    expect(moveKind(1, 4)).toBe("walked");
    expect(moveKind(3, 4)).toBe("ran");
  });

  it("rolls the piloting skill roll and says the result", () => {
    const unit = { name: "Marauder MAD-3R", spent: 3, move: 4 };
    const roll = pilotingRoll(unit, 11);
    expect(roll.line).toContain("Piloting 5 + 1 = 6");
    expect(roll.line).toMatch(/rolled \d+, /);
    expect(typeof roll.passed).toBe("boolean");
  });

  it("does a fall's damage from p. 68: 1 point per 10 tons, rounding up, times levels plus 1", () => {
    expect(TW_FALLING_PAGE).toBe(68);
    expect(fallingDamage(75, 0)).toBe(8);
    expect(fallingDamage(75, 1)).toBe(16);
    expect(fallingDamage(20, 0)).toBe(2);
    expect(fallingDamage(100, 2)).toBe(30);
  });

  it("reads a jump as the hardest move and adds +2", () => {
    const unit = { name: "Stinger STG-3R", spent: 0, move: 4 };
    expect(pilotingRoll(unit, 3, "jumped").line).toContain("Piloting 5 + 2 = 7");
  });
});
