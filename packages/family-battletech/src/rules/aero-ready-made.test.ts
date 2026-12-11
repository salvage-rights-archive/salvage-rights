// The AeroTech editions' ready-made units, figure for figure with the pages they are read from (AeroTech 1986 pp. 29-34, AeroTech 2 pp. 42-49,
// AeroTech 2: Revised Edition pp. 61-70). Each record is checked against what its page prints: the engine and its tons, the structure, the armor
// divided as printed, the heat, the weapons by arc and the weight of the whole; and the slips the pages carry are named.
import { describe, expect, it } from "vitest";
import { AERO_READY_MADE, aeroReadyMadeDesigns } from "../data/aero-ready-made";
import { AERO_EDITIONS } from "../data/aero";
import {
  capitalArcs,
  capitalArcsUnmatched,
  capitalArmor,
  capitalControlTons,
  capitalEngineTons,
  capitalHeat,
  capitalMaxThrust,
  capitalSI,
  fighterArmor,
  fighterEngineTons,
  fighterHeat,
  fighterSI,
  fighterTally,
  fuelPoints,
  maxThrust,
  engineRating,
  kfDrive,
  jumpSail,
} from "./aero";
import type { AeroRecord } from "./aero";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { AERO_READY_MADE_EDITIONS, aeroReadyMadeBuilder, aeroReadyMadeList, aeroReadyMadeOf } from "./aero-ready-made";
import { loadCatalog } from "./catalog";
import { isPrintCorrection } from "../data/print-correction";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
const record = (edition: string, chassis: string): AeroRecord => {
  const design = aeroReadyMadeList(edition).find((one) => one.name.endsWith(chassis));
  if (design === undefined) throw new Error(`${edition} lists no ${chassis}`);
  return aeroReadyMadeOf(design.id, catalog);
};
const arcsOf = (r: AeroRecord): Record<string, string[]> => {
  const out: Record<string, string[]> = {};
  for (const m of r.mounts) (out[m.arc] ??= []).push(m.equipmentId ?? "?");
  return out;
};
const count = (items: string[] | undefined, id: string): number => (items ?? []).filter((one) => one === id).length;

