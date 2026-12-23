// Airships over 300 tons and naval vessels over 300 tons, by the worked examples of Tactical Operations: Advanced Units and Equipment (pp. 53-73).
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { mountsOnSize } from "./availability";
import { checkSv } from "./checks";
import { armorCell, armorLocations, baseSlots, crewTally, engineTons, flankMP, maxArmorPoints, maxTurrets, newSvRecord, structuralIntegrity, structurePoints, structureTons, svLocationName, turretTons, withDefaults } from "./sv";
import type { SupportVehicleRecord } from "./sv";

const catalog = await loadCatalog();
const build = (fields: Partial<SupportVehicleRecord> & Pick<SupportVehicleRecord, "tons">, motive: "airship" | "naval"): SupportVehicleRecord => ({ ...newSvRecord({ motive, tons: fields.tons, rulesLevel: "advanced", year: 3075 }), ...fields });
// The book's own airship and battle cruiser.
const cloudNine = () => build({ tons: 1000, structure: { rating: "E", mods: [] }, cruise: 1, engine: { type: "fusion", rating: "E" } }, "airship");
const jormungand = (more: Partial<SupportVehicleRecord> = {}) => build({ tons: 60_000, structure: { rating: "C", mods: ["armored"] }, cruise: 6, engine: { type: "fusion", rating: "C" }, turret: true, turrets: 5, armor: { bar: 5, rating: "D", points: Object.fromEntries(["f", "fl", "fr", "bl", "br", "b", "t", "t2", "t3", "t4", "t5"].map((l) => [l, 1])) }, ...more }, "naval");
const errors = (record: SupportVehicleRecord) => checkSv(record, catalog).filter((f) => f.level === "error").map((f) => f.message);

describe("large airships and large naval vessels", () => {
  it("builds the Cloud Nine airship as the book does", () => {
    const r = cloudNine();
    expect([structureTons(r), engineTons(r), structuralIntegrity(r), baseSlots(r)]).toEqual([255, 45, 20, 45]);
    const { base, officers } = crewTally(r, catalog);
    expect([base, officers, maxArmorPoints(r), errors(r)]).toEqual([5, 1, 139, []]);
  });
  it("builds the Jormungand battle cruiser as the book does", () => {
    const r = jormungand();
    expect([structureTons(r), engineTons(r), flankMP(r), structurePoints(r), baseSlots(r), maxTurrets(r)]).toEqual([17_595, 32_400, 9, 60, 635, 9]);
    const { base, officers } = crewTally(r, catalog);
    expect([base, officers, armorLocations(r).length, errors(r)]).toEqual([15, 3, 11, []]);
    expect(["t", "t5"].map((code) => svLocationName(code, r))).toEqual(["Turret 1", "Turret 5"]);
  });
  it("weighs each turret by itself, and keeps the number of turrets with the record", () => {
    const lrm = (location: string) => ({ id: location, equipmentId: "lrm-15-is", name: "LRM 15", location });
    const r = jormungand({ turrets: 2, mounts: [lrm("t"), lrm("t2")] });
    expect(turretTons(r, catalog)).toBe(2);
    expect(withDefaults(structuredClone(r) as unknown as Record<string, unknown>)?.turrets).toBe(2);
  });
  it("gives a turret for each hex of length, and one to every other unit", () => {
    expect([500, 6000, 12_000, 30_000, 100_000].map((tons) => maxTurrets({ motive: "naval", tons }))).toEqual([1, 3, 5, 7, 9]);
    expect(maxTurrets({ motive: "naval", tons: 300 })).toBe(1);
    expect(errors(jormungand({ tons: 5000, turrets: 4 }))).toContain("A unit of this type and weight has at most 3 turrets; this one is given 4.");
  });
  it("leaves the naval unit and the airship of 300 tons as they were", () => {
    const small = build({ tons: 300 }, "naval");
    expect([armorLocations(small), structurePoints(small), baseSlots(small), maxArmorPoints(small)]).toEqual([["f", "l", "r", "b"], 30, 35, 104]);
    expect(armorCell(5, "F", "airship", 1000)).toEqual({ kg: 26 });
  });
  it("offers sub-capital weapons to large tracked, rail and naval units, with a big reactor and advanced fire control", () => {
    const piranha = catalog.byId("piranha-is");
    if (piranha === undefined) throw new Error("no Piranha");
    const on = (motive: string, tons: number) => mountsOnSize(piranha, { motive, tons });
    expect([on("naval", 22_000), on("tracked", 200), on("rail", 600), on("naval", 300), on("airship", 1000), on("wheeled", 160)]).toEqual([true, true, true, false, false, false]);
    const armed = (more: Partial<SupportVehicleRecord>) => errors(jormungand({ mounts: [{ id: "a", equipmentId: "piranha-is", name: "Piranha", location: "f" }], ...more }));
    expect(armed({ fireControl: "advanced", engine: { type: "fusion", rating: "D" } })).toEqual([]);
    expect(armed({})).toEqual(["Piranha needs a fusion or fission engine of Tech Rating D or better.", "Piranha needs advanced fire control."]);
  });
});
