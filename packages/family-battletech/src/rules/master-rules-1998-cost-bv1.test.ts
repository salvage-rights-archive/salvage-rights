// The C-bill price and the Battle Value 1 of a 'Mech under BattleTech Master Rules (1998): its own cost tables (printed pp. 136-138) and its own Battle Value system
// (pp. 139-145), read against the page images (audit C sections 4 and 5). Plan 1998, task 10.
import { beforeAll, describe, expect } from "vitest";
import { BOOKS, editionName, offeredEditions, bvLabel } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import { battleValue1, speedFactor1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { ammoPriceOf, priceOf, unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { MASTER_RULES_1998 as EDITION, goshawk, wasp, wyvern } from "./master-rules-1998-fixtures";
import { maySplitRow } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { eachRow } from "./each-row";

const BOOK = "BattleTech Master Rules";
const REVISED = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const row = (id: string, editionId = EDITION) => {
  const found = catalog.rowFor(id, editionId);
  if (!found) throw new Error(`no row ${id} under ${editionId}`);
  return found;
};
/** The line of a cost result that names an item, or undefined. */
const line = (cost: ReturnType<typeof unitCost>, pattern: RegExp) => cost.lines.find((item) => pattern.test(item.label));

describe("price and BV1 under the 1998 book", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["prices the Wasp WSP-1A at the printed 1,646,640, its ton of SRM 2 ammunition bought at the 1998 price list", () => {
      // The same sum Revised prints: structure 1,295,200 + weapons 50,000 + ammunition 27,000, times 1 + 20 / 100.
      const cost = unitCost(wasp(), catalog);
      expect(cost.unpriced).toEqual([]);
      expect(cost.total).toBe(1_646_640);
      expect(cost.total).toBe(unitCost(wasp({ editionId: REVISED }), catalog).total);
      expect(cost.lines[0]?.cite).toEqual({ book: BOOK, page: 136 }); // the BattleMech Costs Table
      const bin = line(cost, /Ammo/);
      expect([bin?.cost, bin?.how, bin?.cite]).toEqual([27_000, "27,000 x 1 t", { book: BOOK, page: 138 }]);
    }],

    ["prices the Wyvern as Revised does, and 4,350 above the figure printed for it (Revised p. 120)", () => {
      const mine = unitCost(wyvern(), catalog).total;
      expect(mine).toBe(unitCost(wyvern({ editionId: REVISED }), catalog).total);
      // The 1998 sheet's digit is blurred (plan Q17), and ours is 3,475,215 against the 3,470,865 Revised prints: 3,000 before the book's 1.45 multiplier, 4,350 in the
      // total. Every part is priced from the book's own table and nothing was fitted to the printed figure, as plan 9 did for the Atlas.
      expect(mine).toBe(3_475_215);
    }],

    ["prices the Light Active Probe 150,000 and the Long Tom 450,000 with its ammunition 10,000, all on p. 138", () => {
      // The price list prints one Light Active Probe row for both tech bases; the catalog's row for it is the Clan one.
      expect(priceOf(row("light-active-probe-clan"), EDITION)).toMatchObject({ price: 150_000, cite: { book: BOOK, page: 138 } });
      expect(priceOf(row("long-tom-artillery-is"), EDITION)).toMatchObject({ price: 450_000, cite: { book: BOOK, page: 138 } });
      expect(ammoPriceOf(row("ammo-long-tom-artillery-is"), EDITION)).toMatchObject({ price: { perTon: 10_000 }, cite: { book: BOOK, page: 138 } });
    }],

    ["leaves a ton of Clan FASCAM unpriced, at the price list that prints no price for it (p. 138)", () => {
      // FASCAM is the Clan Arrow IV round in 1998 (reading 8): the book lists it (p. 71) and prices it nowhere.
      const base = bipedRecord({ editionId: EDITION, techBase: "clan", year: null, rulesLevel: "standard", tons: 50 });
      const record: MechRecord = {
        ...base,
        chassis: { ...base.chassis, engine: { type: "standard", rating: 200 }, heatSinks: { type: "single", count: 12 } },
        mounts: [mount("arrow", "arrow-iv-clan", "RT", null), mount("fascam", "ammo-thunder-fascam-artillery-clan", "LT", null)],
      };
      const cost = unitCost(record, catalog);
      expect(cost.unpriced.map((item) => [item.id, item.why])).toEqual([["ammo-thunder-fascam-artillery-clan", "Master Rules (1998) prints no price for it (p. 138)"]]);
    }],

    ["works the Goshawk example of p. 145 to its printed 2,243, cited pp. 139-145", () => {
      const bv = battleValue1(goshawk(), catalog);
      expect(bv.complete).toBe(true);
      expect(bv.unvalued).toEqual([]);
      expect(bv.total).toBe(2_243);
      expect(bv.cite).toEqual({ book: BOOK, firstPage: 139, lastPage: 145 });
      // Every step is Revised's: the two books print the same method and the same table rows for this 'Mech.
      expect(battleValue1(goshawk({ editionId: REVISED }), catalog).total).toBe(2_243);
    }],

    ["keeps an Inner Sphere C3 master out of note A: no 200 for Arrow IV homing with a C3 master, and the 200 with a TAG at p. 143", () => {
      const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 50 });
      const arrow: Mount[] = [mount("arrow", "arrow-iv-is", "RT", null), mount("homing", "ammo-arrow-iv-homing-is", "LT", null)];
      const record = (extra: Mount[], editionId = EDITION): MechRecord => ({
        ...base,
        editionId,
        chassis: { ...base.chassis, engine: { type: "standard", rating: 200 }, heatSinks: { type: "single", count: 20 } },
        mounts: [...arrow, ...extra],
      });
      const noteA = (r: MechRecord) => battleValue1(r, catalog).additions?.find((addition) => addition.label.startsWith("Arrow IV with homing missiles"));
      const master: Mount = mount("c3", "c3-computer-master-is", "CT", null);
      // The 1998 Inner Sphere note A prints Arrow IV homing and TAG only, so a C3 master adds nothing (audit C difference 26).
      expect(noteA(record([master]))).toBeUndefined();
      expect(noteA(record([master], REVISED))?.points).toBe(200);
      const withTag = noteA(record([mount("tag", "tag-is", "HD", null)]));
      expect(withTag?.points).toBe(200);
      expect(withTag?.label).toContain("note A, p. 143");
      expect(noteA(record([mount("tag", "tag-is", "HD", null)], REVISED))?.label).toContain("note A, p. 157");
    }],

    ["reads a speed total of 1 as 0.54, the row the FASA errata adds to p. 140", () => {
      // The 1998 printing's Speed Factor Table starts at 2 (audit C 5.2); the erratum for the fourth printing (three daggers) adds rows 0 (0.44) and 1 (0.54), which the
      // table keeps for both books so one figure serves them.
      expect(speedFactor1(0)).toBe(0.44);
      expect(speedFactor1(1)).toBe(0.54);
    }],

    ["takes 20 a ton for explosive ammunition by the lines of p. 140 as the FASA errata words them: standard and XL engines, and the next location inward for an arm", () => {
      // Master Rules errata, FASA printings, as of 1 October 2000, p. 140 (three daggers): the center torso, legs and head line, and the arm line (CASE in the arm's location or the next
      // location inward on the Damage Transfer Diagram), read "Inner Sphere 'Mechs with standard engines"; the XL line (anywhere) and the Clan line (center torso, legs, head) are the
      // book's own. The 1998 book has no Light engine, so the standard-engine lines are the only ones left for a non-XL Inner Sphere 'Mech.
      const inner = (engine: string, mounts: Mount[]): MechRecord => {
        const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 50 });
        return { ...base, chassis: { ...base.chassis, engine: { type: engine, rating: 200 }, heatSinks: { type: "single", count: 10 } }, mounts };
      };
      const ammo = (loc: Mount["location"]): Mount => mount("ammo", "ammo-ac-10-is", loc, null);
      const case1 = (loc: Mount["location"]): Mount => mount("case", "case-is", loc, null);
      const lost = (record: MechRecord) => battleValue1(record, catalog).defensive.explosiveAmmo;
      for (const loc of ["CT", "HD", "LL"] as const) expect(lost(inner("standard", [ammo(loc), case1(loc)])), loc).toBe(20);
      expect(lost(inner("standard", [ammo("LT")]))).toBe(20);
      expect(lost(inner("standard", [ammo("LT"), case1("LT")]))).toBe(0);
      expect(lost(inner("standard", [ammo("LA"), case1("LT")]))).toBe(0); // the next location inward from the left arm is the left torso
      expect(lost(inner("standard", [ammo("LA"), case1("RT")]))).toBe(20);
      expect(lost(inner("xl", [ammo("LT"), case1("LT")]))).toBe(20); // the XL line: anywhere
      expect(lost(inner("xl", [ammo("LA"), case1("LT")]))).toBe(20);
      expect(catalog.rowFor("ammo-ac-10-is", EDITION)).toBeDefined();
      expect(rulesetOf(EDITION).parts?.has("engine:light")).toBe(false); // no Light engine in this book
    }],

    ["does not let a Long Tom split between two locations, and cites the Critical Space Table on p. 109", () => {
      // Master Rules errata, FASA printings, as of 1 October 2000, p. 114 (one dagger) cuts the Long Tom from the pieces the Criticals rule lets split, and p. 75 (one dagger)
      // says the Critical Space Table is on p. 109, which is the page this edition cites for the slots check (map 115 to 109).
      const rules = rulesetOf(EDITION).rules;
      expect(rules?.splitExtra ?? []).not.toContain("long-tom-artillery");
      expect(maySplitRow(row("long-tom-artillery-is"), rules)).toBe(false);
      expect(maySplitRow(row("arrow-iv-is"), rules)).toBe(true);
      expect(rules?.checkPages.slots).toBe(109);
    }],

    ["leaves a Heavy Gauss Rifle unpriced at Unlimited, naming the 1998 tables and pp. 143-144", () => {
      const record = wasp({ rulesLevel: "unlimited", mounts: [...wasp().mounts, { ...mount("hg", "heavy-gauss-rifle-is", "CT", null), name: "Heavy Gauss Rifle" }] });
      const bv = battleValue1(record, catalog);
      expect(bv.complete).toBe(false);
      expect(bv.unvalued.find((item) => item.name === "Heavy Gauss Rifle")?.why).toBe(`the tables of ${BOOK} (pp. 143-144) print no BV1 figure for it`);
    }],

    ["labels its 'Mechs BV1, is offered by its book's date among the older editions, and is named Master Rules (1998)", () => {
      expect(bvLabel(EDITION, "mech")).toBe("BV1");
      expect(bvLabel(EDITION, "omnimech")).toBe("BV1");
      expect(bvLabel(EDITION, "vehicle")).toBe("BV1"); // Task 11 builds the vehicle's too
      expect(bvLabel(EDITION, "infantry")).toBe("BV1"); // Task 12 builds infantry and battle armor
      expect(bvLabel(EDITION, "battlearmor")).toBe("BV1");
      const offered = offeredEditions();
      expect(offered.map((edition) => edition.id)).toEqual(["bcr-tm", "total-warfare", "master-rules-revised", "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990", "manual-1987", "second-edition", "battledroids"]);
      // The older editions follow their books' dates, newest first, as the picker shows them.
      const older = offered.slice(2);
      const printed = older.map((edition) => BOOKS[edition.books[0]?.title ?? ""]?.printed ?? "");
      expect(printed).toEqual([...printed].sort((a, b) => b.localeCompare(a)));
      expect(older.map((edition) => edition.name)).toEqual(["Master Rules, Revised", "Master Rules (1998)", "BattleTech (Fourth Edition)", "Rules of Warfare (1995)", "BattleTech (Third Edition)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)", "Battledroids"]);
      expect(editionName(EDITION)).toBe("Master Rules (1998)");
      expect(BOOKS[BOOK]?.printed).toBe("1998-01");
    }],
  ])("price and BV1 under the 1998 book: %s", (_name, run) => run());
});
