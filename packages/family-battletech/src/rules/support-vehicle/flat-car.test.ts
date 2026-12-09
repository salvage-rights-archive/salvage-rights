// Flat cars (Tactical Operations: Advanced Units and Equipment p. 63): a rail car with no engine, no armor and no environmental sealing, which carries its
// cargo outside and takes its unused weight off the load. The units here are made up.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { modChoices } from "./availability";
import { fromSvBlk, toSvBlk } from "./blk";
import { checkSv } from "./checks";
import { flatCarSpareTons, isFlatCar, newSvRecord, withDefaults } from "./sv";
import type { SupportVehicleRecord } from "./sv";

const catalog = await loadCatalog();
// A 100-ton Medium trailer, Tech D: chassis 0.2 x 0.8 (trailer) x 100 = 16 tons, with 50 tons of cargo, so 34 tons unused.
const car = (fields: Partial<SupportVehicleRecord> = {}): SupportVehicleRecord => ({
  ...newSvRecord({ id: "f", year: 3060, motive: "rail", tons: 100, rulesLevel: "advanced" }),
  cruise: 0,
  structure: { rating: "D", mods: ["trailer"] },
  engine: { type: "none", rating: "D" },
  mounts: [{ id: "c", equipmentId: "cargo-standard-is", name: "Cargo", location: "body", amount: 50 }],
  flatCar: true,
  ...fields,
});
const found = (record: SupportVehicleRecord, level: string) => checkSv(record, catalog).filter((f) => f.level === level);
const messages = (record: SupportVehicleRecord, level: string) => found(record, level).map((f) => f.message);

describe("flat cars", () => {
  it("a bare trailer with cargo is a legal flat car, and its unused weight comes off the load", () => {
    expect(messages(car(), "error")).toEqual([]);
    expect(messages(car(), "warning")).toEqual([]);
    expect(flatCarSpareTons(car(), catalog)).toBe(34);
    const note = found(car(), "note").find((f) => f.check === "flat-car");
    expect(note?.message).toBe("A flat car carries its cargo outside, with no bay doors needed. Its 34 unused tons come off the weight of the cargo or units it carries, down to nothing.");
    expect(note?.cite?.page).toBe(63);
    // The unused weight is not also offered as cargo space or called wasted.
    expect(messages(car(), "note").filter((m) => /wasted/.test(m))).toEqual([]);
  });
  it("an overweight car has nothing to take off", () => {
    expect(flatCarSpareTons(car({ tons: 100, mounts: [{ id: "c", equipmentId: "cargo-standard-is", name: "Cargo", location: "body", amount: 90 }] }), catalog)).toBe(0);
  });
  it("may not have an engine, a MagLev one included", () => {
    expect(messages(car({ cruise: 4, engine: { type: "ice", rating: "D" } }), "error")).toContain("A flat car is a rail car with no engine.");
    expect(messages(car({ engine: { type: "maglev", rating: "D" } }), "error")).toContain("A flat car is a rail car with no engine, and a MagLev trailer must be built as a powered railcar, so it cannot be a flat car.");
  });
  it("may not be armored or environmentally sealed", () => {
    const armored = "A flat car may not be armored.";
    expect(messages(car({ armor: { bar: 5, rating: "D", points: { f: 4 } } }), "error")).toContain(armored);
    expect(messages(car({ structure: { rating: "D", mods: ["trailer", "armored"] } }), "error")).toContain(armored);
    expect(messages(car({ structure: { rating: "D", mods: ["trailer", "environmental-sealing"] } }), "error")).toContain("A flat car may not have environmental sealing.");
  });
  it("warns of anything aboard but cargo space", () => {
    const record = car({ mounts: [{ id: "q", equipmentId: "quarters-second-class-is", name: "Quarters", location: "body", qty: 1 }] });
    expect(messages(record, "warning")).toContain("A flat car is a car without engines or other components; besides cargo space this one carries Quarters.");
  });
  it("counts for nothing off the rails", () => {
    const truck: SupportVehicleRecord = { ...car(), motive: "wheeled", tons: 20 };
    expect(isFlatCar(truck)).toBe(false);
    expect(messages(truck, "note")).toContain("Only a rail car is built as a flat car here, so the flat car setting is kept but counts for nothing.");
  });
  it("is not offered the armored or sealed chassis", () => {
    const ids = modChoices(car()).map((m) => m.id);
    expect(ids).toContain("trailer");
    expect(ids).not.toContain("armored");
    expect(ids).not.toContain("environmental-sealing");
    expect(modChoices(car({ structure: { rating: "D", mods: ["trailer", "armored"] } })).map((m) => m.id)).toContain("armored");
  });
  it("is kept by storage", () => {
    expect(withDefaults(JSON.parse(JSON.stringify(car())))?.flatCar).toBe(true);
    expect(withDefaults({ ...car(), flatCar: "yes" })?.flatCar).toBeUndefined();
  });
  it("a MegaMek file cannot say it: writing warns, and reading gives a plain trailer", () => {
    const out = toSvBlk(car(), catalog);
    expect(out.warnings).toContain("A MegaMek file has no way to say a unit is a flat car, so it is written as an ordinary rail trailer.");
    const read = fromSvBlk(out.text, catalog, "total-warfare", "2026-12-09T00:00:00.000Z", () => "x");
    expect(read.ok && read.record.flatCar).toBeUndefined();
    expect(toSvBlk(car({ flatCar: undefined }), catalog).warnings.filter((w) => /flat car/.test(w))).toEqual([]);
  });
});
