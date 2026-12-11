// AeroTech 2: Record Sheets, tranche 2 (the vehicle book's conventional fighters, the fighters of the first AeroTech's page 34, the Boeing Jump Bomber and the
// Samurai): each record held to what its sheet prints, as tranche 1 is (aero-record-sheets.test.ts). The expected figures are the sheet's own, read on the page
// image and set down here, not worked out from the record. Where the app's figure differs from the sheet's, the test names the design and says what it works out.
import { describe, expect, it } from "vitest";
import { AERO_READY_MADE, aeroReadyMadeDesigns } from "../data/aero-ready-made";
import { AT2RS_BOOK } from "../data/aero-record-sheets";
import { fighterArmor, fighterHeat, fighterSI, fighterTally, fuelPoints, heatByArc, maxThrust, vstolTons } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { aeroReadyMadeList, aeroReadyMadeOf } from "./aero-ready-made";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
const T2 = AERO_READY_MADE.filter((spec) => spec.book === AT2RS_BOOK && spec.source !== "TRO 3025");
const nameOf = (spec: { model: string; chassis: string }) => `${spec.model} ${spec.chassis}`.trim();
const record = (name: string): AeroRecord => {
  const design = aeroReadyMadeList("aerotech2").find((row) => row.name === name);
  return aeroReadyMadeOf(design?.id ?? "", catalog);
};
const sheetOf = (name: string) => T2.find((spec) => nameOf(spec) === name);

/** [name, page, tons, safe thrust, max thrust, SI, fuel points, armor nose/left wing/right wing/aft, total weapon heat, tons the parts leave over] as each conventional sheet prints them. */
const CONVENTIONAL: readonly (readonly [string, number, number, number, number, number, number, readonly [number, number, number, number], number, number])[] = [
  ["Boeing Jump Bomber", 5, 20, 9, 14, 9, 320, [7, 3, 3, 3], 0, 0],
  ["Guardian Fighter", 6, 20, 7, 11, 7, 320, [6, 3, 3, 4], 0, 0],
  ["Guardian B Fighter", 7, 20, 6, 9, 6, 320, [5, 5, 5, 5], 3, 4.25],
  ["'Mechbuster", 10, 50, 5, 8, 5, 320, [18, 10, 10, 10], 0, 0],
  ["'MechBuster (Laser Variant)", 11, 50, 5, 8, 5, 320, [18, 11, 11, 10], 9, 11.375],
  ["'MechBuster (SRM Variant)", 12, 50, 5, 8, 5, 480, [18, 10, 10, 10], 0, 0],
  ["Planetlifter Air Tansport", 13, 50, 4, 6, 5, 320, [22, 7, 7, 12], 0, 20.5],
];
/** The tons of VSTOL equipment of the sheets that say "with VSTOL" (5 percent of the mass, to the half ton); the 'MechBusters' sheets do not. */
const VSTOL: Readonly<Record<string, number>> = { "Boeing Jump Bomber": 1, "Guardian Fighter": 1, "Guardian B Fighter": 1, "Planetlifter Air Tansport": 2.5 };

/** [name, page, tons, safe thrust, max thrust, SI, fuel points, armor, total heat sinks, total weapon heat] of the aerospace fighters. */
const AEROSPACE: readonly (readonly [string, number, number, number, number, number, number, readonly [number, number, number, number], number, number])[] = [
  ["Sabre", 33, 25, 11, 17, 11, 400, [19, 15, 15, 15], 10, 9],
  ["Centurion", 36, 30, 10, 15, 10, 400, [40, 26, 26, 28], 10, 9],
  ["Lightning", 84, 50, 6, 9, 6, 400, [65, 35, 35, 33], 13, 19],
  ["SL-25 Samurai", 85, 50, 7, 11, 7, 640, [53, 33, 33, 33], 19, 22],
  ["HCT-213 Hellcat", 100, 60, 6, 9, 6, 400, [55, 40, 40, 33], 20, 39],
  ["Eagle", 129, 75, 6, 9, 7, 400, [80, 52, 52, 40], 25, 36],
  ["Thunderbird", 187, 100, 5, 8, 10, 400, [80, 52, 52, 40], 25, 51],
];

