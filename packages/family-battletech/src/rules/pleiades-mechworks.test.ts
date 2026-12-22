// The Pleiades Mechworks equipment (r/NormalBattletech, CC BY-NC 4.0): every row keeps the post's weight, slots, source
// and page, and the two current Classic editions offer it. The rows the app cannot apply are named in the data module.
import { beforeAll, describe, expect, it } from "vitest";
import { EQUIPMENT_BV, WEAPON_BV } from "../data/bv";
import {
  PLEIADES_AC12, PLEIADES_ALCYONE, PLEIADES_AMMO_FEED, PLEIADES_AUTOCANNONS, PLEIADES_BLUE_SAVIOUR, PLEIADES_BOOSTED_AMMO, PLEIADES_CREDIT, PLEIADES_CREDIT_TOGETHER,
  PLEIADES_GRAB_BAG, PLEIADES_IMPROVED, PLEIADES_PERSONAL_ECM, PLEIADES_SMOKE_LAUNCHER, PLEIADES_SR1,
} from "../data/pleiades-mechworks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { battleValue } from "./bv";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";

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
  ["blue-saviour-dispersion-field-is", 5, 1, PLEIADES_BLUE_SAVIOUR],
  ["alcyone-targeting-system-is", 1, 1, PLEIADES_ALCYONE],
  ["ammo-boosted-ac-2-is", 1, 1, PLEIADES_BOOSTED_AMMO],
  ["ammo-boosted-ac-5-is", 1, 1, PLEIADES_BOOSTED_AMMO],
  ["ammo-boosted-ac-10-is", 1, 1, PLEIADES_BOOSTED_AMMO],
  ["ammo-boosted-ac-12-is", 1, 1, PLEIADES_BOOSTED_AMMO],
  ["ammo-boosted-ac-20-is", 1, 1, PLEIADES_BOOSTED_AMMO],
  ["ammo-spitfire-lrm-is", 1, 1, PLEIADES_GRAB_BAG],
  ["ammo-beehive-lrm-is", 1, 1, PLEIADES_GRAB_BAG],
  ["recon-drone-is", 0.5, 1, PLEIADES_GRAB_BAG],
  ["light-ac-10-is", 7, 5, PLEIADES_AUTOCANNONS],
  ["light-ac-20-is", 9.5, 7, PLEIADES_AUTOCANNONS],
  ["rac-10-is", 15, 10, PLEIADES_AUTOCANNONS],
  ["rac-20-is", 25, 15, PLEIADES_AUTOCANNONS],
  ["ammo-light-ac-10-is", 1, 1, PLEIADES_AUTOCANNONS],
  ["ammo-light-ac-20-is", 1, 1, PLEIADES_AUTOCANNONS],
  ["ammo-rac-10-is", 1, 1, PLEIADES_AUTOCANNONS],
  ["ammo-rac-20-is", 1, 1, PLEIADES_AUTOCANNONS],
  ["assault-smoke-launcher-is", 0.5, 1, PLEIADES_SMOKE_LAUNCHER],
  ["sr1-heat-sink-is", 1, 2, PLEIADES_SR1],
];

