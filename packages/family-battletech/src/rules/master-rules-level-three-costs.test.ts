// The prices Maximum Tech, Revised prints (printed pp. 87-88, read against the page images; audit A section 5) under Master Rules, Revised: the Weapon and Equipment Prices, the ammunition prices a ton, and the
// 'Mech parts of the Expanded BattleMech Cost Table. One table-driven test for each, each price with the page that prints it. Heavy flamer, null-signature and the targeting prices are tested with their rows.
import { beforeAll, describe, expect, it } from "vitest";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const row = (id: string): EquipmentRow => catalog.rowFor(id, MR) as EquipmentRow;

/** [id, C-bills unloaded] from the Weapon and Equipment Prices table (p. 87). A row printed as a share of another weapon or of an engine rating has its own test below. */
const PRICES: readonly (readonly [id: string, price: number])[] = [
  ["angel-ecm-is", 750_000], ["angel-ecm-clan", 750_000], ["bloodhound-active-probe-is", 500_000], ["case-ii-is", 175_000], ["case-ii-clan", 175_000],
  ["cockpit-command-console-is", 500_000], ["coolant-pod-is", 50_000], ["coolant-pod-clan", 50_000],
  ["er-pulse-laser-large-clan", 400_000], ["er-pulse-laser-medium-clan", 150_000], ["er-pulse-laser-small-clan", 30_000],
  ["vehicular-grenade-launcher-is", 10_000], ["vehicular-grenade-launcher-clan", 10_000], ["heavy-flamer-is", 20_000],
  ["light-ac-2-is", 100_000], ["light-ac-5-is", 150_000], ["laser-anti-missile-system-is", 225_000], ["laser-anti-missile-system-clan", 225_000],
  ["long-tom-cannon-is", 650_000], ["sniper-cannon-is", 475_000], ["thumper-cannon-is", 200_000], ["null-signature-system-is", 2_000_000], ["ppc-capacitor-is", 150_000],
  ["streak-lrm-5-clan", 75_000], ["streak-lrm-10-clan", 225_000], ["streak-lrm-15-clan", 400_000], ["streak-lrm-20-clan", 600_000],
  ["thunderbolt-5-is", 50_000], ["thunderbolt-10-is", 175_000], ["thunderbolt-15-is", 325_000], ["thunderbolt-20-is", 450_000],
  ["artemis-v-clan", 250_000],
];
/** [id, C-bills a ton of ammunition] (p. 87, Ammo Costs). */
const AMMO: readonly (readonly [id: string, perTon: number])[] = [
  ["ammo-heavy-flamer-is", 2_000], ["ammo-light-ac-2-is", 2_000], ["ammo-light-ac-5-is", 5_000], ["ammo-long-tom-cannon-is", 20_000], ["ammo-sniper-cannon-is", 15_000], ["ammo-thumper-cannon-is", 10_000],
  ["ammo-streak-lrm-5-clan", 60_000], ["ammo-streak-lrm-10-clan", 60_000], ["ammo-streak-lrm-15-clan", 60_000], ["ammo-streak-lrm-20-clan", 60_000],
  ["ammo-thunderbolt-5-is", 50_000], ["ammo-thunderbolt-10-is", 50_000], ["ammo-thunderbolt-15-is", 50_000], ["ammo-thunderbolt-20-is", 50_000],
];

describe("the weapon and equipment prices (p. 87)", () => {
  it("are the book's, citing its price list (and 3 more checks, each labelled in the body)", () => {
    // are the book's, citing its price list
    for (const [id, price] of PRICES) expect([id, priceOf(row(id), MR)?.price, priceOf(row(id), MR)?.cite]).toEqual([id, price, { book: MAXIMUM, page: 87 }]);
    // price the ammunition a ton as the Ammo Costs column prints it
    for (const [id, perTon] of AMMO) expect([id, ammoPriceOf(row(id), MR)?.price, ammoPriceOf(row(id), MR)?.cite]).toEqual([id, { perTon }, { book: MAXIMUM, page: 87 }]);
    // price an X-pulse laser as the base laser plus the addition the table prints: +100,000, +50,000 and +15,000 (p. 87)
    {
      const base = (id: string) => priceOf(catalog.rowFor(id, MR) as EquipmentRow, MR)?.price;
      expect([priceOf(row("x-pulse-laser-large-is"), MR)?.price, priceOf(row("x-pulse-laser-medium-is"), MR)?.price, priceOf(row("x-pulse-laser-small-is"), MR)?.price]).toEqual([275_000, 110_000, 31_000]);
      expect([base("large-pulse-laser-is"), base("medium-pulse-laser-is"), base("small-pulse-laser-is")]).toEqual([175_000, 60_000, 16_000]);
    }
    // price the supercharger at the engine rating times 10,000 and the jump pack at 20,000 a ton (p. 87)
    expect(priceOf(row("supercharger-is"), MR)?.price).toEqual({ perRating: 10_000 });
    expect(priceOf(row("jump-pack-is"), MR)).toMatchObject({ price: { perWeight: 20_000 }, cite: { book: MAXIMUM, page: 87 } });
  });
});

