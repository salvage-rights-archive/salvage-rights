// Scope B: making buildings of every classification, and what goes to MegaMek (four classes) and what does not.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromBuildingBlk, toBuildingBlk } from "./blk";
import { HEX, building, mount } from "./fixtures";
import { formatHex, neighbour } from "./layout";
import { maxArmorTons, newBuilding, rowOfType, typesOfClass } from "./make";
import { withDefaults } from "./normal";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const init = { id: "n1", editionId: "total-warfare", chassis: "Made Up", model: "A", techBase: "inner-sphere" as const, year: 3050 };

describe("a new building of any classification (TO:AR p. 113)", () => {
  it("has the types the table lists, and none to choose for a tent or a fence", () => {
    expect(typesOfClass("hangar")).toEqual(["light", "medium", "heavy", "hardened"]);
    expect(typesOfClass("standard")).toEqual(["light", "medium", "heavy"]);
    expect(typesOfClass("fortress")).toEqual(["medium", "heavy", "hardened"]);
    expect(typesOfClass("castle-brian")).toEqual(["heavy", "hardened"]);
    expect(typesOfClass("tent")).toEqual([]);
    expect(rowOfType("fence", null)?.cf).toEqual([1, 1]);
  });

  it("takes the highest CF of its type when none is given and holds levels and hexes to the type's size", () => {
    const hangar = newBuilding({ ...init, classification: "hangar", type: "medium", hexes: 40, levels: 40 });
    expect(hangar.structure).toMatchObject({ cf: 16, levels: 10 });
    expect(hangar.structure?.hexes).toHaveLength(14);
    const tent = newBuilding({ ...init, classification: "tent", hexes: 5, levels: 3 });
    expect(tent.structure).toMatchObject({ type: null, cf: 2, levels: 1 });
    expect(tent.structure?.hexes).toHaveLength(1);
    expect(newBuilding({ ...init, classification: "gun-emplacement", hexes: 3, levels: 2 }).structure).toMatchObject({ levels: 1, hexes: [HEX] });
  });

  it("lays a wall, fence or bridge out as a line, any other building as a compact cluster of joined hexes", () => {
    const wall = newBuilding({ ...init, classification: "wall", type: "heavy", hexes: 5, levels: 3 });
    expect(wall.structure?.hexes).toEqual(Array.from({ length: 5 }, (_, i) => formatHex({ q: i, r: 0 })));
    expect(wall.structure?.levels).toBe(3);
    const fort = newBuilding({ ...init, classification: "fortress", type: "heavy", hexes: 4, levels: 2 });
    expect(fort.structure?.hexes).toHaveLength(4);
  });

  it("limits armor to whole tons within the CF, and for a Castles Brian twice its capital CF", () => {
    expect(maxArmorTons(newBuilding({ ...init, classification: "fortress", type: "heavy", cf: 80 }))).toBe(5);
    expect(maxArmorTons(newBuilding({ ...init, classification: "castle-brian", type: "heavy", cf: 50 }))).toBe(62);
    expect(maxArmorTons(newBuilding({ ...init, classification: "hangar", type: "heavy", cf: 20 }))).toBe(0);
  });

  it("is read back from a saved copy with its doors, elevators and options kept", () => {
    const r = building({ classification: "fortress", type: "heavy", cf: 60, levels: 3, extra: { doors: [{ id: "d", hex: HEX, side: 0, height: 2 }], subsurface: { environment: "underground", depth: 2 } }, options: ["subsurface"] });
    const back = withDefaults(JSON.parse(JSON.stringify(r)));
    expect(back?.structure?.doors).toHaveLength(1);
    expect(back?.structure?.subsurface).toEqual({ environment: "underground", depth: 2 });
  });
});

