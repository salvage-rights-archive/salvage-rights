// Maximum Tech, Revised (FanPro 35013) at Level Three, under Master Rules, Revised: the infantry and battle armor options of pp. 38-42 and their prices (pp. 88-89) (plan 9, task 9). The Battle Value of each is task 12's.
// Figures are audit A's, with p. 40's LRM table and p. 38-42's text read again on the page images. Every entry and option is offered at Level Three, in Maximum Tech's list, and to no current edition.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_COST } from "../data/cost-master-rules";
import { MASTER_RULES_REVISED_UNITS as U } from "../data/master-rules-units";
import { listedLevel, listedUnits, MASTER_RULES_REVISED, rulesetOf } from "../data/rulesets";
import { newBaRecord, withDefaults as baWithDefaults } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { checkBa } from "./battlearmor/checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { checkInfantry } from "./infantry/checks";
import { copyBattleArmorToEdition, copyInfantryToEdition } from "./listed-copy";
import { newInfantryRecord, withDefaults as infantryWithDefaults } from "./infantry/platoon";
import type { InfantryRecord } from "./infantry/platoon";
import {
  listedInfantryBv1, listedInfantryCost, listedSuitCost, newListedBattleArmor, newListedInfantry, optionsOffered, platoonDamage, platoonEntriesOffered, platoonEntryOf, platoonName, suitEntryOf,
} from "./listed-units";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
const three = U.levelThree!;
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const entry = (id: string) => [...U.platoons.entries, ...three.platoons].find((e) => e.id === id)!;
const platoon = (id: string, patch: Partial<InfantryRecord> = {}, listed: Partial<NonNullable<InfantryRecord["listed"]>> = {}): InfantryRecord => ({
  ...newListedInfantry(MR, entry(id), "inner-sphere", false),
  rulesLevel: "experimental",
  ...patch,
  listed: { entry: id, ...listed },
});
const cost = (record: InfantryRecord) => listedInfantryCost(record, U, MASTER_RULES_REVISED_COST, catalog).total;
const errors = (record: InfantryRecord) => checkInfantry(record, catalog).filter((f) => f.level === "error");

describe("the Level Three platoon types are parts of the edition's list, with the page of each", () => {
  it("lists the LRM platoons on p. 40, the engineers on p. 41 and each option on its page, at Level Three (and 2 more checks, each labelled in the body)", () => {
    // lists the LRM platoons on p. 40, the engineers on p. 41 and each option on its page, at Level Three
    {
      const pages: [string, number][] = [
        ["platoon:foot-lrm", 40], ["platoon:motorized-lrm", 40], ["platoon:jump-lrm", 40], ["platoon:motorized-engineers", 41],
        ["unit-option:ecm", 38], ["unit-option:camo", 38], ["unit-option:field-gun", 38], ["unit-option:heavy-armor", 39], ["unit-option:narc", 40], ["unit-option:tag", 40],
        ["unit-option:paratroops", 40], ["unit-option:submersible", 42],
      ];
      for (const [key, page] of pages) expect([key, listedLevel("part", key, MASTER_RULES_REVISED)]).toEqual([key, { level: "experimental", book: MAXIMUM, page }]);
    }
    // offers the four types from Level Three and the fifteen of the Master Rules book at Level Two
    {
      const at = (level: "standard" | "experimental") => platoonEntriesOffered(U, MASTER_RULES_REVISED, level).map((e) => e.id);
      expect(at("standard")).toEqual(U.platoons.entries.map((e) => e.id));
      expect(at("experimental")).toEqual([...U.platoons.entries.map((e) => e.id), "foot-lrm", "motorized-lrm", "jump-lrm", "motorized-engineers"]);
    }
    // is the edition's alone: no current edition lists any platoon
    expect(listedUnits(rulesetOf("total-warfare"))).toBeUndefined();
    expect(listedUnits(rulesetOf("bcr-tm"))).toBeUndefined();
  });
});

