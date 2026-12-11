// A combat vehicle built under BattleTech Master Rules, Revised Edition (FanPro 35000, printed pp. 126-129 and the Equipment chapter): the construction the book
// prints, where it differs from TechManual's. Every figure is worked by hand in a comment, from the book's own tables (audit A 5.1-5.2, read on the page images).
// The vehicle is not offered on screen yet (the edition's `vehicle` unit type is not ready), so a record under the edition is made here by `newVehicleRecord`.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_LIST, MASTER_RULES_REVISED_ROWS, MASTER_RULES_REVISED_VEHICLE_LIST } from "../../data/equipment/master-rules";
import { MASTER_RULES_REVISED_RULES } from "../../data/master-rules";
import { apocryphalIn, rulesetOf } from "../../data/rulesets";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import type { Finding } from "../checks";
import { armorChoices, engineChoices, equipmentOffered, motiveChoices } from "./availability";
import { checkVehicle } from "./checks";
import {
  amplifierTons, armorLimit, armorPointsFor, armorTonsFor, baseSlots, engineRating, engineWeight, itemFacts, maxArmorPoints, newVehicleRecord, rowOf, slotTally, turretTons, vehicleTally,
} from "./vehicle";
import type { VehicleRecord } from "./vehicle";
import { eachRow } from "../each-row";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Fields = Partial<Omit<VehicleRecord, "mounts">> & { motive: VehicleRecord["motive"]; tons: number };
/** A vehicle under an edition, with mounts as [location, catalog id, tons of a bin]. The edition names no year and no level. */
function build(editionId: string, fields: Fields, mounts: [string, string, number?][] = []): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId, motive: fields.motive as "tracked", tons: fields.tons, year: editionId === MR ? null : 3060, rulesLevel: "standard" });
  const mounted = mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) }));
  return { ...base, ...fields, mounts: mounted };
}
const under = (fields: Fields, mounts: [string, string, number?][] = []) => build(MR, fields, mounts);
const findings = (record: VehicleRecord): Finding[] => checkVehicle(record, catalog);
const errors = (record: VehicleRecord) => findings(record).filter((f) => f.level === "error");
const said = (record: VehicleRecord, check: string, level?: Finding["level"]) => findings(record).filter((f) => f.check === check && (level === undefined || f.level === level));

describe("the edition's vehicle rules are data", () => {
  it("sit on the ruleset's rules, which the current editions do not have", () => {
    expect(rulesetOf(MR).rules?.vehicle).toBe(MASTER_RULES_REVISED_RULES.vehicle);
    expect(rulesetOf(MR).rules?.vehicle?.motives).toEqual(["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"]);
    expect(rulesetOf(TW).rules).toBeUndefined();
    expect(rulesetOf("bcr-tm").rules).toBeUndefined();
  });
});

describe("the engine rating and its weight (p. 128)", () => {
  // The book's own example: a 25-ton hovercraft at Cruising 10. Suspension factor for 21-30 tons is 130, so 25 x 10 - 130 = 120.
  it("the engine rating and its weight (p. 128)", () => {
    // rates the book's 25-ton hovercraft at 120, and a hovercraft's engine weighs at least a fifth of its tons
    {
      const hover = under({ motive: "hover", tons: 25, cruise: 10 });
      expect(engineRating(hover)).toBe(120);
      // 120 weighs 4.0 on the engine table; x 1.5 shielding = 6.0, above the hovercraft minimum of 20% x 25 = 5.0.
      expect(engineWeight(hover)).toBe(6);
      // The XL engine halves 6.0 to 3.0, which the hovercraft minimum lifts to 5.0.
      expect(engineWeight({ ...hover, engine: { type: "xl" } })).toBe(5);
    }
    // rounds the Light engine once, at a rating whose table weight is 3.5 (our reading of p. 128)
    {
      // Our reading of p. 128: the book cuts "the total weight of the engine plus shielding", so the Light engine is three-quarters of (table x 1.5) and is rounded up to the half ton once.
      // Rating 105 (35 tons x 3) and 110 (55 tons x 2) both have the table weight 3.5: 3.5 x 1.5 = 5.25, x 0.75 = 3.9375, which rounded once is 4.0. Rounding the
      // 0.75 first (3.5 x 0.75 = 2.625 -> 3.0) and the shield after (3.0 x 1.5 = 4.5) would give 4.5, which is the way TechManual's own reading goes and not this book's.
      for (const size of [{ tons: 35, cruise: 3 }, { tons: 55, cruise: 2 }]) {
        const light = under({ motive: "tracked", ...size, engine: { type: "light" } });
        expect([engineRating(light), engineWeight(light)]).toEqual([size.tons * size.cruise, 4]);
      }
    }
    // TechManual rounds the XL and Light engine first and then shields it: XL 130 is half of 4.5 (2.5) x 1.5 = 3.75 -> 4.0, and 250 is 6.5 x 1.5 = 9.75 -> 10.0; Light 60 is 1.5 x 0.75 = 1.125 -> 1.5, then x 1.5
    // = 2.25 -> 2.5; Light 100 is 2.25 -> 2.5, x 1.5 = 3.75 -> 4.0; Light 350 is 22.125 -> 22.5, x 1.5 = 33.75 -> 34.0.
    // leaves the current editions' engine weights as they were
    {
      const weighed = (type: string, sizes = TRACKED) => sizes.map(([size]) => engineWeight(build(TW, { motive: "tracked", ...size, engine: { type } })));
      expect([weighed("standard"), weighed("ice"), weighed("xl"), weighed("light", LIGHT)]).toEqual([[6, 7, 19], [8, 9, 25], [3, 4, 10], [2.5, 4, 34]]);
    }
  });

  // Tracked vehicles have no suspension factor, so tons x cruise is the rating: 40 x 3 = 120, 26 x 5 = 130, 50 x 5 = 250. Table weights: 120 is 4.0, 130 is 4.5, 250 is 12.5.
  // Standard: x 1.5 up to the half ton: 6.0, 6.75 -> 7.0, 18.75 -> 19.0. ICE: twice the table weight (the ICE column): 8, 9, 25.
  // XL: half of (table x 1.5), up to the half ton (our reading of p. 128): 3.0, 3.375 -> 3.5, 9.375 -> 9.5.
  const TRACKED: [{ tons: number; cruise: number }, number][] = [
    [{ tons: 40, cruise: 3 }, 120],
    [{ tons: 26, cruise: 5 }, 130],
    [{ tons: 50, cruise: 5 }, 250],
  ];
  // Light: three-quarters of (table x 1.5). At 120, 130 and 250 it lands where TechManual's does, so it is weighed at three ratings where the two read differently: 60 (table 1.5: 1.6875 -> 2.0),
  // 100 (table 3.0: 3.375 -> 3.5) and 350 (table 29.5: 33.1875 -> 33.5), from 20 x 3, 20 x 5 and 70 x 5.
  const LIGHT: [{ tons: number; cruise: number }, number][] = [
    [{ tons: 20, cruise: 3 }, 60],
    [{ tons: 20, cruise: 5 }, 100],
    [{ tons: 70, cruise: 5 }, 350],
  ];
  eachRow([
    ["standard", TRACKED, [6, 7, 19]],
    ["ice", TRACKED, [8, 9, 25]],
    ["xl", TRACKED, [3, 3.5, 9.5]],
    ["light", LIGHT, [2, 3.5, 33.5]],
  ] as const)("weighs the %s engine at three ratings", (type, sizes, weights) => {
    const made = sizes.map(([size, rating]) => {
      const record = under({ motive: "tracked", ...size, engine: { type } });
      expect(engineRating(record)).toBe(rating);
      return engineWeight(record);
    });
    expect(made).toEqual(weights);
  });
});

