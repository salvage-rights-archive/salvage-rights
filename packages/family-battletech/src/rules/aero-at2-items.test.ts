// AeroTech 2 (2000) sends its weapons and equipment to the BattleTech Master Rules for their Battle Values (p. 53, "pp. 139-45") and prices (p. 52, "p. 138").
// The book it means is, in our reading, the 1998 Master Rules (FASA 1707), whose BV tables are printed pp. 143-144 and whose price table is p. 138. These are
// that book's own figures for the Inner Sphere items (read on its pages, set down here), which AeroTech 2 has to give back: [item, BV, ammunition BV a ton,
// price, ammunition price a ton]. A missile launcher prints two BVs (the second is the one-shot launcher's), the first is used.
import { describe, expect, it } from "vitest";
import { ammoPriceOf, itemBv, weaponPriceOf } from "./aero-bv";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
const TABLE: [name: string, bv: number, ammoBv: number | undefined, price: number, ammoPrice: number | undefined][] = [
  ["ER Large Laser", 163, undefined, 200_000, undefined],
  ["ER Medium Laser", 62, undefined, 80_000, undefined],
  ["ER Small Laser", 17, undefined, 11_250, undefined],
  ["Flamer", 6, undefined, 7_500, undefined],
  ["Large Laser", 124, undefined, 100_000, undefined],
  ["Medium Laser", 46, undefined, 40_000, undefined],
  ["Small Laser", 9, undefined, 11_250, undefined],
  ["PPC", 176, undefined, 200_000, undefined],
  ["ER PPC", 229, undefined, 300_000, undefined],
  ["Large Pulse Laser", 119, undefined, 175_000, undefined],
  ["Medium Pulse Laser", 48, undefined, 60_000, undefined],
  ["Small Pulse Laser", 12, undefined, 16_000, undefined],
  ["AC/2", 37, 5, 75_000, 1_000],
  ["AC/5", 70, 9, 125_000, 4_500],
  ["AC/10", 124, 15, 200_000, 6_000],
  ["AC/20", 178, 20, 300_000, 10_000],
  ["Gauss Rifle", 321, 37, 300_000, 20_000],
  ["Machine Gun", 5, 1, 5_000, 1_000],
  ["Ultra AC/5", 113, 14, 200_000, 9_000],
  ["Ultra AC/10", 253, 29, 320_000, 12_000],
  ["Ultra AC/20", 282, 32, 480_000, 20_000],
  ["LRM 5", 45, 6, 30_000, 30_000],
  ["LRM 10", 90, 11, 100_000, 30_000],
  ["LRM 15", 136, 17, 175_000, 30_000],
  ["LRM 20", 181, 23, 250_000, 30_000],
  ["SRM 2", 21, 3, 10_000, 27_000],
  ["SRM 4", 39, 5, 60_000, 27_000],
  ["SRM 6", 59, 7, 80_000, 27_000],
  ["Streak SRM 2", 30, 4, 15_000, 54_000],
  ["Streak SRM 4", 59, 7, 90_000, 54_000],
  ["Streak SRM 6", 89, 11, 120_000, 54_000],
  ["Anti-Missile System", 32, 11, 100_000, 2_000],
];

describe("AeroTech 2 takes its item Battle Values and prices from the Master Rules (1998 book), and the figures agree item by item", () => {
  it.each(TABLE)("%s", (name, bv, ammoBv, price, ammoPrice) => {
    const row = catalog.match(name, "inner-sphere", "aerotech2");
    expect(row, name).toBeDefined();
    if (row === undefined) return;
    const value = itemBv(row.id, "aerotech2");
    expect(typeof value === "string" ? value : [value.bv, value.ammoBv]).toEqual([bv, ammoBv]);
    expect(weaponPriceOf(row, "aerotech2", 1), "price").toBe(price);
    const ammo = catalog.all().find((r) => r.id === `ammo-${row.id}`);
    if (ammoPrice !== undefined) expect(ammo === undefined ? undefined : ammoPriceOf(ammo.id, "aerotech2"), "ammunition price").toBe(ammoPrice);
  });
});