describe("which editions list printed designs", () => {
  it("AeroTech 1986 lists ten, AeroTech 2 fifty-eight (its Eisensturm and the Record Sheets designs so far), AeroTech 2 Revised two; no other aero edition lists any", () => {
    const counts = Object.fromEntries(AERO_EDITIONS.map((edition) => [edition.id, aeroReadyMadeList(edition.id).length]));
    expect(counts).toEqual({ "aerotech-1986": 10, "manual-1987": 0, "compendium-1990": 0, battlespace: 90, aerotech2: 58, "aerotech2-revised": 2, "tw-tm-so": 0 });
    expect(AERO_READY_MADE_EDITIONS).toEqual(["aerotech-1986", "aerotech2", "aerotech2-revised"]);
    // An edition whose own books print none still builds the magazine's designs; one with neither has no builder.
    expect(aeroReadyMadeBuilder("tw-tm-so")).toBeDefined();
    expect(aeroReadyMadeBuilder("manual-1987")).toBeUndefined();
    expect(aeroReadyMadeBuilder("aerotech2")).toBeDefined();
  });

  it("leaves the Manual's DropShips to the other branch and each edition's own designs to itself", () => {
    expect(aeroReadyMadeList("manual-1987")).toEqual([]);
    const names = AERO_READY_MADE.map((spec) => `${spec.edition}:${spec.chassis}:${spec.model}`);
    expect(new Set(names).size).toBe(names.length);
    expect(AERO_READY_MADE.every((spec) => AERO_EDITIONS.some((edition) => edition.id === spec.edition))).toBe(true);
  });

  it("gives every design an id of its own and a page, and every record the book and page that print it as OFFICIAL", () => {
    const ids = AERO_READY_MADE.flatMap((spec) => aeroReadyMadeList(spec.edition).map((row) => row.id));
    expect(new Set(ids).size).toBe(AERO_READY_MADE.length);
    for (const spec of AERO_READY_MADE) {
      const design = aeroReadyMadeList(spec.edition).find((row) => row.name === `${spec.model} ${spec.chassis}`.trim());
      const made = aeroReadyMadeOf(design?.id ?? "", catalog);
      expect(made.editionId).toBe(spec.edition);
      expect(aeroOfficialState(made)).toEqual({ official: true, book: spec.book, page: spec.page });
      expect(made.mounts.every((m) => m.equipmentId !== null && catalog.byId(m.equipmentId) !== undefined), `${spec.chassis}: every item is in the catalog`).toBe(true);
    }
    expect(() => aeroReadyMadeOf("no-such-design", catalog)).toThrow();
  });

  it("shows the list rows with the book and the page, and the slips of the designs that carry them", () => {
    const rows = aeroReadyMadeDesigns("aerotech-1986");
    expect(rows.map((row) => [row.name, row.sheet, row.book])).toEqual([
      ["Sabre", 34, "AeroTech"],
      ["Centurion", 34, "AeroTech"],
      ["Lightning", 34, "AeroTech"],
      ["Hellcat", 34, "AeroTech"],
      ["Eagle", 34, "AeroTech"],
      ["Thunderbird", 34, "AeroTech"],
      ["Vulcan", 33, "AeroTech"],
      ["Leopard", 29, "AeroTech"],
      ["Union", 30, "AeroTech"],
      ["Overlord", 31, "AeroTech"],
    ]);
    expect(rows.filter((row) => row.slips !== undefined).map((row) => row.name)).toEqual(["Sabre", "Vulcan", "Leopard", "Union"]);
    expect(aeroReadyMadeDesigns("aerotech2-revised").map((row) => [row.name, row.sheet])).toEqual([["EST-R3 Eisensturm", 70], ["Mjolnir", 70]]);
  });
});