describe("LRM platoons (p. 40) and engineers (p. 41)", () => {
  it("move and muster as the LRM Infantry Table prints: foot 1 and 28, motorized 3 and 28, jump 3 and 21 (and 4 more checks, each labelled in the body)", () => {
    // move and muster as the LRM Infantry Table prints: foot 1 and 28, motorized 3 and 28, jump 3 and 21
    expect(["foot-lrm", "motorized-lrm", "jump-lrm"].map((id) => [id, entry(id).mp, entry(id).troopers["inner-sphere"]])).toEqual([
      ["foot-lrm", { ground: 1 }, 28], ["motorized-lrm", { ground: 3 }, 28], ["jump-lrm", { ground: 1, jump: 3 }, 21],
    ]);
    // deal the rifle column's damage: the page prints only the most, 7, 7 and 6, which is the rifle column's at 28 and at 21 troopers (our reading)
    expect([platoonDamage(U, entry("foot-lrm"), 28), platoonDamage(U, entry("motorized-lrm"), 28), platoonDamage(U, entry("jump-lrm"), 21)]).toEqual([7, 7, 6]);
    expect(platoonDamage(U, entry("foot-lrm"), 0)).toBe(0);
    // have the page's own range modifiers, hexes 0 to 12
    expect(three.lrmRange).toEqual([8, 6, 4, 2, 0, 0, 0, 2, 2, 2, 4, 4, 5]);
    // name the combat engineers as a standard motorized rifle platoon (p. 41)
    {
      const engineers = entry("motorized-engineers");
      expect([engineers.motive, engineers.weapon, engineers.mp.ground, engineers.troopers["inner-sphere"]]).toEqual(["motorized", "rifle", 3, 28]);
      expect(platoonName(engineers)).toBe("Combat engineer platoon");
      expect(platoonName(entry("foot-lrm"))).toBe("Foot platoon, LRMs");
    }
    // cost 1,400,000, 2,240,000 and 2,800,000 (p. 88, the SRM/LRM row) and the engineers 3,000,000 (p. 41)
    expect(["foot-lrm", "motorized-lrm", "jump-lrm", "motorized-engineers"].map((id) => cost(platoon(id)))).toEqual([1_400_000, 2_240_000, 2_800_000, 3_000_000]);
  });
  it("cost five times as much when trained against 'Mechs, the engineers too (p. 41) (and 2 more checks, each labelled in the body)", () => {
    // cost five times as much when trained against 'Mechs, the engineers too (p. 41)
    expect([cost(platoon("foot-lrm", { antiMech: true })), cost(platoon("motorized-engineers", { antiMech: true }))]).toEqual([7_000_000, 15_000_000]);
    // are unpriced below Level Three's list: a platoon of the type at Level Two is told it needs Level Three
    {
      const found = errors(platoon("foot-lrm", { rulesLevel: "standard" }));
      expect(found.length).toBe(1);
      expect(found[0]?.cite).toBe(`${MAXIMUM}, p. 40`);
      expect(errors(platoon("foot-lrm"))).toEqual([]);
    }
    // are always platoons, never squads, and take no special equipment
    expect(errors(platoon("motorized-engineers"))).toEqual([]);
    for (const option of ["ecm", "camo", "narc", "paratroops", "submersible"]) expect([option, errors(platoon("motorized-engineers", {}, { options: [option] })).length > 0]).toEqual([option, true]);
    expect(errors(platoon("motorized-engineers", { fieldGun: { weapon: "ac-5-is", count: 1 } })).length).toBeGreaterThan(0);
    expect(errors(platoon("motorized-engineers", { antiMech: true }))).toEqual([]);
  });
});