describe("AeroTech 2: Record Sheets, tranche 2: the list", () => {
  it("adds the fourteen designs, each under the heading of the book it was first printed in, with the sheet's page", () => {
    expect(T2).toHaveLength(14);
    const rows = aeroReadyMadeDesigns("aerotech2");
    const section = (name: string) => rows.find((row) => row.name === name)?.section;
    expect(section("Boeing Jump Bomber")).toBe("Record Sheets, from AeroTech 2: Conventional fighters");
    expect(section("Guardian B Fighter")).toBe("Record Sheets, from TRO 3026: Conventional fighters");
    expect(section("Sabre")).toBe("Record Sheets, from AeroTech (1986): Fighters");
    expect(section("SL-25 Samurai")).toBe("Record Sheets, from AeroTech 2: Fighters");
    expect(rows.find((row) => row.name === "Eagle")).toMatchObject({ sheet: 129, book: AT2RS_BOOK });
  });

  it("builds each under the AeroTech 2 edition, OFFICIAL as printed, with every mount known to the catalog and an id of its own", () => {
    const ids = T2.map((spec) => aeroReadyMadeDesigns(spec.edition).find((row) => row.name === nameOf(spec))?.id);
    expect(new Set(ids).size).toBe(T2.length);
    for (const spec of T2) {
      const r = record(nameOf(spec));
      expect(r.editionId).toBe("aerotech2");
      expect(aeroOfficialState(r)).toEqual({ official: true, book: AT2RS_BOOK, page: spec.page });
      expect(r.mounts.every((m) => m.equipmentId !== null && catalog.byId(m.equipmentId) !== undefined), nameOf(spec)).toBe(true);
    }
  });
});

describe("the conventional fighters, one by one, against what each sheet prints", () => {
  eachRow(CONVENTIONAL)("%s (p. %i)", (name, page, tons, safe, max, si, fuel, armor, weaponHeat, left) => {
    const vstol = VSTOL[name] ?? 0;
    const r = record(name);
    expect(sheetOf(name)?.page).toBe(page);
    expect([r.unitType, r.engine.type, r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), fuelPoints(r)]).toEqual(["conventional-fighter", "ice", tons, safe, max, si, fuel]);
    expect([r.armor.points.NO, r.armor.points.LW, r.armor.points.RW, r.armor.points.AF]).toEqual(armor);
    const total = armor[0] + armor[1] + armor[2] + armor[3];
    expect(fighterArmor(r)).toMatchObject({ bought: total, allocated: total, over: 0 });
    expect(fighterHeat(r)).toMatchObject({ total: 0 });
    expect(heatByArc(r, catalog).reduce((sum, h) => sum + h.heat, 0)).toBe(weaponHeat);
    expect(fighterTally(r, catalog)).toMatchObject({ total: tons - left, remaining: left, unknown: [] });
    expect([r.vstol === true, vstolTons(r)]).toEqual([vstol > 0, vstol]);
  });

  it("makes heat only from energy weapons: the Guardian's SRM 6 and the 'MechBuster's autocannon make none, as their sheets print", () => {
    expect(heatByArc(record("Guardian Fighter"), catalog).map((h) => h.heat)).toEqual([0, 0, 0, 0]);
    expect(heatByArc(record("'MechBuster (SRM Variant)"), catalog).map((h) => h.heat)).toEqual([0, 0, 0, 0]);
    expect(heatByArc(record("'MechBuster (Laser Variant)"), catalog)[0]?.heat).toBe(9);
  });

  it("carries the ammunition the sheets list in rounds as the tons they fill", () => {
    const tons = (r: AeroRecord, id: string) => r.mounts.filter((m) => m.equipmentId === id).reduce((sum, m) => sum + (m.amount ?? 1), 0);
    expect(tons(record("Guardian Fighter"), "ammo-srm-6-is")).toBe(1);
    expect(tons(record("'Mechbuster"), "ammo-ac-20-is")).toBe(1);
    expect(tons(record("'MechBuster (SRM Variant)"), "ammo-srm-6-is")).toBe(2);
  });

  it("keeps the two sheets whose energy weapons carry no sinks as printed: the checks name the armor and heat, and the slips say it is undetermined", () => {
    for (const name of ["Guardian B Fighter", "'MechBuster (Laser Variant)"]) {
      expect(checkAero(record(name), catalog).filter((f) => f.level === "error").map((f) => f.check), name).toEqual(["armor", "heat"]);
      expect(aeroReadyMadeList("aerotech2").find((row) => row.name === name)?.slips?.join(" "), name).toMatch(/undetermined/);
    }
    for (const name of CONVENTIONAL.map((row) => row[0]).filter((name) => !name.includes("Laser") && name !== "Guardian B Fighter")) {
      expect(checkAero(record(name), catalog).filter((f) => f.level === "error"), name).toEqual([]);
    }
  });
});

