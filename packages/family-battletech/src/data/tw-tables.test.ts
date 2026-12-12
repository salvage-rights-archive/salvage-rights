import { describe, expect, it } from "vitest";
import { TW_CLUSTER_PAGE, TW_CLUSTER_SIZES, TW_HIT_LOCATION_PAGE, clusterHits, hitLocation } from "./tw-tables";

describe("the Cluster Hits Table (p. 113)", () => {
  it("is read from its own page, and only for the rack sizes the board carries", () => {
    expect(TW_CLUSTER_PAGE).toBe(113);
    expect(TW_CLUSTER_SIZES).toEqual([2, 4, 5, 6, 8, 10, 15, 20, 30, 40]);
  });

  it("gives the shots that hit for each roll and rack size", () => {
    // The page's own rows: 2D6 2 and 12 for a rack of 2, 4, 6, 10 and 20.
    expect([2, 4, 6, 10, 20].map((rack) => clusterHits(2, rack))).toEqual([1, 1, 2, 3, 6]);
    expect([2, 4, 6, 10, 20].map((rack) => clusterHits(12, rack))).toEqual([2, 4, 6, 10, 20]);
    // A roll of 7 for the same racks, and the largest racks on a roll of 11.
    expect([2, 4, 6, 10, 20].map((rack) => clusterHits(7, rack))).toEqual([1, 3, 4, 7, 12]);
    expect([20, 30, 40].map((rack) => clusterHits(11, rack))).toEqual([20, 30, 40]);
    // Rows 2 to 6, read again on the page, for the ten entered rack sizes.
    expect([2, 3, 4, 5, 6].map((roll) => [2, 4, 5, 6, 8, 10, 15, 20, 30, 40].map((rack) => clusterHits(roll, rack)))).toEqual([
      [1, 1, 1, 2, 3, 3, 5, 6, 10, 12],
      [1, 2, 2, 2, 3, 3, 5, 6, 10, 12],
      [1, 2, 3, 3, 4, 4, 6, 8, 12, 18],
      [1, 2, 3, 4, 5, 7, 9, 12, 18, 24],
      [1, 2, 3, 4, 5, 7, 9, 12, 18, 24],
    ]);
    // Rows 9 and 10, read again on the page: 20 tubes on a roll of 10 hit 16, not 17.
    expect([2, 4, 5, 6, 8, 10, 15, 20, 30, 40].map((rack) => clusterHits(9, rack))).toEqual([2, 3, 4, 5, 6, 8, 12, 16, 24, 32]);
    expect([2, 4, 5, 6, 8, 10, 15, 20, 30, 40].map((rack) => clusterHits(10, rack))).toEqual([2, 3, 4, 5, 6, 8, 12, 16, 24, 32]);
  });

  it("refuses a rack size it has no column for", () => {
    expect(clusterHits(7, 3)).toBeNull();
    expect(clusterHits(7, 12)).toBeNull();
    expect(clusterHits(7, 7)).toBeNull();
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
