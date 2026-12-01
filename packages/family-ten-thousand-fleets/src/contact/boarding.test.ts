import { describe, expect, it } from "vitest";
import { isContactResult } from "./contract";
import {
  BOARDING_SECONDS,
  COMPARTMENTS,
  HOLD_SECONDS,
  NO_INTENT,
  advanceBoarding,
  boardingResultOf,
  blockedByBulkhead,
  boardingRng,
  compartmentAt,
  createBoarding,
  fireInCorridor,
  inVacuum,
  type BoardingState,
} from "./boarding";

const at = (from: number, to: number): BoardingState => {
  const state = createBoarding(11);
  return {
    ...state,
    blue: { ...state.blue, x: from, z: 0 },
    red: { ...state.red, x: to, z: 0 },
  };
};

describe("the corridor", () => {
  it("has three compartments with a bulkhead between each pair", () => {
    expect(COMPARTMENTS.map((entry) => entry.id)).toEqual(["airlock", "spine", "bridge"]);
    expect(compartmentAt(6)?.id).toBe("airlock");
    expect(compartmentAt(30)?.id).toBe("spine");
    expect(compartmentAt(50)?.id).toBe("bridge");
    expect(blockedByBulkhead(6, 54)).toBe(20);
    expect(blockedByBulkhead(25, 30)).toBeUndefined();
  });

  it("refuses a shot through a closed bulkhead and says which one", () => {
    const shot = fireInCorridor(at(6, 54), "blue", boardingRng(1));

    expect(shot.fired).toBe(false);
    expect(shot.reason).toContain("bulkhead at 20");
  });

  it("resolves a burst in the same corridor with the table's attack", () => {
    let state = at(25, 30);
    const rng = boardingRng(7);
    let fired = 0;
    for (let tick = 0; tick < 200; tick += 1) {
      const shot = fireInCorridor(state, "blue", rng);
      state = shot.state;
      if (shot.fired) fired += 1;
      state = {
        ...state,
        blue: { ...state.blue, cooldown: 0 },
        red: { ...state.red, cooldown: 0 },
      };
    }

    expect(fired).toBeGreaterThan(0);
    expect(state.blue.rounds).toBeLessThan(state.blue.startRounds);
    expect(state.red.troopers).toBeLessThan(state.red.startTroopers);
  });
});

describe("zero gravity", () => {
  it("keeps drifting after the thrust stops, and stays inside the hull", () => {
    let state = createBoarding(3);
    for (let tick = 0; tick < 20; tick += 1) {
      state = advanceBoarding(state, { ...NO_INTENT, thrustX: 1 }, 0.1, boardingRng(3));
    }
    const moving = state.blue.vx;
    expect(moving).toBeGreaterThan(0);

    for (let tick = 0; tick < 400; tick += 1) {
      state = advanceBoarding(state, NO_INTENT, 0.1, boardingRng(3));
    }
    expect(state.blue.vx).toBeLessThan(moving);
    expect(state.blue.x).toBeLessThanOrEqual(59.5);
    expect(Math.abs(state.blue.z)).toBeLessThan(3);
  });
});

describe("hull breaches", () => {
  it("vents the compartment and stops everyone in it from firing", () => {
    let state = at(25, 27);
    state = { ...state, red: { ...state.red, troopers: 4 } };
    state = advanceBoarding(state, { ...NO_INTENT, breach: true }, 0.1, boardingRng(5));

    expect(state.breached).toEqual(["spine"]);
    expect(state.charges).toBe(1);
    expect(inVacuum(state, state.blue.x)).toBe(true);
    expect(fireInCorridor(state, "blue", boardingRng(5)).reason).toContain("Vacuum");

    const before = state.blue.troopers;
    for (let tick = 0; tick < 50; tick += 1) {
      state = advanceBoarding(state, NO_INTENT, 0.1, boardingRng(5));
    }
    expect(state.blue.troopers).toBeLessThan(before);
  });

  it("will not breach a compartment twice", () => {
    let state = at(25, 30);
    state = advanceBoarding(state, { ...NO_INTENT, breach: true }, 0.1, boardingRng(5));
    const charges = state.charges;
    state = advanceBoarding(state, { ...NO_INTENT, breach: true }, 0.1, boardingRng(5));

    expect(state.charges).toBe(charges);
    expect(state.breached).toHaveLength(1);
  });
});

describe("the boarding action", () => {
  it("ends on the clock with nobody holding the bridge", () => {
    // Empty bins on both sides, so the clock is what decides it.
    const base = createBoarding(9);
    let state: BoardingState = {
      ...base,
      blue: { ...base.blue, rounds: 0 },
      red: { ...base.red, rounds: 0 },
    };
    const rng = boardingRng(9);
    for (let tick = 0; tick < 2600 && !state.over; tick += 1) {
      state = advanceBoarding(state, NO_INTENT, 0.1, rng);
    }

    expect(state.over).toBe(true);
    expect(state.seconds).toBeGreaterThanOrEqual(BOARDING_SECONDS);
    expect(state.winner).toBe("draw");
  });

  it("hands blue the ship when the bridge is clear and held", () => {
    // Blue is on the bridge, the hull watch is still alive but back in the airlock: the hold has to run its clock.
    let state = at(45, 5);
    const rng = boardingRng(2);
    for (let tick = 0; tick < 400 && !state.over; tick += 1) {
      state = advanceBoarding(state, NO_INTENT, 0.1, rng);
    }

    expect(state.over).toBe(true);
    expect(state.winner).toBe("blue");
    expect(state.heldSeconds).toBeGreaterThanOrEqual(HOLD_SECONDS);
  });

  it("emits the hand-off object the table already accepts", () => {
    let state = at(25, 30);
    const rng = boardingRng(4);
    for (let tick = 0; tick < 60; tick += 1) {
      state = advanceBoarding(state, { ...NO_INTENT, fire: true }, 0.1, rng);
    }
    const result = boardingResultOf(state, { battleId: "battle-9", hex: "D4" });

    expect(isContactResult(result)).toBe(true);
    expect(result.battleId).toBe("battle-9");
    expect(result.seed).toBe(state.seed);
    expect(result.casualties.map((casualty) => casualty.unitId)).toContain("marine-squad");
    expect(result.objectives[0]?.id).toBe("bridge");
  });
});
