// Maximum Tech, Revised: the 'Mech construction options of Level Three under Master Rules, Revised (plan 9, task 6): very light 'Mechs (p. 64), low-tech internal combustion 'Mechs (p. 64), utility 'Mechs
// (pp. 64-65), armless 'Mechs (p. 62), the critical space limits (p. 63), BattleMech turrets (p. 63) and armored components (p. 62). Figures are audit A's, read against the page images.
// Each option is a part of the edition's list at Level Three (`option:*`), and the editor offers it only to a unit that reaches the level. Nothing here is offered under a current edition.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_TYPES } from "../data/chassis";
import { listedLevel, MASTER_RULES_REVISED } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { runChecks } from "./checks";
import { priceOf, unitCost } from "./cost";
import { bipedRecord, mount, quadRecord } from "./fixtures";
import { battleValue1 } from "./bv1";
import { levelItems } from "./levels";
import type { MechRecord } from "./mech";
import { engineTons, freeHeatSinks, maxArmor, structurePoints, structureTons } from "./mech";
import { weightLine } from "./walk";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const three = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", ...patch });
const errors = (record: MechRecord, check: string) => runChecks(record, catalog).filter((f) => f.check === check && f.level === "error");
const sum = (o: Partial<Record<string, number>>) => Object.values(o).reduce<number>((n, v) => n + (v ?? 0), 0);

describe("every option is a part of the edition's list, at Level Three", () => {
  it("is listed by Maximum Tech with the page that prints it", () => {
    const pages: [string, number][] = [["very-light", 64], ["utility", 64], ["armless", 62], ["limits", 63], ["armored", 62]];
    for (const [key, page] of pages) expect([key, listedLevel("part", `option:${key}`, MASTER_RULES_REVISED)]).toEqual([key, { level: "experimental", book: MAXIMUM, page }]);
  });
});

describe("very light 'Mechs (p. 64)", () => {
  it("have the Very Light Internal Structure Table's boxes and the armor limit it prints: 10 t 41, 15 t 55", () => {
    // 10 t: head 3, CT 4, torsos 3, arms 1, legs 2. Armor at most head 9 + twice each other location: 9 + 8 + 12 + 4 + 8 = 41.
    expect(structurePoints(three({ tons: 10 }))).toEqual({ HD: 3, CT: 4, LT: 3, RT: 3, LA: 1, RA: 1, LL: 2, RL: 2 });
    expect(sum(maxArmor(three({ tons: 10 })))).toBe(41);
    // 15 t: head 3, CT 5, torsos 4, arms 2, legs 3. 9 + 10 + 16 + 8 + 12 = 55.
    expect(sum(maxArmor(three({ tons: 15 })))).toBe(55);
    // Structure 1 t standard and half endo at 10 t (a tenth of the weight, and half of that).
    expect([structureTons("standard", 10), structureTons("endo-steel", 10)]).toEqual([1, 0.5]);
  });
  it("are allowed from Level Three on, and asked for by the option's level", () => {
    const weighs = (record: MechRecord) => errors(record, "weight").filter((f) => /weighs/.test(f.message));
    expect(weighs(three({ tons: 10 }))).toEqual([]);
    expect(weighs(three({ tons: 15 }))).toEqual([]);
    expect(weighs(three({ tons: 10, rulesLevel: "standard" }))).toEqual([]); // below Level Three the level check names it, once (review 9, T37)
    // A weight between the two, or a ton under ten, is still wrong.
    expect(weighs(three({ tons: 12 })).length).toBe(1);
    expect(levelItems(three({ tons: 10 }), catalog).some((i) => i.what === "option" && i.level === "experimental" && i.cite?.page === 64)).toBe(true);
  });
  it("are in no current edition", () => {
    const current = bipedRecord({ editionId: "total-warfare", year: 3140, rulesLevel: "standard", tons: 10 });
    expect(errors(current, "weight").length).toBe(1);
  });
});

