// AeroTech 2: Record Sheets, tranche 1 (the designs of Technical Readout: 3025): each record held to what its sheet prints, figure for figure. The expected
// figures are the sheet's own (read on the image and set down here, not worked out from the record): Max Thrust, structural integrity, fuel points, the
// armor of the four areas, total heat sinks and total weapon heat. The record's own arithmetic then has to agree with every one, and its parts have to
// weigh the sheet's mass with nothing over and nothing left (the one design where the sheet leaves a weight unlisted says so).
import { describe, expect, it } from "vitest";
import { AERO_READY_MADE, aeroReadyMadeDesigns } from "../data/aero-ready-made";
import { AT2RS_BOOK } from "../data/aero-record-sheets";
import { craftBayPersonnel, craftCrew, craftQuarters, craftDoors, craftFuelPoints, craftHeat, craftMaxThrust, craftTally, fighterArmor, fighterEngineTons, fighterHeat, fighterSI, fighterTally, fuelPoints, heatByArc, maxThrust } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { aeroReadyMadeList, aeroReadyMadeOf } from "./aero-ready-made";
import { loadCatalog } from "./catalog";
import { isPrintCorrection } from "../data/print-correction";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
// Tranche 1 only: the later tranches are held to their sheets in aero-record-sheets-2.test.ts.
const SHEETS = AERO_READY_MADE.filter((spec) => spec.book === AT2RS_BOOK && spec.source === "TRO 3025");
const nameOf = (spec: { model: string; chassis: string }) => `${spec.model} ${spec.chassis}`.trim();
const record = (model: string): AeroRecord => {
  const spec = SHEETS.find((one) => nameOf(one) === model || one.model === model);
  if (spec === undefined) throw new Error(`no sheet ${model}`);
  const design = aeroReadyMadeList("aerotech2").find((row) => row.name === nameOf(spec));
  return aeroReadyMadeOf(design?.id ?? "", catalog);
};
const arcsOf = (r: AeroRecord): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const m of r.mounts) (out[m.arc] ??= []).push(m.equipmentId ?? "?");
  return out;
};
const count = (items: string[] | undefined, id: string): number => (items ?? []).filter((one) => one === id).length;

