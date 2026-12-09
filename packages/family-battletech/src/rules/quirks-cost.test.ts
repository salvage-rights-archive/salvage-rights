import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { unitCost } from "./cost";
import { bipedRecord } from "./fixtures";
import type { MechRecord } from "./mech";
import { vehicleCost } from "./vehicle/cost";
import { newVehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const upToCents = (x: number) => Math.ceil(Math.round(x * 100 * 1000) / 1000) / 100;
const mech = (changes: Partial<MechRecord> = {}): MechRecord => ({ ...bipedRecord(), ...changes });
const tank = () => newVehicleRecord({ id: "t", motive: "tracked", tons: 50, cruise: 4, year: 3070 });

describe("Good Reputation in the cost", () => {
  it("adds 10% a level to a 'Mech's total, and says so in a line", () => {
    const plain = unitCost(mech(), catalog);
    const known = unitCost(mech({ quirks: [{ id: "good_rep_1" }] }), catalog);
    expect(plain.total).toBeGreaterThan(0);
    expect(known.total).toBe(upToCents(plain.total * 1.1));
    expect(known.lines.at(-1)).toMatchObject({ label: "Good Reputation", cost: 0, how: "x 1.1", cite: { book: "BattleMech Manual", page: 84 } });
    expect(plain.lines.some((l) => l.label === "Good Reputation")).toBe(false);
  });

  it("adds 20% at level 2 to a vehicle's", () => {
    const plain = vehicleCost(tank(), catalog);
    const known = vehicleCost({ ...tank(), quirks: [{ id: "good_rep_2" }] }, catalog);
    expect(known.total).toBe(upToCents(plain.total * 1.2));
    expect(known.lines.at(-1)).toMatchObject({ label: "Good Reputation", cost: 0, how: "x 1.2", cite: { book: "Campaign Operations", page: 226 } });
  });

  it("leaves a Clan machine, a Clan chassis, an edition without quirks and other quirks as they were", () => {
    const rep = [{ id: "good_rep_2" }];
    const clan = mech({ techBase: "clan" });
    expect(unitCost({ ...clan, quirks: rep }, catalog).total).toBe(unitCost(clan, catalog).total);
    const mixed = mech({ techBase: "mixed", chassis: { ...bipedRecord().chassis, base: "clan" } });
    expect(unitCost({ ...mixed, quirks: rep }, catalog).total).toBe(unitCost(mixed, catalog).total);
    const clanTank = { ...tank(), techBase: "clan" as const };
    expect(vehicleCost({ ...clanTank, quirks: rep }, catalog).total).toBe(vehicleCost(clanTank, catalog).total);
    const old = mech({ editionId: "master-rules-revised" });
    expect(unitCost({ ...old, quirks: rep }, catalog).total).toBe(unitCost(old, catalog).total);
    expect(unitCost(mech({ quirks: [{ id: "bad_rep_is" }] }), catalog).total).toBe(unitCost(mech(), catalog).total);
  });
});