describe("each weight line of a hovercraft, a VTOL and a submarine, against the book's rule (pp. 127-128)", () => {
  const lines = (record: VehicleRecord) => vehicleTally(record, catalog).lines.map((l) => [l.label, l.tons]);
  it("each weight line of a hovercraft, a VTOL and a submarine, against the book's rule (pp. 127-128)", () => {
    // weighs the 25-ton hovercraft: structure and lift a tenth each, controls a twentieth, all up to the half ton
    {
      // Structure 10% of 25 = 2.5. Lift equipment 10% = 2.5. Controls 5% = 1.25 -> 1.5. Engine rating 120 (above) = 6.0, over the hovercraft minimum of 20% x 25 = 5.0. No armor.
      const hover = under({ motive: "hover", tons: 25, cruise: 10 });
      expect(lines(hover)).toEqual([["Internal structure", 2.5], ["Engine", 6], ["Lift equipment", 2.5], ["Control systems", 1.5], ["Armor", 0]]);
      expect(vehicleTally(hover, catalog).total).toBe(12.5);
    }
    // weighs the 20-ton VTOL: the rotor a tenth, and a lift factor of 95 in place of a suspension factor
    {
      // Engine rating 20 x 6 - 95 = 25 (the 11-20 ton lift factor): 0.5 on the table x 1.5 = 0.75 -> 1.0. Structure 10% = 2.0. Rotors 10% = 2.0. Controls 5% = 1.0.
      const vtol = under({ motive: "vtol", tons: 20, cruise: 6 });
      expect(engineRating(vtol)).toBe(25);
      expect(lines(vtol)).toEqual([["Internal structure", 2], ["Engine", 1], ["Rotors", 2], ["Control systems", 1], ["Armor", 0]]);
    }
    // weighs the 100-ton submarine: diving equipment a tenth, suspension 30
    {
      // Engine rating 100 x 3 - 30 = 270: 14.5 on the table x 1.5 = 21.75 -> 22.0. Structure 10% = 10.0. Diving equipment 10% = 10.0. Controls 5% = 5.0. Total 47.
      const submarine = under({ motive: "submarine", tons: 100, cruise: 3 });
      expect(engineRating(submarine)).toBe(270);
      expect(lines(submarine)).toEqual([["Internal structure", 10], ["Engine", 22], ["Dive equipment", 10], ["Control systems", 5], ["Armor", 0]]);
      expect(vehicleTally(submarine, catalog).total).toBe(47);
    }
    // weighs the ICE tank with energy weapons: no free heat sinks, amplifiers a tenth of the weapons
    {
      // 40-ton tracked, Cruising 3: rating 120, ICE 8.0. Structure 4.0, controls 2.0. Two large lasers (10 t): heat 16, so 16 heat sinks of 1 ton; amplifiers 1.0.
      const tank = under({ motive: "tracked", tons: 40, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 16 } }, [["f", "large-laser-is"], ["f", "large-laser-is"]]);
      expect(lines(tank)).toEqual([["Internal structure", 4], ["Engine", 8], ["Control systems", 2], ["Heat sinks", 16], ["Armor", 0], ["Power amplifiers", 1], ["Weapons and equipment", 10]]);
    }
  });
});

describe("power amplifiers to the tenth of a ton (p. 128)", () => {
  // An internal combustion engine with energy weapons needs 1 ton for every 10 tons of them, rounded up to 0.1 ton.
  const ice = (mounts: [string, string][]) => under({ motive: "tracked", tons: 40, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 20 } }, mounts);
  eachRow([
    // 1 + 0.5 = 1.5 tons of energy weapons: 0.15 -> 0.2 (TechManual rounds to the half ton: 0.5).
    ["a medium and a small laser", [["f", "medium-laser-is"], ["f", "small-laser-is"]], 0.2, 0.5],
    // 3 x 1 = 3.0 tons: 0.3 exactly.
    ["three medium lasers", [["f", "medium-laser-is"], ["f", "medium-laser-is"], ["f", "medium-laser-is"]], 0.3, 0.5],
    // 0.5 tons: 0.05 -> 0.1.
    ["one small laser", [["f", "small-laser-is"]], 0.1, 0.5],
    // 2 x 5 = 10 tons: 1.0 exactly.
    ["two large lasers", [["f", "large-laser-is"], ["f", "large-laser-is"]], 1, 1],
  ] as [string, [string, string][], number, number][])("weighs %s", (_name, mounts, edition, current) => {
    expect(amplifierTons(ice(mounts), catalog)).toBe(edition);
    expect(amplifierTons({ ...ice(mounts), editionId: TW }, catalog)).toBe(current);
  });
  it("is nothing for a fusion engine", () => {
    expect(amplifierTons({ ...ice([["f", "large-laser-is"]]), engine: { type: "standard" } }, catalog)).toBe(0);
  });
});

