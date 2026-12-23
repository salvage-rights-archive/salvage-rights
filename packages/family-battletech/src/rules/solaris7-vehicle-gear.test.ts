// The gear and rules that the Solaris7 players' vehicles need (data/solaris7-vehicle-gear.ts, docs/house-rule-solaris7-vehicles.md), fractional accounting for vehicles
// (Maximum Tech, Revised p. 57) and the bridgelayer on a vehicle under the current rules (TechManual pp. 242, 344).
import { beforeAll, describe, expect, it } from "vitest";
import { convertClassicVehicle } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { svBv } from "./support-vehicle/bv";
import { checkSv } from "./support-vehicle/checks";
import { armorLocations, newSvRecord, svSlotsOf } from "./support-vehicle/sv";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { checkVehicle } from "./vehicle/checks";
import { vehicleCost } from "./vehicle/cost";
import { armorTonsFor, itemFacts, newVehicleRecord, withDefaults, vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const tank = (editionId: string, tons: number, items: readonly (readonly [id: string, location: string, amount?: number])[] = [], patch: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "v", chassis: "Test", editionId, motive: "tracked", tons, cruise: 3, year: 3070, rulesLevel: "fan-made" }),
  ...patch,
  mounts: items.map(([equipmentId, location, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) })),
});
const bv = (record: VehicleRecord) => vehicleBattleValue(record, catalog).total;
const cost = (record: VehicleRecord) => vehicleCost(record, catalog);
const equipment = (record: VehicleRecord) => checkVehicle(record, catalog).filter((f) => f.check === "equipment" && f.level === "error").map((f) => f.message);
const codes = (record: VehicleRecord) => convertClassicVehicle(record, catalog).unit.card.specials?.map((s) => s.code);

describe("the fan-made gear", () => {
  it("weighs and fills what its designers printed, in every edition, for vehicles only", () => {
    for (const edition of [MR, TW]) {
      const record = tank(edition, 45, [["advanced-optical-probe-is", "body"], ["luxury-passenger-bay-is", "body"], ["vehicle-environmental-sealing-is", "body"]]);
      // A tenth of 45 tons is 4.5, rounded up to 5.
      expect(record.mounts.map((m) => [itemFacts(m, record, catalog).tons, itemFacts(m, record, catalog).slots])).toEqual([[1, 1], [1, 1], [5, 1]]);
      const offered = (unit: "vehicle" | "mech") => new Set(catalog.offered(edition, { techBase: "inner-sphere", year: 3070, unit, level: "fan-made" }).map((row) => row.id));
      expect(record.mounts.map((m) => [offered("vehicle").has(m.equipmentId ?? ""), offered("mech").has(m.equipmentId ?? "")])).toEqual([[true, false], [true, false], [true, false]]);
    }
  });
  it("has a price and a Battle Value each", () => {
    const lines = cost(tank(TW, 50, [["advanced-optical-probe-is", "body"], ["luxury-passenger-bay-is", "body"], ["vehicle-environmental-sealing-is", "body"]]));
    expect(lines.unpriced).toEqual([]);
    expect(lines.lines.find((l) => l.label === "Advanced Optical Probe")?.cost).toBe(50_000);
    for (const edition of [MR, TW]) {
      expect(bv(tank(edition, 50, [["luxury-passenger-bay-is", "body"], ["vehicle-environmental-sealing-is", "body"]]))).toBe(bv(tank(edition, 50)));
      expect(bv(tank(edition, 50, [["advanced-optical-probe-is", "body"]]))).toBeGreaterThan(bv(tank(edition, 50)));
    }
  });
  it("gives its Alpha Strike abilities, and vacuum only to an engine that needs no air", () => {
    expect(codes(tank(TW, 50, [["advanced-optical-probe-is", "body"]]))).toContain("RCN");
    const sealed = (type: string) => codes(tank(TW, 50, [["vehicle-environmental-sealing-is", "body"]], { engine: { type } }));
    expect(sealed("standard")).toEqual(expect.arrayContaining(["SEAL", "SOA"]));
    expect(sealed("ice")).toContain("SEAL");
    expect(sealed("ice")).not.toContain("SOA");
  });
});

