// Alternative rules (data/alternative-rules.ts), and the first of them: a torso's rear armor with its own maximum. Battledroids (p. 25), BattleTech Second Edition (p. 40) and The BattleTech
// Manual (p. 80) print no limit on front and rear together; the 1990 Compendium (p. 113) is the first that does. An edition whose book prints the rule sets it in its rules and builds by it;
// every later edition offers it at Licensed non-canon, off until the design switches it on. A design that switches nothing on computes as before.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ALTERNATIVE_RULES, REAR_ARMOR_OWN_MAXIMUM, alternativeRulesOf, alternativeRulesUsed, ruleCite, ruleInForce } from "../data/alternative-rules";
import { LEGACY_EDITIONS } from "../data/editions";
import { THIRD_EDITION, registerEditionForTest, rulesetOf } from "../data/rulesets";
import { ARMOR_PITCH, DOLL_LAYOUTS, dollUnitFromRecord } from "./doll/layouts";
import { fillPlates, placedPlates } from "./doll/mech-doll";
import { sheetFacts } from "./sheet/facts";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import { copyChassisToEdition, copyToEdition } from "../rules/copy-edition";
import { applyBaseEdit, resolveAll, resolveBase, splitRecord } from "../rules/omni";
import { unitCost } from "../rules/cost";
import { bipedRecord } from "../rules/fixtures";
import { levelItems, lowestLevelFor } from "../rules/levels";
import { allocateArmor, armorCapacity, maxArmor, rearArmorOwnMaximum, weights } from "../rules/mech";
import type { MechRecord } from "../rules/mech";
import { toMtf } from "../rules/megamek/mtf-write";

/** A made-up edition whose book prints the rule on its p. 40, as an older edition's data will: the Third Edition's rules with the one field set. */
const PRINTS = "test-prints-rear-armor";
let catalog: Catalog;
let undo = () => {};
beforeAll(async () => {
  catalog = await loadCatalog();
  const third = LEGACY_EDITIONS.find((e) => e.id === "third-edition");
  if (third === undefined || THIRD_EDITION.rules === undefined) throw new Error("the Third Edition is missing");
  undo = registerEditionForTest({ ...third, id: PRINTS, name: "Prints the rear armor rule" }, { ...THIRD_EDITION, edition: PRINTS, rules: { ...THIRD_EDITION.rules, rearArmorOwnMaximum: { page: 40 } } });
});
afterAll(() => {
  undo();
});

const ON = [REAR_ARMOR_OWN_MAXIMUM];
/** A 50-ton biped: center torso structure 16 (armor maximum 32), side torso 12 (24). */
const mech = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: "total-warfare", year: 3025, rulesLevel: "licensed-noncanon", ...patch });
const heavyRear = { ...bipedRecord().armor, CT: { front: 32, rear: 32 }, LT: { front: 24, rear: 24 }, RT: { front: 20, rear: 10 } };
const armorFindings = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "armor" && f.level !== "note");