describe("a vehicle's weights may carry tenths of a ton", () => {
  // 20-ton tracked, Cruising 3: rating 60, ICE engine 3 tons (ICE column). Structure 10% = 2.0; controls 5% = 1.0; a medium laser 1 + a small laser 0.5 = 1.5; amplifiers 0.15 -> 0.2;
  // heat: 3 + 1 = 4 points, so 4 heat sinks of 1 ton (an ICE engine gives none free). That is 2 + 3 + 1 + 1.5 + 0.2 + 4 = 11.7 tons before the armor.
  const lasers: [string, string][] = [["f", "medium-laser-is"], ["f", "small-laser-is"]];
  const design = (armorTons: number, extra: [string, string, number?][] = []) =>
    under({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 4 }, armor: { type: "standard", tons: armorTons, points: { f: 40, l: 30, r: 30, b: 28 } } }, [...lasers, ...extra]);
  it("a vehicle's weights may carry tenths of a ton", () => {
    // totals to the tenth, not a float's tail
    {
      const tally = vehicleTally(design(8), catalog);
      expect(tally.lines.map((l) => [l.label, l.tons])).toEqual([
        ["Internal structure", 2], ["Engine", 3], ["Control systems", 1], ["Heat sinks", 4], ["Armor", 8], ["Power amplifiers", 0.2], ["Weapons and equipment", 1.5],
      ]);
      expect(tally.total).toBe(19.7);
      // The editor and the sheet print each figure with String(), which shows a tenth as a tenth.
      expect([String(tally.total), ...tally.lines.map((l) => String(l.tons))]).toEqual(["19.7", "2", "3", "1", "4", "8", "0.2", "1.5"]);
    }
    // says what is under and what is over, to the tenth, as errors citing the book's weight rule (p. 127)
    {
      const under97 = said(design(8), "weight");
      expect(under97.map((f) => [f.level, f.message])).toEqual([["error", "0.3 tons are not used: the book has the weights add up to the vehicle's 20 tons."]]);
      expect(under97[0]?.cite).toEqual({ book: BOOK, page: 127 });
      const over = said(design(8.5), "weight");
      expect(over.map((f) => [f.level, f.message])).toEqual([["error", "The parts weigh 20.2 tons, which is 0.2 tons over the vehicle's 20 tons."]]);
      expect(over[0]?.cite).toEqual({ book: BOOK, page: 127 });
    }
    // finds nothing wrong with a design that adds up exactly, a half-ton bin among the tenths
    {
      // 11.7 + a machine gun 0.5 + its half-ton ammunition bin 0.5 + armor 7.0 + cargo 0.3 = 20.0.
      const exact = under({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 4 }, armor: { type: "standard", tons: 7, points: { f: 40, l: 25, r: 25, b: 22 } } }, [...lasers, ["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5], ["body", "cargo-standard-is", 0.3]]);
      expect(vehicleTally(exact, catalog).total).toBe(20);
      expect(said(exact, "weight")).toEqual([]);
    }
    // sets cargo space in tenths of a ton under the edition, and in half tons under the current rules (p. 127 allows any tonnage; p. 135 states no lot)
    {
      // The ICE tank with a medium and a small laser has 0.2 ton of amplifiers, so with 8 tons of armor it weighs 19.7 and only a tenth step reaches 20.
      const cargo = (editionId: string) => rowOf({ equipmentId: "cargo-standard-is" }, { ...design(8), editionId }, catalog)?.amount;
      expect(cargo(MR)).toEqual({ unit: "tons", min: 0.1, step: 0.1 });
      expect(cargo(TW)).toEqual({ unit: "tons", min: 0.5, step: 0.5 });
      expect(said(design(8), "weight").map((f) => f.message)).toEqual(["0.3 tons are not used: the book has the weights add up to the vehicle's 20 tons."]);
      expect(said(design(8, [["body", "cargo-standard-is", 0.3]]), "weight")).toEqual([]);
    }
    // leaves a current edition's unused tons a note, as before, and its amplifiers at the half ton
    {
      // The same design with 7.5 tons of armor: Total Warfare's amplifiers are 0.5, so it weighs 2 + 3 + 1 + 4 + 7.5 + 1.5 + 0.5 = 19.5 and 0.5 ton is unused (a note); the book's 0.2 makes 19.2
      // and 0.8 ton unused (an error).
      expect(said({ ...design(7.5), editionId: TW }, "weight").map((f) => [f.level, f.message])).toEqual([["note", "0.5 tons are not used: they may be cargo space, or are wasted."]]);
      expect(said(design(7.5), "weight").map((f) => [f.level, f.message])).toEqual([["error", "0.8 tons are not used: the book has the weights add up to the vehicle's 20 tons."]]);
    }
  });
});

describe("armor points (p. 128 and p. 137)", () => {
  // 16 points a ton, times 1.12 for Inner Sphere ferro-fibrous or 1.2 for Clan, rounded to the nearest point.
  it("armor points (p. 128 and p. 137)", () => {
    // rounds ferro-fibrous points to the nearest, where TechManual drops the part point
    {
      // 3.5 t x 16 x 1.12 = 62.72 -> 63 (62 under TechManual); 1 t = 17.92 -> 18 (17); Clan 3.5 t x 16 x 1.2 = 67.2 -> 67 (67).
      expect([armorPointsFor("ferro-fibrous", 3.5, MR), armorPointsFor("ferro-fibrous", 1, MR), armorPointsFor("ferro-fibrous-clan", 3.5, MR)]).toEqual([63, 18, 67]);
      expect([armorPointsFor("ferro-fibrous", 3.5), armorPointsFor("ferro-fibrous", 1), armorPointsFor("ferro-fibrous-clan", 3.5)]).toEqual([62, 17, 67]);
      expect([armorPointsFor("standard", 11, MR), armorPointsFor("standard", 11)]).toEqual([176, 176]);
    }
    // weighs the armor for a number of points the same way: the smallest half ton that gives them
    {
      // 63 points: 3.5 t gives round(62.72) = 63; 3.0 t gives round(53.76) = 54. TechManual needs ceil-half(63 / 17.92 = 3.52) = 4.0 t.
      expect([armorTonsFor("ferro-fibrous", 63, MR), armorTonsFor("ferro-fibrous", 63)]).toEqual([3.5, 4]);
    }
    // has no total cap, and a rotor holds 2 points
    {
      // A 10-ton tracked vehicle: TechManual allows 3.5 x 10 + 40 = 75 points; the book prints no total (the sheet's boxes are no limit). 6.5 t of armor = 104 points.
      const heavy = { motive: "tracked" as const, tons: 10, cruise: 3, armor: { type: "standard", tons: 6.5, points: { f: 40, l: 20, r: 20, b: 24 } } };
      expect([armorLimit(under(heavy)), maxArmorPoints(build(TW, heavy))]).toEqual([null, 75]);
      expect(said(under(heavy), "armor")).toEqual([]);
      expect(said(build(TW, heavy), "armor").map((f) => f.level)).toContain("error");
      const vtol = (rotor: number) => under({ motive: "vtol", tons: 20, cruise: 5, armor: { type: "standard", tons: 3, points: { f: 20, l: 10, r: 10, b: 5, rot: rotor } } });
      expect(said(vtol(2), "armor", "error")).toEqual([]);
      const over = said(vtol(3), "armor", "error");
      expect(over.map((f) => f.message)).toEqual(["A rotor holds at most 2 armor points; this one has 3."]);
      expect(over[0]?.cite).toEqual({ book: BOOK, page: 128 });
    }
  });
});

describe("heat sinks for energy weapons (p. 128)", () => {
  const tank = (engine: string, sinks: number, mounts: [string, string][]) => under({ motive: "tracked", tons: 20, cruise: 5, engine: { type: engine }, heatSinks: { count: sinks } }, mounts);
  const four: [string, string][] = [["f", "medium-laser-is"], ["f", "medium-laser-is"], ["f", "medium-laser-is"], ["f", "medium-laser-is"]];
  it("heat sinks for energy weapons (p. 128)", () => {
    // needs as many as the energy weapons make heat: 4 medium lasers make 12, and a fusion engine gives 10
    {
      const short = said(tank("standard", 10, four), "heat", "error");
      expect(short.map((f) => f.message)).toEqual(["Firing every energy weapon at once makes 12 points of heat, and the unit has 10 heat sinks."]);
      expect(short[0]?.cite).toEqual({ book: BOOK, page: 128 });
      expect(said(tank("standard", 12, four), "heat", "error")).toEqual([]);
    }
    // gives an internal combustion engine none free: 2 medium lasers make 6
    {
      expect(said(tank("ice", 5, four.slice(0, 2)), "heat", "error")).toHaveLength(1);
      expect(said(tank("ice", 6, four.slice(0, 2)), "heat", "error")).toEqual([]);
    }
    // notes sinks beyond what the weapons need, which the book's equal number does not ask for
    {
      // 2 medium lasers make 6; an ICE engine with 8 sinks has 2 over. A fusion engine's 10 free sinks are never over: 12 sinks against 6 heat is 2 over the ten.
      expect(said(tank("ice", 8, four.slice(0, 2)), "heat", "note").map((f) => f.message)).toContain("The book has as many heat sinks as the energy weapons make heat: 6 here, and the unit has 2 more.");
      expect(said(tank("standard", 10, four.slice(0, 2)), "heat", "note").filter((f) => f.message.includes("more"))).toEqual([]);
      expect(said({ ...tank("ice", 8, four.slice(0, 2)), editionId: TW }, "heat", "note").filter((f) => f.message.includes("The book has as many"))).toEqual([]);
    }
    // needs none for a ballistic weapon, the vehicle flamer included
    {
      expect(said(tank("ice", 0, [["f", "vehicle-flamer-is"], ["f", "machine-gun-is"]]), "heat", "error")).toEqual([]);
      expect(said(tank("ice", 0, [["f", "flamer-is"]]), "heat", "error")).toHaveLength(1);
    }
  });
});

describe("the item limit (p. 126)", () => {
  it("the item limit (p. 126)", () => {
    // is 5 and 1 for every 5 full tons: a 22-ton hovercraft carries 9, a 75-ton tank 20
    {
      expect([baseSlots(under({ motive: "hover", tons: 22 })), baseSlots(under({ motive: "tracked", tons: 75 }))]).toEqual([9, 20]);
    }
    // takes 2 for an Inner Sphere XL engine or ferro-fibrous armor, 1 for the Clan ones and for a Light engine
    {
      const tank = (patch: Partial<VehicleRecord>) => under({ motive: "tracked", tons: 75, cruise: 3, ...patch });
      expect(slotTally(tank({ engine: { type: "xl" }, armor: { type: "ferro-fibrous", tons: 0, points: {} } }), catalog).available).toBe(16); // 20 - 2 - 2
      expect(slotTally(tank({ techBase: "clan", engine: { type: "xl-clan" }, armor: { type: "ferro-fibrous-clan", tons: 0, points: {} } }), catalog).available).toBe(18); // 20 - 1 - 1
      expect(slotTally(tank({ engine: { type: "light" } }), catalog).available).toBe(19); // 20 - 1
    }
    // counts all the ammunition of one weapon as one item, whatever its tons or bins
    {
      // 75-ton tank: an AC/10 and an LRM-10 are 2 items. Three bins of AC/10 ammunition are 1 item, two of LRM-10 ammunition 1, and Thunder LRM ammunition (a round that names no
      // one launcher) 1 of its own: 2 + 3 = 5. TechManual counts every bin: 2 + 6 = 8.
      const mounts: [string, string, number?][] = [
        ["f", "ac-10-is"], ["f", "lrm-10-is"],
        ["body", "ammo-ac-10-is", 1], ["body", "ammo-ac-10-is", 2], ["body", "ammo-ac-10-is", 1],
        ["body", "ammo-lrm-10-is", 1], ["body", "ammo-lrm-10-is", 1], ["body", "ammo-thunder-is", 1],
      ];
      const tank = under({ motive: "tracked", tons: 75, cruise: 3 }, mounts);
      expect(slotTally(tank, catalog).used).toBe(5);
      expect(slotTally({ ...tank, editionId: TW }, catalog).used).toBe(8);
    }
    // does not count the Artemis IV as an item of its own (p. 131), and a cargo hold counts as one however big (p. 126)
    {
      const tank = under({ motive: "tracked", tons: 50, cruise: 3 }, [["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["body", "cargo-standard-is", 4.5]]);
      expect(tank.mounts.map((m) => itemFacts(m, tank, catalog).slots)).toEqual([1, 0, 1]);
      expect(slotTally(tank, catalog).used).toBe(2);
    }
    // is an error to carry more, citing the book's item limit
    {
      // 5 tons: 5 + 1 = 6 items; 7 machine guns are 7.
      const crowded = under({ motive: "tracked", tons: 5, cruise: 3 }, Array.from({ length: 7 }, (): [string, string] => ["f", "machine-gun-is"]));
      const found = said(crowded, "equipment", "error").filter((f) => f.message.startsWith("The items use"));
      expect(found).toHaveLength(1);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 126 });
    }
  });
});

describe("the turret (pp. 128-129)", () => {
  it("the turret (pp. 128-129)", () => {
    // weighs a tenth of the weapons in it, up to the half ton, and not of the other equipment or ammunition
    {
      // Two AC/10 (24 t), a Guardian ECM (1.5 t) and a TAG (1 t) in the turret. The book says 10% of the weapons: 2.4 -> 2.5. TechManual counts the equipment too: 26.5 -> 2.65 -> 3.0.
      const mounts: [string, string, number?][] = [["t", "ac-10-is"], ["t", "ac-10-is"], ["t", "guardian-ecm-suite-is"], ["t", "tag-is"], ["t", "ammo-ac-10-is", 2]];
      const tank = under({ motive: "tracked", tons: 60, cruise: 3, turret: true }, mounts);
      expect([turretTons(tank, catalog), turretTons({ ...tank, editionId: TW }, catalog)]).toEqual([2.5, 3]);
    }
    // is an error on a VTOL, citing the book
    {
      const found = said(under({ motive: "vtol", tons: 20, cruise: 5, turret: true }), "type", "error");
      expect(found.map((f) => f.message)).toEqual(["A VTOL may not carry a turret."]);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 128 });
    }
  });
});

