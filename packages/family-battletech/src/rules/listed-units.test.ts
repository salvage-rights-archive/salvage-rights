// Infantry and battle armor records that name a book entry (BattleTech Master Rules, Revised Edition pp. 61-73, 150, 155): the readers, and the records' round trip.
import { describe, expect, it } from "vitest";
import { ALL_EDITIONS, EDITIONS, LEGACY_EDITIONS } from "../data/editions";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { buildsUnitType, familyOffered, rulesetOf } from "../data/rulesets";
import { checkBa } from "./battlearmor/checks";
import { battleValue, unitCost } from "./battlearmor/bv";
import { newBaRecord, withDefaults as baWithDefaults } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";
import { checkInfantry } from "./infantry/checks";
import { infantryBv, infantryCost, newInfantryRecord, withDefaults as infantryWithDefaults } from "./infantry/platoon";
import { GUNNERY, checkListed, listedInfantryBv1, platoonMoveText, platoonName, suitMoveText, suitWeaponLines, listedInfantryCost, listedSuitBv1, listedSuitCost, newListedBattleArmor, newListedInfantry, platoonDamage, platoonEntryOf, startingTroopers, suitEntryOf } from "./listed-units";
import type { BaRecord } from "./battlearmor/record";
import type { InfantryRecord } from "./infantry/platoon";
import { MASTER_RULES_REVISED_COST } from "../data/cost-master-rules";

const EDITION = "master-rules-revised";
const platoon = (id: string) => U.platoons.entries.find((e) => e.id === id)!;
const suit = (id: string) => U.suits!.entries.find((e) => e.id === id)!;

describe("the damage a platoon deals (p. 62)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["is read from the column of its weapon: the page's own examples", () => {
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
    }],
    ["starts a jump platoon with 21 Inner Sphere troopers or 25 Clan ones", () => {
      expect(startingTroopers(platoon("jump-rifle"), "inner-sphere")).toBe(21);
      expect(startingTroopers(platoon("jump-rifle"), "clan")).toBe(25);
      expect(startingTroopers(platoon("foot-rifle"), "inner-sphere")).toBe(28);
    }],
  ])("the damage a platoon deals (p. 62): %s", (_name, run) => run());
});

describe("a record that names an entry", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["is made for an infantry platoon with the entry and its construction fields left at their defaults", () => {
      const record = newListedInfantry(EDITION, platoon("motorized-laser"), "clan", true);
      expect([record.editionId, record.techBase, record.motive, record.antiMech, record.listed]).toEqual([EDITION, "clan", "motorized", true, { entry: "motorized-laser" }]);
      const plain = newInfantryRecord({ editionId: EDITION, techBase: "clan", motive: "motorized" });
      expect({ ...record, id: "", listed: undefined, name: plain.name, antiMech: false }).toEqual({ ...plain, id: "", listed: undefined });
      expect(platoonEntryOf(record)).toBe(platoon("motorized-laser"));
    }],
    ["is made for a suit with the suit's troopers and tech base, and its one option when it has only one", () => {
      const kanazuchi = newListedBattleArmor(EDITION, suit("kanazuchi"), undefined);
      expect([kanazuchi.techBase, kanazuchi.troopers, kanazuchi.listed]).toEqual(["inner-sphere", 4, { entry: "kanazuchi", option: "standard" }]);
      const elemental = newListedBattleArmor(EDITION, suit("elemental"), suit("elemental").options[1]);
      expect([elemental.techBase, elemental.troopers, elemental.listed]).toEqual(["clan", 5, { entry: "elemental", option: "flamer" }]);
      const open = newListedBattleArmor(EDITION, suit("fenrir"), undefined);
      expect(open.listed).toEqual({ entry: "fenrir" });
      const found = suitEntryOf(elemental);
      expect([found?.suit.id, found?.option?.id]).toEqual(["elemental", "flamer"]);
      expect(suitEntryOf(open)?.option).toBeUndefined();
    }],
    ["reads as nothing under an edition with no entries, and for an entry the edition does not list", () => {
      const record = newListedInfantry(EDITION, platoon("foot-rifle"), "inner-sphere", false);
      expect(platoonEntryOf({ ...record, editionId: "total-warfare" })).toBeUndefined();
      expect(platoonEntryOf({ ...record, listed: { entry: "no-such-type" } })).toBeUndefined();
      expect(platoonEntryOf({ ...record, listed: undefined })).toBeUndefined();
      expect(suitEntryOf({ ...newBaRecord({ weightClass: "light" }, EDITION), listed: { entry: "no-such-suit" } })).toBeUndefined();
    }],
    ["round-trips through the readers, and a record without one loads as it did", () => {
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
    }],
  ])("a record that names an entry: %s", (_name, run) => run());
});