/** [page, model, tons, safe thrust, max thrust, SI, fuel points, armor nose/left wing/right wing/aft, total heat sinks, total weapon heat] as each sheet prints them. */
const FIGHTERS: readonly (readonly [number, string, number, number, number, number, number, readonly [number, number, number, number], number, number])[] = [
  [18, "SYD Z1", 20, 11, 17, 11, 240, [10, 6, 6, 10], 10, 8],
  [19, "SYD Z2", 20, 11, 17, 11, 240, [10, 6, 6, 10], 10, 15],
  [21, "SYD Z3", 20, 11, 17, 11, 240, [25, 15, 15, 25], 10, 6],
  [28, "F-10", 25, 12, 18, 12, 320, [13, 11, 11, 13], 10, 7],
  [29, "F-11-R", 25, 12, 18, 12, 480, [13, 11, 11, 13], 10, 1],
  [31, "F-12-S", 25, 12, 18, 12, 240, [13, 11, 11, 13], 10, 4],
  [35, "TR-7", 25, 12, 18, 12, 400, [7, 6, 6, 5], 10, 9],
  [42, "SPR-H5", 30, 10, 15, 10, 400, [38, 24, 24, 34], 10, 8],
  [43, "SPR-H5K", 30, 10, 15, 10, 400, [38, 24, 24, 34], 10, 6],
  [45, "SPR-8H", 30, 10, 15, 10, 400, [45, 24, 24, 35], 10, 3],
  [54, "SL-21", 35, 10, 15, 10, 400, [30, 23, 23, 20], 10, 9],
  [55, "SL-21L", 35, 10, 15, 10, 400, [30, 23, 23, 20], 11, 12],
  [78, "CSR-V12", 50, 6, 9, 6, 400, [73, 50, 50, 43], 16, 26],
  [79, "CSR-V20", 50, 6, 9, 6, 400, [73, 50, 50, 43], 16, 20],
  [80, "CSR-V12M", 50, 6, 9, 6, 480, [73, 56, 56, 63], 19, 16],
  [86, "TR-10", 50, 6, 9, 6, 400, [65, 35, 35, 33], 13, 19],
  [87, "TR-11", 50, 6, 9, 6, 400, [65, 35, 35, 33], 13, 7],
  [101, "F-90", 60, 6, 9, 6, 400, [60, 45, 45, 34], 20, 32],
  [102, "F-90S", 60, 6, 9, 6, 400, [50, 42, 42, 34], 19, 23],
  [111, "LCF-R15", 65, 5, 8, 6, 400, [63, 38, 38, 37], 20, 29],
  [113, "LCF-R16K", 65, 6, 9, 6, 320, [30, 24, 24, 26], 20, 33],
  [115, "LCF-R20", 65, 5, 8, 6, 400, [135, 80, 80, 73], 23, 23],
  [116, "SL-17", 65, 6, 9, 6, 400, [60, 44, 44, 36], 20, 23],
  [117, "SL-17AC", 65, 6, 9, 6, 400, [60, 44, 44, 36], 19, 19],
  [139, "TR-13", 75, 6, 9, 7, 400, [82, 51, 51, 40], 25, 36],
  [141, "TR-14", 75, 6, 9, 7, 400, [69, 50, 50, 39], 25, 19],
  [146, "SL-15", 80, 6, 9, 8, 800, [84, 50, 50, 48], 20, 21],
  [147, "SL-15A", 80, 6, 9, 8, 800, [84, 50, 50, 48], 20, 27],
  [148, "SL-15B", 80, 6, 9, 8, 800, [84, 50, 50, 48], 20, 27],
  [149, "SL-15C", 80, 6, 9, 8, 800, [84, 50, 50, 48], 20, 27],
  [160, "CHP-W5", 90, 5, 8, 9, 400, [43, 24, 24, 29], 25, 54],
  [162, "CHP-W10", 90, 5, 8, 9, 400, [86, 58, 58, 78], 25, 38],
  [178, "F-100", 100, 5, 8, 10, 400, [86, 61, 61, 48], 28, 27],
  [179, "F-100A", 100, 5, 8, 10, 400, [86, 61, 61, 48], 28, 31],
  [180, "F-100B", 100, 5, 8, 10, 400, [66, 57, 57, 44], 28, 13],
  [183, "STU-K5", 100, 5, 8, 10, 400, [84, 54, 54, 48], 30, 50],
  [185, "STU-K10", 100, 5, 8, 10, 400, [84, 54, 54, 48], 32, 48],
  [186, "STU-K15", 100, 5, 8, 10, 400, [59, 45, 45, 43], 30, 56],
];

describe("AeroTech 2: Record Sheets, from Technical Readout: 3025: the list", () => {
  it("lists the Boomerang and the fighters under a heading of their own that names the readout, each with the sheet's page", () => {
    expect(SHEETS.filter((spec) => spec.source === "TRO 3025" && spec.unitType === "aerospace-fighter")).toHaveLength(FIGHTERS.length);
    expect(SHEETS.filter((spec) => spec.unitType === "conventional-fighter")).toHaveLength(1);
    const rows = aeroReadyMadeDesigns("aerotech2");
    expect(rows.find((row) => row.name === "SYD Z1 Seydlitz")).toMatchObject({ sheet: 18, book: AT2RS_BOOK, section: "Record Sheets, from TRO 3025: Fighters" });
    expect(rows.find((row) => row.name === "Boomerang Spotter Plane")).toMatchObject({ sheet: 3, section: "Record Sheets, from TRO 3025: Conventional fighters" });
    // Doug's worked Eisensturm of the book AeroTech 2 itself stays where it was, under its own heading.
    expect(rows.find((row) => row.name === "EST-R3 Eisensturm")).toMatchObject({ sheet: 49, book: "AeroTech 2", section: "Fighters" });
  });

  it("gives every design an id of its own, built under the AeroTech 2 edition, OFFICIAL as printed with the sheet's page", () => {
    const ids = SHEETS.map((spec) => aeroReadyMadeDesigns(spec.edition).find((row) => row.name === nameOf(spec))?.id);
    expect(new Set(ids).size).toBe(SHEETS.length);
    expect(ids.every((id) => id?.startsWith("aerotech2-sheet-"))).toBe(true);
    for (const spec of SHEETS) {
      const r = record(nameOf(spec));
      expect(r.editionId).toBe("aerotech2");
      expect(aeroOfficialState(r)).toEqual({ official: true, book: AT2RS_BOOK, page: spec.page });
      expect(r.year).toBe(spec.year);
      expect(r.mounts.every((m) => m.equipmentId !== null && catalog.byId(m.equipmentId) !== undefined), nameOf(spec)).toBe(true);
    }
  });
});