describe("the aerospace fighters, one by one, against what each sheet prints", () => {
  eachRow(AEROSPACE)("%s (p. %i)", (name, page, tons, safe, max, si, fuel, armor, sinks, weaponHeat) => {
    const r = record(name);
    expect(sheetOf(name)?.page).toBe(page);
    expect([r.unitType, r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), fuelPoints(r)]).toEqual(["aerospace-fighter", tons, safe, max, si, fuel]);
    expect([r.armor.points.NO, r.armor.points.LW, r.armor.points.RW, r.armor.points.AF]).toEqual(armor);
    const total = armor[0] + armor[1] + armor[2] + armor[3];
    expect(fighterArmor(r)).toMatchObject({ bought: total, allocated: total, over: 0 });
    expect(fighterHeat(r)).toMatchObject({ free: 10, total: sinks, capacity: sinks });
    expect(heatByArc(r, catalog).reduce((sum, h) => sum + h.heat, 0)).toBe(weaponHeat);
    expect(fighterTally(r, catalog)).toMatchObject({ total: tons, remaining: 0, unknown: [] });
    expect(checkAero(r, catalog).filter((f) => f.level === "error")).toEqual([]);
  });

  it("splits the Thunderbird's 24 rounds of LRM 20 between its two launchers, 12 rounds (2 tons) each, as the first AeroTech marks each bin", () => {
    const bins = record("Thunderbird").mounts.filter((m) => m.equipmentId === "ammo-lrm-20-is");
    expect(bins.map((m) => [m.arc, m.amount])).toEqual([["LW", 2], ["RW", 2]]);
  });
});

describe("tranche 2's Battle Values and costs, against what the AeroTech 2 method here works out", () => {
  const ours = (name: string) => ({ bv: aeroBattleValue(record(name), catalog), cost: aeroCost(record(name), catalog) });

  it("agrees on the Battle Value of ten of the fourteen; the four VSTOL conventional fighters come out lower than their sheets", () => {
    // The sheets of all four VSTOL fighters fit a defensive multiplier of about 1.26 where the book's is 1.1, and the 'MechBusters (no VSTOL) fit 1.1; no book text says why.
    const vstol: Record<string, number> = { "Boeing Jump Bomber": 95, "Guardian Fighter": 178, "Guardian B Fighter": 104, "Planetlifter Air Tansport": 172 };
    for (const spec of T2) {
      const name = nameOf(spec);
      const { bv } = ours(name);
      expect(bv?.unvalued.length, name).toBe(0);
      expect([name, bv?.total]).toEqual([name, vstol[name] ?? spec.figures?.bv]);
      if (vstol[name] !== undefined) expect(vstol[name]).toBeLessThan(spec.figures?.bv ?? 0);
    }
  });

  it("agrees on the cost of all but three, each for its reason", () => {
    //  - The Guardian B and the laser 'MechBuster: the sheets print no heat sinks and no power amplifier (and armor over the book's limit), so what they cost is not what the
    //    method works out; the same book's appendix prints 193,160 and 576,542 for them.
    //  - The Thunderbird: the sheet counts the one ammunition line of its two launchers' LRM 20 twice, as it counts the Rievers' (tranche 1), 180,000 C-bills over.
    const off: Record<string, number> = { "Guardian B Fighter": 170_610, "'MechBuster (Laser Variant)": 531_854, Thunderbird: 6_430_500 };
    const different: Record<string, number> = {};
    for (const spec of T2) {
      const { cost } = ours(nameOf(spec));
      expect(cost?.unpriced, nameOf(spec)).toEqual([]);
      if (cost?.total !== spec.figures?.cost) different[nameOf(spec)] = cost?.total ?? -1;
    }
    expect(different).toEqual(off);
  });
});
