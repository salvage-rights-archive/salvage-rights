// Owner ruling B12 (2026-12-09): a design built in an item's prototype years is Experimental, and the rules check says which item and which years.
// A design set lower is raised to Experimental and told so, in place of the level finding. IO:AE p. 27 gives the rule; the years are the catalog's. The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { newAeroRecord } from "./aero";
import { aeroLowestLevel, checkAero } from "./aero-checks";
import { newBaRecord } from "./battlearmor/record";
import { checkBa } from "./battlearmor/checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { checkInfantry } from "./infantry/checks";
import { newInfantryRecord } from "./infantry/platoon";
import { checkProto, protoLowestLevel } from "./protomech/checks";
import { newProtoRecord } from "./protomech/record";
import { checkSv } from "./support-vehicle/checks";
import { newSvRecord } from "./support-vehicle/sv";
import { checkVehicle } from "./vehicle/checks";
import { vehicleLowestLevel } from "./vehicle/copy";
import { newVehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Said = { level: string; message: string; cite?: unknown };
/** Set to Standard: one note says the design was raised, naming the item and years, and nothing complains of the level. */
const expectRaised = (found: Said[], years: string) => {
  expect(notes(found)).toContainEqual(expect.stringContaining(`(${years}), so the design is raised from Standard to Experimental rules.`));
  expect(found.filter((f) => f.level !== "note" && /experimental|prototype/i.test(f.message))).toEqual([]);
};
const LBX_YEARS = "prototype 3055, production 3058";
const notes = (found: Said[]) => found.filter((f) => f.level === "note" && f.message.includes("is a prototype in")).map((f) => f.message);
const mount = (equipmentId: string) => ({ id: "m0", equipmentId, name: equipmentId });
const LBX = "lb-2-x-ac-is"; // prototype 3055, production 3058
const lbxNote = [expect.stringContaining("is a prototype in 3056 (prototype 3055, production 3058); it needs Experimental rules.")];

describe("a design in an item's prototype years", () => {
  it("combat vehicle: rated Experimental, with a note naming the item and years", () => {
    const record = { ...newVehicleRecord({ id: "v", year: 3056, motive: "tracked", tons: 50 }), rulesLevel: "experimental" as const, mounts: [{ ...mount(LBX), location: "f" }] };
    expect(notes(checkVehicle(record, catalog))).toEqual(lbxNote);
    expect(vehicleLowestLevel(record, catalog)).toBe("experimental");
    expect(notes(checkVehicle({ ...record, year: 3060 }, catalog))).toEqual([]);
    expectRaised(checkVehicle({ ...record, rulesLevel: "standard" }, catalog), LBX_YEARS);
  });

  it("combat vehicle: an engine in its prototype years too (Light Fusion, prototype 3055, production 3062)", () => {
    const record = { ...newVehicleRecord({ id: "v", year: 3056, motive: "tracked", tons: 50 }), rulesLevel: "experimental" as const, engine: { type: "light" } };
    expect(notes(checkVehicle(record, catalog))).toEqual([expect.stringContaining("(prototype 3055, production 3062)")]);
  });

  it("Support Vehicle", () => {
    const record = { ...newSvRecord({ id: "s", year: 3056, motive: "tracked", tons: 50 }), rulesLevel: "experimental" as const, mounts: [{ ...mount(LBX), location: "f" }] };
    expect(notes(checkSv(record, catalog))).toEqual(lbxNote);
    expectRaised(checkSv({ ...record, rulesLevel: "standard" }, catalog), LBX_YEARS);
  });

  it("aerospace fighter", () => {
    const record = { ...newAeroRecord({ id: "a", chassis: "Test", model: "T", unitType: "aerospace-fighter", tons: 50, safeThrust: 5, year: 3056 }, "tw-tm-so"), rulesLevel: "experimental" as const, mounts: [{ ...mount(LBX), arc: "NO" as const }] };
    expect(notes(checkAero(record, catalog))).toEqual(lbxNote);
    expect(aeroLowestLevel(record, catalog)).toBe("experimental");
    expectRaised(checkAero({ ...record, rulesLevel: "standard" }, catalog), LBX_YEARS);
  });

  it("battle armor", () => {
    const record = { ...newBaRecord({ id: "b", year: 3056, weightClass: "medium", techBase: "inner-sphere", rulesLevel: "experimental" }), mounts: [{ ...mount("ba-er-small-laser-is"), location: "body" as const }] };
    expect(notes(checkBa(record, catalog))).toContainEqual(expect.stringContaining("is a prototype in 3056 (prototype 3055, production 3058)"));
    expectRaised(checkBa({ ...record, rulesLevel: "standard" }, catalog), LBX_YEARS);
  });

  it("ProtoMech", () => {
    const record = { ...newProtoRecord({ year: 3066 }), rulesLevel: "experimental" as const, mounts: [{ ...mount("ap-gauss-rifle-clan"), location: "torso" as const }] };
    expect(notes(checkProto(record, catalog))).toContainEqual(expect.stringContaining("is a prototype in 3066 (prototype 3065, production 3069)"));
    expect(protoLowestLevel(record, catalog)).toBe("experimental");
    expectRaised(checkProto({ ...record, rulesLevel: "standard" }, catalog), "prototype 3065, production 3069");
  });

  it("infantry: a prototype weapon needs Experimental rules and is not called unavailable", () => {
    const gun = "inf-support-ppc-snub-nose-is"; // prototype 3075, production 3082
    const record = { ...newInfantryRecord({ year: 3077, rulesLevel: "experimental" }, "i"), primary: "inf-auto-rifle-is", secondary: { weapon: gun, perSquad: 1 } };
    const found = checkInfantry(record, catalog);
    expect(notes(found)).toEqual([expect.stringContaining("is a prototype in 3077 (prototype 3075, production 3082); it needs Experimental rules.")]);
    expect(found.map((f) => f.check)).not.toContain("weapon-year");
    expect(found.map((f) => f.check)).not.toContain("weapon-level");
    expectRaised(checkInfantry({ ...record, rulesLevel: "standard" }, catalog), "prototype 3075, production 3082");
  });
});
