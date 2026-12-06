// FASA Maximum Tech (1999) as Level Three of BattleTech Master Rules (1998): the ladder, the 1999 book's own pages, the Inner Sphere
// targeting computer that printing adds, the two autocannon ammunition prices it prints, and the figures of both books kept apart
// (plan 1998, task 13b; maximum-tech-1999-audit.md, whose page map is the 1999 book's own printed pages).
import { beforeAll, describe, expect, it } from "vitest";
import { battleValue1 } from "../rules/bv1";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { ammoPriceOf, priceOf, unitCost } from "../rules/cost";
import { bipedRecord, mount } from "../rules/fixtures";
import type { MechRecord, Mount } from "../rules/mech";
import { repeatsBase } from "./edition-diff";
import { MASTER_RULES_REVISED_RULES } from "./master-rules";
import { MASTER_RULES_1998 as DIFF } from "./master-rules-1998";
import { listedLevel, reachesListed, rowOffered, rulesetOf } from "./rulesets";

const EDITION = "master-rules-1998";
const REVISED = "master-rules-revised";
const BOOK = "BattleTech Master Rules";
const REVISED_BOOK = "BattleTech Master Rules, Revised Edition";
const MAXIMUM = "Maximum Tech";
const MAXIMUM_REVISED = "Maximum Tech, Revised";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const ruleset = () => rulesetOf(EDITION);
const levelThree = () => {
  const found = ruleset().rules?.levelThree;
  if (found === undefined) throw new Error("the 1998 edition has no Level Three");
  return found;
};

/** A 50-ton Inner Sphere 'Mech at Level Three, with the mounts given. */
function three(mounts: Mount[], patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "experimental", tons: 50, mounts: [], ...patch });
  return { ...base, mounts };
}

describe("the 1998 ladder with Maximum Tech (1999)", () => {
  it("offers Level Three, in the 1999 book's words and on its page", () => {
    expect(ruleset().levels).toEqual(["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"]);
    expect(ruleset().levelLabels?.experimental).toBe("Level Three");
    expect(ruleset().levelText?.experimental).toEqual({
      description: "Adds the optional rules and equipment, for play beyond the tournament game.",
      cite: { book: MAXIMUM, page: 6 },
    });
  });

  it("names the 1999 book in the Level Three rules, and repeats no value of Revised's companion", () => {
    expect(levelThree().book).toBe(MAXIMUM);
    // The construction pages the audit found the same in both books (p. 58 engines, p. 62 armored components, p. 79 hand-held weapons).
    expect([levelThree().largeEngines.page, levelThree().options.armored.page, levelThree().options.handHeld.page]).toEqual([58, 62, 79]);
    const base = MASTER_RULES_REVISED_RULES.levelThree;
    if (base === undefined) throw new Error("Revised has no Level Three");
    // The rules are Revised's own, carried; every page, cite and rename aside, the two books' Level Three rules are one text.
    expect(DIFF.levelThree?.rules).toBeUndefined();
    const { book: renamed, ...carried } = levelThree();
    const { book: revised, ...original } = base;
    expect(renamed).toBe(MAXIMUM);
    expect(revised).toBe(MAXIMUM_REVISED);
    expect(carried).toEqual(original);
    // What the declaration does patch (the two prices and the unpriced computer) differs from Revised, or it would be a repeat of the base book.
    const costThree = MASTER_RULES_REVISED_RULES.cost.levelThree;
    if (costThree === undefined) throw new Error("Revised has no Level Three costs");
    expect(DIFF.levelThree?.cost).toBeDefined();
    expect(repeatsBase(costThree, DIFF.levelThree?.cost ?? {})).toEqual([]);
    const vehicleThree = MASTER_RULES_REVISED_RULES.vehicle?.levelThree;
    if (vehicleThree === undefined) throw new Error("Revised has no Level Three vehicle rules");
    expect(repeatsBase(vehicleThree, DIFF.levelThree?.vehicle ?? {})).toEqual([]);
  });

  it("carries the 1999 book's Level Three rows, each at Level Three and cited to it", () => {
    const equipment = ruleset().equipment;
    if (equipment === undefined) throw new Error("the 1998 edition keeps no list");
    expect(listedLevel("equipment", "x-pulse-laser-large-is", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 85 });
    expect(listedLevel("equipment", "streak-lrm-10-clan", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 86 });
    expect(listedLevel("equipment", "improved-jump-jet-is", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 81 });
    // Its Level Two rows are still the 1998 book's own, and no row of the Revised companion is left naming it.
    expect(listedLevel("equipment", "medium-laser-is", ruleset())).toEqual({ level: "standard", book: BOOK, page: 115 });
    expect([...equipment.values()].filter((row) => row.book === MAXIMUM_REVISED)).toEqual([]);
  });

  it("offers the Inner Sphere targeting computer at Level Three only, on the 1999 book's table page", () => {
    expect(listedLevel("equipment", "targeting-computer-is", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 85 });
    // The edition lists it (it may be offered at all), and only a unit at Level Three reaches it.
    expect(rowOffered({ id: "targeting-computer-is" }, EDITION)).toBe(true);
    expect(reachesListed("equipment", "targeting-computer-is", ruleset(), "standard")).toBe(false);
    expect(reachesListed("equipment", "targeting-computer-is", ruleset(), "experimental")).toBe(true);
    // The Clan computer is the 1998 book's own Level Two row (p. 117).
    expect(listedLevel("equipment", "targeting-computer-clan", ruleset())).toEqual({ level: "standard", book: BOOK, page: 117 });
  });
});

