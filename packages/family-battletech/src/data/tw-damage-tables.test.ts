import { describe, expect, it } from "vitest";
import {
  TW_GROUND_VEHICLE_CRITICALS,
  TW_GROUND_VEHICLE_HITS,
  TW_VTOL_HITS,
  ammoExplosionAvoid,
  burstDice,
  consciousnessNumber,
  determiningCriticals,
  engineHeat,
  heatMovementLoss,
  motiveEffect,
  motiveModifier,
  shutdownAvoid,
  troopersHit,
} from "./tw-damage-tables";

describe("the Determining Critical Hits Table (p. 124)", () => {
  it("gives none to 7, one at 8-9, two at 10-11, and a limb off or three in a torso at 12", () => {
    expect(determiningCriticals(7, false)).toEqual({ count: 0, blownOff: false });
    expect(determiningCriticals(8, false)).toEqual({ count: 1, blownOff: false });
    expect(determiningCriticals(11, true)).toEqual({ count: 2, blownOff: false });
    expect(determiningCriticals(12, false)).toEqual({ count: 0, blownOff: true });
    expect(determiningCriticals(12, true)).toEqual({ count: 3, blownOff: false });
  });
});

describe("the Consciousness Table (p. 41)", () => {
  it("needs 3, 5, 7, 10 and 11 after 1 to 5 points, and the sixth kills", () => {
    expect([1, 2, 3, 4, 5].map(consciousnessNumber)).toEqual([3, 5, 7, 10, 11]);
    expect(consciousnessNumber(6)).toBeNull();
  });
});

describe("the heat scale (pp. 159-160)", () => {
  it("takes Walking MP at 5, 10, 15, 20 and 25, not adding up", () => {
    expect([4, 5, 9, 10, 15, 20, 24, 25, 30].map(heatMovementLoss)).toEqual([0, 1, 1, 2, 3, 4, 4, 5, 5]);
  });

  it("shuts down at 14, 18, 22 and 26 unless the roll makes 4, 6, 8 or 10, and always at 30", () => {
    expect(shutdownAvoid(13)).toBeNull();
    expect([14, 18, 22, 26].map(shutdownAvoid)).toEqual([4, 6, 8, 10]);
    expect(shutdownAvoid(30)).toBe(Number.POSITIVE_INFINITY);
  });

  it("risks an ammunition explosion at 19, 23 and 28", () => {
    expect(ammoExplosionAvoid(18)).toBeNull();
    expect([19, 23, 28].map(ammoExplosionAvoid)).toEqual([4, 6, 8]);
  });

  it("adds 5 heat for one engine hit and 10 for two (p. 159)", () => {
    expect([0, 1, 2].map(engineHeat)).toEqual([0, 5, 10]);
  });
});

describe("the Combat Vehicle tables (pp. 193-196)", () => {
  it("reads the ground hit table by column: 2 a critical chance, 12 a turret critical", () => {
    expect(TW_GROUND_VEHICLE_HITS.front[0]).toEqual({ location: "front", critical: true });
    expect(TW_GROUND_VEHICLE_HITS.side[6]).toEqual({ location: "side", critical: true });
    expect(TW_GROUND_VEHICLE_HITS.rear[10]).toEqual({ location: "turret", critical: true });
    expect(TW_VTOL_HITS.front[1]).toEqual({ location: "rotor", motive: true });
  });

  it("rolls motive damage with +1 from the rear, +2 from a side, by motive type", () => {
    expect([5, 6, 8, 10, 12].map(motiveEffect)).toEqual(["none", "minor", "moderate", "heavy", "major"]);
    expect(motiveModifier("front", "tracked")).toBe(0);
    expect(motiveModifier("rear", "wheeled")).toBe(3);
    expect(motiveModifier("side", "hover")).toBe(5);
  });

  it("prints the critical hits columns from 6 to 12", () => {
    expect(TW_GROUND_VEHICLE_CRITICALS.front[0]).toBe("Driver Hit");
    expect(TW_GROUND_VEHICLE_CRITICALS.turret[6]).toBe("Turret Blown Off");
  });
});

describe("damage against conventional infantry (pp. 216-217)", () => {
  it("turns a weapon's damage into troopers by its type, rounding up, the worst type counting", () => {
    expect(troopersHit(5, ["DE"])).toBe(1);
    expect(troopersHit(20, ["DB"])).toBe(2);
    expect(troopersHit(20, ["DB", "C"])).toBe(3);
    expect(troopersHit(10, ["P"])).toBe(3);
    expect(troopersHit(20, ["M", "C"])).toBe(4);
    expect(troopersHit(5, ["AI"])).toBeNull();
  });

  it("rolls dice for burst fire (p. 217)", () => {
    expect(burstDice("Machine Gun")).toBe(2);
    expect(burstDice("Light Machine Gun")).toBe(1);
    expect(burstDice("Flamer")).toBe(4);
    expect(burstDice("Medium Laser")).toBeNull();
  });
});
