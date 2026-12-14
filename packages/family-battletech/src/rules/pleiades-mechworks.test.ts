// The Pleiades Mechworks equipment (r/NormalBattletech, CC BY-NC 4.0): every row keeps the post's weight, slots, source
// and page, and the two current Classic editions offer it. The rows the app cannot apply are named in the data module.
import { beforeAll, describe, expect, it } from "vitest";
import { EQUIPMENT_BV, WEAPON_BV } from "../data/bv";
import { PLEIADES_AC12, PLEIADES_AMMO_FEED, PLEIADES_GRAB_BAG, PLEIADES_IMPROVED, PLEIADES_PERSONAL_ECM } from "../data/pleiades-mechworks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { priceOf } from "./cost";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** [id, weight in tons, critical slots, the post that prints it]. */
const ROWS: readonly (readonly [string, number, number, string])[] = [
  ["improved-large-laser-is", 4, 1, PLEIADES_IMPROVED],
  ["improved-ppc-is", 6, 2, PLEIADES_IMPROVED],
  ["improved-ac-2-is", 5, 1, PLEIADES_IMPROVED],
  ["improved-ac-5-is", 7, 4, PLEIADES_IMPROVED],
  ["improved-ac-10-is", 10, 5, PLEIADES_IMPROVED],
  ["improved-ac-20-is", 12, 9, PLEIADES_IMPROVED],
  ["ac-12-is", 13, 7, PLEIADES_AC12],
  ["ammo-ac-12-is", 1, 1, PLEIADES_AC12],
  ["recoilless-rifle-vehicle-is", 0.5, 1, PLEIADES_GRAB_BAG],
  ["ammo-recoilless-rifle-vehicle-is", 1, 1, PLEIADES_GRAB_BAG],
  ["personal-ecm-suite-is", 0.5, 1, PLEIADES_PERSONAL_ECM],
  ["advanced-ammunition-feed-is", 0.5, 1, PLEIADES_AMMO_FEED],
];

describe("Pleiades Mechworks equipment", () => {
  it("keeps each row's weight, slots and the post it came from", () => {
    for (const [id, tons, slots, book] of ROWS) {
      const row = catalog.byId(id);
      expect(row, id).toBeDefined();
      expect([id, row?.tons, row?.slots, row?.cite.book, row?.cite.page], id).toEqual([id, tons, slots, book, 1]);
    }
  });

  it("dates the Autocannon/12 at 3020, the improved weapons at 3050 and the rest at 3151", () => {
    expect(catalog.byId("ac-12-is")?.availability).toEqual([{ from: 3020 }]);
    expect(catalog.byId("improved-large-laser-is")?.availability).toEqual([{ from: 3050 }]);
    expect(catalog.byId("personal-ecm-suite-is")?.availability).toEqual([{ from: 3151 }]);
  });

  it("keeps the post's play figures for the Autocannon/12 and its ammunition", () => {
    const gun = catalog.byId("ac-12-is");
    const ammo = catalog.byId("ammo-ac-12-is");
    expect([gun?.heat, gun?.damage, gun?.range, ammo?.shotsPerTon, ammo?.reloadCostPerTon]).toEqual([4, "12", [0, 4, 8, 12], 8, 10_000]);
  });

  it("gives the Personal ECM suite its defensive Battle Value", () => {
    const row = [...WEAPON_BV, ...EQUIPMENT_BV].flatMap((group) => group.rows).find(([id]) => id === "personal-ecm-suite-is");
    expect([row?.[1], row?.[3]?.defensive]).toEqual([20, true]);
  });

  it("prices its own rows from the post and leaves the improved weapons' price to the book that prints it", () => {
    const ac12 = catalog.byId("ac-12-is");
    const ecm = catalog.byId("personal-ecm-suite-is");
    const improved = catalog.byId("improved-large-laser-is");
    const clan = catalog.byId("improved-large-laser-clan");
    expect(ac12 && priceOf(ac12)?.price).toBe(300_000);
    expect(ac12 && priceOf(ac12)?.cite.book).toBe(PLEIADES_AC12);
    expect(ecm && priceOf(ecm)?.price).toBe(200_000);
    expect(improved && priceOf(improved)?.cite.book).toBe("Interstellar Operations: Alternate Eras");
    expect(clan && priceOf(clan)?.cite.book).toBe("Interstellar Operations: Alternate Eras");
  });

  it("is offered by the two current Classic editions", () => {
    for (const edition of ["total-warfare", "bcr-tm"]) {
      for (const [id] of ROWS) expect(catalog.rowFor(id, edition)?.id, `${edition} ${id}`).toBe(id);
    }
  });
});
