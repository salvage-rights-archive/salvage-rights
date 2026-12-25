// BattleTechnology's aerospace designs (data/battletechnology-aero.ts), figure for figure with the stat blocks they are read from (issue 10 pp. 29 and 59, issue 12 pp. 28 and 37),
// the slips each page carries, and where the edition split puts them. The path itself (canon from the issue's year in the FASA-era AeroTech editions, Licensed non-canon in the later ones)
// is tested in aero-magazine.test.ts.
import { describe, expect, it } from "vitest";
import { AERO_EDITIONS, DEFAULT_AERO_EDITION } from "../data/aero";
import { aeroOtherOffered } from "../data/aero-weapons";
import { MAGAZINE_AERO_DESIGNS, magazineAeroListFor } from "../data/battletechnology-aero";
import { magazineDesignId } from "../data/battletechnology-designs";
import { isPrintCorrection } from "../data/print-correction";
import { engineRating, fighterArmor, fighterEngineTons, fighterHeat, fighterSI, fighterTally, fuelPoints, maxThrust } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroOfficialState, checkAero } from "./aero-checks";
import { aeroReadyMadeBuilder, magazineAeroRecord } from "./aero-ready-made";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
const spec = (model: string) => {
  const found = MAGAZINE_AERO_DESIGNS.find((one) => one.model === model);
  if (found === undefined) throw new Error(`no ${model}`);
  return found;
};
const made = (model: string, edition: string): AeroRecord => magazineAeroRecord(spec(model), edition, catalog);
const slipsOf = (model: string): readonly string[] => spec(model).slips ?? [];