describe("the fighters, one by one, against what each sheet prints", () => {
  eachRow(FIGHTERS)("p. %i %s", (page, model, tons, safe, max, si, fuel, armor, sinks, weaponHeat) => {
    const r = record(model);
    expect(SHEETS.find((spec) => spec.model === model)?.page).toBe(page);
    expect([r.unitType, r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), fuelPoints(r)]).toEqual(["aerospace-fighter", tons, safe, max, si, fuel]);
    expect([r.armor.points.NO, r.armor.points.LW, r.armor.points.RW, r.armor.points.AF]).toEqual(armor);
    const total = armor[0] + armor[1] + armor[2] + armor[3];
    expect(fighterArmor(r)).toMatchObject({ bought: total, allocated: total, over: 0 });
    expect(r.armor.tons).toBe(total / 16);
    expect(fighterHeat(r)).toMatchObject({ free: 10, total: sinks, capacity: sinks });
    expect(heatByArc(r, catalog).reduce((sum, h) => sum + h.heat, 0)).toBe(weaponHeat);
    // The parts weigh the sheet's mass with nothing over and nothing left, except the TR-11 whose enlarged cockpit and sensor suite the sheet lists no weight for.
    expect(fighterTally(r, catalog)).toMatchObject({ total: model === "TR-11" ? 46 : tons, remaining: model === "TR-11" ? 4 : 0, unknown: [] });
    expect(fighterEngineTons(r)).not.toBeNull();
    expect(checkAero(r, catalog).filter((f) => f.level === "error")).toEqual([]);
  });

  it("keeps what each sheet prints beside the design: its Battle Value and cost (which the book's own software worked out) ride on the record's notes", () => {
    const sabre = SHEETS.find((spec) => spec.model === "SYD Z1");
    expect(sabre?.figures).toMatchObject({ bv: 472, cost: 1370380 });
    expect(SHEETS.filter((spec) => spec.source !== undefined).every((spec) => spec.figures !== undefined)).toBe(true);
  });

  it("puts each weapon where its sheet lists it: the Slayers differ only in where the missile racks sit", () => {
    const a = arcsOf(record("SL-15A"));
    const b = arcsOf(record("SL-15B"));
    const c = arcsOf(record("SL-15C"));
    expect([count(a.NO, "lrm-15-is"), count(a.NO, "srm-6-is"), count(a.AF, "lrm-15-is"), count(a.AF, "srm-6-is")]).toEqual([1, 1, 0, 0]);
    expect([count(b.NO, "lrm-15-is"), count(b.AF, "srm-6-is"), count(b.NO, "srm-6-is")]).toEqual([1, 1, 0]);
    expect([count(c.NO, "srm-6-is"), count(c.AF, "lrm-15-is"), count(c.NO, "lrm-15-is")]).toEqual([1, 1, 0]);
    for (const x of [a, b, c]) expect([count(x.LW, "medium-laser-is"), count(x.RW, "medium-laser-is")]).toEqual([2, 2]);
  });

  it("carries the ammunition the sheet lists in rounds, as the tons they fill", () => {
    const tons = (r: AeroRecord, id: string) => r.mounts.filter((m) => m.equipmentId === id).reduce((sum, m) => sum + (m.amount ?? 1), 0);
    const w5 = record("CHP-W5");
    expect([tons(w5, "ammo-lrm-15-is"), tons(w5, "ammo-srm-6-is")]).toEqual([4, 1]);
    const r15 = record("LCF-R15");
    expect(tons(r15, "ammo-lrm-20-is")).toBe(5);
    const f100 = record("F-100");
    expect([tons(f100, "ammo-srm-6-is"), tons(f100, "ammo-lrm-10-is"), tons(f100, "ammo-ac-20-is")]).toEqual([4, 2, 2]);
    expect(tons(record("SPR-8H"), "ammo-srm-2-is")).toBe(1);
  });

  it("says the sheet gives no area for its ammunition, and keeps the TR-11's unlisted weight as a slip", () => {
    expect(record("F-100").notes?.ammunition).toMatch(/names no area/);
    const slips = aeroReadyMadeList("aerotech2").find((row) => row.name === "TR-11 Transit")?.slips ?? [];
    expect(slips.join(" ")).toMatch(/four tons.*undetermined/);
    expect(slips.some(isPrintCorrection)).toBe(false);
    const slipped = aeroReadyMadeList("aerotech2").filter((row) => row.slips !== undefined && SHEETS.some((spec) => nameOf(spec) === row.name));
    expect(slipped.map((row) => row.name)).toEqual(["Boomerang Spotter Plane", "TR-11 Transit", "Leopard (Obsolete Version)", "Leopard CV (Obsolete Version)", "Union (Obsolete Version)", "Overlord (Obsolete Version)"]);
  });
});

