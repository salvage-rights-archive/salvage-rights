import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { vehicleTally } from "../vehicle/vehicle";
import { hmvFile } from "./fixtures";
import type { HmvParts } from "./fixtures";
import { builderKind, fromVehicleBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const read = (data: Uint8Array, edition = "total-warfare") => fromVehicleBuilderFile(data, catalog, edition, "2026-12-19T00:00:00.000Z", () => `id-${String(++id)}`);
function opened(parts: HmvParts = {}, edition?: string) {
  const result = read(hmvFile(parts), edition);
  if (!result?.ok) throw new Error(result ? result.message : "not a vehicle builder's file");
  return { ...result, items: result.record.mounts.map((m) => `${m.name} ${m.location}${m.amount === undefined ? "" : ` ${String(m.amount)}`}`), said: result.notes.join(" | "), total: vehicleTally(result.record, catalog).total };
}

describe("A Heavy Metal Vehicle file", () => {
  it("is read whole", () => {
    expect(builderKind(hmvFile())).toBe("hmv");
    const { record, items, notes, total } = opened();
    expect(`${record.name.chassis} ${record.name.model}`).toBe("Test Crawler TC-1");
    expect(record).toMatchObject({ tons: 40, motive: "tracked", cruise: 4, year: 3025, techBase: "inner-sphere", turret: true, engine: { type: "standard" }, heatSinks: { count: 10 } });
    expect(record.armor).toMatchObject({ type: "standard", tons: 6, points: { t: 20, f: 26, l: 18, r: 18, b: 14 } });
    expect(items).toEqual(["Autocannon/5 t", "Autocannon/5 Ammo body 1", "SRM 4 f", "SRM 4 Ammo body 1", "Machine Gun f", "Machine Gun Ammo body 1", "CASE body", "Cargo, Standard body 4"]);
    expect(total).toBe(40);
    expect(notes).toEqual(["We read this from a file of Heavy Metal Vehicle. The file does not name its designer."]);
    expect(JSON.stringify(record)).not.toMatch(/mordel/i);
  });

  it.each([[16, "wheeled"], [32, "hover"], [128, "hydrofoil"], [256, "submarine"], [512, "naval"]])("reads motive type %i as %s", (motive, name) => {
    expect(opened({ motive }).record.motive).toBe(name);
  });

  it("reads a VTOL's rotor armor, chin turret and mast", () => {
    const { record, items } = opened({ motive: 64, rotors: 110, armor: [2, 20, 10, 10, 8, 3], weapons: [[1, 79, 6, 0]] });
    expect(record.motive).toBe("vtol");
    expect(record.armor.points).toMatchObject({ rot: 2, f: 20, ch: 3 });
    expect(items).toEqual(expect.arrayContaining(["Machine Gun ch", "VTOL Mast Mount rot", "Beagle Active Probe rot"]));
  });

  it("reads the engine, armor, Clan and mixed technology", () => {
    expect(opened({ engine: 2, armorType: 1 }).record).toMatchObject({ engine: { type: "xl" }, armor: { type: "ferro-fibrous" } });
    expect(opened({ tech: 1, weapons: [[1, 52, 0, 0]] })).toMatchObject({ record: { techBase: "clan" }, items: expect.arrayContaining(["ER Medium Laser t"]) as string[] });
    // An Inner Sphere chassis with a Clan engine and armor, a Clan and an Inner Sphere laser.
    const { record } = opened({ tech: 2, mixed: [0, 1, 1, 0], engine: 2, armorType: 1, weapons: [[1, 168, 0, 0], [1, 90, 1, 0]] });
    expect(record).toMatchObject({ techBase: "mixed", engine: { type: "xl-clan" }, armor: { type: "ferro-fibrous-clan" } });
    expect(record.mounts.slice(0, 2).map((m) => m.equipmentId)).toEqual(["er-medium-laser-clan", "er-medium-laser-is"]);
  });

  it("reads the options: a second turret, a targeting computer, Artemis IV, a supercharger, the engineers' gear and a drone carrier's controls", () => {
    const { items } = opened({ armor: [10, 20, 10, 10, 10, 10], weapons: [[1, 97, 6, 12], [1, 297, 5, 0], [2, 298, 5, 0]], computer: 1, artemis: 2, supercharger: 1, modification: 1, special: 54, theaters: 2 });
    expect(items).toEqual(expect.arrayContaining(["LRM 10 t2", "Artemis IV t2", "Targeting Computer body", "Supercharger body", "Fully Amphibious body", "Minesweeper f", "MASH (Core Unit) body", "MASH (Added Theater) body", "Drone Carrier Control System body 2"]));
    expect(items.filter((item) => item.startsWith("MASH (Added"))).toHaveLength(2);
    expect(opened({ special: 63, modification: 4 }).items).toEqual(expect.arrayContaining(["Bridgelayer (Heavy) f", "Trailer Hitch b"]));
  });

  it("reads a trailer with no engine", () => {
    const { record, items, said } = opened({ rating: 0, modification: 5, special: 6 });
    expect(record).toMatchObject({ cruise: 0, engine: { type: "none" } });
    expect(items).toContain("Trailer Hitch f");
    expect(said).toContain("read as a trailer with 0 Cruising MP, not the file's 4");
  });

  it("reports what it cannot identify, and never guesses", () => {
    const { items, said } = opened({ weapons: [[1, 9999, 0, 12], [1, 283, 0, 12], [1, 431, 1, 0]], custom: [["Test Bridge", 15]], armorType: 9, special: 20, bays: [[2, "Test Gear"], [-3, "Correction"]] });
    expect(items).toEqual(expect.arrayContaining(["Unknown item 9999 t", "Thunderbolt 15 (Tactical Handbook) t", "Test Bridge f", "Test Gear body"]));
    for (const text of ["number 9999", "12 rounds", "Thunderbolt 15 (Tactical Handbook), which is not one of our items", "Test Bridge (15 tons)", "armor type (number 9)", "number 20", '"Test Gear" at 2 tons', "took 3 tons off"]) expect(said).toContain(text);
    expect(said).not.toMatch(/mordel/i);
  });

  it("knows the custom library's items and the rocket launchers' own numbers", () => {
    const { items, said } = opened({ weapons: [[1, 431, 1, 24], [1, 432, 1, 0], [1, 299, 2, 0]], custom: [["MRM 10 Apollo", 4, 3], ["Plasma Rifle ammo 10", 1, 1]] });
    expect(items).toEqual(expect.arrayContaining(["MRM 10 f", "MRM Apollo FCS f"]));
    expect(items.join()).toMatch(/MRM 10 Ammo.*|Plasma Rifle Ammo/);
    expect(items.join()).toContain("Rocket Launcher 10");
    expect(said).not.toMatch(/designer added|could not/);
  });

  it("keeps fractional accounting and co-axial rotors where the edition has them, and says so where it does not", () => {
    const parts: HmvParts = { motive: 64, fractional: true, rotors: 30, armor: [2, 21, 10, 10, 8, 0], weapons: [[1, 79, 1, 50]] };
    expect(opened(parts, "master-rules-revised").record.levelThree).toMatchObject({ fractional: true, rotors: "co-axial" });
    const { record, said } = opened(parts);
    expect(record.levelThree).toBeUndefined();
    expect(said).toContain("fractional accounting");
    expect(said).toContain("co-axial rotors");
  });

  it("marks an OmniVehicle, and tells of a point of armor too many", () => {
    expect(read(hmvFile({ omni: true }))).toMatchObject({ ok: true, omni: true });
    expect(opened({ armor: [20, 27, 18, 18, 14, 0] }).said).toContain("one armor point more");
  });

  it("calls a cut or damaged file damaged, wherever it is cut, and leaves other files alone", () => {
    const whole = hmvFile({ custom: [["Test Bridge", 15]] });
    for (let end = 5; end < whole.length; end += 1) expect(read(whole.slice(0, end))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
    for (let at = 5; at < whole.length; at += 1) {
      const bad = whole.slice();
      bad[at] = 255;
      expect(() => read(bad)).not.toThrow();
    }
    expect(read(hmvFile({ motive: 0 }))).toMatchObject({ ok: false });
    expect(read(new TextEncoder().encode("chassis:Test\n"))).toBeUndefined();
  });
});