describe("minimum ammunition (p. 128 sends the reader to p. 120)", () => {
  const tank = (mounts: [string, string, number?][], patch: Partial<VehicleRecord> = {}) => under({ motive: "tracked", tons: 30, cruise: 3, ...patch }, mounts);
  const ammoErrors = (record: VehicleRecord) => said(record, "minimum-ammo", "error");
  it("minimum ammunition (p. 128 sends the reader to p. 120)", () => {
    // is a ton of ammunition for each kind of weapon, half a ton for a machine gun, citing the book
    {
      const small = ammoErrors(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.5]]));
      expect(small.map((f) => f.message)).toEqual(["Autocannon/5 in the Front has only 0.5 tons of ammunition; Master Rules, Revised asks at least 1 ton for each kind of weapon that uses it."]);
      expect(small[0]?.cite).toEqual({ book: BOOK, page: 120 });
      expect(small[0]?.where).toEqual({ mountId: "m0" });
      expect(ammoErrors(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5]]))).toEqual([]);
      // No bin at all is the same error, worded for none.
      expect(ammoErrors(tank([["f", "ac-5-is"]])).map((f) => f.message)).toEqual(["Autocannon/5 in the Front has no ammunition; Master Rules, Revised asks at least 1 ton for each kind of weapon that uses it."]);
    }
    // counts the bins of a kind together (a class of ammunition is one item, p. 126), not one by one
    {
      // 0.5 + 0.5 of AC/5 ammunition make the ton; 0.4 + 0.4 do not.
      expect(ammoErrors(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.5], ["body", "ammo-ac-5-is", 0.5]]))).toEqual([]);
      expect(ammoErrors(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.4], ["body", "ammo-ac-5-is", 0.4]])).map((f) => f.message[0])).toEqual(["A"]);
      // Two AC/5 share one ton, as the book asks a ton for each kind however many guns.
      expect(ammoErrors(tank([["f", "ac-5-is"], ["l", "ac-5-is"], ["body", "ammo-ac-5-is", 1]]))).toEqual([]);
    }
    // counts a half-ton machine gun bin for the machine gun, and asks nothing of a one-shot launcher
    {
      expect(ammoErrors(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-half-is", 0.5]]))).toEqual([]);
      expect(ammoErrors(tank([["f", "lrm-10-os-is"], ["f", "srm-4-os-is"]]))).toEqual([]);
      expect(said(tank([["f", "lrm-10-os-is"]]), "equipment", "warning")).toEqual([]);
    }
    // shares special munitions among the classes as the 'Mech check does, a bin to one kind at most
    {
      // Armor-piercing rounds (a ton) fill for the AC/5 that has no standard bin; the AC/10 is still short.
      const two = tank([["f", "ac-5-is"], ["f", "ac-10-is"], ["body", "ammo-armor-piercing-is", 1]]);
      expect(ammoErrors(two)).toHaveLength(1);
      // Two bins of them cover both.
      expect(ammoErrors(tank([["f", "ac-5-is"], ["f", "ac-10-is"], ["body", "ammo-armor-piercing-is", 1], ["body", "ammo-armor-piercing-is", 1]]))).toEqual([]);
      // Thunder rounds name the LRM launchers they feed: they cover an LRM-10 with no standard bin, and not an SRM or an autocannon.
      expect(ammoErrors(tank([["f", "lrm-10-is"], ["body", "ammo-thunder-is", 1]]))).toEqual([]);
      expect(ammoErrors(tank([["f", "srm-4-is"], ["body", "ammo-thunder-is", 1]]))).toHaveLength(1);
      expect(ammoErrors(tank([["f", "ac-5-is"], ["body", "ammo-thunder-is", 1]]))).toHaveLength(1);
    }
    // replaces the old bin-by-bin error and the no-ammunition warning under the edition alone
    {
      const bare = tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 1]]);
      expect(said(bare, "equipment", "error")).toEqual([]);
      expect(said(tank([["f", "ac-5-is"]]), "equipment", "warning")).toEqual([]);
      const current = build(TW, { motive: "tracked", tons: 30, cruise: 3 }, [["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.5]]);
      expect(said(current, "equipment", "error").map((f) => f.message)).toEqual(["ammo-ac-5-is is a bin of 0.5 tons; a bin of this ammunition is at least 1 ton."]);
      expect(said(current, "minimum-ammo")).toEqual([]);
      expect(said(build(TW, { motive: "tracked", tons: 30, cruise: 3 }, [["f", "ac-5-is"]]), "equipment", "warning").map((f) => f.message)).toEqual(["Autocannon/5 has no ammunition on the unit."]);
    }
  });
});

