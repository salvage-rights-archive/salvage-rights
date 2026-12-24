// What players added by hand to Heavy Metal Pro and Heavy Metal Vehicle (data/heavy-metal-gear.ts), against the records their design files carry.
import { describe, expect, it } from "vitest";
import { FAN_AS_WEAPON_TABLE, FAN_WEAPON_ROW_OF } from "../data/as-convert-fan";
import { HEAVY_METAL_GEAR, SUPPORT_GUN_SMALL_BIN } from "../data/heavy-metal-gear";
import { HEAVY_METAL_INVENTIONS, HEAVY_METAL_RECORDS } from "../data/heavy-metal-gear-rows";
import { battleValue, bvEntryOf } from "./bv";
import { battleValue1 } from "./bv1";
import { describeOwn, fromLibrary } from "./builder-files/heavy-metal-library";
import { groupOf, loadCatalog } from "./catalog";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { Mount } from "./mech";

const catalog = await loadCatalog();
const mech = (...mounts: Mount[]) => bipedRecord({ rulesLevel: "unlimited", year: null, mounts });
const lineOf = (id: string) => battleValue(mech(mount("w", id, "RT", 0)), catalog)?.offensive.weapons.find((w) => w.mountId === "w");

describe("the items of the Heavy Metal designers", () => {
  // Tons, slots, heat, damage, range, shots, price and Battle Value as the files give them.
  it.each([
    ["hm-heavy-ppc-20-clan", 6, 4, 18, "20", [0, 6, 12, 18], undefined, 325_000, 409],
    ["hm-light-er-ppc-clan", 5, 2, 10, "12", [0, 8, 16, 24], undefined, 300_000, 412],
    ["hm-heavy-gauss-25-clan", 15, 10, 2, "25", [2, 6, 13, 20], 4, 500_000, 475],
    ["hm-rotary-ac-10-clan", 10, 6, 3, "10/Shot", [0, 6, 12, 18], 10, 400_000, 592],
    ["hm-crm-4-clan", 1, 1, 4, "3/Msl", [1, 2, 4, 6], 40, 62_000, 53],
    ["hm-elrm-10-clan", 4, 2, 5, "1/Msl", [10, 12, 22, 38], 9, 225_000, 117],
    ["hm-streak-srm-8-clan", 4, 2, 5, "2/Msl", [0, 4, 8, 12], 8, 165_000, 150],
    ["hm-wire-guided-missile-is", 6, 2, 3, "20", [6, 10, 24, 32], 4, 100_000, 555],
  ] as const)("%s has its file's figures", (id, tons, slots, heat, damage, range, shots, price, bv) => {
    const row = catalog.byId(id);
    expect([row?.tons, row?.slots, row?.heat, row?.damage, row?.range, catalog.byId(`ammo-${id}`)?.shotsPerTon, row && priceOf(row)?.price]).toEqual([tons, slots, heat, damage, range, shots, price]);
    expect(lineOf(id)?.unmodifiedBv).toBe(bv);
  });

  it("every item has a Battle Value entry, a price and a group of its own kind; every weapon has a card row", () => {
    const wrong = HEAVY_METAL_INVENTIONS.flatMap((one) => {
      const row = catalog.byId(one.id);
      if (!row) return [`${one.id}: no row`];
      return [
        ...(bvEntryOf(one.id) === undefined ? [`${one.id}: no Battle Value`] : []),
        ...(priceOf(row) === undefined ? [`${one.id}: no price`] : []),
        ...(groupOf(row).id === "other" ? [`${one.id}: in no group`] : []),
        ...(one.average !== undefined && !FAN_WEAPON_ROW_OF.some((r) => r.id === one.id) ? [`${one.id}: no card row`] : []),
      ];
    });
    expect(wrong).toEqual([]);
  });

  it("cards: a rotary fires four shots, a minimum range cuts Short, and only a long range reaches the far brackets", () => {
    const card = (name: string) => FAN_AS_WEAPON_TABLE.filter((r) => r.name === name).map((r) => [r.heat, r.short, r.medium, r.long, r.extreme]);
    expect(card("Rotary AC/10 (10 tons)")).toEqual([[18, 4, 4, 4, null]]);
    expect(card("Heavy Gauss Rifle (15 tons, 25 damage)")).toEqual([[2, 2.083, 2.5, 2.5, null]]);
    expect(card("LRM 40")).toEqual([[10, 2.4, 2.4, 2.4, null]]);
    expect(card("Micro Heavy Laser")).toEqual([[2, 0.4, 0.4, null, null]]);
  });

  it("counts the heat of an Ultra, a rotary and a Streak as the official ones, in both systems, and a Gauss rifle as one", () => {
    const heat = (id: string) => lineOf(id)?.heat;
    expect(["hm-ultra-ac-15-clan", "hm-rotary-ac-5-clan", "hm-streak-srm-8-clan"].map(heat)).toEqual([10, 6, 2.5]);
    const total1 = (id: string) => battleValue1(mech(mount("w", id, "CT", 0)), catalog).total;
    expect(total1("hm-heavy-ppc-20-clan")).toBeGreaterThan(total1("hm-er-ppc-improved-is"));
  });

  it("a file's record is read as the item only when all of it fits, and the note on any other gives its figures", () => {
    const own = { name: "Heavy PPC", tons: 6, slots: 4, heat: "18", damage: "20", long: 18 };
    expect(fromLibrary(own, "clan")).toMatchObject({ tech: "clan", names: ["Heavy PPC (20 damage)"] });
    const other = { ...own, damage: "25" };
    expect([fromLibrary(other, "clan"), describeOwn(other)]).toEqual([undefined, ", heat 18, damage 25, range 18"]);
  });

  it("every record stands for an item of the catalog, by its name and tech base, and for every invention there is one", () => {
    const found = [...HEAVY_METAL_RECORDS.values()].map(([name, tech]) => [name, catalog.match(name, tech, "total-warfare")?.id] as const);
    expect(found.filter(([, id]) => id === undefined)).toEqual([]);
    const ids = new Set(found.map(([, id]) => id));
    expect(HEAVY_METAL_INVENTIONS.filter((one) => one.list === undefined && !ids.has(one.id)).map((one) => one.id)).toEqual([]);
    expect(ids).toContain(SUPPORT_GUN_SMALL_BIN);
    expect(HEAVY_METAL_GEAR.flatMap((group) => group.items)).toHaveLength(HEAVY_METAL_INVENTIONS.length + HEAVY_METAL_INVENTIONS.filter((one) => one.shots !== undefined).length + 1);
  });
});