describe("the rule as data", () => {
  it("is one row: Licensed non-canon, from the newest book that prints it, for 'Mechs", () => {
    expect(ALTERNATIVE_RULES.map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(ALTERNATIVE_RULES[0]).toMatchObject({ level: "licensed-noncanon", book: "The BattleTech Manual: The Rules of Warfare", page: 80, units: ["mech"] });
  });
  it.each(["total-warfare", "bcr-tm", "master-rules-revised", "master-rules-1998", "fourth-edition", "rules-of-warfare", "third-edition", "compendium-1990"])("is offered under %s, whose book does not print it", (edition) => {
    expect(alternativeRulesOf(rulesetOf(edition)).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(rulesetOf(edition).rules?.rearArmorOwnMaximum).toBeUndefined();
  });
  it("is not offered in Gothic, nor under an edition whose book prints it, nor to another unit family", () => {
    expect(alternativeRulesOf(rulesetOf("gothic"))).toEqual([]);
    expect(alternativeRulesOf(rulesetOf(PRINTS))).toEqual([]);
    expect(alternativeRulesOf(rulesetOf("total-warfare"), "vehicle")).toEqual([]);
  });
  it("cites the edition's own book where it prints the rule, and the earlier book elsewhere", () => {
    expect(ruleCite(REAR_ARMOR_OWN_MAXIMUM, rulesetOf(PRINTS))).toEqual({ book: "BattleTech (Third Edition)", page: 40 });
    expect(ruleCite(REAR_ARMOR_OWN_MAXIMUM, rulesetOf("total-warfare"))).toEqual({ book: "The BattleTech Manual: The Rules of Warfare", page: 80 });
  });
});

describe("a design that switches nothing on", () => {
  it("has one maximum for a torso's front and rear, under every edition whose book does not print the rule", () => {
    for (const edition of ["classic", "total-warfare", "master-rules-revised", "third-edition"]) {
      const record = mech({ editionId: edition });
      expect(rearArmorOwnMaximum(record)).toBe(false);
      expect(armorCapacity(record)).toBe(Object.values(maxArmor(record)).reduce((a, b) => a + b, 0));
    }
    expect(armorCapacity(mech())).toBe(169);
  });
  it("is refused a rear that takes a torso past the shared maximum, in the words it always was", () => {
    const found = armorFindings(mech({ armor: heavyRear }));
    expect(found.map((f) => f.message)).toEqual(["Center Torso armor is 64 (32 front, 32 rear); the most it can carry is 32.", "Left Torso armor is 48 (24 front, 24 rear); the most it can carry is 24.", "Right Torso armor is 30 (20 front, 10 rear); the most it can carry is 24."]);
  });
  it("spreads armor as before, and asks no level", () => {
    const record = mech();
    expect(allocateArmor(record, 500)).toEqual(allocateArmor({ ...record, alternativeRules: [] }, 500));
    expect(allocateArmor(record, 500).CT).toEqual({ front: 24, rear: 8 });
    expect(levelItems(record, catalog).some((i) => i.where.field === "alternativeRules")).toBe(false);
    expect(sheetFacts(record, catalog).alternativeRules).toBeUndefined();
    expect(toMtf(record, catalog).warnings.join(" ")).not.toMatch(/Alternative rule|one maximum/);
  });
});

describe("the alternative rule switched on", () => {
  it("holds at Licensed non-canon and above, and not below", () => {
    expect(rearArmorOwnMaximum(mech({ alternativeRules: ON }))).toBe(true);
    expect(rearArmorOwnMaximum(mech({ alternativeRules: ON, rulesLevel: "unlimited" }))).toBe(true);
    expect(rearArmorOwnMaximum(mech({ alternativeRules: ON, rulesLevel: "experimental" }))).toBe(false);
    expect(rearArmorOwnMaximum(mech({ alternativeRules: ON, rulesLevel: undefined }))).toBe(false);
    expect(ruleInForce("no-such-rule", rulesetOf("total-warfare"), mech({ alternativeRules: ["no-such-rule"] }))).toBe(false);
  });
  it("lets each torso's rear carry what its front may, and no more", () => {
    expect(armorFindings(mech({ alternativeRules: ON, armor: heavyRear }))).toEqual([]);
    const over = armorFindings(mech({ alternativeRules: ON, armor: { ...heavyRear, CT: { front: 33, rear: 33 } } }));
    expect(over.map((f) => f.message)).toEqual([
      "Center Torso front armor is 33; the most the front can carry is 32 (alternative rule, The BattleTech Manual: The Rules of Warfare, p. 80).",
      "Center Torso rear armor is 33; the most the rear can carry is 32 (alternative rule, The BattleTech Manual: The Rules of Warfare, p. 80).",
    ]);
  });
  it("leaves the head, arms and legs as they were", () => {
    const found = armorFindings(mech({ alternativeRules: ON, armor: { ...heavyRear, HD: { front: 10 }, LA: { front: 17 } } }));
    expect(found.map((f) => f.message)).toEqual(["Head armor is 10; the most it can carry is 9.", "Left Arm armor is 17; the most it can carry is 16."]);
  });
  it("asks for Licensed non-canon: the level check says so, the armor check holds the shared maximum and names what the rule needs, and the lowest level that takes the design is that one", () => {
    const low = mech({ alternativeRules: ON, rulesLevel: "standard", armor: heavyRear });
    const findings = runChecks(low, catalog);
    const level = findings.filter((f) => f.check === "level" && /Alternative rule/.test(f.message));
    expect(level).toHaveLength(1);
    expect(level[0]?.message).toContain("needs Licensed non-canon or higher");
    expect(level[0]?.cite).toEqual({ book: "The BattleTech Manual: The Rules of Warfare", page: 80 });
    expect(findings.find((f) => f.check === "armor" && f.level === "error")?.message).toBe(
      "Center Torso armor is 64 (32 front, 32 rear); the most it can carry is 32. The alternative rule that gives the rear its own maximum needs Licensed non-canon level or higher.",
    );
    expect(lowestLevelFor(low, catalog)).toBe("licensed-noncanon");
    expect(lowestLevelFor(mech({ rulesLevel: "standard" }), catalog)).not.toBe("licensed-noncanon");
  });
  it("is used by an older edition's 'Mech the same way, at that edition's Licensed non-canon switch", () => {
    for (const edition of ["master-rules-revised", "third-edition"]) {
      expect(armorFindings(mech({ editionId: edition, year: null, alternativeRules: ON, armor: heavyRear }))).toEqual([]);
      expect(armorFindings(mech({ editionId: edition, year: null, rulesLevel: "standard", alternativeRules: ON, armor: heavyRear })).length).toBe(3);
    }
  });
  it("raises what the 'Mech may carry in all, and Allocate fills the torso fronts and then the rears with the points beyond the usual spread", () => {
    const record = mech({ alternativeRules: ON });
    // 169 as before, and the three torsos once more: 32 + 24 + 24.
    expect(armorCapacity(record)).toBe(249);
    expect(allocateArmor(record, 100)).toEqual(allocateArmor(mech(), 100));
    const all = allocateArmor(record, 999);
    expect([all.CT, all.LT, all.RT]).toEqual([{ front: 32, rear: 32 }, { front: 24, rear: 24 }, { front: 24, rear: 24 }]);
    expect(Object.values(all).reduce((sum, a) => sum + (a ? a.front + (a.rear ?? 0) : 0), 0)).toBe(249);
    const some = allocateArmor(record, 169 + 10);
    expect(some.CT).toEqual({ front: 32, rear: 8 });
    expect(some.LT).toEqual({ front: 20, rear: 6 });
  });
  it("changes no weight and no price by itself: armor is still bought by the point", () => {
    const plain = mech({ armor: heavyRear });
    const ruled = mech({ armor: heavyRear, alternativeRules: ON });
    expect(weights(ruled, catalog.factsOf)).toEqual(weights(plain, catalog.factsOf));
    expect(unitCost(ruled, catalog).total).toBe(unitCost(plain, catalog).total);
  });
  it("draws the rear plates in full on the paper doll, where the shared maximum would cut them to what the front leaves", () => {
    const doll = (record: MechRecord) => dollUnitFromRecord(record);
    expect(doll(mech({ armor: heavyRear }))?.armor("ctr")).toBe(0);
    expect(doll(mech({ armor: heavyRear, alternativeRules: ON }))?.armor("ctr")).toBe(32);
    expect(doll(mech({ armor: heavyRear, alternativeRules: ON }))?.armor("ltr")).toBe(24);
    expect(doll(mech({ armor: heavyRear, alternativeRules: ON }))?.armor("ct")).toBe(32);
    expect(doll(mech({ armor: { ...heavyRear, CT: { front: 10, rear: 40 } }, alternativeRules: ON }))?.armor("ctr")).toBe(32);
  });
  it("has room in the rear plates for every pip of a 100-ton 'Mech at the doll's least readable spacing (62 center, 42 side)", () => {
    for (const layout of [DOLL_LAYOUTS.biped, DOLL_LAYOUTS.quad, DOLL_LAYOUTS.tripod]) {
      for (const location of layout?.rear ?? []) {
        const count = location.loc === "ctr" ? 62 : 42;
        const fill = fillPlates(placedPlates(location, { centerX: 0, top: 0, scale: 1 }), count, ARMOR_PITCH);
        expect(fill.points.length, location.loc).toBe(count);
        expect(fill.pitch, location.loc).toBeGreaterThanOrEqual(12);
      }
    }
  });
  it("is named on the record sheet with its book, page and level", () => {
    expect(sheetFacts(mech({ alternativeRules: ON }), catalog).alternativeRules).toEqual([
      { full: "Rear torso armor up to the front's maximum (The BattleTech Manual: The Rules of Warfare, p. 80; Licensed non-canon)", short: "Alternative rule: rear torso armor up to the front's maximum (Licensed non-canon)" },
    ]);
  });
  it("is warned of on a MegaMek file, which has no place for it, and so is a torso past MegaMek's shared maximum", () => {
    const light = toMtf(mech({ alternativeRules: ON }), catalog).warnings;
    expect(light.filter((w) => /Alternative rule not written/.test(w))).toEqual(["Alternative rule not written: Rear torso armor up to the front's maximum (The BattleTech Manual: The Rules of Warfare, p. 80). The file has no place for it."]);
    expect(light.some((w) => /one maximum/.test(w))).toBe(false);
    const heavy = toMtf(mech({ alternativeRules: ON, armor: heavyRear }), catalog).warnings;
    expect(heavy.find((w) => /one maximum/.test(w))).toBe("MegaMek gives a torso's front and rear armor one maximum between them and will report this unit's armor as over it: Center Torso, Left Torso, Right Torso.");
  });
  it("keeps an id this version does not know, and reads it as nothing", () => {
    const record = mech({ alternativeRules: ["a-later-rule", REAR_ARMOR_OWN_MAXIMUM] });
    expect(alternativeRulesUsed(rulesetOf(record.editionId), record).map((r) => r.id)).toEqual([REAR_ARMOR_OWN_MAXIMUM]);
    expect(structuredClone(record).alternativeRules).toEqual(["a-later-rule", REAR_ARMOR_OWN_MAXIMUM]);
  });
});

describe("The BattleTech Manual (1987), whose book prints the rule on p. 80", () => {
  const manual = (patch: Partial<MechRecord> = {}): MechRecord => mech({ editionId: "manual-1987", year: null, rulesLevel: "standard", ...patch });
  it("builds by it, cites its page and offers no choice", () => {
    expect(rulesetOf("manual-1987").rules?.rearArmorOwnMaximum).toEqual({ page: 80 });
    expect(alternativeRulesOf(rulesetOf("manual-1987"))).toEqual([]);
    expect(rearArmorOwnMaximum(manual())).toBe(true);
    expect(armorFindings(manual({ armor: heavyRear }))).toEqual([]);
    const over = armorFindings(manual({ armor: { ...heavyRear, LT: { front: 24, rear: 25 } } }));
    expect(over[0]?.cite).toEqual({ book: "The BattleTech Manual: The Rules of Warfare", page: 80 });
  });
  it("does not give it to the 1990 Compendium, which offers the alternative rule as later editions do", () => {
    expect(rulesetOf("compendium-1990").rules?.rearArmorOwnMaximum).toBeUndefined();
    expect(rearArmorOwnMaximum(mech({ editionId: "compendium-1990", year: null, rulesLevel: "standard" }))).toBe(false);
    expect(armorFindings(mech({ editionId: "compendium-1990", year: null, alternativeRules: ON, armor: heavyRear }))).toEqual([]);
    expect(copyToEdition(manual({ armor: heavyRear }), "compendium-1990", catalog).record.alternativeRules).toEqual(ON);
  });
});

describe("an OmniMech", () => {
  let next = 0;
  const chassisOf = (patch: Partial<MechRecord> = {}) => splitRecord(mech({ unitType: "omnimech", armor: heavyRear, ...patch }), [], () => `omni-${String(++next)}`);
  it("keeps the rule on its chassis, and the base and every configuration are built by it", () => {
    const chassis = chassisOf({ alternativeRules: ON });
    expect(chassis.alternativeRules).toEqual(ON);
    const resolved = [resolveBase(chassis), ...resolveAll(chassis)];
    expect(resolved).toHaveLength(2);
    for (const record of resolved) {
      expect(record.alternativeRules).toEqual(ON);
      expect(armorFindings(record)).toEqual([]);
      expect(sheetFacts(record, catalog).alternativeRules).toHaveLength(1);
      expect(toMtf(record, catalog).warnings.filter((w) => /Alternative rule not written|one maximum/.test(w))).toHaveLength(2);
    }
    expect(chassisOf().alternativeRules).toBeUndefined();
    expect(resolveBase(chassisOf()).alternativeRules).toBeUndefined();
  });
  it("is switched on and off by an edit of the base", () => {
    const off = chassisOf();
    const on = applyBaseEdit(off, { ...resolveBase(off), alternativeRules: ON });
    expect(on.alternativeRules).toEqual(ON);
    const again = resolveBase(on);
    delete again.alternativeRules;
    expect(applyBaseEdit(on, again).alternativeRules).toBeUndefined();
  });
  it("takes the rule with a copy that leans on it, says so once, and drops it where the book prints it", () => {
    const { chassis: copy, lacks } = copyChassisToEdition({ ...chassisOf(), editionId: PRINTS }, "total-warfare", catalog);
    expect(copy.alternativeRules).toEqual(ON);
    expect(copy.rulesLevel).toBe("licensed-noncanon");
    expect(lacks.filter((l) => l.what === "Rear torso armor up to the front's maximum")).toHaveLength(1);
    expect(copyChassisToEdition({ ...chassisOf({ armor: bipedRecord().armor }), editionId: PRINTS }, "total-warfare", catalog).chassis.alternativeRules).toBeUndefined();
    expect(copyChassisToEdition(chassisOf({ alternativeRules: ON }), PRINTS, catalog).chassis.alternativeRules).toBeUndefined();
    expect(copyChassisToEdition(chassisOf({ alternativeRules: ON }), "bcr-tm", catalog).chassis.alternativeRules).toEqual(ON);
  });
});

describe("an edition whose book prints the rule", () => {
  const old = (patch: Partial<MechRecord> = {}): MechRecord => mech({ editionId: PRINTS, year: null, rulesLevel: "standard", ...patch });
  it("builds every 'Mech by it with nothing switched on, and cites its own page", () => {
    expect(rearArmorOwnMaximum(old())).toBe(true);
    expect(armorCapacity(old())).toBe(249);
    expect(armorFindings(old({ armor: heavyRear }))).toEqual([]);
    const over = armorFindings(old({ armor: { ...heavyRear, LT: { front: 24, rear: 25 } } }));
    expect(over.map((f) => f.message)).toEqual(["Left Torso rear armor is 25; the most the rear can carry is 24."]);
    expect(over[0]?.cite).toEqual({ book: "BattleTech (Third Edition)", page: 40 });
  });
  it("asks no level for it, prints no alternative rule on the sheet, and draws the rear plates in full", () => {
    expect(levelItems(old({ armor: heavyRear }), catalog).some((i) => i.where.field === "alternativeRules")).toBe(false);
    expect(sheetFacts(old({ armor: heavyRear }), catalog).alternativeRules).toBeUndefined();
    expect(dollUnitFromRecord(old({ armor: heavyRear }))?.armor("ctr")).toBe(32);
  });
  it("is warned on a MegaMek file only where a torso passes MegaMek's shared maximum", () => {
    expect(toMtf(old(), catalog).warnings.some((w) => /one maximum|Alternative rule/.test(w))).toBe(false);
    expect(toMtf(old({ armor: heavyRear }), catalog).warnings.some((w) => /one maximum/.test(w))).toBe(true);
  });
  it("hands the rule to a copy under a later edition that leans on it, as an alternative rule, and says so; a copy that does not lean on it takes nothing", () => {
    const { record: copy, lacks } = copyToEdition(old({ armor: heavyRear }), "total-warfare", catalog);
    expect(copy.alternativeRules).toEqual(ON);
    expect(lacks.find((l) => l.what === "Rear torso armor up to the front's maximum")?.why).toBe(
      "Total Warfare / TechManual does not print this rule; the copy keeps it as an alternative rule (The BattleTech Manual: The Rules of Warfare, p. 80), which needs Licensed non-canon level or higher.",
    );
    expect(copyToEdition(old(), "total-warfare", catalog).record.alternativeRules).toBeUndefined();
  });
  it("needs no switch for a copy that comes with one: the copy drops it", () => {
    expect(copyToEdition(mech({ alternativeRules: ON, armor: heavyRear }), PRINTS, catalog).record.alternativeRules).toBeUndefined();
    expect(copyToEdition(mech({ alternativeRules: ON }), "bcr-tm", catalog).record.alternativeRules).toEqual(ON);
  });
});
