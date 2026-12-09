// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990): infantry and battle armor are the book's fixed entries, not built.
// Read on the printed pages: the Infantry chapter (pp. 44-48), the Infantry Units Table (p. 44), the base to-hit numbers (p. 45), the BattleArmor
// attacks and damage (pp. 45-46), the anti-'Mech leg and swarm tables (pp. 47-48), the two record forms (pp. 144-145) and the prices (p. 130).
// Figures from `edition-compendium-1990-audit.md` section 4.3 (the table and the prices) and section 6; plan `compendium-1990-plan.md`, task 4.
import { beforeAll, describe, expect, it } from "vitest";
import type { PlatoonWeapon } from "../data/master-rules-units";
import { bvLabel } from "../data/editions";
import { buildsUnitType, listedUnits, rulesetOf } from "../data/rulesets";
import { checkBa } from "./battlearmor/checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets } from "./copy-edition";
import { checkInfantry } from "./infantry/checks";
import { listedInfantryCost, listedSuitCost, newListedBattleArmor, newListedInfantry, weaponDamage } from "./listed-units";
import { costRulesOf } from "./cost";

const EDITION = "compendium-1990";
const units = () => listedUnits(rulesetOf(EDITION))!;
const platoon = (id: string) => units().platoons.entries.find((e) => e.id === id)!;
const suit = (id: string) => units().suits.entries.find((e) => e.id === id)!;
const prices = () => costRulesOf(EDITION)!.cost.units!;

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the book builds neither family", () => {
  it("offers infantry and battle armor as its own fixed entries, with fifteen platoon types", () => {
    expect([buildsUnitType(EDITION, "infantry"), buildsUnitType(EDITION, "battlearmor")]).toEqual([true, true]);
    expect([buildsUnitType(EDITION, "protomech"), buildsUnitType(EDITION, "battlearmor")]).toEqual([false, true]);
    expect(units().platoons.entries).toHaveLength(15);
    expect(units().platoons.entries.map((e) => e.id)).toEqual([
      "foot-rifle", "foot-machine-gun", "foot-flamer", "foot-laser", "foot-srm",
      "motorized-rifle", "motorized-machine-gun", "motorized-flamer", "motorized-laser", "motorized-srm",
      "jump-rifle", "jump-machine-gun", "jump-flamer", "jump-laser", "jump-srm",
    ]);
    // The book prints no Battle Value of any kind (audit s. 7), so neither family has a label to show one.
    expect([bvLabel(EDITION, "infantry"), bvLabel(EDITION, "battlearmor")]).toEqual([undefined, undefined]);
  });

  it("checks the book's own platoon and point clean, through the entries and not the construction", () => {
    const foot = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
    expect(checkInfantry(foot, catalog).filter((f) => f.level === "error")).toEqual([]);
    const point = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[0]);
    expect(checkBa(point, catalog).filter((f) => f.level === "error")).toEqual([]);
  });
});

describe("the fifteen platoon rows (p. 44)", () => {
  it("prints one row a motive and weapon, with the table's MP and men", () => {
    expect(units().platoons.unitsPage).toBe(44);
    expect(platoon("foot-srm").mp).toEqual({ ground: 1 });
    expect(["motorized-rifle", "motorized-machine-gun", "motorized-flamer", "motorized-laser", "motorized-srm"].map((id) => platoon(id).mp.ground)).toEqual([3, 3, 3, 2, 2]);
    expect(["jump-rifle", "jump-machine-gun", "jump-flamer", "jump-laser", "jump-srm"].map((id) => [platoon(id).mp.ground, platoon(id).mp.jump])).toEqual([[1, 3], [1, 3], [1, 3], [1, 2], [1, 2]]);
    expect(["foot-rifle", "motorized-rifle", "jump-rifle"].map((id) => platoon(id).troopers["inner-sphere"])).toEqual([28, 28, 21]);
    // One column of men, so a Clan platoon is the same size as an Inner Sphere one, and the book prints no squads.
    expect(platoon("jump-laser").troopers).toEqual({ "inner-sphere": 21, clan: 21 });
    expect(platoon("foot-rifle").squads).toEqual({ "inner-sphere": 1, clan: 1 });
  });

  it("prints the most damage an undamaged platoon deals (p. 44): rifle 7, machine gun and flamer 10, laser and SRM 14", () => {
    const full = (id: string) => weaponDamage(units(), platoon(id).weapon, platoon(id).troopers["inner-sphere"]);
    expect(["foot-rifle", "foot-machine-gun", "foot-flamer", "foot-laser", "foot-srm"].map(full)).toEqual([7, 10, 10, 14, 14]);
    expect(["jump-rifle", "jump-machine-gun", "jump-flamer", "jump-laser", "jump-srm"].map(full)).toEqual([6, 7, 7, 11, 11]);
  });

  it("takes the cargo space the infantry carriers rule gives each type (p. 44)", () => {
    expect(units().platoons.cargoTons).toEqual({ foot: 3, motorized: 6, jump: 4 });
    expect(units().suits.cargoTons).toBe(1);
  });
});

