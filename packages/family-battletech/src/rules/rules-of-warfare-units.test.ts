// BattleTech Compendium: The Rules of Warfare: infantry and battle armor are fixed entries, not built (plan task 7, design s.9 item 7). Read on the
// page images: the Infantry chapter (pp. 66-69), the Infantry Units Table and its text (p. 66), the Infantry Base To-Hit Table (p. 67), the Infantry
// Costs Table (p. 123; audit C s.3.4), the Battle Armor Record Form (p. 157) and the Infantry Record Sheet (p. 158). Audit A s.1 records that the book
// builds neither family; audit C s.3.4 records the prices.
import { beforeAll, describe, expect, it } from "vitest";
import { RULES_OF_WARFARE_COST } from "../data/cost-master-rules";
import type { PlatoonWeapon } from "../data/master-rules-units";
import { bvLabel } from "../data/editions";
import { buildsUnitType, listedUnits, rulesetOf } from "../data/rulesets";
import { checkBa } from "./battlearmor/checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { copyTargets } from "./copy-edition";
import { copyInfantryToEdition } from "./listed-copy";
import { checkInfantry } from "./infantry/checks";
import { listedInfantryCost, listedSuitCost, newListedBattleArmor, newListedInfantry, weaponDamage } from "./listed-units";

const EDITION = "rules-of-warfare";
const units = () => listedUnits(rulesetOf(EDITION))!;
const rules = () => rulesetOf(EDITION).rules!;
const platoon = (id: string) => units().platoons.entries.find((e) => e.id === id)!;
const suit = (id: string) => units().suits!.entries.find((e) => e.id === id)!;

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the book builds neither family", () => {
  it("offers the fixed units and prints the platoon rows", () => {
    {
      // offers infantry and battle armor as its own fixed entries, with fifteen platoon types
      expect([buildsUnitType(EDITION, "infantry"), buildsUnitType(EDITION, "battlearmor")]).toEqual([true, true]);
      expect(units().platoons.entries).toHaveLength(15);
      expect(units().platoons.entries.map((e) => e.id)).toEqual([
        "foot-rifle", "foot-machine-gun", "foot-flamer", "foot-laser", "foot-srm",
        "motorized-rifle", "motorized-machine-gun", "motorized-flamer", "motorized-laser", "motorized-srm",
        "jump-rifle", "jump-machine-gun", "jump-flamer", "jump-laser", "jump-srm",
      ]);
      // The book prints no Battle Value of any kind (design s.5), so neither family has a label to show one.
      expect([bvLabel(EDITION, "infantry"), bvLabel(EDITION, "battlearmor")]).toEqual([undefined, undefined]);
    }
    {
      // checks the book's own platoon and suit clean, through the entries and not the construction
      const foot = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
      expect(checkInfantry(foot, catalog).filter((f) => f.level === "error")).toEqual([]);
      const point = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[0]);
      expect(checkBa(point, catalog).filter((f) => f.level === "error")).toEqual([]);
    }
    {
      // prints one row a motive and weapon, with the table's MP and men
      expect(units().platoons.unitsPage).toBe(66);
      // Foot platoons move 1; motorized and jump platoons 3, or 2 with a portable laser or SRMs.
      expect(platoon("foot-srm").mp).toEqual({ ground: 1 });
      expect(["motorized-rifle", "motorized-machine-gun", "motorized-flamer", "motorized-laser", "motorized-srm"].map((id) => platoon(id).mp.ground)).toEqual([3, 3, 3, 2, 2]);
      expect(["jump-rifle", "jump-machine-gun", "jump-flamer", "jump-laser", "jump-srm"].map((id) => [platoon(id).mp.ground, platoon(id).mp.jump])).toEqual([[1, 3], [1, 3], [1, 3], [1, 2], [1, 2]]);
      expect([platoon("foot-rifle").troopers["inner-sphere"], platoon("motorized-rifle").troopers["inner-sphere"], platoon("jump-rifle").troopers["inner-sphere"]]).toEqual([28, 28, 21]);
      // The table prints one column of men, so a Clan platoon is the same size as an Inner Sphere one; the book prints no squads either.
      expect(platoon("jump-rifle").troopers).toEqual({ "inner-sphere": 21, clan: 21 });
    }
  });

});

describe("the damage by the men left and the to-hit numbers (pp. 67, 158)", () => {
  it("prints the damage and to-hit tables", () => {
    {
      // reads the Infantry Record Sheet's three rows, by the most men that still deal each figure
      expect(units().platoons.damage).toEqual({
        rifle: [5, 9, 13, 17, 21, 25, 28],
        "mg-flamer": [4, 8, 10, 13, 16, 19, 22, 25, 27, 28],
        "laser-srm": [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 28],
      });
      expect([weaponDamage(units(), "rifle", 28), weaponDamage(units(), "rifle", 25), weaponDamage(units(), "machine-gun", 26), weaponDamage(units(), "laser", 1)]).toEqual([7, 6, 9, 1]);
      expect([units().platoons.damagePage, units().platoons.rangePage]).toEqual([158, 67]);
    }
    {
      // prints the to-hit numbers of p. 67, which are the range modifiers over a base of 4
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
    }
  });

});