describe("the Inner Sphere targeting computer (Maximum Tech 1999 pp. 84-85, 90)", () => {
  it("weighs a ton for each four tons of linked direct-fire weapons or part of four, and takes the slots of its tonnage", () => {
    const record = three([mount("ml1", "medium-laser-is", "LA", 0), mount("ml2", "medium-laser-is", "RA", 1), mount("tc", "targeting-computer-is", "RT", 2)]);
    const computer = record.mounts[2];
    if (computer === undefined) throw new Error("no computer");
    // Two tons of medium lasers: a quarter of two, rounded up, is one ton, and one slot.
    expect(catalog.factsOf(computer, record)).toMatchObject({ tons: 1, slots: 1 });
    const heavier = three([
      mount("ppc", "ppc-is", "RT", 0), mount("ac", "ac-20-is", "LT", 1), mount("tc", "targeting-computer-is", "CT", 2),
    ]);
    const second = heavier.mounts[2];
    if (second === undefined) throw new Error("no computer");
    // 7 + 14 = 21 tons of direct-fire weapons: a quarter of it, rounded up, is 6.
    expect(catalog.factsOf(second, heavier)?.tons).toBe(6);
  });

  it("adds 20 percent of the linked weapons' Battle Value, and no ammunition", () => {
    const without = battleValue1(three([mount("ml1", "medium-laser-is", "LA", 0), mount("ml2", "medium-laser-is", "RA", 1)]), catalog);
    const withComputer = battleValue1(
      three([mount("ml1", "medium-laser-is", "LA", 0), mount("ml2", "medium-laser-is", "RA", 1), mount("tc", "targeting-computer-is", "RT", 2)]),
      catalog,
    );
    expect(without.offensive.targetingComputer).toBe(0);
    expect(withComputer.offensive.targetingComputer).toBeCloseTo(0.2 * (46 + 46), 6);
    expect(withComputer.levelThreeNote).toBeUndefined(); // a Level Two figure equals it: nothing of the Level Three rules changed it
  });

  it("is unpriced on the 1999 price list, and the cost says so on that page", () => {
    const row = catalog.rowFor("targeting-computer-is", EDITION);
    if (row === undefined) throw new Error("no catalog row");
    expect(priceOf(row, EDITION)).toBeUndefined();
    const cost = unitCost(three([mount("ml", "medium-laser-is", "LA", 0), mount("tc", "targeting-computer-is", "RT", 1)]), catalog);
    const line = cost.unpriced.find((entry) => entry.id === "targeting-computer-is");
    expect(line?.why).toMatch(/prints no price for it \(Maximum Tech, p\. 87\)/);
  });
});

describe("the autocannon rounds the 1999 price list prints (p. 87)", () => {
  it("prices armor-piercing rounds at four times the standard ton and flechette at one and a half, under 1998", () => {
    const ap = catalog.rowFor("ammo-armor-piercing-is", EDITION);
    const fl = catalog.rowFor("ammo-flechette-is", EDITION);
    if (ap === undefined || fl === undefined) throw new Error("no ammunition row");
    expect(listedLevel("equipment", "ammo-armor-piercing-is", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 76 });
    expect(listedLevel("equipment", "ammo-flechette-is", ruleset())).toEqual({ level: "experimental", book: MAXIMUM, page: 77 });
    expect(ammoPriceOf(ap, EDITION)).toEqual({ price: { times: 4 }, cite: { book: MAXIMUM, page: 87 }, checked: "page" });
    expect(ammoPriceOf(fl, EDITION)).toEqual({ price: { times: 1.5 }, cite: { book: MAXIMUM, page: 87 }, checked: "page" });
  });

  it("leaves Revised's own multipliers and price page as they were", () => {
    const ap = catalog.rowFor("ammo-armor-piercing-is", REVISED);
    if (ap === undefined) throw new Error("no ammunition row");
    expect(ammoPriceOf(ap, REVISED)).toEqual({ price: { times: 4 }, cite: { book: REVISED_BOOK, page: 151 }, checked: "page" });
  });
});