describe("the damage by the men left and the base to-hit numbers (pp. 144, 45)", () => {
  it("reads the Infantry Record Form's three rows, by the most men that still deal each figure", () => {
    expect(units().platoons.damage).toEqual({
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    });
    // A full rifle platoon does 7; an 11-man laser platoon does 6 (p. 45's own example); 25 riflemen still do 7 and 24 do 6 (p. 144).
    expect([weaponDamage(units(), "rifle", 28), weaponDamage(units(), "laser", 11), weaponDamage(units(), "rifle", 25), weaponDamage(units(), "rifle", 24)]).toEqual([7, 6, 7, 6]);
    expect([units().platoons.damagePage, units().platoons.rangePage]).toEqual([144, 45]);
  });

  it("prints the base to-hit numbers of p. 45, which are the range modifiers over a base of 4", () => {
    const printed: Record<PlatoonWeapon, readonly number[]> = {
      rifle: [2, 4, 6],
      "machine-gun": [2, 4, 6, 8],
      flamer: [3, 4, 6],
      laser: [2, 4, 6, 8],
      srm: [3, 4, 4, 6, 6, 8, 8],
    };
    for (const weapon of Object.keys(printed) as PlatoonWeapon[]) {
      const numbers = printed[weapon];
      expect([weapon, units().platoons.range[weapon].slice(0, numbers.length).map((n) => (n === null ? null : n + 4))]).toEqual([weapon, numbers]);
    }
    // Out of range is no shot: a rifle at 3 hexes and further.
    expect(units().platoons.range.rifle.slice(3)).toEqual([null, null, null, null]);
  });
});

