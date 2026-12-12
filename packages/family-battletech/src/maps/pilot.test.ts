import { describe, expect, it } from "vitest";
import { rollValue } from "@salvage-rights/shared";
import { TW_FACING_AFTER_FALL } from "../data/tw-tables";
import { armourLeft } from "./damage";
import { DEFAULT_PILOT, PILOTING_EVENTS, TW_FALLING_PAGE, TW_PILOTING_PAGE, damageTerms, fall, fallingDamage, groundEvent, movePending, pilotGunnery, pilotingRoll, resolvePending } from "./pilot";
import { testMech, withHits } from "./test-mech";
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

  it("adds the preexisting damage: +1 an actuator, +2 a hip in place of its leg's actuators, +3 the gyro, +5 a leg destroyed (p. 60)", () => {
    const damaged = withHits(withHits(withHits(testMech(), "LL", 0, 3), "RL", 3), "CT", 3);
    expect(damageTerms(damaged).map((term) => term.value)).toEqual([2, 1, 3]);
    const legless = { ...testMech(), locations: { ...testMech().locations, RL: { armor: 0, structure: 0 } } };
    expect(damageTerms(legless).map((term) => term.value)).toEqual([5]);
    expect(pilotingRoll(damaged, 4, "depthOne").line).toContain("Piloting 5 - 1 + 2 (left leg hip) + 1 (right leg actuators) + 3 (gyro hit) = 10");
  });

  it("fails every roll of a shut-down 'Mech or an unconscious warrior (p. 59)", () => {
    const roll = pilotingRoll(testMech({ shutdown: true }), 4, "stand");
    expect(roll.passed).toBe(false);
    expect(roll.line).toContain("is shut down");
    expect(pilotingRoll(testMech({ unconscious: true }), 4, "stand").passed).toBe(false);
  });

  it("makes the rolls the phase left waiting, and the one for 20 points; a fall ends them (p. 60)", () => {
    const waiting = testMech({ phaseDamage: 22, pending: [{ label: "the gyro hit", modifier: 3 }] });
    for (let seed = 1; seed < 40; seed += 1) {
      const done = resolvePending(waiting, seed);
      expect(done.unit.pending).toBeUndefined();
      expect(done.unit.phaseDamage).toBeUndefined();
      expect(done.line).toContain("for the gyro hit (p. 60)");
      if (done.unit.prone === true) expect(done.line).toContain("falls");
      else expect(done.line).toContain("20 or more points of damage this phase");
    }
    const auto = resolvePending(testMech({ pending: [{ label: "the left leg destroyed", modifier: 0, fall: true, pilotModifier: 0 }] }), 5);
    expect(auto.unit.prone).toBe(true);
    expect(auto.line).toContain("falls automatically: the left leg destroyed (p. 60)");
    expect(auto.line).toContain("the warrior to ride out the fall (p. 69)");
    // A prone 'Mech has no fall to avoid (our reading).
    expect(resolvePending(testMech({ prone: true, phaseDamage: 30 }), 5).line).toBe("");
  });

  it("asks for a roll when a 'Mech with a damaged hip or gyro runs, or jumps with leg damage (p. 60)", () => {
    const hip = withHits(testMech(), "LL", 0);
    // Walking MP 4 halves to 2 with a hip hit, so a third point spent is a run.
    const ran = movePending({ ...hip, spent: 2 }, { ...hip, spent: 3 });
    expect(ran.pending).toEqual([{ label: "running with a damaged hip or gyro", modifier: 0 }]);
    const foot = withHits(testMech(), "RL", 3);
    expect(movePending(foot, { ...foot, jumped: true, spent: 1 }).pending).toEqual([{ label: "jumping with a damaged gyro, leg or actuators", modifier: 0 }]);
    expect(movePending(testMech(), { ...testMech(), spent: 6 }).pending).toBeUndefined();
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