describe("ammunition is sold in whole tons, machine gun ammunition in half tons (p. 120, where p. 126 sends a vehicle's builder)", () => {
  const tank = (mounts: [string, string, number?][], editionId = MR) => build(editionId, { motive: "tracked", tons: 30, cruise: 3 }, mounts);
  const lots = (record: VehicleRecord) => said(record, "equipment", "error").filter((f) => f.message.includes(" is a bin of "));
  it("ammunition is sold in whole tons, machine gun ammunition in half tons (p. 120, where p. 126 sends a vehicle's builder)", () => {
    // is an error for a bin that is not a whole ton, citing p. 120
    {
      const odd = lots(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.8]]));
      expect(odd.map((f) => f.message)).toEqual(["ammo-ac-5-is is a bin of 0.8 tons; the book sells this ammunition by the ton."]);
      expect(odd[0]?.cite).toEqual({ book: BOOK, page: 120 });
      // A half ton of autocannon ammunition is not a lot either, and neither is a ton and a half.
      expect(lots(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 0.5]]))).toHaveLength(1);
      expect(lots(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 1.5]]))).toHaveLength(1);
      expect(lots(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 2]]))).toEqual([]);
    }
    // takes machine gun ammunition by the half ton
    {
      expect(lots(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.8]])).map((f) => f.message)).toEqual(["ammo-machine-gun-is is a bin of 0.8 tons; the book sells machine gun ammunition by the half ton."]);
      expect(lots(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5]]))).toEqual([]);
      expect(lots(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 1.5]]))).toEqual([]);
    }
    // leaves the current editions as they were: any weight of at least the least
    {
      expect(lots(tank([["f", "ac-5-is"], ["body", "ammo-ac-5-is", 1.5]], TW))).toEqual([]);
      expect(lots(tank([["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.8]], TW))).toEqual([]);
    }
  });
});

describe("Artemis IV on a vehicle, all or none for each class of launcher (p. 131)", () => {
  const tank = (mounts: [string, string, number?][]) => under({ motive: "tracked", tons: 75, cruise: 3 }, mounts);
  const artemis = (record: VehicleRecord) => said(record, "artemis", "error");
  it("Artemis IV on a vehicle, all or none for each class of launcher (p. 131)", () => {
    // is an error for an LRM launcher without it when another LRM launcher has it
    {
      // The Artemis in the front serves the LRM-10 there; the LRM-15 in the left side has none.
      const found = artemis(tank([["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["l", "lrm-15-is"]]));
      expect(found.map((f) => f.message)).toEqual(["lrm-15-is in the Left Side has no Artemis IV, but the other LRM launchers do; Master Rules, Revised has every launcher of a class carry it or none."]);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 131 });
      expect(found[0]?.where).toEqual({ mountId: "m2" });
    }
    // takes one Artemis for one launcher: a second launcher in the same place needs its own
    {
      expect(artemis(tank([["f", "lrm-10-is"], ["f", "lrm-10-is"], ["f", "artemis-iv-is"]])).map((f) => f.where)).toEqual([{ mountId: "m1" }]);
      expect(artemis(tank([["f", "lrm-10-is"], ["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["f", "artemis-iv-is"]]))).toEqual([]);
    }
    // lets each class decide for itself, and finds nothing where none has it
    {
      expect(artemis(tank([["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["l", "srm-4-is"]]))).toEqual([]);
      expect(artemis(tank([["f", "lrm-10-is"], ["l", "lrm-15-is"]]))).toEqual([]);
      expect(artemis(tank([["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["l", "lrm-15-is"], ["l", "artemis-iv-is"]]))).toEqual([]);
    }
    // is quiet under the current editions, which this slice leaves as they were
    {
      const current = build(TW, { motive: "tracked", tons: 75, cruise: 3 }, [["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["l", "lrm-15-is"]]);
      expect(said(current, "artemis")).toEqual([]);
    }
  });
});

describe("rules of a later book are not said under the edition (the book names neither the item nor the rule)", () => {
  it("rules of a later book are not said under the edition (the book names neither the item nor the rule)", () => {
    // says only that the item is not in the book, not Tactical Operations' rule for it
    {
      // An armored motive system on a VTOL, a drop chute on a 120-ton tank and a VTOL jet booster on a tank each break a rule of Tactical Operations, which this book does not have.
      const vtol = under({ motive: "vtol", tons: 20, cruise: 5 }, [["f", "armored-motive-system-is"]]);
      expect(said(vtol, "type")).toEqual([]);
      expect(said(under({ motive: "tracked", tons: 100, cruise: 3 }, [["f", "reusable-vdc-standard-is"]]), "type")).toEqual([]);
      expect(said(under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "vtol-jet-booster-is"]]), "type")).toEqual([]);
      expect(errors(vtol).some((f) => f.message.includes("is not in Master Rules, Revised"))).toBe(true);
      // Under Total Warfare the rule still stands.
      expect(said(build(TW, { motive: "vtol", tons: 20, cruise: 5, year: 3075 }, [["f", "armored-motive-system-is"]]), "type", "error")).toHaveLength(1);
    }
    // leaves hardened and vehicular stealth armor to the not-in-the-book error, and modular armor without its notes
    {
      for (const type of ["hardened", "vehicular-stealth"]) {
        const found = said(under({ motive: "vtol", tons: 20, cruise: 5, armor: { type, tons: 0, points: {} } }), "armor", "error");
        expect(found.map((f) => f.message.replace(/^.* armor is /, "")), type).toEqual(["not in Master Rules, Revised, so a vehicle built under that book may not wear it."]);
      }
      expect(said(under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", "modular-armor-is"]]), "armor")).toEqual([]);
      expect(said(build(TW, { motive: "tracked", tons: 30, cruise: 3, year: 3100 }, [["f", "modular-armor-is"]]), "armor").length).toBeGreaterThan(0);
    }
    // has no WiGE minimum of Cruising MP to say, the type being an error already
    {
      expect(said(under({ motive: "wige", tons: 20, cruise: 3 }), "engine", "error")).toEqual([]);
      expect(said(build(TW, { motive: "wige", tons: 20, cruise: 3 }), "engine", "error")).toHaveLength(1);
    }
  });
});

describe("what the book does not have is an error that names it, never silence", () => {
  const named = (record: VehicleRecord) => errors(record).filter((f) => f.message.includes("Master Rules, Revised"));
  it("what the book does not have is an error that names it, never silence", () => {
    // refuses a WiGE vehicle, citing the Vehicle Table (p. 127)
    {
      const found = said(under({ motive: "wige", tons: 20, cruise: 5 }), "type", "error");
      expect(found).toHaveLength(1);
      expect(found[0]?.message).toContain("Master Rules, Revised builds no Wing-in-Ground Effect (WiGE) vehicle");
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 127 });
      expect(said(build(TW, { motive: "wige", tons: 20, cruise: 5 }), "type", "error")).toEqual([]);
    }
    // refuses an engine and an armor the book lacks
    {
      const compact = said(under({ motive: "tracked", tons: 20, cruise: 3, engine: { type: "compact" } }), "engine", "error");
      expect(compact.map((f) => [f.message.includes("Master Rules, Revised"), f.cite])).toEqual([[true, { book: BOOK, page: 128 }]]);
      // Standard and ferro-fibrous armor are the book's (p. 128); "Vehicles cannot mount stealth armor" (p. 147).
      for (const [type, page] of [["heavy-ferro-fibrous", 128], ["light-ferro-fibrous", 128], ["hardened", 128], ["vehicular-stealth", 128], ["stealth", 147]] as const) {
        const found = said(under({ motive: "tracked", tons: 20, cruise: 3, armor: { type, tons: 0, points: {} } }), "armor", "error");
        expect(found.some((f) => f.message.includes("Master Rules, Revised") && f.cite?.page === page && f.cite.book === BOOK), type).toBe(true);
      }
    }
    // refuses a weapon of a later book, a support vehicle item and a thing no book lists, naming the book and citing its construction page
    {
      for (const id of ["light-ppc-is", "reusable-vdc-standard-is", "armored-motive-system-is"]) {
        const found = named(under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", id]])).filter((f) => f.check === "equipment");
        expect(found.map((f) => f.cite), id).toEqual([{ book: BOOK, page: 115 }]);
      }
    }
    // lets every rule that the book has no row for stay quiet under the current editions
    {
      expect(named(build(TW, { motive: "tracked", tons: 30, cruise: 3 }, [["f", "light-ppc-is"]]))).toEqual([]);
    }
    // has no year, era or rules level to ask for
    {
      const bare = under({ motive: "tracked", tons: 20, cruise: 5 });
      expect(said({ ...bare, year: 2400, rulesLevel: "unlimited" }, "time")).toEqual([]);
      expect(said(under({ motive: "vtol", tons: 20, cruise: 5, year: 2000, rulesLevel: "introductory" }), "level")).toEqual([]);
      expect(said({ ...bare, editionId: TW, year: null, rulesLevel: "advanced" }, "time").map((f) => f.level)).toEqual(["warning"]);
    }
  });
});

describe("no Star League lending under the edition", () => {
  it("no Star League lending under the edition", () => {
    // is an error for an Inner Sphere item on a Clan vehicle, where Total Warfare lends it from the Star League
    {
      const clan = (editionId: string) => build(editionId, { motive: "tracked", tons: 30, cruise: 3, techBase: "clan" }, [["f", "medium-laser-is"]]);
      const found = said(clan(MR), "equipment", "error");
      expect(found.map((f) => f.message)).toEqual(["medium-laser-is is Inner Sphere equipment, which a Clan vehicle may not use."]);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 115 });
      expect(said(clan(TW), "equipment")).toEqual([]);
      const row = catalog.byId("medium-laser-is")!;
      expect([equipmentOffered(row, clan(MR), catalog), equipmentOffered(row, clan(TW), catalog)]).toEqual([false, true]);
    }
    // offers a Clan vehicle its own engines and armor, a Clan XL counting 1 item
    {
      const clan = under({ motive: "tracked", tons: 30, cruise: 3, techBase: "clan" });
      expect(engineChoices(clan).map(([id]) => id)).toEqual(["ice", "standard", "xl-clan"]);
      expect(armorChoices(clan).map(([id]) => id)).toEqual(["standard", "ferro-fibrous-clan"]);
      expect(engineChoices({ ...clan, techBase: "inner-sphere" }).map(([id]) => id)).toEqual(["ice", "standard", "xl", "light"]);
      expect(armorChoices({ ...clan, techBase: "inner-sphere" }).map(([id]) => id)).toEqual(["standard", "ferro-fibrous"]);
      const wrong = said({ ...clan, engine: { type: "xl" } }, "engine", "error");
      expect(wrong.map((f) => f.cite)).toEqual([{ book: BOOK, page: 115 }]);
    }
    // offers the seven types the Vehicle Table has, with no WiGE and no dates on the choices
    {
      expect(motiveChoices(under({ motive: "tracked", tons: 20 })).map(([id]) => id)).toEqual(["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"]);
      expect(engineChoices(under({ motive: "tracked", tons: 20 })).every(([, label]) => !/\d{4}/.test(label))).toBe(true);
      expect(armorChoices(under({ motive: "tracked", tons: 20 })).every(([, label]) => !/\d{4}/.test(label))).toBe(true);
      expect(motiveChoices(build(TW, { motive: "tracked", tons: 20 })).map(([id]) => id)).toContain("wige");
    }
  });
});

describe("the rows a vehicle may mount under the edition", () => {
  const offeredIds = (unit: "vehicle" | "mech") => new Set(catalog.offered(MR, { techBase: "inner-sphere", year: null, unit, level: "standard" }).map((r) => r.id));
  const clanIds = (unit: "vehicle" | "mech") => new Set(catalog.offered(MR, { techBase: "clan", year: null, unit, level: "standard" }).map((r) => r.id));
  it("the rows a vehicle may mount under the edition", () => {
    // are the 'Mech list plus what the vehicle rules add: artillery, Artemis, the targeting computer, cargo, and every ammunition
    {
      const vehicle = offeredIds("vehicle");
      for (const id of ["thumper-artillery-is", "sniper-artillery-is", "arrow-iv-is", "ammo-arrow-iv-is", "ammo-thumper-artillery-is", "long-tom-artillery-is", "ammo-long-tom-artillery-is", "artemis-iv-is", "targeting-computer-is", "cargo-standard-is", "ammo-artemis-capable-is", "ammo-thunder-is", "ammo-narc-explosive-is", "lrm-10-os-is", "ac-10-is", "ammo-ac-10-is", "heavy-gauss-rifle-is", "tag-is", "guardian-ecm-suite-is", "ams-is", "vehicle-flamer-is"]) expect(vehicle.has(id), id).toBe(true);
      const clan = clanIds("vehicle");
      for (const id of ["thumper-artillery-clan", "long-tom-artillery-clan", "ammo-long-tom-artillery-clan", "artemis-iv-clan", "targeting-computer-clan", "cargo-standard-clan", "ammo-narc-explosive-clan", "ammo-flare-lrm-clan"]) expect(clan.has(id), id).toBe(true);
    }
    // leave out what is for a BattleMech: jump jets, the hatchet and sword, MASC, triple-strength myomer, A-pods, doubles
    {
      const vehicle = offeredIds("vehicle");
      for (const id of ["jump-jet-is", "hatchet-is", "sword-is", "masc-is", "tsm-is", "a-pods-is", "double-heat-sink-is"]) expect(vehicle.has(id), id).toBe(false);
      expect(clanIds("vehicle").has("a-pods-clan")).toBe(false);
    }
    // keep cargo off a BattleMech, which cannot give space to cargo (p. 135), and the 'Mech list as it was
    {
      const mech = offeredIds("mech");
      expect([mech.has("cargo-standard-is"), mech.has("artemis-iv-is"), mech.has("a-pods-is"), mech.has("jump-jet-is"), mech.has("long-tom-artillery-is")]).toEqual([false, true, true, true, false]);
    }
    // name the Long Tom a vehicle item of one slot, however many the 'Mech table would give it
    {
      const tank = under({ motive: "tracked", tons: 100, cruise: 3 }, [["f", "long-tom-artillery-is"], ["body", "ammo-long-tom-artillery-is", 2]]);
      expect(tank.mounts.map((m) => itemFacts(m, tank, catalog))).toMatchObject([{ tons: 30, slots: 1 }, { tons: 2, slots: 1 }]);
      expect(slotTally(tank, catalog).used).toBe(2);
      expect(said(tank, "equipment", "error")).toEqual([]);
    }
    // accept a one-shot launcher with no ammunition to buy, and the other current editions' rows as before
    {
      const tank = under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", "lrm-10-os-is"]]);
      expect(said(tank, "equipment")).toEqual([]);
      expect(tank.mounts.map((m) => itemFacts(m, tank, catalog).tons)).toEqual([5.5]); // an LRM-10 is 5 tons, a one-shot half a ton more (p. 140)
      // Under Total Warfare the Thumper (Advanced), Artemis, targeting computer and A-pods are a vehicle's as the catalog has them (TechManual pp. 342-343, TO:AUE p. 217).
      const base = (id: string) => equipmentOffered(catalog.byId(id)!, build(TW, { motive: "tracked", tons: 30, cruise: 3, year: 3070 }), catalog);
      expect([base("thumper-artillery-is"), base("artemis-iv-is"), base("targeting-computer-is"), base("a-pods-is")]).toEqual([false, true, true, true]);
    }
    // hold only rows the book lists, each listed row either allowed on a vehicle or named a 'Mech-only row with its page
    {
      const mechOnly = new Set(MASTER_RULES_REVISED_RULES.vehicle?.mechOnly.flatMap((entry) => entry.stems) ?? []);
      const stem = (id: string) => id.replace(/-(is|clan)$/, "");
      const stuck = [...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST].map(([id]) => id).filter((id) => {
        const row = catalog.rowFor(id, MR);
        return row !== undefined && row.kind !== "heat-sink" && !row.units?.includes("vehicle") && !mechOnly.has(stem(id));
      });
      expect(stuck).toEqual([]);
    }
  });
});

describe("the edition's table of row changes", () => {
  it("names catalog ids the edition lists, and changes only what the row does not already say", () => {
    const listed = new Set([...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST].map(([id]) => id));
    const wrong: string[] = [];
    for (const [id, change] of Object.entries(MASTER_RULES_REVISED_ROWS)) {
      const row = catalog.byId(id);
      if (!row || !listed.has(id)) {
        wrong.push(`${id}: not a listed catalog row`);
        continue;
      }
      const units = row.units ?? ["mech", "industrialmech"];
      for (const unit of change.addUnits ?? []) if (units.includes(unit)) wrong.push(`${id}: already for ${unit}`);
      for (const unit of change.removeUnits ?? []) if (!units.includes(unit)) wrong.push(`${id}: not for ${unit} to begin with`);
      for (const [unit, by] of Object.entries(change.by ?? {})) for (const [field, value] of Object.entries(by)) if (JSON.stringify(row.by?.[unit as "vehicle"]?.[field as "slots"]) === JSON.stringify(value)) wrong.push(`${id}: ${unit}.${field} repeats the row`);
    }
    expect(wrong).toEqual([]);
  });
  it("shows the changed row to Master Rules, Revised alone: every other edition reads the catalog row as it is", () => {
    for (const id of Object.keys(MASTER_RULES_REVISED_ROWS)) {
      const base = catalog.byId(id);
      // The rows a later edition dropped read as the older book printed them, not as the base (plan 1998, task 5).
      for (const edition of [TW, "bcr-tm", "gothic"]) if (!apocryphalIn(edition).has(id)) expect(catalog.rowFor(id, edition)?.units, `${id} under ${edition}`).toEqual(base?.units);
      expect(catalog.rowFor(id, MR)?.units, id).not.toEqual(base?.units);
    }
  });
});

describe("the equipment limits the book names for vehicles", () => {
  const tank = (mounts: [string, string, number?][], patch: Partial<VehicleRecord> = {}) => under({ motive: "tracked", tons: 100, cruise: 3, turret: true, ...patch }, mounts);
  it("the equipment limits the book names for vehicles", () => {
    // puts a heavy Gauss rifle in the front or the rear alone, never a side or the turret (p. 138)
    {
      const where = (location: string) => said(tank([[location, "heavy-gauss-rifle-is"]]), "equipment", "error").filter((f) => f.message.includes("heavy Gauss"));
      expect([where("f"), where("b")]).toEqual([[], []]);
      for (const place of ["l", "r", "t"]) {
        const found = where(place);
        expect(found.map((f) => f.message), place).toEqual(["The heavy Gauss rifle goes in the front or the rear of a vehicle, not a side or the turret."]);
        expect(found[0]?.cite).toEqual({ book: BOOK, page: 138 });
      }
      expect(said(build(TW, { motive: "tracked", tons: 100, cruise: 3, turret: true }, [["l", "heavy-gauss-rifle-is"]]), "equipment", "error").filter((f) => f.message.includes("heavy Gauss"))).toEqual([]);
    }
    // lets a fusion engine alone power it (p. 138)
    {
      const found = said(tank([["f", "heavy-gauss-rifle-is"]], { engine: { type: "ice" } }), "equipment", "error").filter((f) => f.message.includes("fusion"));
      expect(found.map((f) => f.cite)).toEqual([{ book: BOOK, page: 138 }]);
    }
    // bars stealth armor and the A-pods, which the book gives a BattleMech's legs (pp. 131, 147)
    {
      const pods = said(tank([["f", "a-pods-is"]]), "equipment", "error");
      expect(pods.map((f) => [f.message, f.cite])).toEqual([[`${catalog.byId("a-pods-is")!.name} is for BattleMechs only in Master Rules, Revised; a vehicle may not mount it.`, { book: BOOK, page: 131 }]]);
      const stealth = said(under({ motive: "tracked", tons: 20, cruise: 3, armor: { type: "stealth", tons: 0, points: {} } }), "armor", "error");
      expect(stealth.map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
    }
    // bars the double heat sink alone from a vehicle (p. 138), and sends a single heat sink to the Heat sinks field (p. 128)
    {
      const double = said(tank([["f", "double-heat-sink-is"]]), "equipment", "error");
      expect(double.map((f) => [f.message, f.cite])).toEqual([[`${catalog.byId("double-heat-sink-is")!.name} is for BattleMechs only in Master Rules, Revised; a vehicle may not mount it.`, { book: BOOK, page: 138 }]]);
      const single = said(tank([["f", "heat-sink-is"]]), "equipment", "error");
      expect(single.map((f) => [f.message, f.cite])).toEqual([["Heat Sink is counted in the Heat sinks field, not mounted as an item.", { book: BOOK, page: 128 }]]);
      expect(MASTER_RULES_REVISED_RULES.vehicle?.mechOnly.flatMap((entry) => entry.stems)).not.toContain("heat-sink");
    }
    // carries one ECM suite, one TAG and one targeting computer at most (pp. 136, 147, 148)
    {
      const one = (ids: string[]) => said(tank(ids.map((id): [string, string] => ["f", id])), "equipment", "error").filter((f) => f.message.includes("too many"));
      expect(one(["guardian-ecm-suite-is"])).toEqual([]);
      expect(one(["guardian-ecm-suite-is", "guardian-ecm-suite-is"]).map((f) => f.cite)).toEqual([{ book: BOOK, page: 136 }]);
      expect(one(["tag-is", "tag-is"]).map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
      expect(one(["targeting-computer-is", "targeting-computer-is"]).map((f) => f.cite)).toEqual([{ book: BOOK, page: 148 }]);
      // A Light TAG counts toward the one TAG (owner ruling 2026-12-03, as for a 'Mech): the vehicle check reads the same list.
      expect(one(["tag-is", "light-tag-clan"]).map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
      expect(one(["light-tag-clan", "light-tag-clan"]).map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
      expect(one(["tag-is", "guardian-ecm-suite-is", "targeting-computer-is"])).toEqual([]);
      expect(said(build(TW, { motive: "tracked", tons: 100, cruise: 3 }, [["f", "tag-is"], ["f", "light-tag-clan"]]), "equipment", "error").filter((f) => f.message.includes("too many"))).toEqual([]);
      expect(said(build(TW, { motive: "tracked", tons: 100, cruise: 3 }, [["f", "tag-is"], ["f", "tag-is"]]), "equipment", "error").filter((f) => f.message.includes("too many"))).toEqual([]);
    }
    // weighs a targeting computer from the direct-fire weapons on the vehicle: 1 ton for every 4 tons of them, Inner Sphere
    {
      // Two medium lasers and a PPC: 1 + 1 + 7 = 9 tons of direct-fire weapons; ceil(9 / 4) = 3 tons.
      const armed = tank([["f", "medium-laser-is"], ["f", "medium-laser-is"], ["f", "ppc-is"], ["f", "targeting-computer-is"]]);
      expect(itemFacts(armed.mounts[3]!, armed, catalog)).toMatchObject({ tons: 3, slots: 1 });
    }
  });
});

// OmniVehicles under the book (p. 129) are tested in master-rules-omni.test.ts.

describe("a sound vehicle under the book", () => {
  // 20-ton tracked, Cruising 5: rating 100 (3.0 on the table) x 1.5 = 4.5. Structure 2.0, controls 1.0, a medium laser 1, a machine gun 0.5 and its half-ton bin 0.5: 9.5 tons
  // before the armor, so 10.5 tons of armor = 168 points, spread 50 + 40 + 40 + 38. Heat: 3 against the fusion engine's 10 free sinks. Items: 2 weapons and 1 class of ammunition.
  const sound = () => under({ motive: "tracked", tons: 20, cruise: 5, armor: { type: "standard", tons: 10.5, points: { f: 50, l: 40, r: 40, b: 38 } } }, [["f", "medium-laser-is"], ["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5]]);
  it("a sound vehicle under the book", () => {
    // weighs exactly its tons and draws no error or warning
    {
      expect(vehicleTally(sound(), catalog).total).toBe(20);
      expect(findings(sound()).filter((f) => f.level !== "note").map((f) => f.message)).toEqual([]);
    }
    // cites only the book, and a page the book has for the rule
    {
      const cited = findings({ ...sound(), armor: { type: "standard", tons: 11, points: { f: 50, l: 40, r: 40, b: 38 } } }).filter((f) => f.cite !== undefined);
      expect(cited.length).toBeGreaterThan(0);
      for (const f of cited) expect(f.cite?.book, f.message).toBe(BOOK);
    }
    // is checked as before under Total Warfare: its 168 armor points pass TechManual's cap of 3.5 x 20 + 40 = 110, which the book does not state, and every cite is TechManual's
    {
      const current = findings({ ...sound(), editionId: TW, year: 3060 });
      expect(current.filter((f) => f.level === "error").map((f) => f.message)).toEqual(["168 armor points are assigned; a 20 tons vehicle takes at most 110."]);
      expect(current.filter((f) => f.cite !== undefined).every((f) => f.cite?.book === "TechManual")).toBe(true);
    }
  });
});
