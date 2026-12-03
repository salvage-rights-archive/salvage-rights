// Infantry and battle armor records that name a book entry (BattleTech Master Rules, Revised Edition pp. 61-73, 150, 155): the readers, and the records' round trip.
import { describe, expect, it } from "vitest";
import { ALL_EDITIONS, EDITIONS, LEGACY_EDITIONS } from "../data/editions";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { buildsUnitType, familyOffered } from "../data/rulesets";
import { newBaRecord, withDefaults as baWithDefaults } from "./battlearmor/record";
import { newInfantryRecord, withDefaults as infantryWithDefaults } from "./infantry/platoon";
import { newListedBattleArmor, newListedInfantry, platoonDamage, platoonEntryOf, startingTroopers, suitEntryOf } from "./listed-units";

const EDITION = "master-rules-revised";
const platoon = (id: string) => U.platoons.entries.find((e) => e.id === id)!;
const suit = (id: string) => U.suits.entries.find((e) => e.id === id)!;

describe("the damage a platoon deals (p. 62)", () => {
  it("is read from the column of its weapon: the page's own examples", () => {
    expect(platoonDamage(U, platoon("foot-rifle"), 28)).toBe(7);
    expect(platoonDamage(U, platoon("foot-rifle"), 25)).toBe(7);
    expect(platoonDamage(U, platoon("foot-machine-gun"), 25)).toBe(8);
    expect(platoonDamage(U, platoon("foot-laser"), 28)).toBe(14);
    expect(platoonDamage(U, platoon("foot-laser"), 21)).toBe(11);
    expect(platoonDamage(U, platoon("foot-laser"), 11)).toBe(6);
    // The SRM platoon uses the laser column; a flamer the machine gun's; none left deals none.
    expect(platoonDamage(U, platoon("foot-srm"), 28)).toBe(14);
    expect(platoonDamage(U, platoon("foot-flamer"), 28)).toBe(10);
    expect(platoonDamage(U, platoon("foot-rifle"), 0)).toBe(0);
  });
  it("starts a jump platoon with 21 Inner Sphere troopers or 25 Clan ones", () => {
    expect(startingTroopers(platoon("jump-rifle"), "inner-sphere")).toBe(21);
    expect(startingTroopers(platoon("jump-rifle"), "clan")).toBe(25);
    expect(startingTroopers(platoon("foot-rifle"), "inner-sphere")).toBe(28);
  });
});

describe("a record that names an entry", () => {
  it("is made for an infantry platoon with the entry and its construction fields left at their defaults", () => {
    const record = newListedInfantry(EDITION, platoon("motorized-laser"), "clan", true);
    expect([record.editionId, record.techBase, record.motive, record.antiMech, record.listed]).toEqual([EDITION, "clan", "motorized", true, { entry: "motorized-laser" }]);
    const plain = newInfantryRecord({ editionId: EDITION, techBase: "clan", motive: "motorized" });
    expect({ ...record, id: "", listed: undefined, name: plain.name, antiMech: false }).toEqual({ ...plain, id: "", listed: undefined });
    expect(platoonEntryOf(record)).toBe(platoon("motorized-laser"));
  });
  it("is made for a suit with the suit's troopers and tech base, and its one option when it has only one", () => {
    const kanazuchi = newListedBattleArmor(EDITION, suit("kanazuchi"), undefined);
    expect([kanazuchi.techBase, kanazuchi.troopers, kanazuchi.listed]).toEqual(["inner-sphere", 4, { entry: "kanazuchi", option: "standard" }]);
    const elemental = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[1]);
    expect([elemental.techBase, elemental.troopers, elemental.listed]).toEqual(["clan", 5, { entry: "elemental", option: "flamer" }]);
    const open = newListedBattleArmor(EDITION, suit("fenrir"), undefined);
    expect(open.listed).toEqual({ entry: "fenrir" });
    const found = suitEntryOf(elemental);
    expect([found?.suit.id, found?.option?.id]).toEqual(["elemental", "flamer"]);
    expect(suitEntryOf(open)?.option).toBeUndefined();
  });
  it("reads as nothing under an edition with no entries, and for an entry the edition does not list", () => {
    const record = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
    expect(platoonEntryOf({ ...record, editionId: "total-warfare" })).toBeUndefined();
    expect(platoonEntryOf({ ...record, listed: { entry: "no-such-type" } })).toBeUndefined();
    expect(platoonEntryOf({ ...record, listed: undefined })).toBeUndefined();
    expect(suitEntryOf({ ...newBaRecord({ weightClass: "light" }, EDITION), listed: { entry: "no-such-suit" } })).toBeUndefined();
  });
  it("round-trips through the readers, and a record without one loads as it did", () => {
    const record = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
    expect(infantryWithDefaults(JSON.parse(JSON.stringify(record)), "x")?.listed).toEqual({ entry: "foot-rifle" });
    const suited = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[0]);
    expect(baWithDefaults(JSON.parse(JSON.stringify(suited)), "x")?.listed).toEqual({ entry: "elemental", option: "small-laser" });
    const old = JSON.parse(JSON.stringify(newInfantryRecord({}))) as Record<string, unknown>;
    expect("listed" in (infantryWithDefaults(old, "x") ?? {})).toBe(false);
    const oldSuit = JSON.parse(JSON.stringify(newBaRecord({ weightClass: "light" }))) as Record<string, unknown>;
    expect("listed" in (baWithDefaults(oldSuit, "x") ?? {})).toBe(false);
    // A malformed one is dropped, not kept as it is.
    expect(infantryWithDefaults({ ...old, listed: { entry: 5 } }, "x")?.listed).toBeUndefined();
    expect(baWithDefaults({ ...oldSuit, listed: "foot-rifle" }, "x")?.listed).toBeUndefined();
  });
});

describe("the editions' unit types", () => {
  it("give Master Rules, Revised battle armor and leave the shared list and both current editions as they were", () => {
    const edition = LEGACY_EDITIONS.find((e) => e.id === EDITION)!;
    expect(edition.unitTypes.map((u) => u.id)).toEqual(["mech", "omnimech", "vehicle", "protomech", "infantry", "battlearmor"]);
    for (const current of EDITIONS) expect(current.unitTypes.map((u) => u.id)).not.toContain("battlearmor");
    expect(ALL_EDITIONS.length).toBeGreaterThan(3);
  });
  it("offer neither family under the edition until its screens are built", () => {
    expect(buildsUnitType(EDITION, "battlearmor")).toBe(false);
    expect(familyOffered(EDITION, "infantry")).toBe(false);
  });
});
