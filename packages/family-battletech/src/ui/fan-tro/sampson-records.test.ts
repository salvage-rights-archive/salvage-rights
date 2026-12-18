// The units built from each design entry of the Sampson Mechanized Industries site page.
import { describe, expect, it } from "vitest";
import { SAMPSON_DESIGNS } from "../../data/archaeology-sampson";
import { sampsonUnitsOf, sampsonUnitsWithoutEntry } from "./sampson-records";

describe("the Sampson site page's entries", () => {
  it("builds at least one unit from every one of the thirty-one design entries, and every unit names its entry", () => {
    expect(SAMPSON_DESIGNS).toHaveLength(31);
    expect(SAMPSON_DESIGNS.filter((design) => sampsonUnitsOf(design.id).length === 0).map((design) => design.id)).toEqual([]);
    expect(sampsonUnitsWithoutEntry()).toEqual([]);
    expect(sampsonUnitsOf("avg").map((unit) => unit.name)).toEqual(["Avenger AVG-1", "Avenger AVG-2", "Avenger AVG-3", "Avenger AVG-4", "Avenger AVG-5"]);
    expect(sampsonUnitsOf("conqueror")).toHaveLength(3);
    expect(sampsonUnitsOf("av-ro3")).toHaveLength(2);
    expect(SAMPSON_DESIGNS.reduce((sum, design) => sum + sampsonUnitsOf(design.id).length, 0)).toBe(38);
  });
});
