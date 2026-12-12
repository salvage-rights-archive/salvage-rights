import { describe, expect, it } from "vitest";
import {
  TW_ATTACKER_MOVEMENT,
  TW_ATTACK_PAGES,
  TW_RANGE_MODIFIER,
  TW_TARGET_STATE,
  TW_TERRAIN_MODIFIER,
  heatModifier,
  minimumRangeModifier,
  targetMovementModifier,
} from "./tw-attack-modifiers";

describe("the Total Warfare Attack Modifiers Table (p. 117)", () => {
  it("gives the attacker's movement as the page prints it", () => {
    expect(TW_ATTACK_PAGES).toEqual([117, 118]);
    // Stationary none, walked +1, ran +2, jumped +3, prone +2, skidding +1.
    expect(TW_ATTACKER_MOVEMENT).toEqual({ stationary: 0, walked: 1, ran: 2, jumped: 3, prone: 2, skidding: 1 });
  });

  it("gives the terrain as the page prints it: woods per hex, heavier woods more, partial cover +1", () => {
    expect(TW_TERRAIN_MODIFIER).toEqual({ lightWoods: 1, heavyWoods: 2, partialCover: 1, depthOne: 1 });
  });

  it("gives the target's movement bands to 24 hexes and 25 and more", () => {
    expect([0, 2, 3, 4, 5, 6, 7, 9, 10, 17, 18, 24, 25, 40].map(targetMovementModifier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6]);
    // A jumped or airborne target adds one on top of its band; an immobile one is four easier.
    expect(TW_TARGET_STATE.jumpedOrAirborne).toBe(1);
    expect(TW_TARGET_STATE.immobile).toBe(-4);
  });

  it("gives the range row of p. 118: short none, medium +2, long +4, and the minimum range formula", () => {
    expect(TW_RANGE_MODIFIER).toEqual({ short: 0, medium: 2, long: 4 });
    // A minimum range of 6 at 4 hexes gives +3.
    expect(minimumRangeModifier(6, 4)).toBe(3);
  });

  it("gives the heat row of p. 118: none to 7, then +1 at 8, +2 at 13, +3 at 17, +4 at 24", () => {
    expect([0, 7, 8, 12, 13, 16, 17, 23, 24, 30].map(heatModifier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
});
