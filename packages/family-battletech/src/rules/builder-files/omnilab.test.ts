import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { layout, weights } from "../mech";
import { jbtSave, omniLabSave } from "./fixtures";
import { jsonDesigns } from "./jbt-file";

const catalog = await loadCatalog();
let id = 0;
const all = (file: unknown) => (jsonDesigns(file)?.read ?? []).map((read) => read(catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`));
function mech(file: unknown) {
  const [design] = all(file);
  if (!design || !("record" in design)) throw new Error(JSON.stringify(design));
  return design;
}
const items = (file: unknown) =>
  mech(file)
    .record.mounts.filter((m) => m.name !== "Heat Sink")
    .map((m) => `${m.name} ${String(m.techBase)} ${String(m.location)} ${String(m.slot)}`)
    .sort();

describe("The saves of OmniMech Lab", () => {
  it("reads a design whole", () => {
    const { name, record, notes } = mech(omniLabSave());
    expect(name).toBe("Test Walker TW-1");
    expect([record.name.chassis, record.name.model, record.year, record.tons, record.chassis.engine.rating, record.chassis.heatSinks.count, record.configuration]).toEqual(["Test Walker", "TW-1", 3025, 20, 100, 10, "biped"]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, CT: { front: 8, rear: 3 }, LT: { front: 7, rear: 2 }, LA: { front: 5 }, RL: { front: 8 } });
    expect(items(omniLabSave())).toEqual(["LRM 5 Ammo inner-sphere LT 1", "LRM 5 inner-sphere LT 0", "Medium Laser inner-sphere LA 4", "Medium Laser inner-sphere RA 4"]);
    expect(weights(record, catalog.factsOf).total).toBe(18);
    const placed = layout(record, catalog.factsOf);
    expect([placed.conflicts, placed.unplaced, placed.overflow]).toEqual([[], [], []]);
    expect(record.source).toBeUndefined();
    expect(notes).toEqual([]);
  });

  it("knows the program's files from others", () => {
    expect(all([omniLabSave(), omniLabSave()])).toHaveLength(2);
    expect(jsonDesigns(omniLabSave())?.said).toContain("OmniMech Lab");
    expect(jsonDesigns(jbtSave())?.said).toContain("Jeff's BattleTech Tools");
    for (const other of [null, [], {}, "text", { app: "Salvage Rights", kind: "mech" }, { unitType: "BATTLEMECH" }]) expect(jsonDesigns(other)).toBeUndefined();
  });

  it("moves what stands where an XL engine's side slots belong, and gives ammunition its launcher's tech base", () => {
    const file = omniLabSave({
      items: [
        ["clan-lrm-20", "LT", 0],
        ["ammo-lrm-20", "LT", 4],
        ["clan-ultra-ac20", "RT", 0],
        ["ammo-ac20", "RT", 8],
      ],
      more: { tonnage: 75, engineRating: 375, engineType: "XL", techBase: "CLAN", heatSinkType: "DOUBLE_CLAN", heatSinkCount: 15 },
    });
    expect(items(file)).toEqual(["LRM 20 Ammo clan LT 6", "LRM 20 clan LT 2", "Ultra AC/20 Ammo clan RT 10", "Ultra AC/20 clan RT 2"]);
    expect(mech(file).record.chassis.engine).toEqual({ type: "xl-clan", rating: 375 });
  });

  it("says what the file only counts, what it does not know and what is not a 'Mech", () => {
    const { notes } = mech(omniLabSave({ items: [["proto-ac-2", "LA", 4]], more: { jumpJetsCount: 5, armorType: "STASIS_BIO_REACTIVE" } }));
    expect(notes).toContain("The file gives the design a Jumping MP of 5 but places no jump jets. Add the rest in the editor.");
    expect(notes).toContain('We do not know the file\'s item "proto-ac-2". Choose the right one in the editor.');
    expect(notes).toContain("The file has a fan-made kind of armor. It is read as standard armor; choose the right kind in the editor.");
    expect(all(omniLabSave({ more: { unitType: "COMBAT_VEHICLE" } }))).toEqual([{ name: "Test Walker TW-1", notes: [], failed: "It is not a 'Mech, and we read only OmniMech Lab's 'Mechs so far." }]);
    expect(all(omniLabSave({ more: { tonnage: 0 } }))[0]).toMatchObject({ failed: expect.stringContaining("damaged") as string });
  });
});