describe("the four DropShips (the readout's Leopard, Leopard CV, Union and Overlord, as AeroTech 2 builds them: the sheets' Obsolete Versions)", () => {
  // [model, shape, tons, safe, max, SI, fuel points, armor by area, total heat sinks, heat by arc as the sheet lists it, ammunition in tons by weapon, bays [kind, cubicles or tons, doors], crew, other, boats, pods, launch]
  type Ship = [string, number, string, number, number, number, number, number, Record<string, number>, number, Record<string, number>, Record<string, number>, (string | number)[][], number, number, number, number, number];
  const SHIPS: Ship[] = [
    ["Leopard (Obsolete Version)", 202, "aerodyne", 1900, 4, 6, 7, 5480, { NO: 140, LW: 130, RW: 130, AF: 100 }, 80, { NO: 35, LW: 25, RW: 25, AF: 14 }, { "ammo-lrm-20-is": 6 }, [["mech", 4, 4], ["fighter", 2, 2], ["cargo", 14, 0]], 9, 12, 0, 2, 4],
    ["Leopard CV (Obsolete Version)", 204, "aerodyne", 1900, 4, 6, 7, 5480, { NO: 140, LW: 130, RW: 130, AF: 100 }, 27, { NO: 35, LW: 25, RW: 25, AF: 14 }, { "ammo-lrm-20-is": 6 }, [["fighter", 2, 2], ["fighter", 2, 2], ["fighter", 2, 2], ["cargo", 68, 0]], 9, 12, 0, 2, 12],
    ["Union (Obsolete Version)", 221, "spheroid", 3600, 3, 5, 11, 6450, { NO: 180, LS: 180, RS: 180, AF: 100 }, 90, { NO: 30, FL: 38, FR: 38, AL: 14, AR: 14, AF: 14 }, { "ammo-lrm-20-is": 12, "ammo-ac-5-is": 5 }, [["mech", 4, 2], ["mech", 8, 2], ["fighter", 2, 2], ["cargo", 32, 2]], 14, 28, 0, 7, 4],
    ["Overlord (Obsolete Version)", 247, "spheroid", 9700, 3, 5, 18, 9180, { NO: 220, LS: 210, RS: 210, AF: 150 }, 120, { NO: 42, FL: 31, FR: 31, AL: 24, AR: 24, AF: 30 }, { "ammo-lrm-20-is": 16, "ammo-ac-5-is": 10, "ammo-ac-20-is": 6 }, [["mech", 36, 6], ["cargo", 15, 1], ["fighter", 6, 2]], 43, 84, 3, 3, 4],
  ];

  eachRow(SHIPS)("%s (sheet %i)", (name, page, shape, tons, safe, max, si, fuelPts, armor, sinks, arcHeat, ammo, bays, crew, other, boats, pods, launch) => {
    const r = record(name);
    expect([r.unitType, r.shape, r.tons, r.thrust.safe, craftMaxThrust(r), r.si, craftFuelPoints(r)]).toEqual(["dropship", shape, tons, safe, max, si, fuelPts]);
    expect(r.armor.points).toEqual(armor);
    expect(Object.values(armor).reduce((a, b) => a + b, 0) / 16).toBe(r.armor.tons);
    expect(craftHeat(r)).toMatchObject({ total: sinks });
    const byArc: Record<string, number> = {};
    for (const h of heatByArc(r, catalog)) byArc[h.arc] = (byArc[h.arc] ?? 0) + h.heat;
    expect(byArc).toEqual(arcHeat);
    expect(Object.values(byArc).reduce((a, b) => a + b, 0)).toBe(SHEETS.find((spec) => spec.page === page)?.figures?.weaponHeat);
    const inTons = (id: string) => r.mounts.filter((m) => m.equipmentId === id).reduce((sum, m) => sum + (m.amount ?? 1), 0);
    for (const [id, t] of Object.entries(ammo)) expect(inTons(id), id).toBe(t);
    expect(r.bays?.map((b) => [b.kind, b.capacity, b.doors])).toEqual(bays);
    expect([r.crew, inTons("lifeboat-aerospace-is"), inTons("escape-pod-aerospace-is")]).toEqual([crew, boats, pods]);
    expect(SHEETS.find((spec) => spec.page === page)?.figures).toMatchObject({ crew, other, launch });
    expect(craftTally(r, catalog).unknown).toEqual([]);
    // The Union's 40 tons of armor are over the 39.6 its structure allows (a slip of the sheet); nothing else is an error.
    expect(checkAero(r, catalog).filter((f) => f.level === "error").map((f) => f.check)).toEqual(name.startsWith("Union") ? ["vessel-armor"] : []);
    expect(craftDoors(r)?.launchRate).toBe(name.startsWith("Leopard CV") ? launch : { "Leopard (Obsolete Version)": 12, "Union (Obsolete Version)": 12, "Overlord (Obsolete Version)": 16 }[name]);
  });

  it("weighs the crew's quarters as AeroTech 2: Revised Edition pp. 65 and 68 give them, and keeps what is still left over as a slip: the sheets print crew and passenger counts, not quarters", () => {
    const quarters = Object.fromEntries(SHIPS.map(([name]) => [name, craftQuarters(record(name), catalog).tons]));
    // 7 tons for each crew member and gunner, 10 for an officer, and one officer for each five regular crew (our reading of that ratio): 2 + 7, 2 + 7, 3 + 11 and 8 + 35 people.
    expect(quarters).toEqual({ "Leopard (Obsolete Version)": 69, "Leopard CV (Obsolete Version)": 69, "Union (Obsolete Version)": 107, "Overlord (Obsolete Version)": 325 });
    const left = Object.fromEntries(SHIPS.map(([name]) => [name, craftTally(record(name), catalog).remaining]));
    // Left over once the quarters are in: near the spare parts the book asks for (about 1 percent of the mass, AeroTech 2 p. 48: 19, 19, 36 and 97 tons) but not equal to it.
    expect(left).toEqual({ "Leopard (Obsolete Version)": 19.26, "Leopard CV (Obsolete Version)": 18.26, "Union (Obsolete Version)": 40.5, "Overlord (Obsolete Version)": 114.055 });
    for (const [name] of SHIPS) {
      expect(aeroReadyMadeList("aerotech2").find((row) => row.name === name)?.slips?.join(" "), name).toMatch(/undetermined/);
      expect(record(name).notes?.quarters, name).toMatch(/prints no quarters/);
    }
  });

  it("reads the sheet's Other as the bay personnel of the Bay Personnel Table (AeroTech 2 errata 1.2, 11 January 2003, to p. 48; AeroTech 2: Revised Edition p. 68): a person and a technician for each 'Mech or fighter cubicle", () => {
    for (const [name, , , , , , , , , , , , , , other] of SHIPS) {
      const r = record(name);
      expect(craftBayPersonnel({ ...r, editionId: "aerotech2-revised" }).total, name).toBe(other);
      expect(craftBayPersonnel(r).total, name).toBe(other);
      // The crew the sheets print is at least the minimum crew of the book (its base for the tonnage plus a gunner for each six weapons).
      expect(r.crew ?? 0, name).toBeGreaterThanOrEqual(craftCrew(r, catalog)?.minimum ?? 0);
    }
  });
});

