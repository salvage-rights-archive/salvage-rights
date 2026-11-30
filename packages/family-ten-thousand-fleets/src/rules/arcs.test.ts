import { describe, expect, it } from "vitest";
import {
  arcsFor,
  defenceOf,
  GROUND_ARCS,
  SPACE_ARCS,
  totalRating,
} from "./arcs";
import { resolveAttack } from "./combat";
import { buildUnit } from "./construction";
import { SAMPLE_UNITS } from "./data";

const ship = buildUnit({
  id: "test-ship",
  name: "Test Ship",
  class: "spacecraft",
  mass: 100000,
  thrust: 2,
  armourTypeId: "warship",
  armour: { fore: 16, aft: 8, port: 10, starboard: 10, dorsal: 6, ventral: 6 },
  arcs: SPACE_ARCS,
  weapons: [{ weaponId: "naval-laser", count: 1 }],
  crew: 800,
});

describe("arcs", () => {
  it("defaults every record to the simplified three facings", () => {
    const tyro = SAMPLE_UNITS[0];
    if (!tyro) throw new Error("Missing sample");
    expect(arcsFor(tyro)).toEqual(GROUND_ARCS);
    expect(defenceOf(tyro, "fore")).toBeUndefined();
  });

  it("carries a warship's six arcs and sums all of them", () => {
    expect(arcsFor(ship)).toEqual(SPACE_ARCS);
    expect(totalRating(ship)).toBe(56);
    expect(defenceOf(ship, "dorsal")?.rating).toBe(6);
    expect(defenceOf(ship, "front")).toBeUndefined();
  });

  it("refuses a shot at an arc the record does not carry", () => {
    expect(
      resolveAttack({
        weaponId: "naval-laser",
        attackerGunnery: 4,
        distanceKm: 1000,
        environment: "space",
        target: ship,
        facing: "front",
      }),
    ).toBeUndefined();
  });

  it("resolves a shot at a full space arc", () => {
    const result = resolveAttack({
      weaponId: "naval-laser",
      attackerGunnery: 10,
      distanceKm: 1000,
      environment: "space",
      target: ship,
      facing: "dorsal",
      // A fixed high roll: the test is about the arc, not the 1-in-36 natural 2.
      rng: () => 0.99,
    });
    expect(result?.penetrated).toBe(true);
  });
});