describe("the printed figures of the fighters, in the Compendium, which carries AeroTech's six armor areas as the sheets print them", () => {
  // [model, tons, safe, Max Thrust, SI, engine rating, engine tons, fuel points, armor tons, points set, free, heat total, heat sinks added, weight of the parts]
  eachRow([
    ["AT-1B", 100, 5, 8, 10, 300, 19, 675, 10, 170, 10, 10, 0, 81],
    ["CBR-6S", 50, 7, 11, 7, 250, 12.5, 90, 12.5, 220, 10, 15, 5, 50],
    ["STC-13", 50, 3, 5, 5, 150, 11, 180, 3, 48, 0, 0, 0, 50],
  ])("%s", (model, tons, safe, over, si, rating, engineTons, fuelPts, armorTons, set, free, heat, added, parts) => {
    const r = made(model, "compendium-1990");
    expect([r.tons, r.thrust.safe, maxThrust(r), fighterSI(r), engineRating(r), fighterEngineTons(r), fuelPoints(r)]).toEqual([tons, safe, over, si, rating, engineTons, fuelPts]);
    expect(r.armor.tons).toBe(armorTons);
    expect(fighterArmor(r)).toMatchObject({ bought: armorTons * 16, free, allocated: set });
    expect(fighterHeat(r)).toMatchObject({ total: heat, added });
    expect(fighterTally(r, catalog)).toMatchObject({ total: parts, unknown: [] });
    expect(aeroOfficialState(r)).toEqual({ official: true, book: `BattleTechnology Issue ${spec(model).issue}`, page: spec(model).page });
  });

  it("puts each weapon where the sheet does, the Striga's engine and fuselage entries in the aft arc", () => {
    const arcs = (r: AeroRecord) => Object.fromEntries(["NO", "LW", "RW", "AF"].map((arc) => [arc, r.mounts.filter((m) => m.arc === arc).map((m) => m.equipmentId)]));
    expect(arcs(made("AT-1B", "compendium-1990"))).toEqual({ NO: ["medium-laser-is"], LW: ["service-refueling-arm-is"], RW: ["service-refueling-arm-is"], AF: ["medium-laser-is"] });
    expect(arcs(made("CBR-6S", "compendium-1990"))).toMatchObject({ NO: ["large-laser-is", "medium-laser-is"], LW: ["medium-laser-is", "medium-laser-is"], RW: ["medium-laser-is", "medium-laser-is"], AF: ["medium-laser-is"] });
    const striga = arcs(made("STC-13", "compendium-1990"));
    expect(striga.AF).toEqual(["srm-4-is", "ammo-srm-4-is"]);
    expect(Object.values(striga).flat().filter((id) => id === "srm-4-is")).toHaveLength(5);
  });

  it("states what each page has wrong: the Wildcat's overthrust corrected and its engine weight undetermined, the Cerberus's armor undetermined, the Striga's thrust corrected", () => {
    expect(slipsOf("AT-1B").map((slip) => isPrintCorrection(slip))).toEqual([true, true, false]);
    expect(slipsOf("AT-1B")[0]).toMatch(/^Corrected from the original print: .*Overthrust 7.*8\.$/);
    expect(slipsOf("AT-1B")[1]).toMatch(/^Corrected from the original print: .*38 tons.*19 tons/);
    expect(slipsOf("AT-1B")[2]).toMatch(/^Undetermined: .*81 of the 100 tons/);
    expect(slipsOf("CBR-6S")).toHaveLength(1);
    expect(slipsOf("CBR-6S")[0]).toMatch(/220.*210.*undetermined/);
    expect(slipsOf("STC-13")).toHaveLength(1);
    expect(isPrintCorrection(slipsOf("STC-13")[0] ?? "")).toBe(true);
    expect(slipsOf("STC-13")[0]).toMatch(/Thrust 5 and Overthrust 7.*Safe Thrust 3/);
    // The record carries the figure the rules need: the Cerberus's 10 points over and the Wildcat's 19 unused tons are what its checks say.
    expect(checkAero(made("CBR-6S", "compendium-1990"), catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual(["220 armor points are set but the armor gives 210: 10 too many."]);
    expect(checkAero(made("AT-1B", "compendium-1990"), catalog).filter((f) => f.level !== "note")).toEqual([]);
    expect(checkAero(made("STC-13", "compendium-1990"), catalog).filter((f) => f.level === "error")).toEqual([]);
  });
});

describe("the editions with four facings take the six areas by AeroTech 2's Armor Facing Table", () => {
  it("rounds each facing up, keeps the OFFICIAL mark in the FASA edition, and says so on the record", () => {
    const at2 = made("AT-1B", "aerotech2");
    // Nose 40 + cockpit 15 + a quarter of the 45 fuselage; each wing 20 + that quarter; aft 30 + that quarter.
    expect(at2.armor.points).toEqual({ NO: 67, LW: 32, RW: 32, AF: 42 });
    expect(made("STC-13", "aerotech2").armor.points).toEqual({ NO: 21, LW: 9, RW: 9, AF: 11 });
    expect(aeroOfficialState(at2)).toEqual({ official: true, book: "BattleTechnology Issue 10", page: 29 });
    expect(at2.notes.armor).toMatch(/Armor Facing Table \(p\. 50\)/);
    expect(checkAero(at2, catalog).map((f) => f.message)).toContain("173 armor points are set but the armor gives 160: 13 too many.");
    // The Compendium keeps the six areas.
    expect(made("AT-1B", "compendium-1990").armor.points).toEqual({ CP: 15, NO: 40, LW: 20, RW: 20, FU: 45, EN: 30 });
  });
});

describe("the Shrike, printed as a vid ship", () => {
  it("carries the sheet's weapons, armor and ammunition, and its slips", () => {
    const shrike = spec("SRK");
    const count = (id: string) => shrike.mounts.filter(([, item]) => item === id).length;
    expect([count("ppc-is"), count("lrm-20-is"), count("large-laser-is"), count("medium-laser-is")]).toEqual([2, 4, 5, 12]);
    expect(shrike.mounts.filter(([, id]) => id === "ammo-lrm-20-is").reduce((sum, [, , tons]) => sum + (tons ?? 0), 0)).toBe(8);
    // The five printed areas add to 640 points, the 40 tons at 16 a ton; the facings of AeroTech 2 add to the same.
    expect(Object.values(shrike.armor.points).reduce((sum, n) => sum + n, 0)).toBe(40 * 16);
    const at2 = made("SRK", "aerotech2");
    expect(at2.armor.points).toEqual({ NO: 175, LW: 165, RW: 165, AF: 135 });
    expect(aeroOfficialState(at2)).toMatchObject({ official: true, page: 28 });
    expect(slipsOf("SRK")).toHaveLength(2);
    expect(slipsOf("SRK").every((slip) => !isPrintCorrection(slip) && slip.includes("undetermined"))).toBe(true);
    const messages = checkAero(at2, catalog).map((f) => f.message);
    expect(messages).toContain("40 tons of armor are over the 31.5 tons the structure of a 2670-ton DropShip allows.");
    // Every LRM 20 rack has its two tons of ammunition, so no ammunition warning is raised.
    expect(messages.filter((message) => message.includes("ammunition"))).toEqual([]);
  });
});

describe("which AeroTech edition offers each design", () => {
  it("lists them canon in the Compendium and AeroTech 2 where the type is built, Licensed non-canon in AeroTech 2: Revised and the current rules, and in no earlier edition", () => {
    const kind = (edition: string, model: string): string => {
      const row = magazineAeroListFor(edition).find((design) => design.id === magazineDesignId(spec(model)));
      return row === undefined ? "none" : row.official === false && row.apocryphal === true ? "licensed" : "canon";
    };
    const editions = AERO_EDITIONS.map((edition) => edition.id);
    expect(editions).toEqual(["aerotech-1986", "manual-1987", "compendium-1990", "battlespace", "aerotech2", "aerotech2-revised", "tw-tm-so"]);
    for (const model of ["AT-1B", "CBR-6S", "STC-13"]) expect(editions.map((edition) => kind(edition, model)), model).toEqual(["none", "none", "canon", "none", "canon", "licensed", "licensed"]);
    // The Compendium builds no DropShip.
    expect(editions.map((edition) => kind(edition, "SRK"))).toEqual(["none", "none", "none", "none", "canon", "licensed", "licensed"]);
    expect(aeroReadyMadeBuilder("compendium-1990")).toBeDefined();
    // The Manual takes none of BattleTechnology's, which came later, but the fighters Stardate printed in its own year.
    expect(magazineAeroListFor("manual-1987").every((design) => design.id.startsWith("magazine-sd3-3-"))).toBe(true);
  });
});

describe("the service refueling arm", () => {
  const arm = "service-refueling-arm-is";

  it("is listed by the FASA-era editions that print the issue's year or later, hidden elsewhere, and kept on a unit that holds it", () => {
    expect([aeroOtherOffered("compendium-1990", arm), aeroOtherOffered("aerotech2", arm), aeroOtherOffered("aerotech2-revised", arm), aeroOtherOffered("manual-1987", arm)]).toEqual([true, true, false, false]);
    // The tanker in the Revised edition still holds its arm, and the check raises nothing about it.
    expect(made("AT-1B", "aerotech2-revised").mounts.some((m) => m.equipmentId === arm)).toBe(true);
    expect(checkAero(made("AT-1B", "aerotech2-revised"), catalog).filter((f) => f.level === "error" && /refuel/i.test(f.message))).toEqual([]);
  });

  it("is hidden below Licensed non-canon in the current rules, which the Wildcat is set to", () => {
    const wildcat = made("AT-1B", DEFAULT_AERO_EDITION);
    expect([wildcat.rulesLevel, wildcat.year, aeroOfficialState(wildcat)]).toEqual(["licensed-noncanon", 3035, { official: false }]);
    const row = catalog.byId(arm);
    expect([row?.tons, row?.rulesLevel, row?.cite?.book, row?.cite?.page, row?.availability]).toEqual([1, "licensed-noncanon", "BattleTechnology Issue 10", 29, [{ from: 3030 }]]);
    expect(checkAero(wildcat, catalog).filter((f) => f.check === "level" || f.check === "dates" || f.check === "official")).toEqual([]);
  });
});
