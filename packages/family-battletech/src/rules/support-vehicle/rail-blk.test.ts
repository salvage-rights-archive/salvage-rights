// Rail Support Vehicles in MegaMek's .blk files: motion types Rail and MagLev, engine codes 9 (MagLev) and 13 (External), the external power pickup.
// The units here are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { fromSvBlk, toSvBlk } from "./blk";
import { svTally } from "./sv";
import type { SupportVehicleRecord } from "./sv";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const block = (tag: string, ...lines: (string | number)[]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n");
const file = (...blocks: string[]) => `#a made-up unit\n${blocks.join("\n\n")}\n`;
function recordOf(text: string): { record: SupportVehicleRecord; notes: string[] } {
  let n = 0;
  const made = fromSvBlk(text, catalog, "total-warfare", "2026-12-08T00:00:00.000Z", () => `id-${String((n += 1))}`);
  if (!made.ok) throw new Error(made.message);
  return made;
}
const without = (r: SupportVehicleRecord) => ({ ...r, id: "", mounts: r.mounts.map((m) => ({ ...m, id: "" })) });

// A 400-ton tractor: Large, six facings, a Tech D fusion engine at 6 cruising MP, BAR 6 armor, cargo.
const HAULER = file(
  block("UnitType", "LargeSupportTank"),
  block("Name", "Testline Freighter"),
  block("Model", "TF-1"),
  block("year", 3000),
  block("type", "IS Level 3"),
  block("motion_type", "Rail"),
  block("transporters", "cargobay:100.0:1:1::-1:0"),
  block("cruiseMP", 6),
  block("engine_type", 0),
  block("armor_type", 47),
  block("armor_tech_rating", 3),
  block("armor", 20, 15, 15, 15, 15, 10),
  block("Body Equipment", "SV Chassis Mod [Tractor]"),
  block("Front Equipment"),
  block("Front Right Equipment"),
  block("Front Left Equipment"),
  block("Rear Right Equipment"),
  block("Rear Left Equipment"),
  block("Rear Equipment"),
  block("barrating", 6),
  block("structural_tech_rating", 3),
  block("engine_tech_rating", 3),
  block("tonnage", "400.0"),
  block("fuel", "0.0"),
);
// A 60-ton MagLev car: Medium, Tech E, a MagLev engine at 8 cruising MP.
const MAGLEV = file(
  block("UnitType", "SupportTank"),
  block("Name", "Testline Glider"),
  block("Model", "TG-2"),
  block("year", 3070),
  block("type", "IS Level 3"),
  block("motion_type", "MagLev"),
  block("cruiseMP", 8),
  block("engine_type", 9),
  block("armor_type", 45),
  block("armor_tech_rating", 4),
  block("armor", 10, 8, 8, 6),
  block("Body Equipment"),
  block("Front Equipment"),
  block("Right Equipment"),
  block("Left Equipment"),
  block("Rear Equipment"),
  block("barrating", 4),
  block("structural_tech_rating", 4),
  block("engine_tech_rating", 4),
  block("tonnage", "60.0"),
  block("fuel", "0.0"),
);
// A 30-ton car on rail power: the external power pickup and an External engine.
const PICKUP = MAGLEV.replace("MagLev", "Rail").replace("<engine_type>\n9", "<engine_type>\n13").replace("<Body Equipment>\n</Body Equipment>", "<Body Equipment>\nExternalPowerPickupChassisMod\n</Body Equipment>");

describe("rail units in MegaMek files", () => {
  it("reads a Large rail tractor: six facings, its tractor modification and its tonnage", () => {
    const { record, notes } = recordOf(HAULER);
    expect(record).toMatchObject({ motive: "rail", tons: 400, cruise: 6, engine: { type: "fusion", rating: "D" }, structure: { rating: "D", mods: ["tractor"] } });
    expect(record.armor).toEqual({ bar: 6, rating: "D", points: { f: 20, fr: 15, fl: 15, br: 15, bl: 15, b: 10 } });
    expect(notes).toEqual([]);
    // Chassis 0.3 x 1.2 x 400 = 144; engine 0.005 x (4 + 16) x 1 x 400 = 40; armor 90 x 38 kg = 3.42, up to 3.5; cargo 100.
    expect(svTally(record, catalog).total).toBe(287.5);
  });
  it("reads MegaMek's MagLev motion and engine 9, and writes them back", () => {
    const { record } = recordOf(MAGLEV);
    expect(record).toMatchObject({ motive: "rail", engine: { type: "maglev", rating: "E" } });
    const out = toSvBlk(record, catalog);
    expect(out.text).toContain("<motion_type>\nMagLev\n</motion_type>");
    expect(out.text).toContain("<engine_type>\n9\n</engine_type>");
    expect(out.text).toContain("<UnitType>\nSupportTank\n</UnitType>");
    expect(without(recordOf(out.text).record)).toEqual(without(record));
  });
  it("reads and writes the External engine (13) and the external power pickup", () => {
    const { record } = recordOf(PICKUP);
    expect(record).toMatchObject({ motive: "rail", engine: { type: "external" }, structure: { mods: ["external-power-pickup"] } });
    const out = toSvBlk(record, catalog);
    expect(out.text).toContain("ExternalPowerPickupChassisMod");
    expect(out.text).toContain("<engine_type>\n13\n</engine_type>");
    expect(out.text).toContain("<motion_type>\nRail\n</motion_type>");
    expect(without(recordOf(out.text).record)).toEqual(without(record));
  });
  it("writes a Large rail unit as MegaMek's LargeSupportTank and reads it back the same", () => {
    const { record } = recordOf(HAULER);
    const out = toSvBlk(record, catalog);
    expect(out.text).toContain("<UnitType>\nLargeSupportTank\n</UnitType>");
    expect(out.text).toContain("<motion_type>\nRail\n</motion_type>");
    expect(without(recordOf(out.text).record)).toEqual(without(record));
  });
  it("says so when a MagLev file has an engine that is not a MagLev one", () => {
    expect(recordOf(MAGLEV.replace("<engine_type>\n9", "<engine_type>\n1")).notes).toContain("The file says the unit runs on MagLev rails, but its engine is not a MagLev engine; it is read as a rail unit with that engine.");
  });
});
