// Archaeology-TRO: the fan-made equipment recovered from dead sites, at Fan-made (custom) or Unlimited (highest level),
// with the site provenance kept for the Fan TRO page.
import { beforeAll, describe, expect, it } from "vitest";
import { ARMOR } from "../data/chassis";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SITES } from "../data/archaeology-tro";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("Archaeology-TRO equipment", () => {
  it("has the 21 catalog rows from the 20 retained terms, all Fan-made except the Ultra PPC at Unlimited", () => {
    const rows = ARCHAEOLOGY_EQUIPMENT.flatMap((group) => group.items.map((item) => ({ ...group.defaults, ...item })));
    expect(rows).toHaveLength(21);
    const byLevel = rows.filter((row) => row.rulesLevel === "unlimited").map((row) => row.id);
    expect(byLevel).toEqual(["ultra-ppc-is"]);
    expect(rows.filter((row) => row.rulesLevel === "fan-made")).toHaveLength(20);
    const ultra = catalog.byId("ultra-ppc-is");
    expect(ultra).toMatchObject({ rulesLevel: "unlimited", damage: "50/20", heat: 25, range: [0, 10, 30, 75], tons: 12, slots: 12 });
  });

  it("uses the archived table's weights for the EMP cannons and splits the Mech Buster into its two models", () => {
    expect(["small-emp-cannon-is", "medium-emp-cannon-is", "large-emp-cannon-is"].map((id) => catalog.byId(id)?.tons)).toEqual([2, 6, 8]);
    expect(["mech-buster-light-is", "mech-buster-heavy-is"].map((id) => [catalog.byId(id)?.tons, catalog.byId(id)?.damage, catalog.byId(id)?.range])).toEqual([
      [9, "15", [1, 2, 6, 18]],
      [15, "30", [2, 3, 8, 22]],
    ]);
    expect([catalog.byId("ammo-mech-buster-light-is")?.shotsPerTon, catalog.byId("ammo-mech-buster-heavy-is")?.shotsPerTon]).toEqual([5, 3]);
  });

  it("keeps each site's provenance and maps the Human Sphere armor names to existing armor types", () => {
    expect(ARCHAEOLOGY_SITES.map((site) => [site.id, site.originalUrl.length > 0, site.archiveUrl.length > 0, site.postedBy.length > 0, site.rights.length > 0])).toEqual([
      ["sampson", true, true, true, true],
      ["pryderock", true, true, true, true],
    ]);
    const sampson = ARCHAEOLOGY_SITES.find((site) => site.id === "sampson");
    expect(sampson?.itemIds).toHaveLength(21);
    for (const id of sampson?.itemIds ?? []) expect(catalog.byId(id), id).toBeDefined();
    const pryde = ARCHAEOLOGY_SITES.find((site) => site.id === "pryderock");
    expect(pryde?.armor?.map((armor) => [armor.sourceName, armor.catalogId, ARMOR.types[armor.catalogId]?.name])).toEqual([
      ["Blazer Armor", "reactive", "Reactive"],
      ["Glazed Armor", "laser-reflective", "Laser-Reflective"],
    ]);
  });
});