describe("the editions' unit types", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["give Master Rules, Revised battle armor and leave the shared list and both current editions as they were", () => {
      const edition = LEGACY_EDITIONS.find((e) => e.id === EDITION)!;
      expect(edition.unitTypes.map((u) => u.id)).toEqual(["mech", "omnimech", "vehicle", "protomech", "infantry", "battlearmor"]);
      for (const current of EDITIONS) expect(current.unitTypes.map((u) => u.id)).not.toContain("battlearmor");
      expect(ALL_EDITIONS.length).toBeGreaterThan(3);
    }],
    ["offer both families under the edition, and battle armor to no current edition's list", () => {
      expect(buildsUnitType(EDITION, "battlearmor")).toBe(true);
      expect(familyOffered(EDITION, "infantry")).toBe(true);
    }],
  ])("the editions' unit types: %s", (_name, run) => run());
});

// ---- Task 3: checks, cost and Battle Value 1 ----

const BOOK = "BattleTech Master Rules, Revised Edition";
const rules = rulesetOf(EDITION);
const infantry = (id: string, patch: Partial<InfantryRecord> = {}): InfantryRecord => ({ ...newListedInfantry(EDITION, platoon(id), "inner-sphere", false), ...patch });
const suited = (id: string, option?: string, patch: Partial<BaRecord> = {}): BaRecord => ({ ...newListedBattleArmor(EDITION, suit(id), option === undefined ? undefined : suit(id).options.find((o) => o.id === option)), ...patch });
const gunnery = <T extends InfantryRecord | BaRecord>(record: T, value: number): T => ({ ...record, skills: { ...record.skills, gunnery: value } });

describe("the cost of a platoon (p. 150)", () => {
  const cost = MASTER_RULES_REVISED_COST;
  eachRow<[string, () => void | Promise<void>]>([
    ["is the table's price by motive and weapon row, five times for anti-'Mech training", () => {
      expect(listedInfantryCost(infantry("foot-rifle"), U, cost).total).toBe(600_000);
      // 600,000 x 5
      expect(listedInfantryCost(infantry("foot-rifle", { antiMech: true }), U, cost).total).toBe(3_000_000);
      // The one machine gun and flamer row prices both.
      expect(listedInfantryCost(infantry("motorized-machine-gun"), U, cost).total).toBe(1_280_000);
      expect(listedInfantryCost(infantry("motorized-flamer"), U, cost).total).toBe(1_280_000);
      // A Clan platoon pays the platoon price (our reading of p. 150, which names no tech base).
      expect(listedInfantryCost(infantry("foot-laser", { techBase: "clan" }), U, cost).total).toBe(1_200_000);
      expect(listedInfantryCost(infantry("foot-rifle"), U, cost).cite).toEqual({ book: BOOK, page: 150 });
    }],
    ["has none for a record that names no entry", () => {
      expect(listedInfantryCost({ ...infantry("foot-rifle"), listed: undefined }, U, cost).total).toBeUndefined();
    }],
  ])("the cost of a platoon (p. 150): %s", (_name, run) => run());
});

describe("the Battle Value 1 of a platoon (p. 155, skill column 5 on p. 158)", () => {
  it("is the printed figure for the training, times the skill multiplier, rounded once", () => {
    expect(listedInfantryBv1(infantry("foot-rifle"), U)).toMatchObject({ bv: 23, base: 23, skill: 1 });
    expect(listedInfantryBv1(infantry("foot-rifle", { antiMech: true }), U).bv).toBe(32);
    // 23 x 0.70 = 16.1
    expect(listedInfantryBv1(gunnery(infantry("foot-rifle"), 7), U)).toMatchObject({ bv: 16, skill: 0.7 });
    // 23 x 1.80 = 41.4
    expect(listedInfantryBv1(gunnery(infantry("foot-rifle"), 0), U)).toMatchObject({ bv: 41, skill: 1.8 });
    expect(listedInfantryBv1(infantry("jump-machine-gun", { antiMech: true }), U).bv).toBe(62);
    expect(listedInfantryBv1(infantry("foot-rifle"), U).cites).toEqual([{ book: BOOK, page: 155 }, { book: BOOK, page: 158 }]);
  });
});