describe("AeroTech (1986) p. 34: the six fighters, with the armor divided as printed (the cockpit's 10 free points included)", () => {
  // [chassis, tons, safe, overthrust, SI, engine rating, engine tons, fuel points, armor tons, armor points, free, heat total, heat added]
  eachRow([
    ["Sabre", 25, 11, 17, 11, 225, 10, 75, 4, 74, 10, 10, 0],
    ["Centurion", 30, 10, 15, 10, 240, 11.5, 75, 7.5, 130, 10, 10, 0],
    ["Lightning", 50, 6, 9, 6, 200, 8.5, 75, 10.5, 178, 10, 13, 3],
    ["Hellcat", 60, 6, 9, 6, 240, 11.5, 75, 10.5, 178, 10, 20, 10],
    ["Eagle", 75, 6, 9, 7, 300, 19, 75, 14, 234, 10, 25, 15],
    ["Thunderbird", 100, 5, 8, 10, 300, 19, 75, 14, 234, 10, 25, 15],
  ])("%s", (chassis, tons, safe, over, si, rating, engineTons, fuelPts, armorTons, allocated, free, heat, added) => {
    const r = record("aerotech-1986", chassis);
    expect([r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), engineRating(r), fighterEngineTons(r), fuelPoints(r)]).toEqual([tons, safe, over, si, rating, engineTons, fuelPts]);
    expect(fighterArmor(r)).toMatchObject({ bought: armorTons * 16, free, allocated, over: 0 });
    expect(r.armor.tons).toBe(armorTons);
    expect(fighterHeat(r)).toMatchObject({ total: heat, added });
    // The whole weighs the sheet's tons, with nothing over and nothing left.
    expect(fighterTally(r, catalog)).toMatchObject({ total: tons, remaining: 0, unknown: [] });
    expect(checkAero(r, catalog).filter((f) => f.level === "error")).toEqual([]);
  });

  it("each fighter's weapons are where the sheet puts them", () => {
    const sabre = arcsOf(record("aerotech-1986", "Sabre"));
    expect(Object.fromEntries(Object.entries(sabre).map(([arc, items]) => [arc, items.length]))).toEqual({ NO: 1, LW: 1, RW: 1 });
    const lightning = arcsOf(record("aerotech-1986", "Lightning"));
    expect([count(lightning.NO, "ac-20-is"), count(lightning.NO, "ammo-ac-20-is"), count(lightning.NO, "medium-laser-is"), count(lightning.AF, "medium-laser-is"), count(lightning.LW, "medium-laser-is"), count(lightning.RW, "medium-laser-is")]).toEqual([1, 1, 1, 1, 1, 1]);
    const hellcat = arcsOf(record("aerotech-1986", "Hellcat"));
    expect([count(hellcat.NO, "large-laser-is"), count(hellcat.LW, "large-laser-is"), count(hellcat.RW, "large-laser-is"), count(hellcat.NO, "medium-laser-is"), count(hellcat.AF, "medium-laser-is")]).toEqual([1, 1, 1, 2, 1]);
    const bird = arcsOf(record("aerotech-1986", "Thunderbird"));
    expect([count(bird.LW, "lrm-20-is"), count(bird.RW, "lrm-20-is"), count(bird.AF, "medium-laser-is"), bird.NO?.length, bird.LW?.length]).toEqual([1, 1, 2, 2, 4]);
  });

  it("the Sabre's engine is the one slip of this page's fighters: the printed 250 is not what its thrust makes, and the Engine Table settles it, so it is a correction", () => {
    const sabre = record("aerotech-1986", "Sabre");
    expect(engineRating(sabre)).toBe(225);
    const slips = aeroReadyMadeList("aerotech-1986").find((row) => row.name === "Sabre")?.slips ?? [];
    expect(slips).toHaveLength(1);
    expect(isPrintCorrection(slips[0] ?? "")).toBe(true);
    expect(slips[0]).toMatch(/^Corrected from the original print: .*250/);
    for (const name of ["Centurion", "Lightning", "Hellcat", "Eagle", "Thunderbird"]) expect(aeroReadyMadeList("aerotech-1986").find((row) => row.name === name)?.slips, name).toBeUndefined();
  });
});

describe("AeroTech (1986) pp. 32-33: the worked Vulcan", () => {
  it("is the book's 80-ton fighter, its allocation two points over what its tons and cockpit give", () => {
    const vulcan = record("aerotech-1986", "Vulcan");
    expect([engineRating(vulcan), fighterEngineTons(vulcan), maxThrust(vulcan), fighterSI(vulcan), fuelPoints(vulcan)]).toEqual([240, 11.5, 8, 8, 75]);
    expect(fighterHeat(vulcan)).toEqual({ free: 10, added: 10, total: 20, capacity: 20 });
    expect(fighterTally(vulcan, catalog)).toMatchObject({ total: 80, remaining: 0, unknown: [] });
    expect(fighterArmor(vulcan)).toMatchObject({ bought: 216, free: 10, available: 226, allocated: 228, over: 2 });
    expect(vulcan.armor.points).toEqual({ CP: 15, EN: 23, LW: 36, RW: 36, NO: 55, FU: 63 });
    const arcs = arcsOf(vulcan);
    expect([arcs.NO?.length, arcs.LW?.length, arcs.RW?.length, arcs.AF?.length]).toEqual([4, 2, 2, 1]);
    // The rules do not say which area is two too high: the printed figures stay, called undetermined (a kept figure, not a correction).
    const slips = aeroReadyMadeList("aerotech-1986").find((row) => row.name === "Vulcan")?.slips ?? [];
    expect(slips.join(" ")).toMatch(/228.*undetermined/);
    expect(slips.some(isPrintCorrection)).toBe(false);
  });
});