describe("the two battle armor units (pp. 66, 69)", () => {
  it("prints the battle armor units and their tables", () => {
    {
      // gives the Clan Point and the Inner Sphere unit their armor, one anti-'Mech weapon and no heavy SRMs
      expect(units().suits!.entries.map((s) => [s.id, s.techBase, s.troopers, s.armor])).toEqual([["elemental", "clan", 5, 10], ["standard-is", "inner-sphere", 5, 9]]);
      expect(units().suits!.tablesPage).toBe(69);
      // Every Elemental carries the SRM-2 in two-shot salvos; the Inner Sphere unit's weapons are one anti-'Mech weapon a trooper, with the SRM of the 1998 book as our reading.
      expect(suit("elemental").options.every((o) => o.weapons.some((w) => "row" in w && w.row === "srm-2-clan" && w.shots === 2))).toBe(true);
      expect(suit("standard-is").options.map((o) => o.id)).toEqual(["small-laser", "flamer", "machine-gun", "srm"]);
      expect(suit("standard-is").notes.some((note) => /no heavy SRM/.test(note.text) && note.page === 69)).toBe(true);
      // A unit holds one to five soldiers (p. 69), not a fixed squad: the record is the full five.
      expect(suit("standard-is").notes.some((note) => /one to five/.test(note.text))).toBe(true);
    }
    {
      // prints the attack and missile tables of p. 69, cell for cell
      expect(units().suits!.attack).toEqual([[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]]);
      expect(units().suits!.missiles).toEqual([[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]]);
    }
    {
      // prints the leg and swarm tables of the two record forms, and stores no prone or immobile figure
      expect(units().antiMech.leg.platoon).toEqual([[22, 4], [16, 7], [10, 10], [5, 12], [1, null]]);
      expect(units().antiMech.leg.suit).toEqual([[4, 4], [3, 7], [2, 10], [1, 12]]);
      expect(units().antiMech.swarm.platoon).toEqual([[22, 7], [16, 10], [1, null]]);
      expect(units().antiMech.swarm.suit).toEqual([[4, 7], [1, 10]]);
      expect(units().antiMech.swarmHits).toEqual(["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"]);
      // The anti-'Mech rules are pp. 75-77, which no audit has read: the forms print the tables, and no prone or immobile modifier is made up.
      expect(units().antiMech.swarm.proneOrImmobile).toBeUndefined();
      expect(units().antiMech.pages).toEqual([158, 157]);
    }
  });

});

describe("the prices (p. 123, audit C s.3.4)", () => {
  const prices = RULES_OF_WARFARE_COST.units!;
  it("prices the infantry and battle armor units", () => {
    {
      // prices the twelve platoon rows as the 1998 book does
      expect(prices.page).toBe(123);
      expect((["foot:rifle", "foot:mg-flamer", "foot:laser", "foot:srm"] as const).map((key) => prices.platoons[key])).toEqual([600_000, 800_000, 1_200_000, 1_400_000]);
      expect((["motorized:rifle", "motorized:mg-flamer", "motorized:laser", "motorized:srm"] as const).map((key) => prices.platoons[key])).toEqual([960_000, 1_280_000, 1_920_000, 2_240_000]);
      expect((["jump:rifle", "jump:mg-flamer", "jump:laser", "jump:srm"] as const).map((key) => prices.platoons[key])).toEqual([1_200_000, 1_600_000, 2_400_000, 2_800_000]);
    }
    {
      // prices the Clan Point at 3,500,000 and the Inner Sphere unit at 3,000,000, and anti-'Mech training at five times
      expect(prices.suits).toEqual({ elemental: 3_500_000, "standard-is": 3_000_000 });
      expect(prices.antiMechTimes).toBe(5);
      const plain = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
      expect(listedInfantryCost(plain, units(), rules().cost).total).toBe(600_000);
      const trained = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", true);
      expect(listedInfantryCost(trained, units(), rules().cost).total).toBe(3_000_000);
    }
    {
      // charges the Inner Sphere unit its 3,000,000 whichever number of soldiers it holds (ruling 34)
      const unit = newListedBattleArmor(EDITION, suit("standard-is"), suit("standard-is").options[0]);
      const cost = (troopers: number) => listedSuitCost({ ...unit, troopers }, units(), rules().cost);
      expect(cost(5).total).toBe(3_000_000);
      expect(cost(3).total).toBe(3_000_000);
      expect(cost(3).lines[0]?.what).toContain("however many troopers");
    }
  });

});

describe("where the units may be copied", () => {
  it("copies the units to other editions", () => {
    {
      // offers its fixed units to every edition that builds the family, and theirs to it
      expect(copyTargets(EDITION, "infantry").map((e) => e.id)).toEqual(expect.arrayContaining(["total-warfare", "bcr-tm", "master-rules-revised", "master-rules-1998"]));
      expect(copyTargets(EDITION, "battlearmor").map((e) => e.id)).toEqual(expect.arrayContaining(["total-warfare", "bcr-tm", "master-rules-revised", "master-rules-1998"]));
      expect(copyTargets("total-warfare", "infantry").map((e) => e.id)).toContain(EDITION);
      expect(copyTargets("master-rules-1998", "battlearmor").map((e) => e.id)).toContain(EDITION);
    }
    {
      // names what a built edition has to build for a copied fixed type, and keeps its entry out of the built unit
      const foot = newListedInfantry(EDITION, platoon("jump-laser"), "inner-sphere", false);
      const copy = copyInfantryToEdition(foot, "total-warfare");
      // The built edition has no list of platoon types: the copy is built from the fields the entry fills, and each piece the target cannot carry is named.
      expect(copy.record.listed).toBeUndefined();
      expect(copy.lacks.length).toBeGreaterThan(0);
    }
  });

});