describe("export for MegaMek: four classes only", () => {
  const fortress = () => {
    const h2 = neighbour(HEX, 2) ?? "";
    const h3 = neighbour(h2, 3) ?? "";
    return building({
      classification: "fortress", type: "heavy", cf: 60, levels: 2, armor: 32, hexes: [HEX, h2, h3], techBase: "inner-sphere",
      mounts: [mount("large-laser-is", { location: h2, level: 1, turret: true }), mount("medium-laser-is", { location: HEX, level: 0 }), mount(null, { special: "unspecified", size: 4, name: "Unspecified equipment", location: h3, level: 0 })],
    });
  };

  it("writes a multi-hex, multi-level fortress: a block for every level of every hex, its items where they stand, class code 2", () => {
    const file = toBuildingBlk(fortress(), catalog);
    expect(file.refused).toBeUndefined();
    expect(file.text).toContain("<building_class>\n2\n</building_class>");
    expect(file.text).toContain("<building_type>\n3\n</building_type>");
    expect(file.text).toContain("<height>\n2\n</height>");
    expect(file.text.match(/<Level \d [^>]* Equipment>/g)).toHaveLength(6);
    expect(file.text).toContain(`<coords>\n${HEX}\n${neighbour(HEX, 2) ?? ""}\n${neighbour(neighbour(HEX, 2) ?? "", 3) ?? ""}\n</coords>`);
    expect(file.warnings.some((w) => /unspecified equipment/.test(w))).toBe(true);
  });

  it("reads back what it wrote: the same hexes, levels and the items in the same hexes", () => {
    const file = toBuildingBlk(fortress(), catalog);
    let n = 0;
    const read = fromBuildingBlk(file.text, catalog, "total-warfare", "now", () => `id-${String((n += 1))}`);
    expect(read.ok).toBe(true);
    if (!read.ok) return;
    const s = read.record.structure;
    expect(s?.classification).toBe("fortress");
    expect(s?.type).toBe("heavy");
    expect(s?.hexes).toEqual(fortress().structure?.hexes);
    expect(s?.levels).toBe(2);
    const laser = read.record.mounts.find((m) => m.equipmentId === "large-laser-is");
    expect(laser).toMatchObject({ level: 1, turret: true });
    expect(laser?.location).toBe(neighbour(HEX, 2));
  });

  it("moves a building drawn away from the origin so that its first hex is the origin, its items with it", () => {
    const a = formatHex({ q: 2, r: 1 });
    const b = formatHex({ q: 3, r: 1 });
    const r = building({ classification: "standard", type: "light", cf: 10, hexes: [a, b], mounts: [mount("cargo-standard-is", { size: 2, location: b })] });
    const file = toBuildingBlk(r, catalog);
    expect(file.text).toContain("<coords>\n0.0,0.0,0.0\n1.0,-1.0,0.0\n</coords>");
    expect(file.text).toContain("<Level 0 1.0,-1.0,0.0 Equipment>");
  });

  it("writes a hangar with class code 1 and says what MegaMek cannot hold: doors, elevators, subsurface, options, automation", () => {
    const r = building({ classification: "hangar", type: "light", cf: 8, options: ["sealed"], extra: { doors: [{ id: "d", hex: HEX, side: 0, height: 1 }], elevators: [{ id: "e", hex: HEX, capacity: 5, from: 0, to: 0 }] } });
    const file = toBuildingBlk(r, catalog);
    expect(file.text).toContain("<building_class>\n1\n</building_class>");
    for (const word of [/large doors/, /industrial elevators/, /environmental sealing/]) expect(file.warnings.some((w) => word.test(w))).toBe(true);
  });

  it("writes no file for a tent, fence, wall, bridge or Castles Brian, and says why", () => {
    for (const [classification, type] of [["tent", null], ["fence", null], ["wall", "light"], ["bridge", "light"], ["castle-brian", "heavy"]] as const) {
      const file = toBuildingBlk(building({ classification, type, cf: classification === "castle-brian" ? 50 : 1 }), catalog);
      expect(file.refused).toMatch(/MegaMek has no /);
      expect(file.text).toBe("");
      expect(file.fileName).toBe("");
      expect(file.warnings[0]).toMatch(/Use Export/);
    }
  });

  it("still writes a building whose class code we do not know, as it came", () => {
    const r = building({ classification: null, type: null, cf: 10, extra: { megamekCodes: { classCode: 9, typeCode: 9 } } });
    const file = toBuildingBlk(r, catalog);
    expect(file.refused).toBeUndefined();
    expect(file.text).toContain("<building_class>\n9\n</building_class>");
  });
});
