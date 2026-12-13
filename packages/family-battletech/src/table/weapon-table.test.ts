import { describe, expect, it } from "vitest";
import { weaponRows } from "../maps/weapon-rows";
import { loadCatalog } from "../rules/catalog";
import kept from "./weapon-table.json";

describe("the weapon table the server holds", () => {
  it("is what the equipment catalog gives today (node scripts/build-weapon-table.mjs makes it again)", async () => {
    const rows = weaponRows(await loadCatalog());
    expect(Object.keys(rows).length).toBeGreaterThan(50);
    expect(kept).toEqual(rows);
  });
});