describe("low-tech internal combustion 'Mechs (p. 64)", () => {
  // Two medium lasers (2 t of energy weapons) and one jump jet, by the catalog's own ids.
  const lasers = [mount("l1", "medium-laser-is", "LA", 4), mount("l2", "medium-laser-is", "RA", 4)];
  const ice = (patch: Partial<MechRecord> = {}): MechRecord => {
    const base = three({ mounts: [...lasers, mount("jj", "jump-jet-is", "CT", 10)], ...patch });
    return { ...base, chassis: { ...base.chassis, engine: { type: "ice-low-tech", rating: 200 } } };
  };
  it("weigh the engine at twice the fusion engine of the rating, with no extralight kind (and 4 more checks, each labelled in the body)", () => {
    // weigh the engine at twice the fusion engine of the rating, with no extralight kind
    // 200: 8.5 t fusion, 17 t internal combustion.
    expect(engineTons("ice-low-tech", 200)).toBe(2 * (engineTons("standard", 200) ?? 0));
    expect(engineTons("ice-low-tech", 200)).toBe(17);
    expect(Object.keys(ENGINE_TYPES.types).filter((k) => /ice-low-tech.*xl/.test(k))).toEqual([]);
    // are free of heat sinks: none comes with the engine
    expect(freeHeatSinks(ice())).toBe(0);
    expect(freeHeatSinks(three())).toBe(10);
    // carry power amplifiers of 1 t for each 10 t of energy weapons, up
    // The fixture's two medium lasers weigh 2 t: one ton of amplifiers.
    expect(weightLine(ice(), catalog, "Power amplifiers")).toBe(1);
    expect(weightLine(three({ mounts: lasers }), catalog, "Power amplifiers")).toBeNull();
    // are not Clan 'Mechs, take no jump jets and may take mechanical boosters
    {
      expect(errors(ice({ techBase: "clan" }), "level-three").filter((f) => /Clan/.test(f.message)).length).toBe(1);
      const jets = errors(ice(), "level-three");
      expect(jets.map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 64 }]);
      const boosted = ice({ mounts: [...lasers, mount("mjb", "mechanical-jump-booster-is", "LL", 0)] });
      expect(errors(boosted, "level-three")).toEqual([]);
    }
    // price their power amplifiers at 20,000 a ton, citing the cost table's page
    {
      const line = unitCost(ice(), catalog).lines.find((l) => l.label === "Power amplifiers");
      expect([line?.cost, line?.cite]).toEqual([20_000, { book: MAXIMUM, page: 88 }]);
    }
  });
  it("cost 1,250 a rating ton over 75, as the Combined Engines Table prints", () => {
    const line = unitCost(ice(), catalog).lines.find((l) => l.label.startsWith("Engine"));
    // 1,250 x 200 x 50 / 75 = 166,666.67.
    expect(line?.cost).toBeCloseTo(166_666.67, 1);
    expect(line?.cite).toEqual({ book: MAXIMUM, page: 58 });
  });
});

describe("utility 'Mechs (pp. 64-65)", () => {
  const utility = (patch: Partial<MechRecord> = {}): MechRecord => three({ levelThree: { utility: true }, ...patch });
  it("put a fifth of their tonnage in structure (and 3 more checks, each labelled in the body)", () => {
    // put a fifth of their tonnage in structure
    {
      // 50 t: 10 t, not 5.
      expect(weightLine(utility(), catalog, "Structure")).toBe(10);
      expect(weightLine(three(), catalog, "Structure")).toBe(5);
      // The book says a utility 'Mech must allocate a fifth of its tonnage to internal structure, whatever the type: endo steel is 10 t too (our reading of p. 64; review 9, T20).
      const base = utility();
      expect(weightLine({ ...base, chassis: { ...base.chassis, structure: "endo-steel" } }, catalog, "Structure")).toBe(10);
    }
    // have the combine, lift hoist and chainsaw at the book's weights, slots and prices, listed on p. 65
    {
      const row = (id: string) => catalog.rowFor(id, MR) as EquipmentRow;
      expect([row("combine-is").tons, row("combine-is").slots, priceOf(row("combine-is"), MR)?.price]).toEqual([5, 4, 150_000]);
      expect([row("lift-hoist-is").tons, row("lift-hoist-is").slots, priceOf(row("lift-hoist-is"), MR)?.price]).toEqual([3, 3, 50_000]);
      expect([row("chainsaw-is").tons, row("chainsaw-is").slots, priceOf(row("chainsaw-is"), MR)?.price]).toEqual([5, 5, 100_000]);
      for (const id of ["combine-is", "lift-hoist-is", "chainsaw-is", "cargo-bay-is"]) expect([id, listedLevel("equipment", id, MASTER_RULES_REVISED)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 65 }]);
      // The catalog's own combine is unchanged for the current editions.
      expect([catalog.rowFor("combine-is", "total-warfare")?.tons, priceOf(catalog.rowFor("combine-is", "total-warfare") as EquipmentRow, "total-warfare")?.price]).toEqual([2.5, 75_000]);
    }
    // take a slot for each ton of cargo, and only a utility 'Mech takes a cargo bay
    {
      const bay = (m: Partial<ReturnType<typeof mount>> = {}) => ({ ...mount("bay", "cargo-bay-is", "CT", 8), amount: 3, ...m });
      expect(catalog.factsOf(bay(), utility())).toMatchObject({ tons: 3, slots: 3 });
      expect(errors(utility({ mounts: [bay()] }), "level-three")).toEqual([]);
      expect(errors(three({ mounts: [bay()] }), "level-three").length).toBe(1);
    }
    // say the critical hit table is read with 2 added, as a note beside the sheet figures
    {
      const notes = runChecks(utility(), catalog).filter((f) => f.check === "level-three" && f.level === "note");
      expect(notes.map((f) => [f.cite])).toEqual([[{ book: MAXIMUM, page: 65 }]]);
    }
  });
});