describe("AeroTech (1986) pp. 29-31: the three DropShips", () => {
  const book = {
    Leopard: { tons: 1700, safe: 4, si: 7, fuel: 123, sinks: 64, armor: { NO: 100, RW: 90, LW: 90, FU: 140, EN: 60 }, weapons: { "ppc-is": 2, "lrm-20-is": 3, "medium-laser-is": 7, "large-laser-is": 5 } },
    Union: { tons: 3500, safe: 3, si: 11, fuel: 209, sinks: 27, armor: { NO: 140, RS: 140, LS: 140, FU: 180, EN: 60 }, weapons: { "ac-5-is": 6, "lrm-20-is": 6, "medium-laser-is": 12, "large-laser-is": 5, "ppc-is": 3 } },
    Overlord: { tons: 9700, safe: 3, si: 18, fuel: 306, sinks: 0, armor: { NO: 170, RS: 160, LS: 160, FU: 210, EN: 100 }, weapons: { "ppc-is": 6, "ac-5-is": 6, "ac-20-is": 2, "lrm-20-is": 3, "medium-laser-is": 12, "large-laser-is": 6 } },
  } as const;
  eachRow(Object.entries(book))("%s: the page's totals", (name, figures) => {
    const r = record("aerotech-1986", name);
    expect([r.unitType, r.tons, r.thrust.safe, r.si, r.fuelTons, r.heatSinks.count]).toEqual(["dropship", figures.tons, figures.safe, figures.si, figures.fuel, figures.sinks]);
    expect(r.armor.points).toEqual(figures.armor);
    const totals: Record<string, number> = {};
    for (const m of r.mounts) if (!m.equipmentId?.startsWith("ammo-")) totals[m.equipmentId ?? "?"] = (totals[m.equipmentId ?? "?"] ?? 0) + 1;
    expect(totals).toEqual(figures.weapons);
    expect(r.official).toMatchObject({ status: "official", book: "AeroTech" });
  });

  it("places each group in the arcs the page names: wings and aft on the Leopard, nose, sides, rear sides and aft on the other two", () => {
    expect(Object.keys(arcsOf(record("aerotech-1986", "Leopard"))).sort()).toEqual(["AF", "LW", "NO", "RW"]);
    expect(record("aerotech-1986", "Leopard").shape).toBe("aerodyne");
    for (const name of ["Union", "Overlord"]) {
      expect(Object.keys(arcsOf(record("aerotech-1986", name))).sort(), name).toEqual(["AF", "AL", "AR", "FL", "FR", "NO"]);
      expect(record("aerotech-1986", name).shape).toBe("spheroid");
    }
  });

  it("carries the printed ammunition of the Union (9 tons of missiles, 12 of autocannon) and the Overlord (16, 10 and 6)", () => {
    const tons = (r: AeroRecord, id: string) => r.mounts.filter((m) => m.equipmentId === id).reduce((sum, m) => sum + (m.amount ?? 1), 0);
    const union = record("aerotech-1986", "Union");
    expect([tons(union, "ammo-lrm-20-is"), tons(union, "ammo-ac-5-is")]).toEqual([9, 12]);
    const overlord = record("aerotech-1986", "Overlord");
    expect([tons(overlord, "ammo-lrm-20-is"), tons(overlord, "ammo-ac-5-is"), tons(overlord, "ammo-ac-20-is")]).toEqual([16, 10, 6]);
  });

  it("names the slips it keeps as undetermined: the Leopard's missing ammunition and weapon tons and the Union's armor that adds to 660", () => {
    const rows = aeroReadyMadeList("aerotech-1986");
    const slips = (name: string) => rows.find((row) => row.name === name)?.slips?.join(" ");
    expect(slips("Leopard")).toMatch(/no ammunition.*undetermined/);
    expect(slips("Union")).toMatch(/660.*undetermined/);
    for (const name of ["Leopard", "Union"]) expect(rows.find((row) => row.name === name)?.slips?.some(isPrintCorrection), name).toBe(false);
    expect(slips("Overlord")).toBeUndefined();
    const union = record("aerotech-1986", "Union");
    expect(Object.values(union.armor.points).reduce((a, b) => a + b, 0)).toBe(660);
  });
});

