import { describe, expect, it } from "vitest";
import {
  TW_CLUSTER_HITS,
  TW_CLUSTER_PAGE,
  TW_CLUSTER_SIZES,
  TW_FACING_AFTER_FALL,
  TW_FACING_AFTER_FALL_PAGE,
  TW_HIT_LOCATION_PAGE,
  clusterHits,
  hitLocation,
  missileGrouping,
} from "./tw-tables";

describe("the Cluster Hits Table (p. 116)", () => {
  it("is read from its own page, with every column the page prints", () => {
    expect(TW_CLUSTER_PAGE).toBe(116);
    expect(TW_CLUSTER_SIZES).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 40]);
    for (const row of TW_CLUSTER_HITS) expect(row.hits).toHaveLength(30);
  });

  it("gives the shots that hit for each roll and rack size", () => {
    const racks = [2, 4, 5, 6, 8, 10, 15, 20, 30, 40];
    // Every row, read again on the page image, for the usual racks.
    expect([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((roll) => racks.map((rack) => clusterHits(roll, rack)))).toEqual([
      [1, 1, 1, 2, 3, 3, 5, 6, 10, 12],
      [1, 2, 2, 2, 3, 3, 5, 6, 10, 12],
      [1, 2, 2, 3, 4, 4, 6, 9, 12, 18],
      [1, 2, 3, 3, 4, 6, 9, 12, 18, 24],
      [1, 2, 3, 4, 5, 6, 9, 12, 18, 24],
      [1, 3, 3, 4, 5, 6, 9, 12, 18, 24],
      [2, 3, 3, 4, 5, 6, 9, 12, 18, 24],
      [2, 3, 4, 5, 6, 8, 12, 16, 24, 32],
      [2, 3, 4, 5, 6, 8, 12, 16, 24, 32],
      [2, 4, 5, 6, 8, 10, 15, 20, 30, 40],
      [2, 4, 5, 6, 8, 10, 15, 20, 30, 40],
    ]);
    // Columns the board did not carry before: a rack of 3, an ATM 9 and an ATM 12.
    expect([2, 7, 12].map((roll) => clusterHits(roll, 3))).toEqual([1, 2, 3]);
    expect([2, 7, 12].map((roll) => clusterHits(roll, 9))).toEqual([3, 5, 9]);
    expect([4, 8, 9].map((roll) => clusterHits(roll, 12))).toEqual([5, 8, 10]);
  });

  it("refuses a rack size the page prints no column for", () => {
    expect(clusterHits(7, 1)).toBeNull();
    expect(clusterHits(7, 31)).toBeNull();
    expect(clusterHits(7, 35)).toBeNull();
  });
});

describe("the missile groupings (pp. 303-304)", () => {
  it("groups an LRM in fives and an SRM in twos, and enters no other family", () => {
    expect(missileGrouping("LRM 20")).toBe(5);
    expect(missileGrouping("MRM 30")).toBe(5);
    expect(missileGrouping("SRM 6")).toBe(2);
    expect(missileGrouping("Streak SRM 4")).toBe(2);
    expect(missileGrouping("Narc")).toBeNull();
  });
});

describe("the Facing After Fall Table (p. 68)", () => {
  it("turns the fallen 'Mech and names the column of its damage", () => {
    expect(TW_FACING_AFTER_FALL_PAGE).toBe(68);
    expect(TW_FACING_AFTER_FALL.map((row) => [row.turn, row.column])).toEqual([
      [0, "front"],
      [1, "right"],
      [2, "right"],
      [3, "rear"],
      [-2, "left"],
      [-1, "left"],
    ]);
  });
});

describe("the 'Mech Hit Location Table (p. 119)", () => {
  it("is read from its own page", () => {
    expect(TW_HIT_LOCATION_PAGE).toBe(119);
  });

  it("gives the place of each 2D6 result in the three arcs", () => {
    expect(hitLocation(7, "front")).toBe("Center Torso");
    expect(hitLocation(7, "left")).toBe("Left Torso");
    expect(hitLocation(8, "left")).toBe("Center Torso");
    expect(hitLocation(6, "front")).toBe("Right Torso");
    expect(hitLocation(2, "front")).toBe("Center Torso [critical]");
    expect(hitLocation(12, "right")).toBe("Head");
    expect(hitLocation(13, "front")).toBeNull();
  });
});
