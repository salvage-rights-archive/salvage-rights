// The construction options the current books dropped (plan 1998, task 8): the armless 'Mech, additional vehicle crew and the low-tech
// internal combustion engine on a BattleMech, held by levelThreeFor at Licensed non-canon and built from Maximum Tech, Revised.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_TYPES } from "../data/chassis";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { levelThreeFor, partOffered, rulesetOf } from "../data/rulesets";
import { battleValueOf } from "./battle-value";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { copyToEdition } from "./copy-edition";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { levelItems } from "./levels";
import { engineTons, layout, maxArmor, structurePoints } from "./mech";
import type { MechRecord } from "./mech";
import { hephaestusPrime, mountOf } from "./vehicle/fixtures";
import { vehicleCost } from "./vehicle/cost";
import { vehicleTally } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
const MT = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const errors = (record: MechRecord, check: string) => runChecks(record, catalog).filter((f) => f.check === check && f.level === "error");
const bare = bipedRecord({ editionId: TW, year: null, rulesLevel: "licensed-noncanon" });
const armless = (rulesLevel: MechRecord["rulesLevel"] = "licensed-noncanon"): MechRecord => ({ ...bare, rulesLevel, levelThree: { armless: true }, armor: { ...bare.armor, LA: undefined, RA: undefined }, mounts: [] });

describe("levelThreeFor", () => {
  it("gives the edition's own Level Three rules at that level and none below", () => {
    expect(levelThreeFor(rulesetOf(MR), "experimental")).toBe(MASTER_RULES_REVISED_RULES.levelThree);
    expect(levelThreeFor(rulesetOf(MR), "standard")).toBeUndefined();
  });
  it("gives a current edition none at Experimental and the older book's three dropped keys at Licensed non-canon", () => {
    expect(levelThreeFor(rulesetOf(TW), "experimental")).toBeUndefined();
    const three = levelThreeFor(rulesetOf(TW), "licensed-noncanon");
    expect(three?.level).toBe("licensed-noncanon");
    expect(new Set(three?.apocryphal)).toEqual(new Set(["option:armless", "engine:ice-low-tech", "additional-crew-is", "additional-crew-clan"]));
    expect(three?.options.veryLight.tons).toEqual([]);
    expect(three?.options.armless.page).toBe(62);
    expect(three?.options.ice.page).toBe(64);
  });
});

describe("an armless 'Mech the current books dropped", () => {
  it("has no error at Licensed non-canon and the book's structure, with a level item citing p. 62", () => {
    expect(errors(armless(), "level-three")).toEqual([]);
    expect(Object.keys(structurePoints(armless())).sort()).toEqual(["CT", "HD", "LL", "LT", "RL", "RT"]);
    expect(layout(armless(), catalog.factsOf).locations).not.toContain("LA");
    expect(layout(armless(), catalog.factsOf).locations).not.toContain("RA");
    const revised: MechRecord = { ...armless(), editionId: MR, rulesLevel: "experimental" };
    expect(maxArmor(armless())).toEqual(maxArmor(revised));
    const item = levelItems(armless(), catalog).find((i) => i.what === "option" && /Armless/.test(i.name));
    expect([item?.level, item?.cite]).toEqual(["licensed-noncanon", { book: MT, page: 62 }]);
  });
  it("does not call an armor plate with no points armor when the arms are gone", () => {
    const plates: MechRecord = { ...bare, levelThree: { armless: true }, armor: { ...bare.armor, LA: { front: 0 }, RA: { front: 0 } }, mounts: [] };
    expect(errors(plates, "armor")).toEqual([]);
  });
  it("is an error below Licensed non-canon, naming the level that reaches it", () => {
    const found = runChecks(armless("experimental"), catalog).filter((f) => f.level === "error" && /Licensed non-canon/.test(f.message));
    expect(found).toHaveLength(1);
  });
  it("is not a lack when a Revised Level Three armless 'Mech is copied to Total Warfare", () => {
    const revised: MechRecord = { ...bare, editionId: MR, rulesLevel: "experimental", levelThree: { armless: true }, armor: { ...bare.armor, LA: undefined, RA: undefined }, mounts: [] };
    const copy = copyToEdition(revised, TW, catalog);
    expect(copy.record.rulesLevel).toBe("licensed-noncanon");
    expect(copy.lacks.map((lack) => lack.what)).not.toContain("The armless option");
    expect(copy.lacks.map((lack) => lack.what)).not.toContain("Armless 'Mech");
  });
  it("changes the Battle Value 2 figure, and the fitted copy still gives a Battle Value 1", () => {
    const plain = battleValueOf(bare, catalog);
    const withoutArms = battleValueOf(armless(), catalog);
    expect(withoutArms.total).not.toBe(plain.total);
    const fitted = copyToEdition(armless(), MR, catalog);
    expect(battleValue1(fitted.record, catalog).total).toBeGreaterThan(0);
  });
});

describe("the low-tech internal combustion engine on a BattleMech", () => {
  const ice = (): MechRecord => ({ ...bare, chassis: { ...bare.chassis, engine: { type: "ice-low-tech", rating: 200 } }, mounts: [mount("l", "medium-laser-is", "RT", 1)] });
  it("is offered at Licensed non-canon and not below it", () => {
    expect(partOffered("engine", "ice-low-tech", TW, "licensed-noncanon")).toBe(true);
    expect(partOffered("engine", "ice-low-tech", TW, "experimental")).toBe(false);
  });
  it("weighs twice the fusion engine of its rating, with the power amplifiers of p. 64", () => {
    expect(ENGINE_TYPES.types["ice-low-tech"]?.iceMech).toBe(true);
    expect(engineTons("ice-low-tech", 200)).toBe(17);
    expect(unitCost(ice(), catalog).lines.find((line) => line.label.startsWith("Engine"))?.cost).toBeGreaterThan(0);
    expect(errors(ice(), "level-three")).toEqual([]);
  });
});

describe("additional crew the current books dropped", () => {
  const crewed = (editionId: string, rulesLevel: MechRecord["rulesLevel"]): VehicleRecord => ({
    ...hephaestusPrime(),
    editionId,
    rulesLevel,
    mounts: [...hephaestusPrime().mounts, mountOf("crew", "additional-crew-is", "body")],
  });
  it("weighs and costs a Total Warfare tank as it does under Master Rules, Revised", () => {
    expect([vehicleTally(crewed(TW, "licensed-noncanon"), catalog).total, vehicleCost(crewed(TW, "licensed-noncanon"), catalog).total]).toEqual([
      vehicleTally(crewed(MR, "experimental"), catalog).total,
      vehicleCost(crewed(MR, "experimental"), catalog).total,
    ]);
  });
});
