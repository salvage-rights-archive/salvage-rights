// The editor's pure helpers for buildings of every classification: classifications, types, levels, hexes, doors, elevators and options. Made-up buildings.
import { describe, expect, it } from "vitest";
import { building } from "../../rules/building/fixtures";
import { formatHex, hexDisc, neighbour } from "../../rules/building/layout";
import { newBuilding } from "../../rules/building/make";
import { addDoor, addElevator, mountFor, setArmorTons, setClassification, setCf, setLevels, setOption, setType, toggleHex, unspecifiedMount } from "./edit";
import { sheetLines, sheetPages } from "./BuildingSheet";
import { loadCatalog } from "../../rules/catalog";

const fresh = (classification: Parameters<typeof newBuilding>[0]["classification"], extra: Partial<Parameters<typeof newBuilding>[0]> = {}) =>
  newBuilding({ id: "t", editionId: "total-warfare", chassis: "A", model: "", techBase: "inner-sphere", classification, year: null, ...extra });
const origin = formatHex({ q: 0, r: 0 });
const east = neighbour(origin, 1) ?? "";

describe("changing the classification", () => {
  it("takes the first type of the new class and holds the CF to its band", () => {
    const b = fresh("fortress", { cf: 200 });
    setClassification(b, "gun-emplacement");
    expect(b.structure?.classification).toBe("gun-emplacement");
    expect(b.structure?.levels).toBe(1);
    expect(b.structure?.cf).toBeLessThanOrEqual(150);
  });

  it("drops options the new classification does not offer and the doors of one that has none", () => {
    const b = fresh("hangar", { cf: 30 });
    setOption(b, "tunnel", true);
    addDoor(b);
    setClassification(b, "tent");
    expect(b.structure?.options).toBeUndefined();
    expect(b.structure?.doors).toBeUndefined();
  });

  it("makes a wall a line of hexes", () => {
    const b = fresh("fortress", { hexes: 5 });
    setClassification(b, "wall");
    const [a, c] = b.structure?.hexes ?? [];
    expect(b.structure?.hexes.length).toBe(5);
    expect(a).toBe(origin);
    expect(c).not.toBeUndefined();
  });
});

describe("levels and hexes", () => {
  it("keeps items on a level that exists and drops doors above the top", () => {
    const b = fresh("standard", { levels: 4, cf: 40, type: "heavy" });
    b.mounts.push({ id: "m1", equipmentId: null, name: "x", location: origin, level: 3, special: "unspecified", size: 1 });
    addDoor(b);
    if (b.structure?.doors?.[0]) b.structure.doors[0].height = 4;
    setLevels(b, 2);
    expect(b.mounts[0]?.level).toBe(1);
    expect(b.structure?.doors?.[0]?.height).toBe(2);
  });

  it("covers a hex and uncovers it, keeping one, and moves its items to the first hex", () => {
    const b = fresh("hangar", { cf: 30 });
    toggleHex(b, east);
    expect(b.structure?.hexes).toEqual([origin, east]);
    b.mounts.push({ id: "m1", equipmentId: null, name: "x", location: east, level: 0, special: "unspecified", size: 1 });
    toggleHex(b, east);
    expect(b.structure?.hexes).toEqual([origin]);
    expect(b.mounts[0]?.location).toBe(origin);
    toggleHex(b, origin);
    expect(b.structure?.hexes).toEqual([origin]);
  });

  it("does not grow a fixed-size type past its most", () => {
    const b = fresh("gun-emplacement");
    toggleHex(b, east);
    expect(b.structure?.hexes).toEqual([origin]);
  });
});

describe("doors, elevators and options", () => {
  it("adds a door on a free side and an elevator over every level above the ground", () => {
    const b = fresh("fortress", { levels: 3, cf: 100 });
    addDoor(b);
    addElevator(b);
    expect(b.structure?.doors).toHaveLength(1);
    expect(b.structure?.elevators?.[0]).toMatchObject({ from: 0, to: 2 });
  });

  it("lets one ceiling stand and takes the other off", () => {
    const b = fresh("standard", { cf: 30 });
    setOption(b, "high-ceiling", true);
    setOption(b, "low-ceiling", true);
    expect(b.structure?.options).toEqual(["low-ceiling"]);
  });

  it("gives a subsurface building a setting", () => {
    const b = fresh("standard", { cf: 30 });
    setOption(b, "subsurface", true);
    expect(b.structure?.subsurface).toEqual({ environment: "underground", depth: 1 });
    setOption(b, "subsurface", false);
    expect(b.structure?.subsurface).toBeUndefined();
  });
});

describe("armor and type", () => {
  it("takes no armor where the classification has none", () => {
    const b = fresh("tent");
    setArmorTons(b, 5);
    expect(b.structure?.armor).toBe(0);
  });

  it("holds armor under the CF when the CF falls", () => {
    const b = fresh("fortress", { cf: 200 });
    setArmorTons(b, 10);
    const before = b.structure?.armor ?? 0;
    setCf(b, 20);
    expect(b.structure?.armor ?? 0).toBeLessThan(before);
    setType(b, "hardened");
    expect(b.structure?.type).toBe("hardened");
  });
});

describe("mounts and the sheet", () => {
  it("puts an item in the chosen hex and level, and filler by its tons", async () => {
    const b = fresh("hangar", { cf: 30, levels: 2 });
    toggleHex(b, east);
    const catalog = await loadCatalog();
    const row = catalog.all().find((r) => r.id === "medium-laser-is");
    if (!row) throw new Error("no medium laser");
    const m = mountFor(b, row, { hex: east, level: 1 });
    expect(m).toMatchObject({ location: east, level: 1 });
    expect(unspecifiedMount(b, 2.5, { hex: origin })).toMatchObject({ special: "unspecified", size: 2.5, level: 0 });
  });

  it("offers a landing deck the disc around the chosen hex and a flight deck a line of three (TO:AUE pp. 124, 130)", async () => {
    const b = fresh("fortress", { cf: 150, levels: 2 });
    if (b.structure) b.structure.hexes = hexDisc(2);
    const catalog = await loadCatalog();
    const deck = (id: string, radius?: number) => mountFor(b, catalog.byId(id)!, { hex: origin, radius });
    expect(deck("landing-deck-is", 2).span).toHaveLength(18);
    expect(deck("landing-deck-is").span).toHaveLength(6);
    expect(deck("helipad-is").span).toBeUndefined();
    expect(deck("flight-deck-is").span).toHaveLength(2);
  });

  it("merges identical items of one hex and level into one counted line, and pages a long list", async () => {
    const catalog = await loadCatalog();
    const mounts = Array.from({ length: 3 }, (_, i) => ({ id: `m${String(i)}`, equipmentId: "medium-laser-is", name: "Medium Laser", location: origin, level: 0 }));
    const b = building({ classification: "hangar", type: null, cf: 30, mounts });
    const lines = sheetLines(b, catalog);
    expect(lines).toHaveLength(1);
    expect(lines[0]?.label).toMatch(/^3 x /);
    expect(lines[0]).toMatchObject({ hex: "1", level: "1" });
    expect(sheetPages(Array.from({ length: 13 }, (_, i) => i))).toHaveLength(2);
    expect(sheetPages(Array.from({ length: 12 }, (_, i) => i))).toHaveLength(1);
  });
});