describe("armless 'Mechs (p. 62)", () => {
  const armless = (patch: Partial<MechRecord> = {}): MechRecord => three({ levelThree: { armless: true }, armor: { ...three().armor, LA: undefined, RA: undefined }, mounts: [], ...patch });
  it("have no arm structure or armor (and 2 more checks, each labelled in the body)", () => {
    // have no arm structure or armor
    expect(Object.keys(structurePoints(armless())).sort()).toEqual(["CT", "HD", "LL", "LT", "RL", "RT"]);
    expect(Object.keys(maxArmor(armless())).sort()).toEqual(["CT", "HD", "LL", "LT", "RL", "RT"]);
    // name arm armor or equipment as an error
    expect(errors(armless(), "level-three")).toEqual([]);
    expect(errors(armless({ armor: { ...armless().armor, LA: { front: 4 } } }), "level-three").length).toBe(1);
    expect(errors(armless({ mounts: [mount("l", "medium-laser-is", "RA", 4)] }), "level-three").length).toBe(1);
    // buy no arm actuators
    {
      const full = unitCost(three({ mounts: [] }), catalog).lines.find((l) => l.label === "Actuators")?.cost;
      const none = unitCost(armless(), catalog).lines.find((l) => l.label === "Actuators")?.cost;
      // Each arm: upper 100 + lower 50 + hand 80 = 230 a ton, 50 t, two arms = 23,000.
      expect((full ?? 0) - (none ?? 0)).toBe(23_000);
    }
  });
});

describe("the critical space limits (p. 63)", () => {
  const limited = (tons: number, mounts: MechRecord["mounts"]): MechRecord => three({ tons, levelThree: { limits: true }, mounts });
  it("mark off the bottom slots of each location by weight class: very light 3, light 2, medium 1 in arms and side torsos, heavy 1 in each arm, assault none (and 1 more checks, each labelled in the body)", () => {
    // mark off the bottom slots of each location by weight class: very light 3, light 2, medium 1 in arms and side torsos, heavy 1 in each arm, assault none
    {
      const at = (tons: number, loc: "LA" | "LT" | "LL" | "CT", slot: number) => errors(limited(tons, [mount("m", "medium-laser-is", loc, slot)]), "level-three").length;
      // Arms and side torsos have 12 slots: slot 9 is the third from the bottom, 10 the second, 11 the last. A leg has 6 slots, slot 5 the last.
      expect([at(10, "LA", 9), at(10, "LA", 8), at(10, "LL", 5), at(10, "LL", 4)]).toEqual([1, 0, 1, 0]);
      expect([at(30, "LT", 10), at(30, "LT", 9), at(30, "LL", 5)]).toEqual([1, 0, 0]);
      expect([at(50, "LT", 11), at(50, "LT", 10), at(50, "CT", 11)]).toEqual([1, 0, 0]);
      expect([at(70, "LA", 11), at(70, "LT", 11)]).toEqual([1, 0]);
      expect([at(100, "LA", 11), at(100, "LT", 11)]).toEqual([0, 0]);
    }
    // ask nothing of a unit that did not take the option
    expect(errors(three({ tons: 30, mounts: [mount("m", "medium-laser-is", "LT", 11)] }), "level-three")).toEqual([]);
  });
});