describe("the cost of a suit unit (p. 150)", () => {
  const cost = MASTER_RULES_REVISED_COST;
  eachRow<[string, () => void | Promise<void>]>([
    ["is the table's price for a full Point or squad, scaled by the troopers present (our reading)", () => {
      expect(listedSuitCost(suited("elemental", "flamer"), U, cost).total).toBe(3_500_000);
      // 3,500,000 / 5 x 3
      expect(listedSuitCost(suited("elemental", "flamer", { troopers: 3 }), U, cost).total).toBe(2_100_000);
      expect(listedSuitCost(suited("cavalier", "flamer"), U, cost).total).toBe(2_400_000);
    }],
    ["rounds half up after scaling (no printed price leaves a fraction, so the test gives the Kage a price that does)", () => {
      const odd = { ...cost, units: { ...cost.units!, suits: { ...cost.units!.suits, kage: 1_000_002 } } };
      // 1,000,002 / 4 x 3 = 750,001.5, which rounds up; rounding down would give 750,001.
      expect(listedSuitCost(suited("kage", "flamer", { troopers: 3 }), U, odd).total).toBe(750_002);
      // 1,000,002 / 4 x 1 = 250,000.5
      expect(listedSuitCost(suited("kage", "flamer", { troopers: 1 }), U, odd).total).toBe(250_001);
    }],
  ])("the cost of a suit unit (p. 150): %s", (_name, run) => run());
});

describe("the Battle Value 1 of a suit unit (p. 155, scaled by troopers p. 156)", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["is the printed figure for a full Point or squad, the book's own example scaled to 3 troopers being 147", () => {
      expect(listedSuitBv1(suited("elemental", "flamer"), U)).toMatchObject({ bv: 245, base: 245, troopers: 5, standard: 5 });
      // 245 / 5 x 3
      expect(listedSuitBv1(suited("elemental", "flamer", { troopers: 3 }), U).bv).toBe(147);
      expect(listedSuitBv1(suited("elemental", "small-laser"), U).bv).toBe(279);
      expect(listedSuitBv1(suited("fenrir", "medium-pulse-laser"), U).bv).toBe(222);
      // 132 / 4 x 3
      expect(listedSuitBv1(suited("standard-is", "srm", { troopers: 3 }), U).bv).toBe(99);
      expect(listedSuitBv1(suited("gnome"), U).bv).toBe(360);
      // The Gray Death Light Scout's rifle and flamer share one row.
      expect(listedSuitBv1(suited("gray-death-light-scout", "rifle"), U).bv).toBe(63);
      expect(listedSuitBv1(suited("gray-death-light-scout", "flamer"), U).bv).toBe(63);
      // 360 x 0.70 = 252
      expect(listedSuitBv1(gunnery(suited("gnome"), 7), U).bv).toBe(252);
    }],
    ["is unvalued, and says the book prints none, for the Cavalier, the Raiden and the Gray Death Standard", () => {
      for (const id of ["cavalier", "raiden", "gray-death-standard"]) {
        const bv = listedSuitBv1(suited(id, "flamer"), U);
        expect([id, bv.bv, bv.unvalued]).toEqual([id, undefined, `the book prints no Battle Value for the ${suit(id).name}`]);
      }
    }],
    ["is unvalued until a suit with several weapon sets has one chosen", () => {
      expect(listedSuitBv1(suited("fenrir"), U).bv).toBeUndefined();
    }],
    ["rounds once, after scaling and the skill multiplier: a Kage TAG unit of 3 at Gunnery 3 is 63 / 4 x 3 x 1.2 = 56.7, so 57", () => {
      // Rounding after each step would give 47 x 1.2 = 56.4, so 56.
      expect(listedSuitBv1(gunnery(suited("kage", "tag", { troopers: 3 }), 3), U)).toMatchObject({ bv: 57, base: 63, skill: 1.2 });
    }],
    ["values a full 25-man Clan platoon at the printed figure, unscaled (our reading of p. 156, which scales Points and squads only), and says so", () => {
      const clan = listedInfantryBv1(infantry("foot-rifle", { techBase: "clan" }), U);
      expect([clan.bv, clan.troopers, clan.standard]).toEqual([23, 25, 25]);
      expect(clan.notes.some((n) => /unscaled/.test(n) && /p\. 156/.test(n))).toBe(true);
      expect(listedInfantryBv1(infantry("foot-rifle"), U).notes).toEqual([]);
    }],
    ["notes the 200 points of the Arrow IV and TAG rule on a suit with a TAG, and on no other: the figure is the printed one", () => {
      // pp. 157-158, note A: 200 is added to the final Battle Value of a unit with a TAG when its group has an Arrow IV with homing missiles. The book does not leave battle armor out: our reading is that a suit counts.
      for (const [id, option, printed] of [["kage", "tag", 63], ["fa-shih", "tag", 75], ["purifier", "tag", 70]] as const) {
        const bv = listedSuitBv1(suited(id, option), U);
        expect([id, bv.bv]).toEqual([id, printed]);
        expect(bv.notes).toHaveLength(1);
        expect(bv.notes[0]).toMatch(/200/);
        expect(bv.notes[0]).toMatch(/Arrow IV with homing missiles/);
        expect(bv.notes[0]).toMatch(/pp\. 157 and 158/);
        expect(bv.notes[0]).toMatch(/our reading/);
      }
      expect(listedSuitBv1(suited("kage", "flamer"), U).notes).toEqual([]);
      expect(listedSuitBv1(suited("elemental", "flamer"), U).notes).toEqual([]);
    }],
    ["shows the note beside the figure the families' own readers give", async () => {
      const catalog = await loadCatalog();
      expect(battleValue(suited("kage", "tag"), catalog).notes?.[0]).toMatch(/200/);
      expect(battleValue(suited("kage", "flamer"), catalog).notes).toEqual([]);
      expect(infantryBv(infantry("foot-rifle", { techBase: "clan" }), catalog).notes?.[0]).toMatch(/p\. 156/);
    }],
  ])("the Battle Value 1 of a suit unit (p. 155, scaled by troopers p. 156): %s", (_name, run) => run());
});

