import { describe, expect, it } from "vitest";
import {
  TERRAIN,
  emptyMap,
  hexAt,
  hexIndex,
  inBounds,
  neighbours,
  parseMapFile,
  setHex,
  terrainAt,
  toMapFileJson,
  validateMap,
  type MapFile,
} from "./format";
import { SAMPLE_MAPS, haldenCrossing, ridgeLine } from "./sample-maps";

/** A small map with a building and two zones, for the checks that need something to be wrong about. */
const small = (): MapFile => {
  const map = setHex(emptyMap("Test field", 4, 3), 2, 2, { terrain: "building", elevation: 1 });
  return {
    ...map,
    deploy: [
      { name: "Red", hexes: [{ column: 1, row: 1 }, { column: 1, row: 2 }] },
      { name: "Blue", hexes: [{ column: 4, row: 3 }] },
    ],
  };
};

describe("a new map", () => {
  it("is open ground of the size asked for, and has nothing outside it", () => {
    const map = emptyMap("Nowhere", 5, 4);
    expect(map.hexes).toHaveLength(20);
    for (let row = 1; row <= 4; row += 1) {
      for (let column = 1; column <= 5; column += 1) {
        expect(inBounds(map, column, row)).toBe(true);
        expect(hexAt(map, column, row)?.terrain).toBe("clear");
      }
    }
    expect(inBounds(map, 0, 1)).toBe(false);
    expect(inBounds(map, 6, 1)).toBe(false);
    expect(hexAt(map, 6, 1)).toBeNull();
    expect(terrainAt(map, 6, 1)).toBeNull();
    expect(validateMap(map)).toEqual([]);
  });

  it("counts hexes from column 1, row 1, row by row", () => {
    const map = emptyMap("Order", 6, 4);
    expect(hexIndex(map, 1, 1)).toBe(0);
    expect(hexIndex(map, 6, 1)).toBe(5);
    expect(hexIndex(map, 1, 2)).toBe(6);
    expect(hexIndex(map, 3, 4)).toBe(20);
  });
});

describe("changing a hex", () => {
  it("gives a new map and leaves the one it was given alone", () => {
    const before = emptyMap("Ground", 4, 3);
    const after = setHex(before, 3, 2, { terrain: "woods", elevation: 2 });
    expect(hexAt(before, 3, 2)?.terrain).toBe("clear");
    expect(hexAt(after, 3, 2)).toEqual({ terrain: "woods", elevation: 2 });
    expect(after).not.toBe(before);
    expect(after.hexes).toHaveLength(before.hexes.length);
  });

  it("keeps a note and changes only what the patch names", () => {
    const noted = setHex(emptyMap("Wreck", 3, 3), 2, 2, { note: "Mech wreck" });
    const raised = setHex(noted, 2, 2, { elevation: 1 });
    expect(hexAt(raised, 2, 2)).toEqual({ terrain: "clear", elevation: 1, note: "Mech wreck" });
  });

  it("offers six neighbours to a hex in the middle, fewer at a corner, and the same on both sides", () => {
    const map = emptyMap("Neighbours", 5, 5);
    expect(neighbours(map, 3, 3)).toHaveLength(6);
    expect(neighbours(map, 1, 1).length).toBeLessThan(4);
    expect(neighbours(map, 3, 3)).toContainEqual({ column: 2, row: 3 });
    for (const place of neighbours(map, 3, 3)) {
      expect(neighbours(map, place.column, place.row)).toContainEqual({ column: 3, row: 3 });
    }
    expect(neighbours(map, 9, 9)).toEqual([]);
  });
});

describe("what is wrong with a map", () => {
  it("names a deployment hex that is off the map", () => {
    const map = small();
    const wrong: MapFile = { ...map, deploy: [map.deploy[0], { name: "Blue", hexes: [{ column: 9, row: 2 }] }] };
    expect(validateMap(wrong).join(" ")).toMatch(/Blue puts a hex at column 9, row 2, which is off the map/);
  });

  it("names a deployment hex a 'Mech cannot enter", () => {
    const map = small();
    const wrong: MapFile = { ...map, deploy: [map.deploy[0], { name: "Blue", hexes: [{ column: 2, row: 2 }] }] };
    expect(validateMap(wrong).join(" ")).toMatch(/Blue puts a hex on building at column 2, row 2/);
    expect(TERRAIN.building.impassable).toBe(true);
  });

  it("names two zones that share a hex, and a list of hexes that does not fit the size", () => {
    const map = small();
    const shared: MapFile = { ...map, deploy: [map.deploy[0], { name: "Blue", hexes: [{ column: 1, row: 1 }] }] };
    expect(validateMap(shared).join(" ")).toMatch(/both use column 1, row 1/);
    const short: MapFile = { ...map, hexes: map.hexes.slice(0, 5) };
    expect(validateMap(short).join(" ")).toMatch(/holds 5 hexes, but 4 by 3 needs 12/);
  });
});