describe("the Boomerang Spotter Plane (the readout's vehicle, p. 3 of the sheets)", () => {
  it("is the 5-ton unarmed, unarmored conventional fighter: turbine engine, 2 tons of fuel, a half-ton camera", () => {
    const r = record("Boomerang Spotter Plane");
    expect([r.unitType, r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), fuelPoints(r), r.engine.type]).toEqual(["conventional-fighter", 5, 9, 14, 9, 320, "ice"]);
    expect(r.armor.points).toEqual({ NO: 0, LW: 0, RW: 0, AF: 0 });
    expect(fighterHeat(r)).toMatchObject({ total: 0 });
    expect(fighterTally(r, catalog)).toMatchObject({ total: 5, remaining: 0, unknown: [] });
    expect(r.mounts.map((m) => m.equipmentId)).toEqual(["recon-camera-is"]);
    // The one error is the weight band: AeroTech 2 builds a conventional fighter from 10 tons, the sheet (and the readout's vehicle) prints 5.
    expect(checkAero(r, catalog).filter((f) => f.level === "error").map((f) => [f.check, f.where])).toEqual([["type", { field: "tons" }]]);
    const slips = aeroReadyMadeList("aerotech2").find((row) => row.name === "Boomerang Spotter Plane")?.slips ?? [];
    // The camera the readout lists is a correction (the weight settles it); the 5 tons stay as printed, undetermined.
    expect(slips.filter(isPrintCorrection)).toHaveLength(1);
    expect(slips.filter(isPrintCorrection)[0]).toMatch(/recon camera/);
    expect(slips.filter((slip) => !isPrintCorrection(slip)).join(" ")).toMatch(/under the 10 tons.*undetermined/);
  });
});