describe("the rules check of a listed unit", () => {
  const found = (record: InfantryRecord | BaRecord) => checkListed(record, rules).map((f) => [f.level, f.check]);
  eachRow<[string, () => void | Promise<void>]>([
    ["asks for an entry when none is chosen, and cites where they are listed", () => {
      const none = checkListed({ ...infantry("foot-rifle"), listed: undefined }, rules);
      expect(none.map((f) => [f.level, f.check, f.cite])).toEqual([["error", "listed-entry", `${BOOK}, p. 61`]]);
      expect(checkListed({ ...suited("elemental"), listed: undefined }, rules).map((f) => [f.level, f.cite])).toEqual([["error", `${BOOK}, p. 63`]]);
    }],
    ["errors on an entry the edition does not list", () => {
      expect(found({ ...infantry("foot-rifle"), listed: { entry: "no-such-type" } })).toEqual([["error", "listed-entry"]]);
      expect(found({ ...suited("elemental"), listed: { entry: "no-such-suit" } })).toEqual([["error", "listed-entry"]]);
    }],
    ["passes a platoon and a suit as the book prints them", () => {
      expect(found(infantry("jump-laser", { antiMech: true }))).toEqual([]);
      expect(found(suited("elemental", "small-laser"))).toEqual([]);
      expect(found(suited("kanazuchi"))).toEqual([]);
    }],
    ["errors on a tech base that is not the suit's, more troopers than it has, and an option that is not its own", () => {
      expect(found(suited("elemental", "flamer", { techBase: "inner-sphere" }))).toEqual([["error", "listed-tech-base"]]);
      expect(found(suited("elemental", "flamer", { troopers: 6 }))).toEqual([["error", "listed-troopers"]]);
      expect(found(suited("elemental", "flamer", { troopers: 0 }))).toEqual([["error", "listed-troopers"]]);
      expect(found({ ...suited("elemental", "flamer"), listed: { entry: "elemental", option: "srm" } })).toEqual([["error", "listed-option"]]);
      expect(found(suited("fenrir"))).toEqual([["error", "listed-option"]]);
    }],
    ["cites the suit's own page for what it finds", () => {
      expect(checkListed(suited("fenrir"), rules)[0]?.cite).toBe(`${BOOK}, p. 68`);
    }],
    ["errors on a Gunnery outside the 0 to 7 the Battle Value table prints, citing p. 158, for a platoon and a suit", () => {
      for (const bad of [8, -1, 3.5]) {
        expect(checkListed(gunnery(infantry("foot-rifle"), bad), rules).map((f) => [f.level, f.check, f.cite])).toEqual([["error", "listed-gunnery", `${BOOK}, p. 158`]]);
        expect(checkListed(gunnery(suited("elemental", "flamer"), bad), rules).map((f) => [f.level, f.check, f.cite, f.where?.field])).toEqual([["error", "listed-gunnery", `${BOOK}, p. 158`, "skills"]]);
      }
      for (const ok of [0, 4, 7]) expect(found(gunnery(infantry("foot-rifle"), ok))).toEqual([]);
      expect(GUNNERY).toEqual({ min: 0, max: 7, page: 158 });
    }],
    ["notes that the book prints no Battle Value for the three suits that have none", () => {
      expect(found(suited("cavalier", "flamer"))).toEqual([["note", "listed-bv"]]);
    }],
  ])("the rules check of a listed unit: %s", (_name, run) => run());
});