describe("BattleMech turrets (p. 63)", () => {
  const row = (id: string) => catalog.rowFor(id, MR) as EquipmentRow;
  it("are listed at Level Three on p. 63 and cost 10,000 a ton of turret, citing p. 88 (and 2 more checks, each labelled in the body)", () => {
    // are listed at Level Three on p. 63 and cost 10,000 a ton of turret, citing p. 88
    for (const id of ["battlemech-turret-shoulder-is", "battlemech-turret-shoulder-clan", "battlemech-turret-head-is", "battlemech-turret-quad-is", "battlemech-turret-quad-clan"]) {
      expect([id, listedLevel("equipment", id, MASTER_RULES_REVISED)]).toEqual([id, { level: "experimental", book: MAXIMUM, page: 63 }]);
      expect([id, priceOf(row(id), MR)]).toMatchObject([id, { price: { perWeight: 10_000 }, cite: { book: MAXIMUM, page: 88 } }]);
    }
    // hold a tenth of their weapons' weight, to the half ton, and take a slot for the mechanism
    {
      const base = three({ mounts: [mount("t", "battlemech-turret-shoulder-is", "LT", 0), { ...mount("a", "medium-laser-is", "LT", 1), linkedTo: "t" }, { ...mount("b", "medium-laser-is", "LT", 2), linkedTo: "t" }] });
      // 2 t of weapons: 0.2 t, up to 0.5.
      expect(catalog.factsOf(base.mounts[0] as never, base)).toMatchObject({ tons: 0.5, slots: 1 });
    }
    // need the torso-mounted cockpit for a head turret, and a four-legged body for a quad turret
    {
      const head = three({ mounts: [mount("t", "battlemech-turret-head-is", "HD", 0)] });
      expect(errors(head, "level-three").map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 63 }]);
      expect(errors({ ...head, chassis: { ...head.chassis, cockpit: "torso-mounted" } }, "level-three")).toEqual([]);
      const quad = (record: MechRecord) => errors({ ...record, mounts: [mount("t", "battlemech-turret-quad-is", "CT", 0)] }, "level-three").length;
      expect([quad(three()), quad(quadRecord({ editionId: MR, year: null, rulesLevel: "experimental" }))]).toEqual([1, 0]);
      const shoulder = (record: MechRecord) => errors({ ...record, mounts: [mount("t", "battlemech-turret-shoulder-is", "LT", 0)] }, "level-three").length;
      expect([shoulder(three()), shoulder(quadRecord({ editionId: MR, year: null, rulesLevel: "experimental" }))]).toEqual([0, 1]);
    }
  });
});

describe("armored components (p. 62)", () => {
  it("weigh half a ton a slot, a standard engine 3 t and the cockpit 1 t, and cost 150,000 a slot (and 1 more checks, each labelled in the body)", () => {
    // weigh half a ton a slot, a standard engine 3 t and the cockpit 1 t, and cost 150,000 a slot
    {
      const armoredEngine = three({ levelThree: { armored: { engine: true } } });
      const armoredBoth = three({ levelThree: { armored: { engine: true, cockpit: true } } });
      // The engine holds 6 slots in the center torso: 6 x 0.5 t. The cockpit is a ton.
      expect([weightLine(armoredEngine, catalog, "Armored engine"), weightLine(armoredBoth, catalog, "Armored cockpit")]).toEqual([3, 1]);
      const cost = (record: MechRecord, label: string) => unitCost(record, catalog).lines.find((l) => l.label === label);
      // 6 slots x 150,000 and 1 slot x 150,000.
      expect([cost(armoredEngine, "Armored engine")?.cost, cost(armoredBoth, "Armored cockpit")?.cost]).toEqual([900_000, 150_000]);
      expect(cost(armoredEngine, "Armored engine")?.cite).toEqual({ book: MAXIMUM, page: 87 });
    }
    // are not for ammunition, and a Gauss rifle so armored is not also under CASE
    {
      const armored = (target: ReturnType<typeof mount>) => three({ mounts: [target, { ...mount("ac", "armored-component-is", null, null), linkedTo: target.id }] });
      expect(errors(armored(mount("ammo", "ammo-ac-10-is", "LT", 0)), "level-three").length).toBe(1);
      const gauss = mount("g", "gauss-rifle-is", "RT", 0);
      const withCase = (record: MechRecord) => ({ ...record, mounts: [...record.mounts, mount("case", "case-is", "RT", 11)] });
      expect([errors(armored(gauss), "level-three").length, errors(withCase(armored(gauss)), "level-three").length]).toEqual([0, 1]);
    }
  });
});

