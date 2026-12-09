// Robotic and drone control systems on aerospace units (Interstellar Operations: Alternate Eras pp. 134-142, 190, 215). The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { EQUIPMENT_COST } from "../data/cost";
import { fighterTally, newAeroRecord, vessel } from "./aero";
import type { AeroRecord } from "./aero";
import type { AeroType } from "../data/aero";
import { fromAeroBlk, toAeroBlk } from "./aero-blk";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const IDS = [
  "improved-smart-robotic-control-system-is", "improved-smart-robotic-control-system-clan", "improved-shielded-aerospace-srcs-is", "improved-shielded-aerospace-srcs-clan",
  "sds-drone-control-system-is", "improved-sds-drone-control-system-is", "caspar-ii-control-system-is", "improved-caspar-ii-control-system-is", "sds-self-destruct-system-is",
];

const unit = (unitType: AeroType, tons: number, ids: string[]): AeroRecord => ({
  ...newAeroRecord({ id: "u", chassis: "Test Drone", model: "TD", unitType, tons, safeThrust: 4, year: 3075 }, "tw-tm-so"),
  mounts: ids.map((equipmentId, i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, arc: unitType.endsWith("fighter") ? "FU" : "HULL" })),
});
const weight = (record: AeroRecord) => {
  const tally = vessel(record, catalog)?.tally ?? fighterTally(record, catalog);
  return { tons: tally.lines.find((l) => /equipment/i.test(l.label))?.tons, unknown: tally.unknown.filter((u) => u.startsWith("m")) };
};

describe("the control system rows", () => {
  it("are in the catalog, each priced and each with a Battle Value or a reason", () => {
    for (const id of IDS) {
      expect(catalog.byId(id), id).toBeDefined();
      expect(EQUIPMENT_COST.some((group) => Object.hasOwn(group.prices, id.replace(/-(is|clan)$/, ""))), id).toBe(true);
    }
  });

  it("weigh a share of the unit's tonnage by its type", () => {
    const cases: [AeroType, number, string, number][] = [
      ["aerospace-fighter", 70, "smart-robotic-control-system-is", 3.5],
      ["aerospace-fighter", 70, "improved-smart-robotic-control-system-is", 5],
      ["aerospace-fighter", 60, "improved-shielded-aerospace-srcs-is", 4],
      ["dropship", 4000, "improved-sds-drone-control-system-is", 320],
      ["dropship", 2500, "caspar-ii-control-system-is", 200],
      ["dropship", 800, "improved-caspar-ii-control-system-is", 96],
      ["dropship", 4000, "sds-self-destruct-system-is", 400],
      ["warship", 680_000, "sds-drone-control-system-is", 40_800],
      ["warship", 680_000, "sds-self-destruct-system-is", 10_000],
    ];
    for (const [type, tons, id, expected] of cases) expect(weight(unit(type, tons, [id])), `${id} on a ${String(tons)}-ton ${type}`).toEqual({ tons: expected, unknown: [] });
  });

  it("leave the weight unknown on a unit the book gives no share for", () => {
    expect(weight(unit("aerospace-fighter", 60, ["caspar-ii-control-system-is"])).unknown).toEqual(["m0"]);
  });

  it("cost what the construction table prints, on their own weight", () => {
    const cost = (type: AeroType, tons: number, id: string) => aeroCost(unit(type, tons, [id]), catalog)?.lines.find((l) => l.label === catalog.byId(id)?.name)?.cost;
    expect(cost("aerospace-fighter", 70, "improved-smart-robotic-control-system-is")).toBe(5_000 + 10_000 * 5);
    expect(cost("aerospace-fighter", 60, "improved-shielded-aerospace-srcs-is")).toBe(6_250 + 12_500 * 4);
    expect(cost("dropship", 4000, "improved-sds-drone-control-system-is")).toBe(500_000 + 50_000 * 320);
    expect(cost("dropship", 2500, "caspar-ii-control-system-is")).toBe(50_000 + 20_000 * 200);
    expect(cost("dropship", 4000, "sds-self-destruct-system-is")).toBe(1_000_000);
  });

  it("multiply the final Battle Value where the table says so, and give no item a value of its own", () => {
    const armed = (ids: string[]) => {
      const record = unit("aerospace-fighter", 70, ids);
      record.armor = { type: "standard", tons: 8, points: { NO: 40, LW: 30, RW: 30, AF: 28 } };
      record.mounts.push({ id: "gun", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" });
      return aeroBattleValue(record, catalog)!;
    };
    const plain = armed([]);
    const sum = plain.defensive.rating + plain.offensive.rating;
    for (const [id, factor] of [["smart-robotic-control-system-is", 0.85], ["improved-smart-robotic-control-system-is", 0.85], ["improved-shielded-aerospace-srcs-is", 0.9]] as const) {
      const got = armed([id]);
      expect(got.total, id).toBe(Math.round(sum * factor));
      expect(got.unvalued, id).toEqual([]);
      expect(got.notes.join(" "), id).toMatch(/robotic|drone/i);
    }
  });

  it("are read from and written to a MegaMek file by their own names", () => {
    const names: [string, string][] = [
      ["ImprovedSmartRoboticControlSystem", "improved-smart-robotic-control-system-is"],
      ["ImprovedShieldedAeroSRCS", "improved-shielded-aerospace-srcs-is"],
      ["CasparDroneControlSystem", "sds-drone-control-system-is"],
      ["ImprovedCasparDroneControlSystem", "improved-sds-drone-control-system-is"],
      ["CasparIIDroneControlSystem", "caspar-ii-control-system-is"],
      ["ImprovedCasparIIDroneControlSystem", "improved-caspar-ii-control-system-is"],
      ["SDSSelfDestructSystem", "sds-self-destruct-system-is"],
    ];
    for (const [name, id] of names) {
      const written = toAeroBlk(unit("aerospace-fighter", 70, [id]), catalog).text;
      expect(written, id).toMatch(new RegExp(`\\n${name}\\r?\\n`));
      let n = 0;
      const read = fromAeroBlk(written, catalog, "tw-tm-so", "", () => String((n += 1)));
      if (!read.ok) throw new Error(read.message);
      expect(read.record.mounts.map((m) => m.equipmentId), name).toEqual([id]);
    }
  });
});