describe("the families' own readers under the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["price, value and check a platoon from its entry, whatever its construction fields say", async () => {
      const catalog = await loadCatalog();
      const record = infantry("foot-rifle", { squads: 1, perSquad: 1 });
      expect(infantryCost(record, catalog)).toMatchObject({ total: 600_000, unpriced: [] });
      expect(infantryBv(record, catalog)).toMatchObject({ bv: 23, unvalued: [] });
      expect(checkInfantry(record, catalog)).toEqual([]);
      expect(checkInfantry({ ...record, listed: undefined }, catalog).map((f) => [f.level, f.check])).toEqual([["error", "listed-entry"]]);
      expect(infantryCost({ ...record, listed: undefined }, catalog).unpriced).toEqual(["the platoon type"]);
      expect(infantryBv({ ...record, listed: undefined }, catalog).bv).toBeUndefined();
    }],
    ["price, value and check a suit unit from its entry", async () => {
      const catalog = await loadCatalog();
      const record = suited("elemental", "flamer");
      expect(unitCost(record, catalog)).toMatchObject({ total: 3_500_000, unpriced: [] });
      expect(battleValue(record, catalog)).toMatchObject({ total: 245, unvalued: [] });
      expect(checkBa(record, catalog)).toEqual([]);
      const cavalier = suited("cavalier", "flamer");
      expect(battleValue(cavalier, catalog)).toMatchObject({ total: 0, unvalued: ["the book prints no Battle Value for the Cavalier"] });
      expect(checkBa({ ...record, listed: undefined }, catalog).map((f) => f.check)).toEqual(["listed-entry"]);
    }],
  ])("the families' own readers under the edition: %s", (_name, run) => run());
});

