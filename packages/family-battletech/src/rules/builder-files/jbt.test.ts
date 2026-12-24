import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { layout, weights } from "../mech";
import { resolveAll } from "../omni";
import { jbtSave } from "./fixtures";
import { fromJbt, jbtMechs } from "./jbt-file";

const catalog = await loadCatalog();
let id = 0;
const read = (file: unknown) => {
  const [save] = jbtMechs(file) ?? [];
  if (!save) throw new Error("not a file of the program");
  return fromJbt(save, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`);
};
function mech(file: unknown) {
  const design = read(file);
  if (!("record" in design)) throw new Error(JSON.stringify(design));
  return design;
}
const items = (file: unknown) =>
  mech(file)
    .record.mounts.filter((m) => m.name !== "Heat Sink")
    .map((m) => `${m.name} ${String(m.location)} ${String(m.slot)}${m.rear ? " rear" : ""}`)
    .sort();

describe("The saves of Jeff's BattleTech Tools", () => {
  it("brings in the video-game weapons and the Enhanced LRT with its ammunition as our own items", () => {
    const parts = [
      { tag: "ppc-x", loc: "ra", slot: 4, crits: 3 },
      { tag: "coil_s", loc: "la", slot: 4, crits: 4 },
      { tag: "enhanced-lrt-10", loc: "lt", slot: 1, crits: 4 },
      { tag: "ammo-is-enhanced-lrt-standard", loc: "lt", slot: 5 },
    ];
    const ids = mech(jbtSave({ parts })).record.mounts.map((one) => one.equipmentId);
    expect(ids).toEqual(expect.arrayContaining(["ppc-x-is", "coil-s-is", "enhanced-lrt-10-is", "ammo-enhanced-lrt-10-is"]));
  });
  it("reads a design whole", () => {
    const { name, record, notes } = mech(jbtSave());
    expect(name).toBe("Test Walker TW-1");
    expect([record.name.chassis, record.name.model, record.tons, record.chassis.engine.rating, record.chassis.heatSinks.count, record.configuration]).toEqual(["Test Walker", "TW-1", 20, 100, 10, "biped"]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, CT: { front: 8, rear: 3 }, LT: { front: 7, rear: 2 }, LA: { front: 5 }, RL: { front: 8 } });
    expect(items(jbtSave())).toEqual(["LRM 5 Ammo LT 2", "LRM 5 LT 1", "Medium Laser LA 4", "Medium Laser LT 3 rear", "Medium Laser RA 4", "Medium Laser RT 2"]);
    expect(weights(record, catalog.factsOf).total).toBe(20);
    const placed = layout(record, catalog.factsOf);
    expect([placed.conflicts, placed.unplaced, placed.overflow]).toEqual([[], [], []]);
    expect(record.source).toBeUndefined();
    expect(notes).toEqual([]);
  });

  it("finds the designs in each of the program's files, and none in another's", () => {
    const save = jbtSave();
    expect(jbtMechs(save)).toHaveLength(1);
    expect(jbtMechs([save, save, { app: "other" }])).toHaveLength(2);
    expect(jbtMechs({ battleMechSaves: [save] })).toHaveLength(1);
    expect(jbtMechs({ name: "Lance", units: [save] })).toHaveLength(1);
    for (const other of [null, [], {}, "text", { app: "Salvage Rights", kind: "mech" }, { units: [{ name: "Atlas" }] }]) expect(jbtMechs(other)).toBeUndefined();
  });

  it("takes a weapon's side from the design, as the public version has one tag for both sides", () => {
    const { record } = mech(jbtSave({ tech: "clan" }));
    expect(record.mounts.filter((m) => m.name.startsWith("LRM 5")).map((m) => m.techBase)).toEqual(["clan", "clan"]);
  });

  it("reads a half ton of machine gun rounds", () => {
    const parts = [
      { tag: "machine-gun", loc: "ra", slot: 4 },
      { tag: "ammo-machine-gun", loc: "ra", slot: 5, weight: 0.5 },
    ];
    expect(items(jbtSave({ parts }))).toEqual(["Machine Gun Ammo (Half Ton) RA 5", "Machine Gun RA 4"]);
  });

  it("says what the file never placed", () => {
    const { notes } = mech({ ...jbtSave(), jumpSpeed: 5, equipment: [...(jbtSave().equipment as object[]), { uuid: "lost", tag: "ecm-suite", weight: 1.5 }] });
    expect(notes).toContain("The file gives the design a Jumping MP of 5 but places no jump jets. Add the rest in the editor.");
    expect(notes).toContain("The file does not say where the Guardian ECM Suite is, so it was left out. Add it in the editor.");
  });

  it("reads an OmniMech with every configuration", () => {
    const pod = (tag: string, name: string) => ({ name, equipment: [{ uuid: name, tag, weight: 1 }], allocation: [{ uuid: name, tag, loc: "ra", slot: 4, crits: 1 }] });
    const design = read({ ...jbtSave({ parts: [{ tag: "medium-laser", loc: "la", slot: 4 }] }), omnimech: true, engineTechBase: "is", omniConfigurations: [pod("medium-laser", "Prime"), pod("small-laser", "A")] });
    if (!("chassis" in design)) throw new Error(JSON.stringify(design));
    expect(resolveAll(design.chassis).map((r) => r.mounts.filter((m) => m.name.endsWith("Laser")).map((m) => `${m.name} ${String(m.location)}`).sort())).toEqual([
      ["Medium Laser LA", "Medium Laser RA"],
      ["Medium Laser LA", "Small Laser RA"],
    ]);
  });

  it("says when a design cannot be read, and goes on", () => {
    expect(read({ ...jbtSave(), tonnage: 0 })).toMatchObject({ name: "Test Walker TW-1", failed: expect.stringContaining("damaged") as string });
  });
});