describe("special equipment (pp. 38-42): cost", () => {
  const rifle = 600_000; // a foot rifle platoon, p. 150
  it("doubles the price for ECM suits and for camo suits, and quadruples it for both, after every other modifier (p. 38) (and 4 more checks, each labelled in the body)", () => {
    // doubles the price for ECM suits and for camo suits, and quadruples it for both, after every other modifier (p. 38)
    expect([["ecm"], ["camo"], ["ecm", "camo"]].map((options) => cost(platoon("foot-rifle", {}, { options })))).toEqual([rifle * 2, rifle * 2, rifle * 4]);
    // doubles the base price for paratroops, before any other equipment (p. 40), and for submersible units (p. 42)
    expect(cost(platoon("foot-rifle", {}, { options: ["paratroops"] }))).toBe(rifle * 2);
    expect(cost(platoon("foot-rifle", {}, { options: ["submersible"] }))).toBe(rifle * 2);
    // adds 100,000 a platoon for heavy armor (p. 39), 10,000 a launcher for Narc (p. 40) and 50,000 for TAG (p. 40)
    expect(cost(platoon("foot-rifle", {}, { options: ["heavy-armor"] }))).toBe(rifle + 100_000);
    expect(cost(platoon("foot-rifle", {}, { options: ["narc"], narc: 3 }))).toBe(rifle + 30_000);
    expect(cost(platoon("foot-laser", {}, { options: ["tag"] }))).toBe(1_200_000 + 50_000);
    // works the order the pages give: the paratroop base doubled, the additions added, the suits last
    // Foot laser 1,200,000 x 2 (paratroops) = 2,400,000; + 100,000 (heavy armor) + 20,000 (2 Narc launchers) + 50,000 (TAG) = 2,570,000; x 2 (ECM suits) = 5,140,000.
    expect(cost(platoon("foot-laser", {}, { options: ["paratroops", "heavy-armor", "narc", "tag", "ecm"], narc: 2 }))).toBe(5_140_000);
    // Anti-'Mech training first, as the price of the platoon (p. 150): motorized rifle 960,000 x 5 = 4,800,000; + 10,000 for one launcher; x 2 for camo suits = 9,620,000.
    expect(cost(platoon("motorized-rifle", { antiMech: true }, { options: ["narc", "camo"], narc: 1 }))).toBe(9_620_000);
    // prices a field gun at the weapon's price and a ton of its ammunition each (p. 38)
    // Two AC/5 on a motorized rifle platoon: 125,000 for each gun and 4,500 for the ton of its ammunition (p. 151): 2 x 129,500 = 259,000.
    expect(cost(platoon("motorized-rifle", { fieldGun: { weapon: "ac-5-is", count: 2 } }, { options: ["field-gun"] }))).toBe(960_000 + 259_000);
  });
  it("prices submersible battle armor at twice the suit's price (p. 42)", () => {
    const kage = { ...newListedBattleArmor(MR, U.suits!.entries.find((s) => s.id === "standard-is")!, U.suits!.entries.find((s) => s.id === "standard-is")!.options[0]), rulesLevel: "experimental" as const };
    const plain = listedSuitCost(kage, U, MASTER_RULES_REVISED_COST).total;
    const wet = listedSuitCost({ ...kage, listed: { ...kage.listed!, options: ["submersible"] } }, U, MASTER_RULES_REVISED_COST).total;
    expect([plain, wet]).toEqual([2_400_000, 4_800_000]);
  });
});

