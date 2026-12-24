// MechFactory's files, read from a made-up design in the program's own layout.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { MechRecord } from "../mech";
import { mechFactoryFile } from "./fixtures";
import { builderKind, fromBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const open = (data: Uint8Array, name = "Test Walker TW-1.50") => {
  const made = fromBuilderFile(data, catalog, "total-warfare", "2026-12-24T00:00:00.000Z", () => `id-${String(++id)}`, undefined, name);
  if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
  return made;
};
const at = (record: MechRecord, name: string) => record.mounts.filter((m) => m.name === name).map((m) => [m.location, m.slot]);
const [LT, CT, RT, LA, RA] = [1, 2, 3, 4, 5] as const;

describe("a MechFactory file", () => {
  it("is told by its size and its tables", () => {
    expect(builderKind(mechFactoryFile())).toBe("mechfactory");
    expect(builderKind(mechFactoryFile().slice(0, -2))).toBeUndefined();
    expect(builderKind(new Uint8Array(1244))).toBeUndefined();
  });

  it("opens with its armor and every item in its own slot, named by the file", () => {
    const gun = Array.from({ length: 10 }, () => [1, 2, 4, 1, 0]);
    const { record, notes } = open(mechFactoryFile({ slots: { [RT]: [...gun, [1, 3, 4, 2, 0]], [CT]: [[1, 1, 4, 3, 1]], [LA]: [[1, 7, 1, 0, 0]], [RA]: [[0, 0, 0, 0, 0], [1, 1, 4, 4, 0]], [LT]: [[1, 3, 6, 5, 0]] } }));
    expect([record.name.chassis, record.name.model, record.tons, record.techBase]).toEqual(["Test Walker", "TW-1", 50, "inner-sphere"]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, LT: { front: 17, rear: 6 }, CT: { front: 17, rear: 6 }, LA: { front: 15 }, RL: { front: 22 } });
    expect([at(record, "Autocannon/20"), at(record, "Autocannon/20 Ammo"), at(record, "Medium Laser")]).toEqual([[["RT", 0]], [["RT", 10]], expect.arrayContaining([["CT", 10], ["RA", 5]])]);
    expect(record.mounts.find((m) => m.name === "Medium Laser" && m.location === "CT")?.rear).toBe(true);
    expect(at(record, "Machine Gun Ammo (Half Ton)")).toHaveLength(1);
    expect(notes[0]).toContain("We read this from a file of MechFactory.");
  });

  it("reads the Clans' lists, a launcher's Artemis slot and a configuration's name", () => {
    const { record } = open(mechFactoryFile({ tech: 2, slots: { [LT]: [[2, 4, 2, 1, 0], [2, 4, 2, 1, 8]] } }), "Test Cat B (Other Name).50");
    const mounts = record.mounts.map((m) => m.equipmentId);
    expect(record.name).toEqual({ chassis: "Test Cat (Other Name)", model: "B" });
    expect(mounts).toEqual(expect.arrayContaining(["lrm-10-clan", "artemis-iv-clan"]));
  });

  it("says so when the file's name is no help, and names an item it does not know by its number", () => {
    const { notes } = open(mechFactoryFile({ slots: { [LT]: [[1, 5, 24, 1, 0]] } }), "");
    expect(notes).toContain("The design's name is only in the name of its file. Type it in the editor.");
    expect(notes).toContain("The file holds an item we could not identify, number 24 of class 5. Choose the right item in the editor.");
  });
});