describe("the sheets' Battle Values and costs, against what the AeroTech 2 method here works out (the book's own software printed the sheets)", () => {
  const ours = (spec: (typeof SHEETS)[number]) => {
    const name = nameOf(spec);
    return { name, bv: aeroBattleValue(record(name), catalog), cost: aeroCost(record(name), catalog) };
  };

  it("agrees on the Battle Value of every one of the 43 designs, the item values read from the Master Rules the book points to (p. 53)", () => {
    expect(SHEETS.length).toBe(43);
    for (const spec of SHEETS) {
      const { name, bv } = ours(spec);
      expect([name, bv?.total, bv?.unvalued.length]).toEqual([name, spec.figures?.bv, 0]);
    }
  });

  it("agrees on the cost of all but the designs listed here, each for its reason", () => {
    // The sheet and our workings differ in these only; the reasons are our reading of the figures:
    //  - (The Boomerang agrees: the recon camera our record adds has no price in the Master Rules list AeroTech 2 prices from, so it is left out, as the sheet leaves it out.)
    //  - A cost that ends exactly in half a C-bill (the F-10, F-11-R, F-12-S and SPR-8H): the sheet rounds down, we round half up.
    //  - The three Rievers: the sheet counts one ammunition bin twice (the SRM 6 of the F-100 and F-100A, the AC/5 of the F-100B), as if for each of the two arcs the weapon is in.
    //  - The four DropShips: the book rounds a large craft to the nearest million (AeroTech 2 p. 50), the sheet does not; and our subtotal is higher than the sheet's by 16,952, 16,952,
    //    24,140 and 42,526 C-bills before the multiplier, once life support is charged for the bay personnel (errata 1.2), which no cost line of the book accounts for.
    const off: Record<string, number> = {
      "F-10 Cheetah": 1669463, "F-11-R Cheetah": 1579913, "F-12-S Cheetah": 1677113, "SPR-8H Sparrowhawk": 1684233,
      "F-100 Riever": 6151500, "F-100A Riever": 6192000, "F-100B Riever": 5868000,
      "Leopard (Obsolete Version)": 172_000_000, "Leopard CV (Obsolete Version)": 168_000_000, "Union (Obsolete Version)": 223_000_000, "Overlord (Obsolete Version)": 335_000_000,
    };
    const different: Record<string, number> = {};
    for (const spec of SHEETS) {
      const { name, cost } = ours(spec);
      if (cost?.total !== spec.figures?.cost) different[name] = cost?.total ?? -1;
    }
    expect(different).toEqual(off);
  });

  it("charges life support for the bay personnel in AeroTech 2 (its errata 1.2) and in AeroTech 2: Revised (its p. 68 text; the worked Mjolnir cost, pp. 79-80, leaves them out: owner ruling 2026-12-10)", () => {
    const r = record("Leopard (Obsolete Version)");
    const line = (edition: string) => aeroCost({ ...r, editionId: edition }, catalog)?.lines.find((l) => l.label === "Life support");
    expect(line("aerotech2")?.cost).toBe(5_000 * (9 + 12));
    expect(line("aerotech2-revised")?.cost).toBe(5_000 * (9 + 12));
  });
});