describe("the parts of the Expanded BattleMech Cost Table (pp. 87-88)", () => {
  const base = (): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", tons: 50 });
  const lines = (patch: Partial<MechRecord["chassis"]>, start: string) => {
    const record = base();
    return unitCost({ ...record, chassis: { ...record.chassis, ...patch } }, catalog).lines.filter((l) => l.label.startsWith(start));
  };
  it("price the cockpits 200,000, small 175,000 and torso-mounted 750,000, citing p. 87 (and 4 more checks, each labelled in the body)", () => {
    // price the cockpits 200,000, small 175,000 and torso-mounted 750,000, citing p. 87
    expect([lines({ cockpit: "standard" }, "Cockpit")[0]?.cost, lines({ cockpit: "small" }, "Cockpit")[0]?.cost, lines({ cockpit: "torso-mounted" }, "Cockpit")[0]?.cost]).toEqual([200_000, 175_000, 750_000]);
    expect(lines({ cockpit: "torso-mounted" }, "Cockpit")[0]?.cite).toEqual({ book: MAXIMUM, page: 87 });
    // price the structure skeletons: reinforced 6,400 a ton and composite 1,600 a ton (p. 87)
    expect([lines({ structure: "reinforced" }, "Internal")[0]?.cost, lines({ structure: "composite" }, "Internal")[0]?.cost]).toEqual([6_400 * 50, 1_600 * 50]);
    // price the gyros 300,000, compact 400,000, heavy-duty 500,000 and XL 750,000 a gyro ton (p. 88)
    // The 'Mech of 50 tons walking at the fixture's rating: the gyro's weight is the standard gyro's times the type's factor; the price per gyro ton is what the table prints.
    for (const [gyro, perTon] of [["standard", 300_000], ["compact", 400_000], ["heavy-duty", 500_000], ["xl", 750_000]] as const) {
      const line = lines({ gyro }, "Gyro")[0];
      expect([gyro, line?.how.startsWith(`${perTon.toLocaleString("en-US")} x`)]).toEqual([gyro, true]);
    }
    // price the heat sinks: compact 3,000 and laser 6,000 each, every one of them (p. 88)
    {
      // The table prints "2,000 per each over 10" for the standard sink only; the compact, double and laser rows read "each", so the engine's ten compact sinks are charged too (owner, 2026-12-03).
      const paid = (type: string, count: number) => lines({ heatSinks: { type, count } }, "Heat sinks")[0];
      expect([paid("compact", 12)?.how, paid("compact", 12)?.cost, paid("laser", 12)?.how]).toEqual(["3,000 x 12", 36_000, "6,000 x 12"]);
      expect(paid("compact", 12)?.cite).toEqual({ book: MAXIMUM, page: 88 });
    }
    // price the armor a ton: hardened 15,000, light ferro-fibrous 15,000, heavy ferro-fibrous 25,000, laser-reflective 30,000, reactive 30,000 (p. 88)
    for (const [armorType, perTon] of [["hardened", 15_000], ["light-ferro-fibrous", 15_000], ["heavy-ferro-fibrous", 25_000], ["laser-reflective", 30_000], ["reactive", 30_000]] as const) {
      expect([armorType, lines({ armorType }, "Armor")[0]?.how.startsWith(`${perTon.toLocaleString("en-US")} x`)]).toEqual([armorType, true]);
    }
  });
  it("price the engines from the Combined Engines Table: base cost x rating x tons / 75, the large ones at 10,000, 40,000 and 200,000 (p. 58) (and 1 more checks, each labelled in the body)", () => {
    // price the engines from the Combined Engines Table: base cost x rating x tons / 75, the large ones at 10,000, 40,000 and 200,000 (p. 58)
    {
      const engine = (type: string, rating: number) => lines({ engine: { type, rating } }, "Engine")[0];
      expect([engine("xxl", 250)?.cost, engine("compact", 250)?.cost]).toEqual([(100_000 * 250 * 50) / 75, (10_000 * 250 * 50) / 75]);
      expect([engine("large", 450)?.cost, engine("large-xl", 450)?.cost, engine("large-xxl", 450)?.cost, engine("large-xl-clan", 450)?.cost, engine("large-xxl-clan", 450)?.cost]).toEqual(
        [10_000, 40_000, 200_000, 40_000, 200_000].map((basePrice) => (basePrice * 450 * 50) / 75),
      );
    }
    // price the sensors by the 'Mech's tonnage, in place of the standard sensors: variable-range targeting 10,000 a ton and Multi-Trac II 5,000 a ton of the 'Mech (p. 87)
    {
      // The Expanded BattleMech Cost Table's Tonnage is the 'Mech's, as for the musculature; the targeting system is a sensor package, so the targeting item adds no price of its own.
      const sensors = (id: string | null) => {
        const record = { ...base(), mounts: id === null ? [] : [mount("v", id, "HD", 5)] };
        const cost = unitCost(record, catalog);
        return [cost.lines.filter((l) => l.label === "Sensors").map((l) => [l.cost, l.how, l.cite]), cost.lines.filter((l) => l.label === "v"), cost.unpriced.filter((u) => u.name === "v")];
      };
      expect(sensors(null)).toEqual([[[100_000, "2,000 x 50", expect.anything()]], [], []]);
      expect(sensors("variable-range-targeting-is")).toEqual([[[500_000, "10,000 x 50", { book: MAXIMUM, page: 87 }]], [], []]);
      expect(sensors("multi-trac-ii-is")).toEqual([[[250_000, "5,000 x 50", { book: MAXIMUM, page: 87 }]], [], []]);
      expect(sensors("multi-trac-ii-clan")).toEqual([[[250_000, "5,000 x 50", { book: MAXIMUM, page: 87 }]], [], []]);
    }
  });
});
