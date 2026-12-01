import { describe, expect, it } from "vitest";
import type { TerrainId } from "../data/terrain";
import {
  hexLine,
  headingFromStep,
  lineOfSight,
  presentArc,
  proposedArc,
  sightCover,
  type SightMap,
} from "./los";
import { hexKey, type Hex } from "./hex";

const mapOf = (
  terrain: Readonly<Record<string, TerrainId>>,
): SightMap => {
  const blocking: ReadonlySet<TerrainId> = new Set<TerrainId>([
    "urban",
    "industrial",
    "hilly",
    "woody",
    "mountainous",
    "asteroid-field",
    "nebula",
    "planet-ring",
  ]);
  const cover: Readonly<Record<TerrainId, number>> = {
    urban: 2,
    rural: 1,
    countryside: 0,
    industrial: 2,
    hilly: 1,
    woody: 2,
    mountainous: 2,
    "shallow-water": 0,
    "deep-water": 0,
    "open-space": 0,
    "debris-field": 1,
    "asteroid-field": 2,
    nebula: 2,
    "planet-ring": 1,
    "gravity-well": 0,
  };
  return {
    blocks: (hex) => {
      const found = terrain[hexKey(hex)];
      return found === undefined ? false : blocking.has(found);
    },
    cover: (hex) => {
      const found = terrain[hexKey(hex)];
      return found === undefined ? 0 : cover[found];
    },
  };
};

describe("hex line", () => {
  it("walks the straight line between two hexes", () => {
    expect(hexLine({ col: 0, row: 0 }, { col: 3, row: 0 }).map(hexKey)).toEqual([
      "0,0",
      "1,0",
      "2,0",
      "3,0",
    ]);
  });

  it("includes both ends and never repeats a hex", () => {
    const line = hexLine({ col: 2, row: 3 }, { col: 2, row: 3 });
    expect(line).toHaveLength(1);
    const long = hexLine({ col: 0, row: 0 }, { col: 5, row: 4 });
    const keys = long.map(hexKey);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys[0]).toBe("0,0");
    expect(keys[keys.length - 1]).toBe("5,4");
  });
});

describe("line of sight", () => {
  it("is clear across open ground", () => {
    const sight = lineOfSight(
      { col: 0, row: 0 },
      { col: 3, row: 0 },
      mapOf({ "1,0": "countryside", "2,0": "rural" }),
    );
    expect(sight.clear).toBe(true);
    expect(sight.blockedBy).toBeUndefined();
  });

  it("names the first hex that blocks it", () => {
    const sight = lineOfSight(
      { col: 0, row: 0 },
      { col: 3, row: 0 },
      mapOf({ "1,0": "countryside", "2,0": "woody" }),
    );
    expect(sight.clear).toBe(false);
    expect(sight.blockedBy === undefined ? "" : hexKey(sight.blockedBy)).toBe(
      "2,0",
    );
  });

  it("lets a unit see out of the hex it stands in", () => {
    const sight = lineOfSight(
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      mapOf({ "0,0": "woody", "1,0": "countryside" }),
    );
    expect(sight.clear).toBe(true);
  });

  it("adds one point when the line crosses covered ground, capped at six", () => {
    const sight = lineOfSight(
      { col: 0, row: 0 },
      { col: 2, row: 0 },
      mapOf({ "1,0": "rural", "2,0": "rural" }),
    );
    expect(sight.targetCover).toBe(1);
    expect(sight.crossingCover).toBe(1);
    expect(sightCover(sight)).toBe(2);

    const heavy = lineOfSight(
      { col: 0, row: 0 },
      { col: 9, row: 0 },
      mapOf({
        "1,0": "rural",
        "2,0": "rural",
        "3,0": "rural",
        "4,0": "rural",
        "5,0": "rural",
        "6,0": "rural",
        "7,0": "rural",
        "8,0": "rural",
        "9,0": "woody",
      }),
    );
    expect(heavy.clear).toBe(true);
    expect(sightCover(heavy)).toBe(3);
  });
});

describe("presented arc", () => {
  const target: Hex = { col: 4, row: 3 };
  const east: Hex = { col: 6, row: 3 };
  const west: Hex = { col: 2, row: 3 };

  it("puts an attack from the nose on the front arc", () => {
    expect(presentArc(0, target, east)).toBe("front");
  });

  it("puts an attack from behind on the rear arc", () => {
    expect(presentArc(0, target, west)).toBe("rear");
  });

  it("puts a flank attack on the side arc for a ground record", () => {
    expect(presentArc(0, target, { col: 4, row: 5 })).toBe("side");
  });

  it("splits the flanks into port and starboard for a space record", () => {
    const south = presentArc(0, target, { col: 4, row: 5 }, { space: true });
    const north = presentArc(0, target, { col: 4, row: 1 }, { space: true });
    expect([south, north].sort()).toEqual(["port", "starboard"]);
  });

  it("uses the dorsal and ventral arcs when the attack comes from another band", () => {
    expect(
      presentArc(0, target, east, { space: true, altitudeDelta: 3 }),
    ).toBe("dorsal");
    expect(
      presentArc(0, target, east, { space: true, altitudeDelta: -2 }),
    ).toBe("ventral");
  });

  it("falls back to an arc the record actually carries", () => {
    expect(
      proposedArc(0, target, { col: 4, row: 5 }, ["front", "side", "rear"]),
    ).toBe("side");
    expect(
      proposedArc(0, target, east, ["front", "side", "rear"], {
        space: true,
        altitudeDelta: 3,
      }),
    ).toBe("front");
  });
});

describe("heading after a move", () => {
  it("faces the way the unit stepped", () => {
    expect(headingFromStep({ col: 1, row: 1 }, { col: 2, row: 1 })).toBe(0);
    expect(headingFromStep({ col: 4, row: 3 }, { col: 3, row: 3 })).toBe(3);
  });

  it("keeps the current heading when the step is not a move", () => {
    expect(headingFromStep({ col: 2, row: 2 }, { col: 2, row: 2 }, 4)).toBe(4);
  });
});
