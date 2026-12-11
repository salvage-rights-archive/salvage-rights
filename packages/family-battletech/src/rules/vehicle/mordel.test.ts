// Reading a mordel.net combat vehicle (cv) into our vehicle record. The responses are made-up units in the shape Mordel's API gives (read live on
// 2026-12-06 from cv 1, 40, 70, 148, 222, 317, 704 and 1147); no canon unit's data is copied here.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { vehicleOmni } from "./omni";
import { fromMordelVehicle, importVehicleOmniSet, importVehicleOmniSingle } from "./mordel";
import type { VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Json = Record<string, unknown>;
const entry = (id: number, name: string, location: string, extra: Json = {}): Json => ({ id, name, location, technology: "Inner Sphere", slots: 1, facing: "Front", associated_id: null, stacks: null, fixed: false, sponson_turret: false, ...extra });
const location = (code: string, armor: number): Json => ({ location: code, code, armor, rear_armor: null, structure: 5, armor_type: null, structure_type: null });

/** A made-up 50-ton tracked tank: a turret LRM 10 with two bins, a front medium laser and machine gun, an infantry bay and one item we lack. */
function hauler(patch: Json = {}): Json {
  return {
    status: "OK",
    unit: {
      unit_type: "Combat Vehicle",
      unit_type_short: "cv",
      id: 9001,
      name: "Test Hauler TH-1",
      name_parts: { name: "Test Hauler", model: "TH-1" },
      designer: "Somebody",
      canon: false,
      tech_base: "Inner Sphere",
      mixed_tech: false,
      year: 3050,
      tons: 50,
      configuration: "Tracked",
      turret_config: "Single",
      omni: false,
      omni_base_id: null,
      omni_variants: [],
      movement: { cruise: 4, flank: 6, jump: 0 },
      engine: { type: "Fusion", technology: "Inner Sphere", rating: 200, tons: 8.5 },
      armor: { type: "Standard", technology: "Inner Sphere", points: 112, tons: 7 },
      structure: { type: "Standard", technology: "Inner Sphere", tons: 5 },
      heat_sinks: { count: 10, type: "Single", technology: "Inner Sphere", tons: 0 },
      locations: [location("FR", 30), location("RS", 22), location("LS", 22), location("TU", 20), location("RR", 18)],
      equipment: [
        entry(1, "LRM 10", "TU"),
        entry(2, "LRM 10 (Ammo 12)", "BD"),
        entry(3, "LRM 10 (Ammo 12)", "BD"),
        entry(4, "Medium Laser", "FR"),
        entry(5, "Machine Gun", "FR"),
        entry(6, "Machine Gun (Ammo 100)", "BD"),
        entry(7, "Compartment, Infantry", "BD", { stacks: { count: 2, unit: "increments" } }),
        entry(8, "Frobnicator 9000", "BD"),
      ],
      ...patch,
    },
  };
}

const read = (response: unknown, editionId = "total-warfare") => {
  const made = fromMordelVehicle(response, catalog, editionId, "2026-12-06T00:00:00.000Z", (() => {
    let n = 0;
    return () => `id-${String((n += 1))}`;
  })());
  if (!made.ok) throw new Error(made.message);
  return made;
};
const mountsAt = (record: VehicleRecord, location: string) => record.mounts.filter((m) => m.location === location);

describe("fromMordelVehicle", () => {
  it("fromMordelVehicle", () => {
    // reads the motive type, cruising MP, engine, turret, armor and heat sinks
    {
      const { record } = read(hauler());
      expect(record).toMatchObject({ motive: "tracked", tons: 50, cruise: 4, engine: { type: "standard" }, turret: true, techBase: "inner-sphere", year: 3050 });
      expect(record.armor).toMatchObject({ type: "standard", tons: 7, points: { f: 30, r: 22, l: 22, t: 20, b: 18 } });
      expect(record.heatSinks.count).toBe(10);
      expect(record.name).toEqual({ chassis: "Test Hauler", model: "TH-1" });
    }
    // puts each item in its place, the body's items in the body
    {
      const { record } = read(hauler());
      expect(mountsAt(record, "t").map((m) => m.equipmentId)).toEqual(["lrm-10-is"]);
      expect(mountsAt(record, "f").map((m) => m.name)).toEqual(["Medium Laser", "Machine Gun"]);
    }
    // reads ammunition bins as tons of their row, two bins of one kind in one place as one
    {
      const { record } = read(hauler());
      const lrm = record.mounts.find((m) => m.equipmentId === "ammo-lrm-10-is");
      const mg = record.mounts.find((m) => m.equipmentId?.startsWith("ammo-machine-gun"));
      expect(lrm?.amount).toBe(2);
      expect(mg?.amount).toBe(mg?.equipmentId === "ammo-machine-gun-is" ? 0.5 : 1);
      expect(record.mounts.filter((m) => m.equipmentId === "ammo-lrm-10-is")).toHaveLength(1);
    }
    // sizes an item sold by size from Mordel's count of steps
    {
      const { record } = read(hauler());
      const bay = record.mounts.find((m) => m.name.toLowerCase().includes("infantry"));
      expect(bay?.equipmentId).not.toBeNull();
      expect(bay?.amount).toBeGreaterThan(0);
    }
    // keeps an item we lack under Mordel's name and says so
    {
      const { record, notes } = read(hauler());
      expect(record.mounts.find((m) => m.name === "Frobnicator 9000")?.equipmentId).toBeNull();
      expect(notes).toContain("Frobnicator 9000 is not in our equipment table.");
    }
    // reads an XL engine by the unit's tech base, and a Clan unit's as the Clan one
    {
      expect(read(hauler({ engine: { type: "XL", technology: "Inner Sphere", rating: 200 } })).record.engine.type).toBe("xl");
      expect(read(hauler({ tech_base: "Clan", engine: { type: "XL", rating: 200 } })).record.engine.type).toBe("xl-clan");
      expect(read(hauler({ engine: { type: "Internal Combustion", rating: 200 } })).record.engine.type).toBe("ice");
    }
    // reads a VTOL's rotor armor and gives it no turret, and a naval hydrofoil as one
    {
      const vtol = read(hauler({ tons: 20, configuration: "VTOL", turret_config: "None", locations: [location("FR", 8), location("RS", 6), location("LS", 6), location("RR", 6), location("RO", 2)], equipment: [entry(1, "Medium Laser", "FR")] })).record;
      expect(vtol).toMatchObject({ motive: "vtol", turret: false });
      expect(vtol.armor.points["rot"]).toBe(2);
      expect(read(hauler({ configuration: "Naval (Hydrofoil)" })).record.motive).toBe("hydrofoil");
    }
    // keeps a motive type it does not build and says so
    {
      const { record, notes } = read(hauler({ configuration: "Rail" }));
      expect(record.motive).toBe("rail");
      expect(notes.some((n) => n.startsWith('The motive type "Rail" is not one this tool builds'))).toBe(true);
    }
    // sets the lowest level of the edition's ladder that takes what it carries
    {
      expect(read(hauler()).record.rulesLevel).toBeDefined();
      expect(read(hauler(), "master-rules-revised").record.editionId).toBe("master-rules-revised");
    }
    // notes Mordel's engine rating where ours differs
    {
      expect(read(hauler({ engine: { type: "Fusion", technology: "Inner Sphere", rating: 300 } })).notes.some((n) => n.startsWith("Mordel's engine rating is 300"))).toBe(true);
    }
    // marks a canon unit OFFICIAL in its first listed book
    {
      const { record } = read(hauler({ canon: true, sources: [{ title: "Technical Readout: Test" }] }));
      expect(record.official).toMatchObject({ status: "official", book: "Technical Readout: Test" });
    }
    // refuses a unit that is not a combat vehicle, and a response that is not a unit
    {
      const made = fromMordelVehicle({ status: "OK", unit: { unit_type_short: "bm" } }, catalog, "total-warfare", "now", () => "x");
      expect(made).toEqual({ ok: false, message: "This is a bm unit, not a combat vehicle (cv)." });
      expect(fromMordelVehicle("nonsense", catalog, "total-warfare", "now", () => "x").ok).toBe(false);
    }
  });

  it("gives the ids of the items Mordel marks fixed when every entry carries the flag", () => {
    const fixed = (id: number, name: string, loc: string) => entry(id, name, loc, { fixed: true });
    const made = read(hauler({ omni: true, equipment: [fixed(1, "Medium Laser", "FR"), entry(2, "LRM 10", "TU")] }));
    expect(made.fixedIds).toEqual(["mount-1"]);
    expect(read(hauler()).fixedIds).toEqual([]);
    expect(read(hauler({ equipment: [{ id: 1, name: "Medium Laser", location: "FR" }] })).fixedIds).toBeUndefined();
  });
});

describe("OmniVehicles from Mordel", () => {
  const base = () => read(hauler({ omni: true, name_parts: { name: "Test Hauler", model: "Prime [BASE]" }, equipment: [entry(4, "Medium Laser", "FR", { fixed: true })] })).record;
  const variant = (model: string, items: Json[]) => read(hauler({ omni: true, name_parts: { name: "Test Hauler", model }, equipment: [entry(4, "Medium Laser", "FR", { fixed: true }), ...items] })).record;

  it("makes one chassis: the base's items fixed, each variant's own items its pods, Prime the Primary", () => {
    const { chassis, notes } = importVehicleOmniSet(base(), [variant("A", [entry(1, "LRM 10", "TU")]), variant("Prime", [entry(5, "Machine Gun", "TU")])], catalog, (() => {
      let n = 0;
      return () => `c-${String((n += 1))}`;
    })());
    expect(chassis.name.chassis).toBe("Test Hauler");
    expect(chassis.base.mounts.map((m) => m.name)).toEqual(["Medium Laser"]);
    expect(chassis.configurations.map((c) => [c.code, c.mounts.map((m) => m.name)])).toEqual([["A", ["LRM 10"]], ["Prime", ["Machine Gun"]]]);
    expect(chassis.configurations.find((c) => c.id === chassis.primaryId)?.code).toBe("Prime");
    expect(notes).toEqual([]);
    const resolved = vehicleOmni.resolve(chassis, chassis.primaryId);
    expect(resolved?.mounts.map((m) => m.name)).toEqual(["Medium Laser", "Machine Gun"]);
  });

  it("from one variant alone, rebuilds the base from the items Mordel marks fixed", () => {
    const made = read(hauler({ omni: true, equipment: [entry(4, "Medium Laser", "FR", { fixed: true }), entry(1, "LRM 10", "TU")] }));
    const { chassis, notes } = importVehicleOmniSingle(made.record, catalog, () => "n", "The base chassis could not be loaded.", made.fixedIds);
    expect(chassis.base.mounts.map((m) => m.name)).toEqual(["Medium Laser"]);
    expect(chassis.configurations[0]?.mounts.map((m) => m.name)).toEqual(["LRM 10"]);
    expect(notes[0]).toMatch(/^The base chassis could not be loaded\. We rebuilt the base/);
  });
});