describe("special equipment: who may have it (pp. 38-42)", () => {
  const options = (id: string, ...ids: string[]) => errors(platoon(id, {}, { options: ids }));
  it("offers each option only to the types the page names (and 4 more checks, each labelled in the body)", () => {
    // offers each option only to the types the page names
    {
      const foot = optionsOffered(U, MASTER_RULES_REVISED, "experimental", "foot").map((o) => o.id);
      const motorized = optionsOffered(U, MASTER_RULES_REVISED, "experimental", "motorized").map((o) => o.id);
      const jump = optionsOffered(U, MASTER_RULES_REVISED, "experimental", "jump").map((o) => o.id);
      const suit = optionsOffered(U, MASTER_RULES_REVISED, "experimental", "suit").map((o) => o.id);
      expect(foot).toEqual(["ecm", "camo", "heavy-armor", "narc", "tag", "paratroops", "submersible"]);
      expect(motorized).toEqual(["ecm", "camo", "field-gun", "narc", "tag", "paratroops"]);
      expect(jump).toEqual(["ecm", "camo", "narc", "tag", "paratroops"]);
      expect(suit).toEqual(["submersible"]);
    }
    // shows none at Level Two
    expect(optionsOffered(U, MASTER_RULES_REVISED, "standard", "foot")).toEqual([]);
    // finds heavy armor on anything but foot infantry, and with anti-'Mech training, wrong (p. 39: no swarm or leg attacks)
    expect(options("foot-rifle", "heavy-armor")).toEqual([]);
    expect(options("motorized-rifle", "heavy-armor").length).toBe(1);
    expect(options("jump-rifle", "heavy-armor").length).toBe(1);
    expect(errors(platoon("foot-rifle", { antiMech: true }, { options: ["heavy-armor"] })).length).toBe(1);
    // finds TAG on a platoon without lasers wrong, and Narc launchers over the limit: 4 foot or motorized, 3 jump (p. 40)
    expect(options("foot-laser", "tag")).toEqual([]);
    expect(options("foot-rifle", "tag").length).toBe(1);
    expect(errors(platoon("foot-rifle", {}, { options: ["narc"], narc: 4 }))).toEqual([]);
    expect(errors(platoon("foot-rifle", {}, { options: ["narc"], narc: 5 })).length).toBe(1);
    expect(errors(platoon("jump-rifle", {}, { options: ["narc"], narc: 3 }))).toEqual([]);
    expect(errors(platoon("jump-rifle", {}, { options: ["narc"], narc: 4 })).length).toBe(1);
    // finds a field gun on any but a motorized platoon wrong, and more guns than the troopers can crew (p. 38)
    expect(errors(platoon("foot-rifle", { fieldGun: { weapon: "ac-5-is", count: 1 } }, { options: ["field-gun"] })).length).toBeGreaterThan(0);
    // Three AC/5s of 8 tons need 24 of the 28 troopers; four need 32.
    expect(errors(platoon("motorized-rifle", { fieldGun: { weapon: "ac-5-is", count: 3 } }, { options: ["field-gun"] }))).toEqual([]);
    expect(errors(platoon("motorized-rifle", { fieldGun: { weapon: "ac-5-is", count: 4 } }, { options: ["field-gun"] })).length).toBe(1);
  });
  it("finds a rifle cannon wrong as a field gun, and a Gauss rifle right (p. 38: an autocannon or Gauss rifle) (and 2 more checks, each labelled in the body)", () => {
    // finds a rifle cannon wrong as a field gun, and a Gauss rifle right (p. 38: an autocannon or Gauss rifle)
    {
      const towed = (weapon: string) => errors(platoon("motorized-rifle", { fieldGun: { weapon, count: 1 } }, { options: ["field-gun"] })).map((f) => f.message);
      for (const weapon of ["light-rifle-is", "medium-rifle-is", "heavy-rifle-is"]) expect([weapon, towed(weapon)]).toEqual([weapon, [expect.stringContaining("cannot be towed as a field gun")]]);
      expect(towed("gauss-rifle-is")).toEqual([]);
    }
    // needs Level Three for any of it
    {
      const low = errors({ ...platoon("foot-rifle", {}, { options: ["ecm"] }), rulesLevel: "standard" });
      expect(low.length).toBe(1);
      expect(low[0]?.cite).toBe(`${MAXIMUM}, p. 38`);
    }
    // lets battle armor be submersible and nothing else, from Level Three
    {
      const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
      const ba = (opts: string[], level: BaRecord["rulesLevel"] = "experimental"): BaRecord => ({ ...newListedBattleArmor(MR, suit, suit.options[0]), rulesLevel: level, listed: { entry: suit.id, option: suit.options[0]!.id, options: opts } });
      const bad = (record: BaRecord) => checkBa(record, catalog).filter((f) => f.level === "error");
      expect(bad(ba(["submersible"]))).toEqual([]);
      expect(bad(ba(["ecm"])).length).toBe(1);
      expect(bad(ba(["submersible"], "standard")).length).toBe(1);
    }
  });
});