describe("Captain's naval gun", () => {
  it("fits a big ship only, with two shells to three tons, and is offered at Unlimited", () => {
    const gun = catalog.rowFor("naval-gun-16-inch-is", TW);
    if (gun === undefined) throw new Error("no gun");
    expect([gun.tons, svSlotsOf(gun), gun.mapsheets, gun.tonsPerShot, gun.rulesLevel]).toEqual([121.5, 120, 76, 1.5, "unlimited"]);
    const ship = (tons: number) => {
      const base = newSvRecord({ motive: "naval", tons, rulesLevel: "unlimited", year: 1943 });
      const points = Object.fromEntries(armorLocations(base).map((l) => [l, 1]));
      return { ...base, structure: { rating: "C", mods: [] }, armor: { ...base.armor, points }, mounts: [{ id: "g", equipmentId: "naval-gun-16-inch-is", name: "gun", location: "f" }, { id: "a", equipmentId: "ammo-naval-gun-16-inch-is", name: "shells", location: "body", amount: 150 }] };
    };
    const said = (tons: number) => checkSv(ship(tons), catalog).filter((f) => f.level === "error" && /item|slot|Naval Gun/i.test(f.message)).map((f) => f.message);
    expect([said(57_500), said(5000).length]).toEqual([[], 1]);
    expect(svBv(ship(57_500), catalog).unvalued).toEqual([]);
  });
});

describe("fractional accounting on a vehicle (Maximum Tech, Revised p. 57)", () => {
  const fractional = { levelThree: { fractional: true as const } };
  it("keeps weights to the hundredth, where the standard rules round them", () => {
    const whole = vehicleTally(tank(MR, 25), catalog);
    const exact = vehicleTally(tank(MR, 25, [], fractional), catalog);
    // Structure and controls of 25 tons: 2.5 and 1.25, the last rounded up to 1.5.
    const line = (t: typeof whole, label: RegExp) => t.lines.find((l) => label.test(l.label))?.tons;
    expect([line(whole, /control/i), line(exact, /control/i)]).toEqual([1.5, 1.25]);
    expect([armorTonsFor("standard", 20, MR), armorTonsFor("standard", 20, MR, true)]).toEqual([1.5, 1.25]);
  });
  it("lets armor and ammunition come in any amount, and only then", () => {
    const items = [["machine-gun-is", "f"], ["ammo-machine-gun-is", "body", 0.3]] as const;
    const armor = { type: "standard", tons: 1.25, points: { f: 5, l: 5, r: 5, b: 5 } };
    const amounts = (record: VehicleRecord) => checkVehicle(record, catalog).filter((f) => f.level === "error" && /lots of a half ton|by the half ton/.test(f.message)).length;
    expect([amounts(tank(MR, 25, items, { armor })), amounts(tank(MR, 25, items, { armor, ...fractional }))]).toEqual([2, 0]);
  });
  it("is of the old edition only, and is kept when the unit is saved and read again", () => {
    expect(vehicleTally(tank(TW, 25, [], fractional), catalog).total).toBe(vehicleTally(tank(TW, 25), catalog).total);
    const read = withDefaults(JSON.parse(JSON.stringify(tank(MR, 25, [], { ...fractional, overTons: 2 }))));
    expect([read?.levelThree?.fractional, read?.overTons]).toEqual([true, 2]);
  });
});

describe("a bridgelayer on a vehicle under the current rules (TechManual p. 242)", () => {
  it("fills one slot, and goes one to a location on anything but a VTOL", () => {
    const one = tank(TW, 50, [["bridgelayer-light-is", "f"]]);
    expect([itemFacts(one.mounts[0]!, one, catalog).slots, equipment(one)]).toEqual([1, []]);
    expect(equipment(tank(TW, 50, [["bridgelayer-light-is", "f"], ["bridgelayer-light-is", "b"]]))).toEqual([]);
    expect(equipment(tank(TW, 50, [["bridgelayer-light-is", "f"], ["bridgelayer-light-is", "f"]]))).toHaveLength(2);
    expect(equipment(tank(TW, 30, [["bridgelayer-light-is", "f"]], { motive: "vtol" })).join()).toContain("A VTOL may not carry a bridgelayer.");
  });
});
