// A new gun emplacement, and the conversion of an old-style one.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromBuildingBlk, toBuildingBlk } from "./blk";
import { buildingTally } from "./construct";
import { checkBuilding } from "./checks";
import { convertEmplacement, emplacementBand, maxArmorTons, newEmplacement } from "./make";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const OLD = `#a made-up unit\n${[block("UUID", "00000000-0000-0000-0000-000000000009"), block("UnitType", "GunEmplacement"), block("Name", "Old Bunker"), block("Model", "(3000)"), block("year", 3000), block("type", "IS Level 2"), block("GUNS Equipment", "Medium Laser", "Medium Laser", "SRM 6", "IS Ammo SRM-6"), block("turret", 1)].join("\n\n")}\n`;

describe("a new emplacement", () => {
  it("is one hex and one level, with the CF held to its type's band (p. 113)", () => {
    const r = newEmplacement({ id: "a", editionId: "total-warfare", chassis: "X", model: "Y", techBase: "inner-sphere", type: "medium", cf: 999, year: 3050 });
    expect(r.structure).toMatchObject({ classification: "gun-emplacement", type: "medium", cf: 40, levels: 1, hexes: ["0.0,0.0,0.0"], armor: 0 });
    expect(emplacementBand("hardened")).toEqual([91, 150]);
  });
  it("writes as a building file MegaMek reads back as the same", () => {
    const r = newEmplacement({ id: "a", editionId: "total-warfare", chassis: "X", model: "Y", techBase: "clan", type: "heavy", cf: 60, year: 3060 });
    const file = toBuildingBlk(r, catalog);
    const again = fromBuildingBlk(file.text, catalog, "total-warfare", "now", () => "b");
    expect(again.ok && again.record.structure).toMatchObject({ classification: "gun-emplacement", type: "heavy", cf: 60 });
  });
});

describe("converting an old-style emplacement", () => {
  const old = () => {
    let n = 0;
    const made = fromBuildingBlk(OLD, catalog, "total-warfare", "now", () => `id-${String((n += 1))}`);
    if (!made.ok) throw new Error(made.message);
    return made.record;
  };

  it("starts as the old kind, with weapons only", () => {
    expect(old().kind).toBe("emplacement");
    expect(old().structure).toBeUndefined();
  });
  it("becomes a building of the chosen type, CF and armor, its weapons on the one hex, in a turret", () => {
    const made = convertEmplacement(old(), { type: "medium", cf: 40, armorTons: 2 });
    expect(made.kind).toBe("building");
    expect(made.structure).toMatchObject({ classification: "gun-emplacement", type: "medium", cf: 40, armor: 32 });
    expect(made.mounts.every((m) => m.location === "0.0,0.0,0.0" && m.level === 0)).toBe(true);
    expect(made.mounts.filter((m) => m.turret).length).toBe(3);
    expect(made.mounts.filter((m) => m.turret === undefined).length).toBe(1);
    expect(made.id).toBe(old().id);
    expect(made.turret).toBeUndefined();
    expect(buildingTally(made, catalog).total).toBeGreaterThan(0);
    expect(checkBuilding(made, catalog).filter((f) => f.level === "error" && f.check === "structure")).toEqual([]);
  });
  it("keeps the armor under the CF in whole tons", () => {
    const made = convertEmplacement(old(), { type: "light", cf: 15, armorTons: 5 });
    expect(made.structure?.armor).toBe(0); // 15 / 16 leaves no whole ton
    expect(maxArmorTons(made)).toBe(0);
    expect(convertEmplacement(old(), { type: "heavy", cf: 90, armorTons: 9 }).structure?.armor).toBe(80);
  });
});
