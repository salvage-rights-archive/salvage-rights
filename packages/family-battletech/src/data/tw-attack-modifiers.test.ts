import { describe, expect, it } from "vitest";
import { TW_ATTACKER_MOVEMENT, TW_ATTACK_PAGE, TW_TARGET_STATE, TW_TERRAIN_MODIFIER, targetMovementModifier } from "./tw-attack-modifiers";

describe("the Total Warfare Attack Modifiers Table (p. 117)", () => {
  it("gives the attacker's movement as the page prints it", () => {
    expect(TW_ATTACK_PAGE).toBe(117);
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
});
