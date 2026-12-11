// Flatbed Combat Vehicles (Tactical Operations: Advanced Units and Equipment p. 63): a wheeled or tracked trailer with no engine, no armor and no
// environmental sealing, which carries its cargo outside and takes its unused weight off the load. The units here are made up.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { toBlk } from "./blk";
import { checkVehicle } from "./checks";
import { flatbedSpareTons, isFlatbed, newVehicleRecord, setFlatbed, unpowered, vehicleTally, withDefaults } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const catalog = await loadCatalog();
const bed = (fields: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "f", year: 3060, motive: "wheeled", tons: 20, rulesLevel: "advanced" }),
  cruise: 0,
  engine: { type: "none" },
  heatSinks: { count: 0 },
  mounts: [
    { id: "h", equipmentId: "trailer-hitch-is", name: "Trailer Hitch", location: "b" },
    { id: "c", equipmentId: "cargo-standard-is", name: "Cargo", location: "body", amount: 10 },
  ],
  flatbed: true,
  ...fields,
});
const found = (record: VehicleRecord, level: string) => checkVehicle(record, catalog).filter((f) => f.level === level);
const messages = (record: VehicleRecord, level: string) => found(record, level).map((f) => f.message);

describe("flatbed Combat Vehicles", () => {
  it("flatbed Combat Vehicles", () => {
    // a bare trailer with cargo is a legal flatbed, and its unused weight comes off the load
    {
      for (const motive of ["wheeled", "tracked"]) {
        expect(messages(bed({ motive }), "error")).toEqual([]);
        const spare = 20 - vehicleTally(bed({ motive }), catalog).total;
        expect(flatbedSpareTons(bed({ motive }), catalog)).toBe(spare);
        const note = found(bed({ motive }), "note").find((f) => f.check === "flatbed");
        expect(note?.message).toBe(`A flatbed carries its cargo outside, with no bay doors needed. Its ${String(spare)} unused tons come off the weight of the cargo or units it carries, down to nothing.`);
        expect(note?.cite?.page).toBe(63);
        expect(messages(bed({ motive }), "note").filter((m) => /wasted/.test(m))).toEqual([]);
      }
    }
    // may not have an engine
    {
      expect(messages(bed({ cruise: 4, engine: { type: "ice" } }), "error")).toContain("A flatbed is a trailer with no engine.");
    }
    // may not be armored or environmentally sealed
    {
      expect(messages(bed({ armor: { type: "standard", tons: 1, points: { f: 4 } } }), "error")).toContain("A flatbed may not be armored.");
      const sealed = bed({ mounts: [...bed().mounts, { id: "s", equipmentId: "environmental-sealing-is", name: "Environmental Sealing", location: "body" }] });
      expect(messages(sealed, "error")).toContain("A flatbed may not have environmental sealing.");
    }
    // warns of anything aboard but cargo space and the hitch
    {
      const record = bed({ mounts: [...bed().mounts, { id: "g", equipmentId: "machine-gun-is", name: "Machine Gun", location: "f" }] });
      expect(messages(record, "warning")).toContain("A flatbed is a vehicle without engines or other components; besides cargo space and the hitch this one carries Machine Gun.");
    }
    // needs Advanced rules
    {
      expect(messages(bed({ rulesLevel: "standard" }), "warning")).toContain("A flatbed needs Advanced rules.");
    }
    // counts for nothing on other motive types
    {
      expect(isFlatbed(bed({ motive: "hover" }))).toBe(false);
      expect(messages(bed({ motive: "hover" }), "note")).toContain("Only a wheeled or tracked vehicle under the current rules is built as a flatbed, so the setting is kept but counts for nothing.");
    }
    // making a vehicle a flatbed makes it an unpowered trailer, and unmaking it gives it an engine again
    {
      const record = newVehicleRecord({ id: "t", year: 3060, motive: "tracked", tons: 20, rulesLevel: "advanced" });
      setFlatbed(record, true);
      expect(unpowered(record)).toBe(true);
      expect(record.flatbed).toBe(true);
      expect(record.heatSinks.count).toBe(0);
      expect(messages(record, "error")).toEqual([]);
      setFlatbed(record, false);
      expect(record.flatbed).toBeUndefined();
      expect(record.engine.type).toBe("standard");
      expect(record.cruise).toBeGreaterThan(0);
    }
    // is kept by storage
    {
      expect(withDefaults(JSON.parse(JSON.stringify(bed())))?.flatbed).toBe(true);
      expect(withDefaults({ ...bed(), flatbed: 1 })?.flatbed).toBeUndefined();
    }
    // a MegaMek file cannot say it, so the download warns
    {
      expect(toBlk(bed(), catalog).warnings).toContain("A MegaMek file has no way to say a unit is a flatbed, so it is written as an ordinary trailer.");
      expect(toBlk(bed({ flatbed: undefined }), catalog).warnings.filter((w) => /flatbed/.test(w))).toEqual([]);
    }
  });
});