describe("copying out of the edition names what Level Three added", () => {
  it("says the special equipment, the field gun and the engineers have no place in the current rules", () => {
    const record = platoon("motorized-engineers", { antiMech: true });
    const copy = copyInfantryToEdition(record, "total-warfare");
    expect(copy.lacks.map((l) => l.what)).toContain("Combat engineers");
    const equipped = copyInfantryToEdition(platoon("foot-laser", {}, { options: ["tag", "narc", "heavy-armor"], narc: 2 }), "total-warfare");
    expect(equipped.lacks.map((l) => l.what)).toEqual(expect.arrayContaining(["TAG", "Narc launchers", "Heavy armor"]));
    expect(equipped.record.listed).toBeUndefined();
    const lrm = copyInfantryToEdition(platoon("foot-lrm"), "total-warfare");
    expect(lrm.lacks.map((l) => l.what)).toContain("LRM");
    const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
    const wet = copyBattleArmorToEdition({ ...newListedBattleArmor(MR, suit, suit.options[0]), listed: { entry: suit.id, option: suit.options[0]!.id, options: ["submersible"] } }, "total-warfare", catalog);
    expect(wet.lacks.map((l) => l.what)).toContain("Submersible");
  });
});

describe("the records keep what they carry", () => {
  it("round-trips an infantry platoon's options and Narc launchers, and a suit's options (and 2 more checks, each labelled in the body)", () => {
    // round-trips an infantry platoon's options and Narc launchers, and a suit's options
    {
      const record = platoon("foot-laser", {}, { options: ["tag", "narc"], narc: 2 });
      expect(infantryWithDefaults(JSON.parse(JSON.stringify(record)), "x")?.listed).toEqual({ entry: "foot-laser", options: ["tag", "narc"], narc: 2 });
      const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
      const ba = { ...newBaRecord({ weightClass: "light" }, MR), listed: { entry: suit.id, option: "flamer", options: ["submersible"] } };
      expect(baWithDefaults(JSON.parse(JSON.stringify(ba)), "x")?.listed).toEqual({ entry: suit.id, option: "flamer", options: ["submersible"] });
      // A plain record keeps the shape it had.
      expect(infantryWithDefaults(JSON.parse(JSON.stringify(platoon("foot-rifle"))), "x")?.listed).toEqual({ entry: "foot-rifle" });
    }
    // reads a Level Three entry by the same readers
    expect(platoonEntryOf(platoon("jump-lrm"))?.id).toBe("jump-lrm");
    expect(suitEntryOf(newListedBattleArmor(MR, U.suits!.entries[0]!, undefined))?.suit.id).toBe("elemental");
    // changes nothing for a current edition: a record there with the same fields is read as it was
    {
      const record = { ...newInfantryRecord({ editionId: "total-warfare" }), listed: { entry: "foot-lrm", options: ["ecm"] } } as InfantryRecord;
      expect(platoonEntryOf(record)).toBeUndefined();
    }
  });
});