describe("Pleiades Mechworks equipment", () => {
  it("keeps each row's weight, slots and the post it came from", () => {
    for (const [id, tons, slots, book] of ROWS) {
      const row = catalog.byId(id);
      expect(row, id).toBeDefined();
      expect([id, row?.tons, row?.slots, row?.cite.book, row?.cite.page], id).toEqual([id, tons, slots, book, 1]);
    }
  });

  it("marks every row Fan-made and credits the maker, both teams where the rules or figures are ours", () => {
    for (const [id] of ROWS) {
      const row = catalog.byId(id);
      expect([id, row?.rulesLevel], id).toEqual([id, "fan-made"]);
      expect([id, row?.credit === PLEIADES_CREDIT || row?.credit === PLEIADES_CREDIT_TOGETHER], id).toEqual([id, true]);
    }
    expect(catalog.byId("blue-saviour-dispersion-field-is")?.credit).toBe(PLEIADES_CREDIT_TOGETHER);
    expect(catalog.byId("improved-large-laser-is")?.credit).toBe(PLEIADES_CREDIT);
  });

  it("dates the Autocannon/12 at 3020, the improved weapons at 3050 and the rest at 3151", () => {
    expect(catalog.byId("ac-12-is")?.availability).toEqual([{ from: 3020 }]);
    expect(catalog.byId("improved-large-laser-is")?.availability).toEqual([{ from: 3050 }]);
    expect(catalog.byId("personal-ecm-suite-is")?.availability).toEqual([{ from: 3151 }]);
    expect(catalog.byId("blue-saviour-dispersion-field-is")?.availability).toEqual([{ from: 3151 }]);
  });

  it("keeps the post's play figures for the Autocannon/12 and its ammunition", () => {
    const gun = catalog.byId("ac-12-is");
    const ammo = catalog.byId("ammo-ac-12-is");
    expect([gun?.heat, gun?.damage, gun?.range, ammo?.shotsPerTon, ammo?.reloadCostPerTon]).toEqual([4, "12", [0, 4, 8, 12], 8, 10_000]);
  });

  it("keeps the paper project's Light and Rotary Autocannons at the post's tons, slots, ranges and prices", () => {
    const light10 = catalog.byId("light-ac-10-is");
    const light20 = catalog.byId("light-ac-20-is");
    const rac10 = catalog.byId("rac-10-is");
    const rac20 = catalog.byId("rac-20-is");
    expect([light10?.tons, light10?.slots, light10?.range, light10?.damage]).toEqual([7, 5, [0, 4, 8, 12], "10"]);
    expect([light20?.tons, light20?.slots, light20?.range, light20?.damage]).toEqual([9.5, 7, [0, 2, 4, 6], "20"]);
    expect([rac10?.tons, rac10?.slots, rac10?.range, rac10?.damage]).toEqual([15, 10, [0, 4, 8, 12], "10/Shot"]);
    expect([rac20?.tons, rac20?.slots, rac20?.range, rac20?.damage]).toEqual([25, 15, [0, 2, 4, 6], "20/Shot"]);
    expect([light10, light20, rac10, rac20].map((row) => (row === undefined ? undefined : priceOf(row)?.price))).toEqual([250_000, 350_000, 400_000, 550_000]);
    expect([catalog.byId("ammo-light-ac-10-is")?.shotsPerTon, catalog.byId("ammo-light-ac-20-is")?.shotsPerTon, catalog.byId("ammo-rac-10-is")?.shotsPerTon, catalog.byId("ammo-rac-20-is")?.shotsPerTon]).toEqual([10, 5, 10, 5]);
  });

  it("keeps the boosted rounds' shots a ton and the special LRM rounds feeding any LRM", () => {
    expect(["2", "5", "10", "12", "20"].map((bore) => catalog.byId(`ammo-boosted-ac-${bore}-is`)?.shotsPerTon)).toEqual([22, 10, 5, 4, 2]);
    expect([catalog.byId("ammo-spitfire-lrm-is")?.feeds, catalog.byId("ammo-beehive-lrm-is")?.feeds]).toEqual([["lrm"], ["lrm"]]);
  });

  it("gives the Personal ECM suite its defensive Battle Value and values the Blue Saviour as a Blue Shield, an anti-missile system and 7 heat", () => {
    const row = [...WEAPON_BV, ...EQUIPMENT_BV].flatMap((group) => group.rows).find(([id]) => id === "personal-ecm-suite-is");
    expect([row?.[1], row?.[3]?.defensive]).toEqual([20, true]);
    const field = (["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"] as const).map((l, i) => mount(`b${String(i)}`, "blue-saviour-dispersion-field-is", l, null));
    const [plain, fitted] = [battleValue(bipedRecord({ mounts: [] }), catalog), battleValue(bipedRecord({ mounts: field }), catalog)];
    expect(fitted.defensive.armor).toBeCloseTo(plain.defensive.armor * 1.2, 6);
    expect(fitted.defensive.structure).toBeCloseTo(plain.defensive.structure * 1.2, 6);
    expect([fitted.defensive.equipment - plain.defensive.equipment, fitted.defensive.explosiveAmmo, plain.offensive.heatEfficiency - fitted.offensive.heatEfficiency]).toEqual([32, 8, 7]);
    expect([fitted.unvalued, fitted.zeroByRule]).toEqual([[], []]);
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
    expect(catalog.byId("blue-saviour-dispersion-field-is") && priceOf(catalog.byId("blue-saviour-dispersion-field-is")!)?.price).toBe(1_500_000);
    for (const id of ["assault-smoke-launcher-is", "sr1-heat-sink-is"]) expect(priceOf(catalog.byId(id)!)?.price, id).toBe(10_000);
    expect(catalog.byId("sr1-heat-sink-is")?.locations).toEqual(["CT", "LT", "RT"]);
    expect(catalog.byId("recon-drone-is") && priceOf(catalog.byId("recon-drone-is")!)?.price).toBe(10_000);
  });

  it("is offered by the two current Classic editions", () => {
    for (const edition of ["total-warfare", "bcr-tm"]) {
      for (const [id] of ROWS) expect(catalog.rowFor(id, edition)?.id, `${edition} ${id}`).toBe(id);
    }
  });
});
