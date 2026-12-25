import { describe, expect, it } from "vitest";
import { endTurn, initiativeLine, readTurn, rollInitiative, startTurn, turnLabel } from "./turn";

const names = ["Red", "Blue"] as const;

describe("the turn", () => {
  it("starts at turn one with Red to act, and no initiative rolled", () => {
    expect(startTurn(5)).toEqual({ turn: 1, active: 0, seed: 5, initiative: null });
    expect(turnLabel(startTurn(5), names)).toBe("Red's turn, turn 1.");
    expect(initiativeLine(startTurn(5), names)).toBe("Initiative has not been rolled this turn.");
  });

  it("rolls two dice for each side, and the higher total acts", () => {
    const rolled = rollInitiative(startTurn(5));
    expect(rolled.initiative?.red).toBeGreaterThanOrEqual(2);
    expect(rolled.initiative?.red).toBeLessThanOrEqual(12);
    expect(rolled.initiative?.blue).toBeGreaterThanOrEqual(2);
    expect(rolled.initiative?.blue).toBeLessThanOrEqual(12);
    const { red, blue } = rolled.initiative ?? { red: 0, blue: 0 };
    expect(rolled.active).toBe(red > blue ? 0 : blue > red ? 1 : 0);
    expect(initiativeLine(rolled, names)).toContain(`Red rolled ${String(red)}, Blue rolled ${String(blue)}.`);
  });

  it("rolls the same dice from the same seed, and different dice from the next seed", () => {
    const first = rollInitiative(startTurn(9));
    expect(rollInitiative(startTurn(9)).initiative).toEqual(first.initiative);
    expect(first.seed).not.toBe(9);
  });

  it("passes to the other side on the end of the turn, and rolls the initiative again", () => {
    const rolled = rollInitiative(startTurn(5));
    const next = endTurn(rolled);
    expect(next.turn).toBe(2);
    expect(next.active).toBe(rolled.active === 0 ? 1 : 0);
    expect(next.initiative).toBeNull();
    expect(turnLabel(next, names)).toBe(`${names[next.active]}'s turn, turn 2.`);
  });

  it("reads a turn kept beside a board, and starts again when it cannot be read", () => {
    const kept = { turn: 4, active: 1, seed: 21, initiative: { red: 9, blue: 4 } };
    expect(readTurn(kept)).toEqual(kept);
    const air = { made: [1, 0], calls: [null, 90], wings: [{ side: 0, id: "a", bombs: 2, due: 9 }] };
    expect(readTurn({ ...kept, air })).toEqual({ ...kept, air });
    expect(readTurn({ ...kept, air: { made: "x", wings: [{ side: 3 }, null] } }).air).toEqual({ made: [0, 0], calls: [null, null], wings: [] });
    expect(readTurn(undefined).turn).toBe(1);
    expect(readTurn({ turn: 0, active: 0, seed: 1 }).turn).toBe(1);
    expect(readTurn({ turn: 2, active: 5, seed: 1 }).turn).toBe(1);
    expect(readTurn({ turn: 2, active: 1, seed: 1 }).initiative).toBeNull();
  });
});