describe("the pages a platoon's or suit's price comes from (T41 of review 9)", () => {
  const cite = (record: InfantryRecord) => {
    const found = listedInfantryCost(record, U, MASTER_RULES_REVISED_COST, catalog);
    return [found.cite, found.optionCite];
  };
  it("names Maximum Tech p. 88 for a foot or motorized LRM platoon's price and p. 89 for the equipment priced beside it, and p. 89 alone for a jump platoon with none (and 1 more checks, each labelled in the body)", () => {
    // names Maximum Tech p. 88 for a foot or motorized LRM platoon's price and p. 89 for the equipment priced beside it, and p. 89 alone for a jump platoon with none
    expect(cite(platoon("foot-lrm"))).toEqual([{ book: MAXIMUM, page: 88 }, undefined]);
    expect(cite(platoon("foot-lrm", {}, { options: ["ecm"] }))).toEqual([{ book: MAXIMUM, page: 88 }, { book: MAXIMUM, page: 89 }]);
    expect(cite(platoon("motorized-engineers"))).toEqual([{ book: MAXIMUM, page: 88 }, undefined]);
    expect(cite(platoon("jump-lrm"))).toEqual([{ book: MAXIMUM, page: 89 }, undefined]);
    expect(cite(platoon("jump-lrm", {}, { options: ["camo"] }))).toEqual([{ book: MAXIMUM, page: 89 }, { book: MAXIMUM, page: 89 }]);
    // keeps a Master Rules platoon's price on that book's page and puts the equipment on Maximum Tech's
    {
      expect(cite(platoon("foot-rifle", {}, { options: ["ecm"] }))).toEqual([{ book: expect.stringContaining("Master Rules"), page: 150 }, { book: MAXIMUM, page: 89 }]);
      const suit = U.suits!.entries.find((s) => s.id === "standard-is")!;
      const squad = { ...newListedBattleArmor(MR, suit, suit.options[0]), rulesLevel: "experimental" as const, listed: { entry: suit.id, option: suit.options[0]!.id, options: ["submersible"] } };
      const found = listedSuitCost(squad, U, MASTER_RULES_REVISED_COST);
      expect([found.cite.page, found.optionCite]).toEqual([150, { book: MAXIMUM, page: 89 }]);
    }
  });
});

describe("a squad's share is the platoon's figure over the squads the book's platoon has (p. 93, review 9 T9)", () => {
  const share = (id: string, techBase: "inner-sphere" | "clan" = "inner-sphere") => {
    const record = { ...newListedInfantry(MR, entry(id), techBase, false), rulesLevel: "experimental" as const, listed: { entry: id } };
    return listedInfantryBv1(record, U).perSquad;
  };
  it("divides a jump LRM platoon (87) by its 3 squads of 7, not by TechManual's 4: 29 (and 2 more checks, each labelled in the body)", () => {
    // divides a jump LRM platoon (87) by its 3 squads of 7, not by TechManual's 4: 29
    expect(share("jump-lrm")).toEqual({ squads: 3, bv: 29 });
    // divides a foot (56) or motorized (75) one by 4: 14 and 19
    expect([share("foot-lrm")?.bv, share("motorized-lrm")?.bv]).toEqual([14, 19]);
    // holds the squad count on the entry, a Clan platoon's of 25 as 5 squads of 5 (our reading of p. 61, which prints the troopers and no squads)
    expect([entry("jump-lrm").squads, entry("foot-lrm").squads]).toEqual([{ "inner-sphere": 3, clan: 5 }, { "inner-sphere": 4, clan: 5 }]);
  });
});

describe("a field gun in the anti-'Mech trained column (p. 93: a dash; unsettled point 2 of review 9)", () => {
  // Our reading of p. 93: the Level 3 Infantry Battle Values Table prints a dash for field guns in the anti-'Mech trained column, where the other equipment prints +1, so a platoon trained against 'Mechs adds nothing for its field guns.
  // The book bars nothing there (p. 38), so the check is silent and the figure says so.
  const guns = (antiMech: boolean) => listedInfantryBv1({ ...platoon("motorized-rifle", { antiMech, fieldGun: { weapon: "ac-5-is", count: 2 } }, { options: ["field-gun"] }) }, U);
  it("adds the guns' weapon figures to an ordinary platoon and nothing to a platoon trained against 'Mechs, and says why", () => {
    const plain = listedInfantryBv1(platoon("motorized-rifle", { antiMech: false }), U);
    expect((guns(false).bv ?? 0) - (plain.bv ?? 0)).toBeGreaterThan(0);
    const trained = guns(true);
    const trainedPlain = listedInfantryBv1(platoon("motorized-rifle", { antiMech: true }), U);
    expect(trained.bv).toBe(trainedPlain.bv);
    expect(trained.notes.join(" ")).toContain("p. 93");
  });
});
