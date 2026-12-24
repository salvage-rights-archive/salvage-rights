// RemLab's building files, read from made-up buildings that follow the program's own export template (./fixtures.ts).
import { describe, expect, it } from "vitest";
import { checkBuilding } from "../building/checks";
import { fromBuildingBlk, toBuildingBlk } from "../building/blk";
import { loadCatalog } from "../catalog";
import { remlabBuilding } from "./fixtures";
import { builderKind, fromBuilderFile, fromBuildingBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const newId = () => `id-${String(++id)}`;
const NOW = "2026-12-24T00:00:00.000Z";
const read = (data: Uint8Array, edition = "total-warfare") => fromBuildingBuilderFile(data, catalog, edition, NOW, newId);
function opened(o: Parameters<typeof remlabBuilding>[0] = {}, edition?: string) {
  const result = read(remlabBuilding(o), edition);
  if (!result.ok) throw new Error(result.message);
  const { record, notes } = result;
  return { record, said: notes.join(" "), items: record.mounts.map((m) => `${m.name}${m.turret ? " turret" : ""}${m.facing ? ` ${m.facing}` : ""}`) };
}

describe("RemLab's building files", () => {
  it("are read whole", () => {
    expect(builderKind(remlabBuilding())).toBe("remlab-building");
    const { record, items, said } = opened();
    expect(record).toMatchObject({ kind: "building", editionId: "total-warfare", name: { chassis: "Test Redoubt", model: "TR-1" }, techBase: "inner-sphere", year: 3060 });
    expect(record.structure).toMatchObject({ classification: "fortress", type: "heavy", cf: 90, levels: 2, armor: 48 });
    expect(record.structure?.hexes).toHaveLength(3);
    expect(items).toEqual(["Autocannon/5 turret", "Medium Laser F", "Medium Laser RR", "Medium Laser RL", "Autocannon/5 Ammo", "Heat Sink", "Heat Sink"]);
    expect(record.mounts.every((m) => m.equipmentId !== null && m.location === record.structure?.hexes[0])).toBe(true);
    expect(record.fluff).toEqual([{ tag: "overview", lines: ["Made up for a test."] }]);
    expect(said).toMatch(/file of RemLab.*first hex.*arcs.*power generator/);
    expect(said).not.toMatch(/not in our equipment|doors|basement|no fortress/i);
  });

  it("make a gun emplacement of a fortress with one hex and one level, which follows our rules and goes into a MegaMek file and back", () => {
    const { record } = opened({ cf: 30, hexes: 1, levels: 1, armor: 16, sinks: 0, items: [["Machine Gun", "Turret"], ["Ammo (MG) 200", "North"]] });
    expect(record.structure).toMatchObject({ classification: "gun-emplacement", type: "medium", cf: 30, levels: 1, armor: 16 });
    expect(checkBuilding(record, catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual([]);
    const again = fromBuildingBlk(toBuildingBlk(record, catalog).text, catalog, "total-warfare", NOW, newId);
    expect(again.ok && again.record.mounts.map((m) => [m.equipmentId, m.turret])).toEqual(record.mounts.map((m) => [m.equipmentId, m.turret]));
  });

  it.each([
    ["Building", 40, "standard", "medium", false],
    ["Hangar", 40, "hangar", "heavy", false],
    ["Bridge", 100, "bridge", "hardened", false],
    // Our rules have no standard building this strong and no fortress this weak: the file's figure stays.
    ["Building", 120, "standard", "heavy", true],
    ["Fortress", 10, "fortress", "medium", true],
  ])("know a %s of CF %i", (kind, cf, classification, type, outside) => {
    const { record, said } = opened({ kind, cf, armor: 0, items: [], sinks: 0 });
    expect(record.structure).toMatchObject({ classification, type, cf });
    expect(said.includes("Our rules have no")).toBe(outside);
    expect(said).not.toMatch(/generator|arcs/);
  });

  it("read doors, and say what they cannot place: a basement, an item we do not have, an older book", () => {
    const { record, said } = opened({ doors: "2 doors 2 levels high", basement: "1 levels deep", items: [["Mystery Ray", "West"]] }, "compendium-1990");
    expect(record.structure?.doors?.map((d) => [d.side, d.height])).toEqual([[0, 2], [1, 2]]);
    expect(record.editionId).toBe("total-warfare");
    expect(record.mounts[0]).toMatchObject({ equipmentId: null, name: "Mystery Ray", facing: "RL" });
    expect(said).toMatch(/older book.*Not in our equipment table: Mystery Ray\..*doors.*basement of 1 level,/);
  });

  it("are no 'Mech, and a damaged one says so", () => {
    expect(fromBuilderFile(remlabBuilding(), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringMatching(/of a building/) as string });
    const damaged = { ok: false, message: expect.stringContaining("damaged") as string };
    expect(read(remlabBuilding().slice(0, 500))).toMatchObject(damaged);
    expect(read(remlabBuilding({ hexes: 5000 }))).toMatchObject(damaged);
  });
});
