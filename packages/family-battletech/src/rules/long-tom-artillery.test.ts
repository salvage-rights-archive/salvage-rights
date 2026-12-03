// The Long Tom artillery piece as a current-rules row (Tactical Operations: Advanced Units and Equipment printed pp. 96, 195, 197, 216, 217, read against the page images),
// its Master Rules, Revised figures as that edition's overlay, and the Long Tom Cannon (a different item) that a current-rules 'Mech does mount.
import { beforeAll, describe, expect, it } from "vitest";
import { WEAPON_BV } from "../data/bv";
import { MUNITION_PRICE } from "../data/cost";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { ammoPriceOf, priceOf } from "./cost";

const TO = "Tactical Operations: Advanced Units and Equipment";
const EDITION = "master-rules-revised";
const CURRENT = ["total-warfare", "bcr-tm"];
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const row = (id: string, editionId: string): EquipmentRow => {
  const found = catalog.rowFor(id, editionId);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};
const offeredTo = (editionId: string, techBase: "inner-sphere" | "clan", unit: "mech" | "industrialmech" | "vehicle", level: "advanced" | "experimental" = "experimental") =>
  catalog.offered(editionId, { techBase, year: null, unit, level }).map((r) => r.id);

describe("the Long Tom artillery piece under the current editions (TO:AUE pp. 216-217)", () => {
  it("carries the table's figures on a row of each tech base: 30 tons, heat 20, 25A, five shots a ton, Advanced, pre-spaceflight", () => {
    for (const editionId of CURRENT) {
      for (const base of ["is", "clan"] as const) {
        const gun = row(`long-tom-artillery-${base}`, editionId);
        expect([gun.tons, gun.heat, gun.damage, gun.type, gun.rulesLevel, gun.availability, gun.onlyEditions, gun.splittable]).toEqual([30, 20, "25A", "AE, S, F", "advanced", [{ from: 1950 }], undefined, undefined]);
        expect([gun.cite, gun.playCite, gun.techBase]).toEqual([{ book: TO, page: 217 }, { book: TO, page: 216 }, base === "is" ? "inner-sphere" : "clan"]);
        expect(gun.mapsheets).toBeUndefined();
        const ammo = row(`ammo-long-tom-artillery-${base}`, editionId);
        expect([ammo.shotsPerTon, ammo.tons, ammo.slots, ammo.rulesLevel, ammo.onlyEditions]).toEqual([5, 1, 1, "advanced", undefined]);
      }
    }
  });
  it("is a combat vehicle's one item, and a support vehicle's 15 slots (the table's CV and SV columns), and no 'Mech's (its M column is NA)", () => {
    for (const editionId of CURRENT) {
      const gun = row("long-tom-artillery-is", editionId);
      expect([gun.units, gun.by?.vehicle?.slots, gun.by?.vehicle?.note]).toEqual([["vehicle"], 1, "Support vehicle: 15 slots"]);
      for (const base of ["inner-sphere", "clan"] as const) {
        const id = base === "clan" ? "long-tom-artillery-clan" : "long-tom-artillery-is";
        expect(offeredTo(editionId, base, "vehicle")).toContain(id);
        expect(offeredTo(editionId, base, "mech")).not.toContain(id);
        expect(offeredTo(editionId, base, "industrialmech")).not.toContain(id);
        expect(offeredTo(editionId, base, "vehicle", "advanced")).toContain(id);
      }
    }
  });
  it("is worth 368 (Inner Sphere) or 560 (Clan) with ammunition at 46, priced 450,000 with ammunition at 10,000 a ton", () => {
    const bvRows = WEAPON_BV.flatMap((group) => group.rows);
    expect(bvRows.find((r) => r[0] === "long-tom-artillery-is")?.slice(0, 3)).toEqual(["long-tom-artillery-is", 368, 46]);
    expect(bvRows.find((r) => r[0] === "long-tom-artillery-clan")?.slice(0, 3)).toEqual(["long-tom-artillery-clan", 560, 46]);
    for (const base of ["is", "clan"]) {
      const price = priceOf(row(`long-tom-artillery-${base}`, "total-warfare"));
      expect([price?.price, price?.cite]).toEqual([450_000, { book: TO, page: 217 }]);
      expect(MUNITION_PRICE.rows[`ammo-long-tom-artillery`]).toEqual({ perTon: 10_000 });
      // A current book prices no ammunition into a unit's cost (TechManual p. 282); Master Rules, Revised buys it, at the same ton price.
      expect(ammoPriceOf(row(`ammo-long-tom-artillery-${base}`, EDITION), EDITION)?.price).toEqual({ perTon: 10_000 });
      expect(priceOf(row(`long-tom-artillery-${base}`, EDITION), EDITION)?.price).toBe(450_000);
    }
  });
});

describe("the Long Tom artillery piece under Master Rules, Revised (printed pp. 122-123)", () => {
  it("keeps the book's own figures: damage 20 in the target hex and 10 beside it, 20 mapsheets, 30 slots", () => {
    for (const base of ["is", "clan"]) {
      const gun = row(`long-tom-artillery-${base}`, EDITION);
      expect([gun.damage, gun.mapsheets, gun.slots, gun.tons, gun.heat, gun.units]).toEqual(["20/10", 20, 30, 30, 20, ["vehicle"]]);
    }
    expect(row("long-tom-artillery-is", EDITION).by?.vehicle?.slots).toBe(1);
  });
});

describe("the Long Tom Cannon, which a current-rules 'Mech does mount (TO:AUE pp. 216-217)", () => {
  it("is offered to a BattleMech and an IndustrialMech under both current editions with the table's figures", () => {
    for (const editionId of CURRENT) {
      for (const base of ["is", "clan"] as const) {
        const id = `long-tom-cannon-${base}`;
        const techBase = base === "is" ? "inner-sphere" : "clan";
        expect(offeredTo(editionId, techBase, "mech")).toContain(id);
        expect(offeredTo(editionId, techBase, "industrialmech")).toContain(id);
        const cannon = row(id, editionId);
        expect([cannon.tons, cannon.slots, cannon.heat, cannon.damage, cannon.range, cannon.type, cannon.rulesLevel, cannon.splittable, cannon.cite]).toEqual([
          20, 15, 20, "20A", [4, 6, 13, 20], "DB, AE, F", "experimental", true, { book: TO, page: 217 },
        ]);
      }
    }
  });
});
