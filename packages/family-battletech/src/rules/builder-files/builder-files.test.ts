import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { layout, weights } from "../mech";
import { bmiFile, dbmFile, hmpFile, mekFile, SSW, sswFile } from "./fixtures";
import { builderKind, fromBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const read = (data: Uint8Array) => fromBuilderFile(data, catalog, "total-warfare", "2026-12-19T00:00:00.000Z", () => `id-${String(++id)}`);
function opened(data: Uint8Array) {
  const result = read(data);
  if (!result?.ok) throw new Error(result ? result.message : "not a builder's file");
  return result;
}
/** Every item with its place, in a fixed order. */
const items = (data: Uint8Array) => opened(data).record.mounts.filter((m) => m.name !== "Heat Sink").map((m) => `${m.name} ${String(m.location)} ${String(m.slot)}${m.rear ? " rear" : ""}`).sort();
const WALKER = (rear: string) => ["LRM 5 Ammo LT 2", "LRM 5 LT 1", "Medium Laser LA 4", `Medium Laser LT 3${rear}`, "Medium Laser RA 4", "Medium Laser RT 2"];

describe("The files of the old 'Mech builders", () => {
  it.each([
    ["hmp", hmpFile(), "Heavy Metal Pro", " rear"],
    ["dbm", dbmFile(), "The Drawing Board", " rear"],
    ["bmi", bmiFile(), "the .bmi/.bmc 'Mech builder", " rear"],
    ["mek", mekFile(), "the .mek 'Mech builder", ""],
    ["ssw", sswFile(), "Solaris Skunk Werks", " rear"],
  ] as const)("reads a .%s file whole", (kind, data, tool, rear) => {
    expect(builderKind(data)).toBe(kind);
    const { record, notes } = opened(data);
    expect(`${record.name.chassis} ${record.name.model}`.trim()).toBe("Test Walker TW-1");
    expect([record.tons, record.chassis.engine.rating, record.chassis.heatSinks.count, record.configuration]).toEqual([20, 100, 10, "biped"]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, CT: { front: 8, rear: 3 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 5 }, RA: { front: 5 }, LL: { front: 8 }, RL: { front: 8 } });
    expect(items(data)).toEqual(WALKER(rear));
    expect(weights(record, catalog.factsOf).total).toBe(20);
    const placed = layout(record, catalog.factsOf);
    expect([placed.conflicts, placed.unplaced, placed.overflow]).toEqual([[], [], []]);
    expect(notes[0]).toContain(`a file of ${tool}`);
    // It did not come from mordel.net, so nothing credits that site.
    expect(record.source).toBeUndefined();
    expect(notes.join(" ")).not.toMatch(/mordel/i);
  });

  it("keeps an item it cannot identify in its slot, under its number, and says so once", () => {
    const { record, notes } = opened(mekFile(499));
    expect(record.mounts.filter((m) => m.name === "Unknown item 499").map((m) => m.location).sort()).toEqual(["LA", "LT", "RA", "RT"]);
    expect(notes.filter((n) => n.includes("499"))).toHaveLength(1);
  });

  it("reads an OmniMech's first configuration as pods and names the ones it leaves out", () => {
    const { record, fixedIds, notes } = opened(bmiFile(true));
    const pods = record.mounts.filter((m) => !(fixedIds ?? []).includes(m.id)).map((m) => m.name);
    expect(pods.sort()).toEqual(["LRM 5", "LRM 5 Ammo", "Medium Laser", "Medium Laser", "Medium Laser", "Medium Laser"]);
    expect(record.chassis.heatSinks.count).toBe(10);
    expect(notes.some((n) => n.includes("configurations"))).toBe(false);
  });

  it("takes the first of an .ssw file's configurations", () => {
    const loadout = (name: string, item: string) => `<loadout name="${name}"><equipment><name>${item}</name><location index="6">RA</location></equipment></loadout>`;
    const omni = SSW.replace('omnimech="FALSE"', 'omnimech="TRUE"').replace("<fluff>", `${loadout("Prime", "(IS) Flamer")}${loadout("A", "(IS) Small Laser")}<fluff>`);
    const { record, fixedIds, notes } = opened(sswFile(omni));
    expect(record.mounts.filter((m) => !(fixedIds ?? []).includes(m.id)).map((m) => m.name)).toEqual(["Flamer"]);
    expect(notes.join(" ")).toContain("We read the first, Prime; A is not read.");
  });

  it("says a vehicle or aerospace file cannot be read yet, and a cut file is damaged", () => {
    expect(read(new TextEncoder().encode("V2.00\x01 the rest of it"))).toEqual({ ok: false, message: "This is a Heavy Metal Vehicle file (.hmv). We cannot read those yet. Nothing was imported." });
    expect(read(new TextEncoder().encode("V1.00\x01 the rest of it"))).toMatchObject({ ok: false, message: expect.stringContaining("Heavy Metal Aero") as string });
    for (const whole of [hmpFile(), dbmFile(), bmiFile()]) expect(read(whole.slice(0, 200))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });

  it("leaves every other file to the other importers", () => {
    for (const text of ["chassis:Test\nmass:20\n", "BMW is a car", "", "<BlockVersion>\n1\n</BlockVersion>"]) expect(read(new TextEncoder().encode(text))).toBeUndefined();
  });
});
