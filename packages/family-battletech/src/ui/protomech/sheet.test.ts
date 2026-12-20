import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { newProtoRecord } from "../../rules/protomech/record";
import { inventoryOf, pointNotes } from "./ProtoSheet";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the ProtoMech sheet notes", () => {
  it("gives each design's note once, named only where the Point has more than one design", () => {
    const one = { ...newProtoRecord({ id: "a", chassis: "Alpha" }), notes: { notes: "Designed by Nobody." } };
    const two = { ...newProtoRecord({ id: "b", chassis: "Beta" }), notes: { notes: "From the old site." } };
    const none = newProtoRecord({ id: "c", chassis: "Gamma" });
    expect(pointNotes([one, one, none])).toBe("Designed by Nobody.");
    expect(pointNotes([one, two])).toBe("Alpha: Designed by Nobody.\nBeta: From the old site.");
    expect(pointNotes([none])).toBe("");
  });
});

describe("the ProtoMech sheet inventory", () => {
  it("shows the armor-piercing shots of an autocannon beside its shots, and nothing extra when there are none", () => {
    const record = { ...newProtoRecord({ tons: 14, walk: 3, year: 3080 }), mainGun: true };
    record.mounts = [
      { id: "a", equipmentId: "protomech-ac-4-clan", name: "ProtoMech AC/4", location: "mg", shots: 10, apShots: 4 },
      { id: "b", equipmentId: "protomech-ac-2-clan", name: "ProtoMech AC/2", location: "t", shots: 8 },
    ];
    const lines = inventoryOf(record, catalog);
    expect(lines.map((l) => [l.ammo, l.piercing])).toEqual([["8", ""], ["10", "4"]]);
  });
});
