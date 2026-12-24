// RemLab's fighter and ProtoMech files, read from made-up units that follow the program's own export templates (./fixtures.ts).
import { describe, expect, it } from "vitest";
import { checkAero } from "../aero-checks";
import { loadCatalog } from "../catalog";
import { remlabFighter, remlabProto } from "./fixtures";
import { builderKind, fromAeroBuilderFile, fromBuilderFile, fromProtoBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const newId = () => `id-${String(++id)}`;
const NOW = "2026-12-24T00:00:00.000Z";

describe("RemLab's fighter files", () => {
  const read = (data: Uint8Array) => fromAeroBuilderFile(data, catalog, NOW, newId);
  function opened(o: Parameters<typeof remlabFighter>[0] = {}) {
    const result = read(remlabFighter(o));
    if (!result.ok) throw new Error(result.message);
    return { ...result, items: result.record.mounts.map((m) => `${m.name} ${m.arc}${m.amount === undefined ? "" : ` ${String(m.amount)}`}`), said: result.notes.join(" ") };
  }

  it("are read whole", () => {
    expect(builderKind(remlabFighter())).toBe("remlab-aero");
    const { record, items, said } = opened();
    expect(record).toMatchObject({ name: { chassis: "Test Kestrel", model: "TK-1" }, unitType: "aerospace-fighter", tons: 50, year: 3060, techBase: "inner-sphere", editionId: "tw-tm-so", thrust: { safe: 6 }, fuelTons: 5, engine: { type: "standard" }, heatSinks: { type: "single", count: 2 } });
    expect(record.armor).toMatchObject({ type: "standard", points: { NO: 40, LW: 31, RW: 30, AF: 20 } });
    expect(items).toEqual(["Autocannon/5 NO", "Medium Laser LW", "Medium Laser RW", "Small Laser AF", "Autocannon/5 Ammo FU 1"]);
    expect(record.notes).toEqual({ source: "Imported from a RemLab file (.xml).", overview: "Made up for a test." });
    expect(record.megamek).toBeUndefined();
    expect(said).toMatch(/file of RemLab/);
    expect(said).not.toMatch(/MegaMek|not in our equipment|bomb/i);
    expect(checkAero(record, catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual([]);
  });

  it.each([
    ["Fusion XL", "xl", 2],
    ["Light", "light", 2],
    // The export forgets a compact engine's ten sinks.
    ["Compact", "compact", 12],
  ])("know the engine %s", (engine, type, count) => {
    expect(opened({ engine }).record).toMatchObject({ engine: { type }, heatSinks: { count } });
  });

  it.each([
    ["Ferro-Aluminum", "Inner Sphere", "ferro-aluminum"],
    ["Ferro-Aluminum", "Clan", "ferro-aluminum-clan"],
    ["Light Ferro-Aluminum", "Inner Sphere", "light-ferro-aluminum"],
    ["Heavy Ferro-Aluminum", "Inner Sphere", "heavy-ferro-aluminum"],
    ["Laser-Reflective", "Inner Sphere", "laser-reflective"],
    ["Reactive", "Inner Sphere", "reactive"],
  ])("know %s armor (%s)", (armor, tech, type) => {
    expect(opened({ armor, tech }).record.armor.type).toBe(type);
  });

  it("read a conventional fighter, with its turbine and vertical takeoff", () => {
    expect(opened({ kind: "Conventional Fighter", tons: 25, engine: "ICE", advanced: "VSTOL Capable", sinks: ["Single", 0], items: [["Machine Gun", "Nose"]] }).record).toMatchObject({ unitType: "conventional-fighter", vstol: true, engine: { type: "ice" }, heatSinks: { count: 0 } });
  });

  it("read small craft of both shapes, with their people and stores", () => {
    const { record, said } = opened({ kind: "Spheroid Small Craft", tons: 200, cargo: 10, passengers: 2, lifeboat: "Lifeboat" });
    expect(record).toMatchObject({ unitType: "small-craft", shape: "spheroid", si: 6, crew: 4, armor: { points: { NO: 40, LS: 31, RS: 30, AF: 20 } } });
    // Eight tons for a crew of four, ten for two passengers, one of food.
    expect(record.bays).toEqual([{ kind: "cargo", capacity: 10, doors: 1 }, { kind: "cargo", capacity: 19, doors: 0 }]);
    expect(record.mounts.map((m) => m.name)).toContain("Lifeboat (Aerospace)");
    expect(record.mounts.every((m) => m.equipmentId !== null && catalog.byId(m.equipmentId) !== undefined)).toBe(true);
    expect(said).toContain("quarters for 2 passengers, 10 tons");
    expect(opened({ kind: "Aerodyne Small Craft", tons: 150 }).record).toMatchObject({ shape: "aerodyne", armor: { points: { LW: 31, RW: 30 } } });
  });

  it("add the targeting computer, and say what they hold that we cannot read", () => {
    expect(opened({ aim: "Targeting Computer" }).items.at(-1)).toMatch(/^Targeting Computer/);
    expect(opened({ aim: "Anit-Aircraft", bomb: "Cluster", cargo: 2, sinks: ["Laser", 10] }).said).toMatch(/Anti-Aircraft targeting system.*laser heat sinks.*2 tons of cargo.*bomb loads/);
  });

  it("are no 'Mech, and a damaged one says so", () => {
    expect(fromBuilderFile(remlabFighter(), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringMatching(/fighter or small craft/) as string });
    expect(read(remlabFighter().slice(0, 700))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });
});

describe("RemLab's ProtoMech files", () => {
  const read = (data: Uint8Array) => fromProtoBuilderFile(data, catalog, "total-warfare", NOW, newId);
  function opened(o: Parameters<typeof remlabProto>[0] = {}) {
    const result = read(remlabProto(o));
    if (!result.ok) throw new Error(result.message);
    return { ...result, items: result.record.mounts.map((m) => `${m.name} ${m.location}`), said: result.notes.join(" ") };
  }

  it("are read whole, without the ten heat sinks a ProtoMech does not have", () => {
    expect(builderKind(remlabProto())).toBe("remlab-proto");
    const { record, items, said } = opened();
    expect(record).toMatchObject({ name: { chassis: "Test Proto", model: "TP-1" }, tons: 5, walk: 5, jump: 4, heatSinks: 2, mainGun: false, year: 3060, armor: { hd: 2, t: 7, ra: 2, la: 1, lg: 4 } });
    expect(items).toEqual(["SRM 2 t", "ER Small Laser la"]);
    expect(record.mounts.every((m) => m.equipmentId !== null)).toBe(true);
    expect(record.mounts[0]?.tubes).toBe(2);
    expect(said).toMatch(/leaves a ProtoMech's ammunition out/);
    expect(said).not.toMatch(/heat sinks|not in our equipment/);
  });

  it("read the main gun and every weapon the program can name", () => {
    const { record, items, said } = opened({ gunArmor: 3, sinks: 10, items: [["Ultra AC/2", "MG"], ["Streak SRM 4", "T"], ["LRM 5", "T"], ["Heavy Machine Gun", "RA"], ["Pulse Laser (Micro)", "LA"], ["Narc Missile Beacon", "T"], ["Anti-Missile System", "T"]] });
    expect(record).toMatchObject({ mainGun: true, heatSinks: 0, armor: { mg: 3 } });
    expect(items).toHaveLength(7);
    expect(said).toMatch(/The file gives 0 heat sinks/);
    expect(said).not.toMatch(/not in our equipment/);
  });

  it("are no 'Mech, and a damaged one says so", () => {
    expect(fromBuilderFile(remlabProto(), catalog, "total-warfare", NOW, newId)).toMatchObject({ ok: false, message: expect.stringMatching(/of a ProtoMech/) as string });
    expect(read(remlabProto().slice(0, 700))).toMatchObject({ ok: false, message: expect.stringContaining("damaged") as string });
  });
});
