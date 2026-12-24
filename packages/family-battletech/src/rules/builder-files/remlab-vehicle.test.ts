// RemLab's vehicle files, read from a made-up tank that follows the program's own export template (./fixtures.ts).
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { vehicleTally } from "../vehicle/vehicle";
import { remlabFile, remlabVehicle } from "./fixtures";
import { builderKind, fromBuilderFile, fromVehicleBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
type Options = NonNullable<Parameters<typeof remlabVehicle>[0]>;
const read = (file: Uint8Array, edition = "total-warfare") => fromVehicleBuilderFile(file, catalog, edition, "2026-12-24T00:00:00.000Z", () => `id-${String(++id)}`);
function opened(o: Options = {}, edition?: string) {
  const result = read(remlabVehicle(o), edition);
  if (!result?.ok) throw new Error(result ? result.message : "not a vehicle builder's file");
  return { ...result, items: result.record.mounts.map((m) => `${m.name} ${m.location}${m.amount === undefined ? "" : ` ${String(m.amount)}`}`) };
}

describe("RemLab's vehicle files", () => {
  it("are read whole", () => {
    expect(builderKind(remlabVehicle())).toBe("remlab-vehicle");
    const { record, items, notes } = opened({ overview: "A test tank.<br />\nIt has <b>two</b> lines." });
    expect(record.name).toEqual({ chassis: "Test Crawler", model: "TC-1" });
    expect(record).toMatchObject({ tons: 40, motive: "tracked", cruise: 4, year: 3058, techBase: "inner-sphere", turret: true, engine: { type: "standard" }, heatSinks: { count: 10 } });
    expect(record.armor).toMatchObject({ type: "standard", points: { f: 26, l: 18, r: 18, b: 14, t: 20 } });
    expect(items).toEqual(["Autocannon/5 t", "Medium Laser f", "Autocannon/5 Ammo body 1"]);
    expect(JSON.stringify(record.notes)).toContain("A test tank. It has two lines.");
    expect(notes[0]).toMatch(/file of RemLab/);
    expect(notes.join(" ")).toMatch(/special movement/);
    expect(notes.join(" ")).not.toMatch(/Mordel|not in our equipment/);
    expect(JSON.stringify(record)).not.toMatch(/mordel/i);
    expect(vehicleTally(record, catalog).total).toBeGreaterThan(20);
  });

  it.each([
    ["Wheeled", "wheeled"],
    ["Hovercraft", "hover"],
    ["WiGE", "wige"],
    ["Displacement Hull", "naval"],
    ["Submarine", "submarine"],
    ["Hydrofoil", "hydrofoil"],
  ])("know the motive type %s", (motive, ours) => {
    expect(opened({ motive }).record.motive).toBe(ours);
  });

  it("put a VTOL's last armor figure on its rotor", () => {
    const { record } = opened({ motive: "VTOL", tons: 20, turretArmor: 2, items: [["Medium Laser", "Front"]] });
    expect(record).toMatchObject({ motive: "vtol", turret: false, armor: { points: { rot: 2 } } });
  });

  it("have a turret only where something is in it", () => {
    expect(opened({ turretArmor: 0, items: [["Medium Laser", "Front"]] }).record.turret).toBe(false);
    expect(opened({ turretArmor: 0 }).record.turret).toBe(true);
  });

  it("say that the export leaves out the armor of a turret or rotor", () => {
    const said = (o: Options) => opened(o).notes.join(" ");
    expect(said({ turretArmor: 0 })).toContain("the armor of a turret out of its files");
    expect(said({ turretArmor: 0, motive: "VTOL", tons: 20, items: [["Medium Laser", "Front"]] })).toContain("the armor of a rotor out of its files");
    expect(said({})).not.toContain("out of its files");
  });

  it.each([
    ["Fusion XL", "xl"],
    ["Light", "light"],
    ["ICE", "ice"],
    ["Fuel Cell", "fuel-cell"],
    ["Fission", "fission"],
  ])("know the engine %s", (engine, type) => {
    expect(opened({ engine }).record.engine.type).toBe(type);
  });

  it("give a compact engine back the ten heat sinks the export forgets", () => {
    expect(opened({ engine: "Compact", sinks: 1 }).record).toMatchObject({ engine: { type: "compact" }, heatSinks: { count: 11 } });
  });

  it.each([
    ["Ferro-Fiberous", "ferro-fibrous"],
    ["Light Ferro-Fibrous", "light-ferro-fibrous"],
    ["Heavy Ferro-Fibrous", "heavy-ferro-fibrous"],
    ["Laser-Reflective", "laser-reflective"],
    ["Reactive", "reactive"],
  ])("know the armor %s", (armor, type) => {
    expect(opened({ armor }).record.armor.type).toBe(type);
  });

  it("give the gear named outside the list of items, the cargo and the targeting computer", () => {
    const gear = (o: Options) => opened({ items: [["Medium Laser", "Front"]], ...o }).items.slice(1);
    expect(gear({ front: "Bulldozer", rear: "MASH Unit (large)", cargo: 2.5 })).toEqual(["Bulldozer body", "MASH (Core Unit) body", "MASH (Added Theater) body", "MASH (Added Theater) body", "MASH (Added Theater) body", "Cargo, Standard body 2.5"]);
    expect(gear({ front: "Minesweeper", top: "Bridge Layer [20 CF]" })).toEqual(["Minesweeper body", "Bridgelayer (Medium) body"]);
    expect(gear({ motive: "VTOL", front: "Recon Camera", top: "Mast-Mount", rear: "Jet Booster" })).toEqual(["Recon Camera body", "VTOL Mast Mount body", "VTOL Jet Booster body"]);
    expect(gear({ aim: "Targeting Computer" })).toEqual(["Targeting Computer body"]);
  });

  it("say what they hold that we cannot read", () => {
    expect(opened({ front: "Sensors", aim: "Anit-Aircraft" }).notes.join(" ")).toMatch(/gives the vehicle "Sensors", which we do not have.*Anti-Aircraft targeting system/);
  });

  it("are no 'Mech, and a damaged one says so", () => {
    const file = (bytes: Uint8Array) => fromBuilderFile(bytes, catalog, "total-warfare", "", () => "x");
    expect(file(remlabVehicle())).toMatchObject({ ok: false, message: expect.stringMatching(/combat vehicle/) as string });
    expect(read(remlabVehicle().slice(0, 700))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
    expect(read(remlabFile())).toBeUndefined();
  });

  it("know RemLab's buildings as files we cannot read yet", () => {
    expect(builderKind(remlabFile({ root: "structure" }))).toBe("remlab-other");
  });
});
