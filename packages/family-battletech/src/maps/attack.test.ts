import { describe, expect, it } from "vitest";
import { clustersFor, clustersLanded, lands, locationFor, movementFor, splitDamage, targetNumber } from "./attack";

describe("the attack roll", () => {
  it("is 8 + band + target movement + cover − Gunnery, held between 2 and 12", () => {
    // A regular pilot (Gunnery 4): short +2 gives 6; medium +3 gives 7; long +4 gives 8.
    expect(targetNumber("short", 0, 0)).toBe(6);
    expect(targetNumber("medium", 0, 1)).toBe(8);
    expect(targetNumber("long", 0, 0)).toBe(8);
    expect(targetNumber("long", 4, 2)).toBe(12);
    expect(targetNumber("short", -4, -4)).toBe(2);
  });

  it("lands on the number, fails on a natural 2 and always hits on a natural 12", () => {
    expect(lands(7, 7)).toBe(true);
    expect(lands(6, 7)).toBe(false);
    expect(lands(2, 2)).toBe(false);
    expect(lands(12, 12)).toBe(true);
  });

  it("carries the target movement modifier of the Attack Modifiers Table (p. 33)", () => {
    // The table's bands: 0 to 2 hexes none, 3-4 one, 5-6 two, 7-9 three, 10 and more four.
    expect([0, 2, 3, 4, 5, 6, 7, 9, 10, 12].map(movementFor)).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });
});

describe("the missile tables", () => {
  it("splits a short-range salvo into two clusters and a long-range one into three", () => {
    expect(clustersFor(2)).toBe(2);
    expect(clustersFor(6)).toBe(2);
    expect(clustersFor(20)).toBe(3);
  });

  it("reads how many clusters land from 2D6", () => {
    expect([2, 3, 5, 7, 9, 11, 12].map((roll) => clustersLanded(roll, 2))).toEqual([1, 1, 1, 2, 2, 2, 2]);
    expect([2, 3, 5, 7, 9, 11, 12].map((roll) => clustersLanded(roll, 3))).toEqual([1, 1, 2, 2, 3, 3, 3]);
  });

  it("splits the salvo's damage across the clusters that land, each at least one point", () => {
    expect(splitDamage(4, 2)).toEqual([2, 2]);
    expect(splitDamage(5, 2)).toEqual([3, 2]);
    expect(splitDamage(20, 3)).toEqual([7, 7, 6]);
    expect(splitDamage(3, 0)).toEqual([]);
  });
});

describe("the hit location table", () => {
  it("picks the 'Mech front-arc place of each 2D6 result", () => {
    expect([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(locationFor)).toEqual([
      "CT",
      "RT",
      "RT",
      "RA",
      "RL",
      "CT",
      "LL",
      "LA",
      "LT",
      "LT",
      "HD",
    ]);
  });
});