describe("reading a map file", () => {
  it("refuses junk with one sentence that says what is wrong", () => {
    expect(() => parseMapFile("a map")).toThrow(/cannot be read: it is not an object/);
    expect(() => parseMapFile({ columns: 2, rows: 2, hexes: [], deploy: [] })).toThrow(/it has no name/);
    expect(() => parseMapFile({ name: "Bad", columns: 2, rows: 2, hexes: ["clear", "clear", "clear"], deploy: [] })).toThrow(/holds 3 hexes, but 2 by 2 needs 4/);
    expect(() =>
      parseMapFile({ name: "Bad", columns: 2, rows: 1, hexes: ["clear", "lava"], deploy: [{ name: "Red", hexes: [] }, { name: "Blue", hexes: [] }] }),
    ).toThrow(/ground this map does not know: lava/);
    expect(() =>
      parseMapFile({ name: "Bad", columns: 2, rows: 1, hexes: ["clear:12", "clear"], deploy: [{ name: "Red", hexes: [] }, { name: "Blue", hexes: [] }] }),
    ).toThrow(/elevation is not a whole number from 0 to 10/);
  });

  it("reads the two sample maps, which are clean", () => {
    const halden = parseMapFile(toMapFileJson(haldenCrossing()));
    expect(halden.name).toBe("Crossing at Halden");
    expect(halden.columns).toBe(12);
    expect(halden.hexes).toHaveLength(108);
    expect(hexAt(halden, 6, 5)?.terrain).toBe("bridge");
    expect(halden.deploy[0].hexes.length).toBeGreaterThan(0);
    expect(halden.deploy[1].hexes.length).toBeGreaterThan(0);
    expect(validateMap(ridgeLine())).toEqual([]);
    expect(ridgeLine().notes).not.toBe("");
  });

  it("reads back what it wrote, notes included", () => {
    const marked = setHex(haldenCrossing(), 2, 2, { note: "Objective" });
    const read = parseMapFile(toMapFileJson(marked));
    expect(hexAt(read, 2, 2)?.note).toBe("Objective");
    expect(read.deploy).toEqual(marked.deploy);
    expect(read.hexes.map((hex) => hex.terrain)).toEqual(marked.hexes.map((hex) => hex.terrain));
  });
});

describe("the maps the app offers", () => {
  it("are each sound: a name of their own, two zones with room to deploy, and a note", () => {
    expect(SAMPLE_MAPS.length).toBeGreaterThanOrEqual(11);
    const names = SAMPLE_MAPS.map((map) => map.name);
    expect(new Set(names).size).toBe(names.length);
    for (const map of SAMPLE_MAPS) {
      expect(validateMap(map)).toEqual([]);
      expect(map.notes.trim()).not.toBe("");
      expect(map.deploy[0].hexes.length).toBeGreaterThanOrEqual(4);
      expect(map.deploy[1].hexes.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("writes each one out as a file and reads it back whole", () => {
    for (const map of SAMPLE_MAPS) {
      const read = parseMapFile(toMapFileJson(map));
      expect(read.name).toBe(map.name);
      expect(read.hexes).toHaveLength(map.hexes.length);
      expect(read.deploy).toEqual(map.deploy);
    }
  });
});

describe("the ground", () => {
  it("keeps water and buildings out of a 'Mech's reach, and gives woods cover", () => {
    expect(TERRAIN.water.impassable).toBe(true);
    expect(TERRAIN.building.impassable).toBe(true);
    expect(TERRAIN["depth-1"].impassable).toBe(false);
    expect(TERRAIN.woods.cover).toBe(1);
    expect(TERRAIN.woods.cost).toBeGreaterThan(TERRAIN.clear.cost);
    // Fifteen temperate kinds and five for airless rock, a city, a sea floor, a canyon wall and a cave.
    expect(Object.keys(TERRAIN)).toHaveLength(20);
    expect(TERRAIN.cliff.impassable).toBe(true);
    expect(TERRAIN.cave.cover).toBe(2);
  });
});