describe("what a screen or a sheet says of an entry", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["words a platoon's movement and a suit's as the book prints it, and says so when the book prints none", () => {
      expect(platoonMoveText(platoon("foot-rifle"))).toBe("1 Ground");
      expect(platoonMoveText(platoon("motorized-laser"))).toBe("2 Ground");
      expect(platoonMoveText(platoon("jump-srm"))).toBe("2 Jump / 1 Ground");
      expect(suitMoveText(suit("elemental"))).toBe("3 Jump / 1 Ground");
      // A suit that jumps and gives no ground figure still walks the standard 1 (p. 61): both are printed.
      expect(suitMoveText(suit("kage"))).toBe("4 Jump / 1 Ground");
      expect(suitMoveText(suit("gnome"))).toBe("2 Jump / 1 Ground");
      expect(suitMoveText(suit("gray-death-light-scout"))).toBe("4 Jump / 1 Ground");
      expect(suitMoveText(suit("kanazuchi"))).toBe("1 Ground");
      expect(suitMoveText(suit("undine"))).toBe("1 Ground, 3 submerged");
      expect(suitMoveText(suit("sylph"))).toBe("1 Ground, VTOL (the book prints no MP for it)");
      // The Mk. II has the standard row (our reading of pp. 66 and 69).
      expect(suitMoveText(suit("infiltrator-mk-ii"))).toBe("3 Jump / 1 Ground");
    }],

    ["words the standard suit's row as the 1998 book's errata do (3 Jump) and leaves every other row and edition alone", () => {
      // Master Rules errata, FASA printings, as of 1 October 2000, p. 59: Battle Armor, Standard, 3 Jump.
      expect(suitMoveText(suit("elemental"), "master-rules-1998")).toBe("3 Jump");
      expect(suitMoveText(suit("elemental"), "master-rules-revised")).toBe("3 Jump / 1 Ground");
      expect(suitMoveText(suit("kage"), "master-rules-1998")).toBe("4 Jump / 1 Ground");
      expect(suitMoveText(suit("kanazuchi"), "master-rules-1998")).toBe("1 Ground");
    }],
    ["lists a suit's weapons with the catalog row's figures under the edition, or the entry's own, with every range in the book's bands", async () => {
      const catalog = await loadCatalog();
      const lines = suitWeaponLines(suit("elemental"), suit("elemental").options[1], catalog, EDITION);
      expect(lines).toEqual([
        { count: 1, name: "SRM 2", damage: "2/Msl", range: "1-3 / 4-6 / 7-9", page: undefined, boxes: 2 },
        { count: 1, name: "Flamer", damage: "2", range: "1 / 2 / 3", page: undefined, boxes: 0 },
      ]);
      const gnome = suitWeaponLines(suit("gnome"), suit("gnome").options[0], catalog, EDITION);
      expect(gnome.map((l) => [l.name, l.damage, l.range, l.page])).toEqual([["ER Small Laser", "5", "1-2 / 3-4 / 5-6", undefined], ["Advanced SRM-2 (2 shots)", "2 a missile", "1-4 / 5-8 / 9-12", 64]]);
      // The Undine's torpedo works as an LRM 5, so its minimum range of 6 prints with its bands (p. 121).
      expect(suitWeaponLines(suit("undine"), undefined, catalog, EDITION)[1]).toMatchObject({ range: "1-7 / 8-14 / 15-21 (minimum 6)", boxes: 1 });
      expect(suitWeaponLines(suit("fenrir"), suit("fenrir").options[3], catalog, EDITION)[0]).toMatchObject({ count: 3, name: "Machine Gun" });
      expect(suitWeaponLines(suit("fenrir"), undefined, catalog, EDITION)).toEqual([]);
    }],
    ["counts the boxes a suit's sheet draws: the salvos of each weapon that runs out, for each weapon and, for the Sloth's mines, each trooper", async () => {
      const catalog = await loadCatalog();
      const boxes = (id: string, option?: string, troopers?: number) => suitWeaponLines(suit(id), option === undefined ? undefined : suit(id).options.find((o) => o.id === option), catalog, EDITION, troopers).map((l) => [l.name, l.boxes]);
      expect(boxes("fenrir", "srm-4")).toEqual([["SRM 4", 4]]);
      expect(boxes("purifier", "narc")).toEqual([["Compact Narc launcher (two salvos)", 2]]);
      expect(boxes("kanazuchi")).toEqual([["Medium Laser", 0], ["SRM 2", 2]]);
      expect(boxes("sloth")).toEqual([["Small Laser", 0], ["Magnetic mine launcher (1 mine a trooper)", 4]]);
      expect(boxes("sloth", undefined, 3)[1]).toEqual(["Magnetic mine launcher (1 mine a trooper)", 3]);
      expect(boxes("standard-is", "srm")).toEqual([["SRM 2", 2]]);
      expect(boxes("standard-is", "flamer")).toEqual([["Flamer", 0]]);
    }],
    ["reads the Gray Death Light Scout's damage from the unarmored infantry table of p. 62 by the troopers left: with four, 2 for a laser or SRM and 1 for a machine gun, flamer or rifle", async () => {
      const catalog = await loadCatalog();
      const scout = suit("gray-death-light-scout");
      const damage = (option: string, troopers?: number) => suitWeaponLines(scout, scout.options.find((o) => o.id === option), catalog, EDITION, troopers).map((l) => [l.damage, l.page]);
      expect(["laser", "srm", "machine-gun", "flamer", "rifle"].map((o) => damage(o, 4)[0])).toEqual([["2", 62], ["2", 62], ["1", 62], ["1", 62], ["1", 62]]);
      // The squad's own size is the default; three left still deal 2 with a laser (3-4), two deal 1 (1-2); a machine gun's one band is 1-4.
      expect([damage("laser")[0]?.[0], damage("laser", 3)[0]?.[0], damage("laser", 2)[0]?.[0], damage("laser", 1)[0]?.[0], damage("machine-gun", 3)[0]?.[0]]).toEqual(["2", "2", "1", "1", "1"]);
    }],
    ["names a platoon type and gives its figures", () => {
      expect(platoonName(platoon("jump-machine-gun"))).toBe("Jump platoon, machine guns");
      expect(platoonName(platoon("motorized-laser"))).toBe("Motorized platoon, portable lasers");
      expect(platoonName(platoon("foot-srm"))).toBe("Foot platoon, SRMs");
    }],
  ])("what a screen or a sheet says of an entry: %s", (_name, run) => run());
});