describe("the Eisensturm of AeroTech 2 (pp. 42-49) and AeroTech 2: Revised Edition (pp. 61-70)", () => {
  eachRow(["aerotech2", "aerotech2-revised"])("%s: Doug's 95-ton fighter by value", (edition) => {
    const doug = record(edition, "Eisensturm");
    expect([doug.name.model, doug.year, doug.engine.type]).toEqual(["EST-R3", 3061, "xl"]);
    expect([engineRating(doug), fighterEngineTons(doug), maxThrust(doug), fighterSI(doug), fuelPoints(doug)]).toEqual([380, 20.5, 9, 9, 400]);
    expect(fighterArmor(doug)).toMatchObject({ bought: 349, allocated: 349, over: 0 });
    expect(fighterHeat(doug)).toEqual({ free: 10, added: 1, total: 11, capacity: 22 });
    expect(fighterTally(doug, catalog)).toMatchObject({ total: 95, remaining: 0, unknown: [] });
    expect(doug.armor.points).toEqual({ NO: 110, LW: 85, RW: 85, AF: 69 });
    const arcs = arcsOf(doug);
    expect([count(arcs.NO, "medium-laser-is"), count(arcs.NO, "gauss-rifle-is"), count(arcs.LW, "large-laser-is"), count(arcs.RW, "large-laser-is")]).toEqual([2, 2, 1, 1]);
    expect(doug.mounts.find((m) => m.equipmentId === "ammo-gauss-rifle-is")?.amount).toBe(4);
    expect(checkAero(doug, catalog).filter((f) => f.level === "error")).toEqual([]);
  });
});

describe("the Mjolnir of AeroTech 2: Revised Edition (p. 70)", () => {
  const mjolnir = () => record("aerotech2-revised", "Mjolnir");
  it("is the book's 1,350,000-ton battlecruiser by value: drive, structure, armor, heat, fuel and the weapons of each arc", () => {
    const m = mjolnir();
    expect([capitalMaxThrust(m), capitalEngineTons(m), capitalSI(m), capitalControlTons(m)]).toEqual([6, 324000, 140, 3375]);
    expect([kfDrive(m)?.integrity, jumpSail(m)?.integrity]).toEqual([26, 6]);
    expect(m.fuelTons).toBe(2376);
    expect(capitalArmor(m)).toMatchObject({ bought: 2800, free: 84, available: 2884, allocated: 2884, over: 0 });
    expect(m.armor.points).toEqual({ NO: 504, FL: 479, FR: 479, AL: 474, AR: 474, AF: 474 });
    expect(capitalHeat(m)).toEqual({ free: 849, added: 470, total: 1319, capacity: 2638 });
    expect(capitalArcs(m, catalog).map((a) => [a.arc, a.weapons])).toEqual([["NO", 18], ["FL", 14], ["FR", 14], ["LB", 15], ["RB", 15], ["AL", 14], ["AR", 14], ["AF", 16]]);
    expect(capitalArcsUnmatched(m, catalog)).toEqual([]);
    expect(m.systems).toEqual({ "docking-hardpoint": 4, "grav-deck-medium": 1 });
    expect(checkAero(m, catalog).filter((f) => f.level === "error")).toEqual([]);
  });

  it("corrects the SI range the page prints high, and says in its notes (not as a slip of the print) what the record leaves out", () => {
    const slips = aeroReadyMadeList("aerotech2-revised").find((row) => row.name === "Mjolnir")?.slips ?? [];
    expect(slips).toHaveLength(1);
    expect(slips[0]).toMatch(/^Corrected from the original print: .*360/);
    expect(isPrintCorrection(slips[0] ?? "")).toBe(true);
    expect(mjolnir().notes?.artemis).toMatch(/Artemis/);
    expect(mjolnir().notes?.unbuilt).toMatch(/46,390/);
  });
});
