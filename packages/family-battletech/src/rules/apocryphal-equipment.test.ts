// An older book's item in a current edition (plan 1998, task 5): offered at Licensed non-canon, at the source book's page, with a
// derived BV2 and the BV1 beside it, and priced by the book that lists it.
import { beforeAll, describe, expect, it } from "vitest";
import { equipmentAvailable } from "./availability";
import { battleValueOf } from "./battle-value";
import { battleValue1 } from "./bv1";
import { bv1Beside } from "./bv-both";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyToEdition } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { levelItems, lowestLevelFor } from "./levels";
import type { MechRecord } from "./mech";

const MR = "BattleTech Master Rules, Revised Edition";
const MT = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A Clan 50-ton biped carrying an LRM 5 and one ton of the ammunition named. */
const lrm = (editionId: string, ammo: string, rulesLevel: MechRecord["rulesLevel"] = "licensed-noncanon"): MechRecord =>
  bipedRecord({
    editionId,
    techBase: "clan",
    year: null,
    rulesLevel,
    mounts: [mount("lrm", "lrm-5-clan", "RT", 0), mount("ammo", ammo, "LT", 0)],
  });

const targeting = (system: string): MechRecord =>
  bipedRecord({
    editionId: "total-warfare",
    year: null,
    rulesLevel: "licensed-noncanon",
    mounts: [mount("sys", system, "CT", 1), mount("ml1", "medium-laser-is", "RT", 1), mount("ml2", "medium-laser-is", "LT", 1)],
  });

describe("an earlier book's item in Total Warfare", () => {
  it("is offered at Licensed non-canon, and not below it", () => {
    const offered = (level: "licensed-noncanon" | "experimental"): string[] => catalog.offered("total-warfare", { techBase: "clan", year: null, level }).map((row) => row.id);
    expect(offered("licensed-noncanon")).toContain("ammo-swarm-i-clan");
    expect(offered("experimental")).not.toContain("ammo-swarm-i-clan");
  });

  it("is read at Licensed non-canon, cited to the older book's list", () => {
    const row = catalog.rowFor("ammo-swarm-i-clan", "total-warfare");
    expect(row?.rulesLevel).toBe("licensed-noncanon");
    expect(row?.levelCite).toEqual({ book: MR, page: 143 });
  });

  it("is a level item, and makes the record Licensed non-canon", () => {
    const record = lrm("total-warfare", "ammo-swarm-i-clan");
    expect(levelItems(record, catalog).map((item) => `${item.what}:${item.name}:${item.level}`)).toContain("equipment:Swarm-I LRM Ammo:licensed-noncanon");
    expect(lowestLevelFor(record, catalog)).toBe("licensed-noncanon");
  });

  it("has no date limit, because the older book prints no dates", () => {
    const row = catalog.rowFor("ammo-swarm-i-clan", "total-warfare");
    expect(row).toBeDefined();
    if (row === undefined) return;
    expect(equipmentAvailable(row, lrm("total-warfare", "ammo-swarm-i-clan", "experimental"), catalog)).toBe(false);
    expect(equipmentAvailable(row, { ...lrm("total-warfare", "ammo-swarm-i-clan"), year: 3025 }, catalog)).toBe(true);
  });

  it("keeps the older book's change table (the incendiary round feeds an autocannon)", () => {
    expect(catalog.rowFor("ammo-incendiary-ac-is", "total-warfare")?.feeds).toEqual(["ac"]);
  });

  it("is offered to a vehicle too (the flare round on a tank)", () => {
    const offered = (level: "licensed-noncanon" | "experimental"): string[] =>
      catalog.offered("total-warfare", { techBase: "inner-sphere", year: 3025, unit: "vehicle", level }).map((row) => row.id);
    expect(offered("licensed-noncanon")).toContain("ammo-flare-lrm-is");
    expect(offered("experimental")).not.toContain("ammo-flare-lrm-is");
  });

  it("gives the same answers in the Core Rulebook / TechManual", () => {
    expect(catalog.rowFor("ammo-swarm-i-clan", "bcr-tm")?.levelCite).toEqual({ book: MR, page: 143 });
    expect(catalog.offered("bcr-tm", { techBase: "clan", year: null, level: "licensed-noncanon" }).map((row) => row.id)).toContain("ammo-swarm-i-clan");
  });
});

