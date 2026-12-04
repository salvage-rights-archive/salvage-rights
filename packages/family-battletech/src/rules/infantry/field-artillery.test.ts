// Field artillery under the current rules (Tactical Operations: Advanced Units and Equipment pp. 122-123, read on the page image): one piece to a platoon, a crew of troopers equal to the piece's tons, and only
// for a motorized platoon or a wheeled or tracked mechanized one. The Long Tom (30 t, p. 217) is one of the pieces the page names, so it is offered; every piece is held to the same three rules.
import { beforeAll, describe, expect, it } from "vitest";
import { FIELD_ARTILLERY_ID } from "../../data/infantry-tables";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { checkInfantry } from "./checks";
import { fieldArtilleryOffered, newInfantryRecord, platoonOf } from "./platoon";
import type { InfantryRecord } from "./platoon";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A platoon of `squads` squads of `perSquad` at the Advanced level, with one field artillery piece. */
const towed = (piece: string, motive: string, squads: number, perSquad: number, patch: Partial<InfantryRecord> = {}): InfantryRecord => ({
  ...newInfantryRecord({ motive, rulesLevel: "advanced", techBase: piece.endsWith("-clan") ? "clan" : "inner-sphere" }, "t"),
  squads,
  perSquad,
  fieldArtillery: piece,
  ...patch,
});
const fieldFindings = (record: InfantryRecord) => checkInfantry(record, catalog).filter((f) => f.check.startsWith("field-")).map((f) => f.check);

describe("the Long Tom as infantry field artillery (TO:AUE pp. 122-123)", () => {
  it("is a piece the page names, offered to an Advanced platoon, weighing 30 tons", () => {
    expect(FIELD_ARTILLERY_ID.test("long-tom-artillery-is")).toBe(true);
    expect(catalog.byId("long-tom-artillery-is")?.tons).toBe(30);
    // The Long Tom row is a vehicle's in the catalog, so the list of pieces has to look past the BattleMech list (p. 123: Available To CI).
    const want = { editionId: "total-warfare", techBase: "inner-sphere" as const, year: null, level: "advanced" as const };
    expect(fieldArtilleryOffered(catalog, want).map((r) => r.id)).toContain("long-tom-artillery-is");
    expect(fieldArtilleryOffered(catalog, { ...want, level: "standard" })).toEqual([]);
  });
  it("needs a crew of 30, so only a full motorized platoon of 30 can tow it", () => {
    // 6 squads of 5 is 30 troopers: the whole platoon crews the piece, which has to be exactly that.
    const full = towed("long-tom-artillery-is", "motorized", 6, 5);
    expect([platoonOf(full, catalog).artilleryCrew, platoonOf(full, catalog).troopers]).toEqual([30, 30]);
    expect(fieldFindings(full)).toEqual([]);
    // One trooper short is a crew error.
    expect(fieldFindings(towed("long-tom-artillery-is", "motorized", 29, 1))).toEqual(["field-artillery-crew"]);
    // A tracked platoon is at most 28 and a wheeled one 24: neither can crew it.
    expect(fieldFindings(towed("long-tom-artillery-is", "tracked", 4, 7))).toEqual(["field-artillery-crew"]);
    expect(fieldFindings(towed("long-tom-artillery-is", "wheeled", 4, 6))).toEqual(["field-artillery-crew"]);
  });
  it("is held to the crew beside field guns: no troopers are left to man a gun", () => {
    const withGun = towed("long-tom-artillery-is", "motorized", 6, 5, { fieldGun: { weapon: "ac-2-is", count: 1 } });
    expect(fieldFindings(withGun)).toContain("field-crew");
  });
});

describe("every field artillery piece, from pp. 122-123", () => {
  it("is one to a platoon: the record holds a single piece", () => {
    const record = towed("thumper-artillery-is", "motorized", 4, 8);
    expect(typeof record.fieldArtillery).toBe("string");
    expect(Array.isArray(record.fieldArtillery)).toBe(false);
  });
  it("needs troopers equal to its tons: Arrow IV 15 (Inner Sphere) or 12 (Clan), Thumper 15, Sniper 20, Long Tom 30, and the cannons 10, 15 and 20 (p. 217)", () => {
    const tons: [string, number][] = [["arrow-iv-is", 15], ["arrow-iv-clan", 12], ["thumper-artillery-is", 15], ["sniper-artillery-is", 20], ["long-tom-artillery-is", 30], ["thumper-cannon-is", 10], ["sniper-cannon-is", 15], ["long-tom-cannon-is", 20]];
    for (const [id, t] of tons) {
      expect([id, catalog.byId(id)?.tons], id).toEqual([id, t]);
      expect([id, platoonOf(towed(id, "motorized", 30, 1), catalog).artilleryCrew], id).toEqual([id, t]);
      // A platoon of exactly that many crews it, one trooper fewer does not.
      expect([id, fieldFindings(towed(id, "motorized", t, 1))], id).toEqual([id, []]);
      expect([id, fieldFindings(towed(id, "motorized", t - 1, 1))], id).toEqual([id, ["field-artillery-crew"]]);
    }
  });
  it("is for a motorized platoon or a wheeled or tracked mechanized one, and for no other motive", () => {
    expect(fieldFindings(towed("sniper-artillery-is", "motorized", 4, 6))).toEqual([]);
    expect(fieldFindings(towed("sniper-artillery-is", "wheeled", 4, 6))).toEqual([]);
    expect(fieldFindings(towed("sniper-artillery-is", "tracked", 4, 7))).toEqual([]);
    for (const motive of ["foot", "jump", "hover"]) expect(fieldFindings(towed("sniper-artillery-is", motive, 4, 5)), motive).toContain("field-motive");
  });
  it("is an Advanced option", () => {
    expect(fieldFindings({ ...towed("sniper-artillery-is", "motorized", 4, 6), rulesLevel: "standard" })).toContain("field-level");
  });
});