describe("Battle Value of the construction options (Maximum Tech p. 92)", () => {
  const plain = (patch: Partial<MechRecord> = {}): MechRecord => three({ mounts: [], ...patch });
  it("adds 0.1 to the defensive movement factor of an armless 'Mech, and counts no arm structure (and 1 more checks, each labelled in the body)", () => {
    // adds 0.1 to the defensive movement factor of an armless 'Mech, and counts no arm structure
    {
      const whole = battleValue1(plain(), catalog);
      const none = battleValue1(plain({ levelThree: { armless: true }, armor: { ...plain().armor, LA: undefined, RA: undefined } }), catalog);
      expect(none.defensive.factor).toBeCloseTo(whole.defensive.factor + 0.1, 10);
      // A 50 t 'Mech's arms have 8 structure points each; times the standard engine's 1.5: 2 x 8 x 1.5 = 24 less.
      expect(whole.defensive.structure - none.defensive.structure).toBeCloseTo(24, 10);
    }
    // adds 5 to the base defensive rating for each slot of component armor: 6 for a standard engine, 1 for the cockpit
    {
      const whole = battleValue1(plain(), catalog).defensive.subtotal;
      expect(battleValue1(plain({ levelThree: { armored: { engine: true } } }), catalog).defensive.subtotal - whole).toBe(30);
      expect(battleValue1(plain({ levelThree: { armored: { cockpit: true } } }), catalog).defensive.subtotal - whole).toBe(5);
    }
  });
});

describe("the large internal combustion engine is an internal combustion engine in a BattleMech (p. 64, review 9 T19)", () => {
  const lasers = [mount("l1", "medium-laser-is", "LA", 4), mount("l2", "medium-laser-is", "RA", 4)];
  const large = (patch: Partial<MechRecord> = {}): MechRecord => {
    const base = three({ mounts: [...lasers, mount("jj", "jump-jet-is", "CT", 10)], ...patch });
    return { ...base, chassis: { ...base.chassis, engine: { type: "large-ice", rating: 405 } } };
  };
  it("is barred from a Clan 'Mech and from jump jets, as the low-tech engine is, and may take a mechanical booster (and 1 more checks, each labelled in the body)", () => {
    // is barred from a Clan 'Mech and from jump jets, as the low-tech engine is, and may take a mechanical booster
    expect(errors(large({ techBase: "clan" }), "level-three").filter((f) => /Clan/.test(f.message)).length).toBe(1);
    expect(errors(large(), "level-three").map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 64 }]);
    expect(errors(large({ mounts: [...lasers, mount("mjb", "mechanical-jump-booster-is", "LL", 0)] }), "level-three")).toEqual([]);
    // carries power amplifiers and no free heat sinks, as the low-tech engine does
    expect(freeHeatSinks(large())).toBe(0);
    expect(weightLine(large(), catalog, "Power amplifiers")).toBe(1);
  });
});

describe("a very light 'Mech below Level Three (p. 64, review 9 T37)", () => {
  it("is told once that it needs Level Three, not also that its tonnage is not allowed", () => {
    const record = three({ tons: 10, rulesLevel: "standard" });
    const said = runChecks(record, catalog).filter((f) => f.level === "error" && f.where?.field === "tons");
    expect(said.map((f) => [f.check, f.cite])).toEqual([["level", { book: MAXIMUM, page: 64 }]]);
    expect(said[0]?.message).toContain("Level Three");
  });
});