describe("the BattleArmor point (pp. 44-46)", () => {
  it("is one point of five, each suit with 11 armor and one anti-'Mech weapon, all alike, given to both tech bases", () => {
    expect(units().suits.entries.map((s) => [s.id, s.techBase, s.troopers, s.armor])).toEqual([["elemental", "clan", 5, 11]]);
    // p. 46 gives the Inner Sphere the same suit with one hit marked at the start and one to five soldiers, so the point is both bases'.
    expect(units().suits.entries[0]?.techBases).toEqual(["inner-sphere", "clan"]);
    expect(units().suits.tablesPage).toBe(46);
    // Every trooper carries the SRM-2 in two-shot salvos, and the point's one anti-'Mech weapon is the same for all five (p. 44).
    expect(suit("elemental").options.map((o) => o.id)).toEqual(["small-laser", "flamer", "machine-gun"]);
    expect(suit("elemental").options.every((o) => o.weapons.some((w) => "row" in w && w.row === "srm-2-clan" && w.shots === 2))).toBe(true);
    expect(suit("elemental").antiMech).toBe(true);
    // The Inner Sphere rule of p. 46: one hit on each suit's armor at the start, and a unit of one to five soldiers.
    expect(suit("elemental").notes.some((note) => /one hit/.test(note.text) && note.page === 46)).toBe(true);
    expect(suit("elemental").notes.some((note) => /one to five/.test(note.text) && note.page === 46)).toBe(true);
  });

  it("makes an Inner Sphere point of the same suit, checked clean and priced at the book's 3,500,000", () => {
    const entry = suit("elemental");
    const inner = newListedBattleArmor(EDITION, entry, entry.options[0], "inner-sphere");
    expect([inner.techBase, inner.troopers, inner.listed?.entry]).toEqual(["inner-sphere", 5, "elemental"]);
    expect(checkBa(inner, catalog).filter((f) => f.level === "error")).toEqual([]);
    expect(listedSuitCost(inner, units(), costRulesOf(EDITION)!.cost).total).toBe(3_500_000);
    // The words follow the unit's base, not the entry's default: an Inner Sphere unit is a squad of five, never a Clan Point.
    expect(checkBa({ ...inner, troopers: 6 }, catalog).find((f) => f.check === "listed-troopers")?.message).toBe("A BattleArmor squad has 5 troopers; this unit has 6. Use 1 to 5.");
    expect(checkBa({ ...inner, troopers: 6, techBase: "clan" }, catalog).find((f) => f.check === "listed-troopers")?.message).toBe("A BattleArmor Point has 5 troopers; this unit has 6. Use 1 to 5.");
  });

  it("prints the attack and missile tables of pp. 45-46, cell for cell", () => {
    expect(units().suits.missiles).toEqual([[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]]);
    expect(units().suits.attack).toEqual([[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]);
  });

  it("prints the leg and swarm tables of pp. 47-48, with the -4 both take against a prone or immobile 'Mech", () => {
    expect(units().antiMech.leg.platoon).toEqual([[22, 4], [16, 7], [10, 10], [5, 12], [1, null]]);
    expect(units().antiMech.leg.suit).toEqual([[4, 4], [3, 7], [2, 10], [1, 12]]);
    expect(units().antiMech.swarm.platoon).toEqual([[22, 7], [16, 10], [1, null]]);
    expect(units().antiMech.swarm.suit).toEqual([[4, 7], [1, 10]]);
    expect(units().antiMech.swarmHits).toEqual(["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"]);
    expect(units().antiMech.swarm.proneOrImmobile).toBe(-4);
    expect(units().antiMech.pages).toEqual([47, 48]);
  });
});

describe("the prices (p. 130, audit s. 6)", () => {
  it("prices the twelve platoon rows as the book's own table prints them", () => {
    expect((["foot:rifle", "foot:mg-flamer", "foot:laser", "foot:srm"] as const).map((key) => prices().platoons[key])).toEqual([600_000, 800_000, 1_200_000, 1_400_000]);
    expect((["motorized:rifle", "motorized:mg-flamer", "motorized:laser", "motorized:srm"] as const).map((key) => prices().platoons[key])).toEqual([960_000, 1_280_000, 1_920_000, 2_240_000]);
    expect((["jump:rifle", "jump:mg-flamer", "jump:laser", "jump:srm"] as const).map((key) => prices().platoons[key])).toEqual([1_200_000, 1_600_000, 2_400_000, 2_800_000]);
  });

  it("prices the BattleArmor point at 3,500,000 and anti-'Mech training at five times", () => {
    expect(prices().suits.elemental).toBe(3_500_000);
    expect(prices().antiMechTimes).toBe(5);
    const plain = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
    const cost = listedInfantryCost(plain, units(), costRulesOf(EDITION)!.cost);
    expect(cost.total).toBe(600_000);
    // Until task 6 builds the book's own cost tables, the price and its page are the borrowed 1998 tables', not a page of this book's.
    expect(cost.cite).toEqual({ book: costRulesOf(EDITION)!.book, page: prices().page });
    const trained = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", true);
    expect(listedInfantryCost(trained, units(), costRulesOf(EDITION)!.cost).total).toBe(3_000_000);
    const point = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[0]);
    const suitCost = listedSuitCost(point, units(), costRulesOf(EDITION)!.cost);
    expect(suitCost.total).toBe(3_500_000);
    expect(suitCost.cite).toEqual({ book: costRulesOf(EDITION)!.book, page: prices().page });
  });
});

describe("where the fixed units may be copied", () => {
  it("offers the families to every edition that builds them, and theirs to it", () => {
    for (const family of ["infantry", "battlearmor"] as const) {
      expect(copyTargets(EDITION, family).map((e) => e.id)).toEqual(expect.arrayContaining(["total-warfare", "bcr-tm", "master-rules-revised", "master-rules-1998", "rules-of-warfare"]));
      expect(copyTargets("total-warfare", family).map((e) => e.id)).toContain(EDITION);
    }
  });
});