describe("the derived Battle Value 2 of an earlier book's item", () => {
  it("values a special round as a ton of the standard ammunition of its launcher", () => {
    const record = lrm("total-warfare", "ammo-swarm-i-clan");
    const standard = lrm("total-warfare", "ammo-lrm-5-clan");
    const bv = battleValueOf(record, catalog);
    // Swarm-I carries the Alternative Munitions Table's 0.2 on top (TO:AUE p. 198; owner ruling 2026-12-07, as Mordel does).
    expect(bv.offensive.ammunition).toBeCloseTo(battleValueOf(standard, catalog).offensive.ammunition * 1.2);
    expect(bv.unvalued).toEqual([]);
    expect(bv.derivedItems).toContain("Swarm-I LRM Ammo");
    const line = bv.derived?.find((entry) => entry.name === "Swarm-I LRM Ammo");
    expect(line?.working).toMatch(/standard ammunition/);
    expect(line?.cites.map((cite) => cite.book)).toEqual([MR, "TechManual"]);
  });

  it("applies an older targeting system's share to the weapons it links", () => {
    const bv = battleValueOf(targeting("variable-range-targeting-is"), catalog);
    for (const id of ["ml1", "ml2"]) {
      const line = bv.offensive.weapons.find((weapon) => weapon.mountId === id);
      expect(line?.modifiedBv).toBeCloseTo((line?.unmodifiedBv ?? 0) * 1.1, 6);
      expect(line?.derived?.working).toMatch(/Maximum Tech/);
    }
    expect(bv.derivedItems).toContain("Variable-Range Targeting System");
  });
});

describe("the BV1 beside the BV2", () => {
  it("is the figure the older edition's own system works on the fitted record, with nothing left out", () => {
    const record = lrm("total-warfare", "ammo-swarm-i-clan");
    const copy = copyToEdition(record, "master-rules-revised", catalog);
    const beside = bv1Beside(record, catalog);
    expect(beside?.total).toBe(battleValue1(copy.record, catalog).total);
    expect(beside?.atLeast).toBe(false);
    expect(beside?.book).toBe("Master Rules, Revised");
  });

  it("says at least when the older book lacks something the record carries, and names it", () => {
    const record = bipedRecord({
      editionId: "total-warfare",
      year: null,
      rulesLevel: "licensed-noncanon",
      mounts: [mount("hppc", "heavy-ppc-is", "RT", 0), mount("ammo", "ammo-swarm-i-clan", "LT", 0)],
    });
    const beside = bv1Beside(record, catalog);
    expect(beside?.atLeast).toBe(true);
    expect(beside?.leftOut).toContain("Heavy PPC");
  });

  it("is shown on no record without an apocryphal item", () => {
    expect(bv1Beside(bipedRecord({ editionId: "total-warfare" }), catalog)).toBeUndefined();
  });
});

describe("the cost of an earlier book's item", () => {
  it("prices an older sensor package in the sensors line, cited to Maximum Tech", () => {
    const cost = unitCost(targeting("variable-range-targeting-is"), catalog);
    const sensors = cost.lines.find((line) => line.label === "Sensors");
    // Maximum Tech prices the package by the 'Mech's tonnage (10,000 x 50), its Sensors row replacing the standard sensors'.
    expect(sensors?.cost).toBe(500_000);
    expect(sensors?.cite).toEqual({ book: MT, page: 87 });
    expect(cost.lines.some((line) => /Targeting/i.test(line.label))).toBe(false);
  });

  it("lists an item the older book prints no price for as unpriced, and borrows nothing", () => {
    const cost = unitCost(targeting("long-range-targeting-is"), catalog);
    const item = cost.unpriced.find((entry) => entry.id === "long-range-targeting-is");
    expect(item?.why).toBe("Master Rules, Revised prints no price for it");
  });
});
