// An edition declared as the differences from another (plan 1998, task 1), run on fixture diffs over the real Master Rules, Revised data.
import { describe, expect, it } from "vitest";
import { deriveList, deriveRules, deriveRuleset, mapPage, repeatsBase } from "./edition-diff";
import type { EditionDiff, PageMap } from "./edition-diff";
import { LEGACY_EDITIONS, deriveEdition } from "./editions";
import { MASTER_RULES_REVISED } from "./rulesets";
import { THIRD_EDITION } from "./third-edition";

describe("a diff derived from the wrong base", () => {
  it("is refused, for the ruleset and for the edition, so the two registries cannot disagree on an edition's base", () => {
    // The Third Edition is declared against the Rules of Warfare; Master Rules, Revised is not its base.
    const wrong = "third-edition is declared against rules-of-warfare, not master-rules-revised";
    expect(() => deriveRuleset(MASTER_RULES_REVISED, THIRD_EDITION)).toThrow(wrong);
    const revised = LEGACY_EDITIONS.find((edition) => edition.id === "master-rules-revised");
    expect(revised?.id).toBe("master-rules-revised");
    if (revised !== undefined) expect(() => deriveEdition(revised, THIRD_EDITION)).toThrow(wrong);
  });
});
import { MASTER_RULES_REVISED_RULES } from "./master-rules";
import type { EditionRules } from "./master-rules";

const BASE_BOOK = MASTER_RULES_REVISED_RULES.book;
const BOOK = "Fixture Book";
/** Every page of the base book 1 to 200, shifted by 7000 unless `except` takes it out. */
const shifted = (except: readonly number[] = []): PageMap["map"] => Object.fromEntries(Array.from({ length: 200 }, (_, i) => i + 1).filter((p) => !except.includes(p)).map((p) => [p, p + 7000]));
const identity = (): PageMap["map"] => Object.fromEntries(Array.from({ length: 200 }, (_, i) => [i + 1, i + 1]));
const NO_SUBTREE_OF_ANOTHER_BOOK = ["levelThree", "cost.levelThree", "vehicle.levelThree", "units.levelThree"] as const;
const diff = (over: Partial<EditionDiff> = {}): EditionDiff => ({ edition: "fixture", base: "master-rules-revised", name: "Fixture", book: BOOK, printing: "none", pages: { map: shifted() }, ...over });
const equipment = () => MASTER_RULES_REVISED.equipment ?? new Map();

describe("an edition declared against another", () => {
  describe("mapPage", () => {
    it("reads the path, then the key, then the map; an edition with no map keeps the page", () => {
      const pages: PageMap = { map: { 10: 20 }, byKey: { k: 30 }, byPath: { "a.b": 40 } };
      expect([mapPage(pages, 10), mapPage(pages, 10, { key: "k" }), mapPage(pages, 10, { key: "k", path: "a.b" }), mapPage(pages, 11)]).toEqual([20, 30, 40, undefined]);
      expect(mapPage(undefined, 12)).toBe(12);
      expect(mapPage({ map: { 12: "absent" } }, 12)).toBe("absent");
    });
  });

  describe("deriveList", () => {
    const derive = (list: Parameters<typeof deriveList>[1], over: Partial<EditionDiff> = {}) => deriveList(equipment(), list, diff(over), BASE_BOOK, "standard");

    it("minus removes a key, and every other key takes its mapped page", () => {
      const out = derive({ minus: ["heavy-gauss-rifle-is"] });
      expect(out.has("heavy-gauss-rifle-is")).toBe(false);
      expect(out.get("er-large-laser-is")).toEqual({ level: "standard", book: BOOK, page: 7121 });
    });
    it("carries only the base book's own listings, never another book's", () => {
      const out = derive(undefined);
      expect(out.has("x-pulse-laser-large-is")).toBe(false); // Maximum Tech p. 85
      expect(out.has("jump-pack-is")).toBe(false); // named for the catalog row's book (TO:AUE p. 217)
      expect(out.has("er-large-laser-is")).toBe(true);
      expect([...out.values()].every((by) => by.book === BOOK)).toBe(true);
    });
    it("plus adds a key at the ordinary level with the page given", () => {
      expect(derive({ plus: [["fixture-row", 9]] }).get("fixture-row")).toEqual({ level: "standard", book: BOOK, page: 9 });
    });
    it("only keeps the listed keys", () => {
      expect(derive({ only: ["ac-20-is"] }).size).toBe(1);
    });
    it("only and minus together throw, naming both", () => {
      expect(() => derive({ only: ["ac-20-is"], minus: ["ac-10-is"] })).toThrow(/only.*minus/);
    });
    it("a key named by minus or only that the base does not list throws", () => {
      expect(() => derive({ minus: ["no-such-row-is"] })).toThrow(/no-such-row-is/);
      expect(() => derive({ only: ["no-such-row-is"] })).toThrow(/no-such-row-is/);
    });
    it("byKey overrides the map for that key alone", () => {
      const pages: PageMap = { map: { ...shifted(), 122: 116 }, byKey: { "srm-6-is": 115 } };
      const out = derive(undefined, { pages });
      expect([out.get("srm-6-is")?.page, out.get("arrow-iv-is")?.page]).toEqual([115, 116]);
    });
    it("an absent page leaves the key out, and a page with no entry throws, naming the key", () => {
      expect(derive(undefined, { pages: { map: { ...shifted(), 122: "absent" } } }).has("srm-6-is")).toBe(false);
      expect(() => derive(undefined, { pages: { map: shifted([122]) } })).toThrow(/srm-2-is|ac-5-is|sniper|p.*122/);
    });
    it("keeps the level of each key", () => {
      const experimental = new Map([["x", { level: "experimental" as const, book: BASE_BOOK, page: 5 }]]);
      expect(deriveList(experimental, undefined, diff(), BASE_BOOK, "standard").get("x")).toEqual({ level: "experimental", book: BOOK, page: 7005 });
    });
  });

  describe("deriveRules", () => {
    const stripped = (rules: EditionRules): Record<string, unknown> => {
      const copy = structuredClone(rules) as unknown as Record<string, Record<string, unknown>>;
      delete copy.levelThree;
      delete copy.cost?.levelThree;
      delete copy.vehicle?.levelThree;
      delete copy.units?.levelThree;
      return copy;
    };

    it("an identity map with the other book's subtrees dropped gives the base back", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ pages: { map: identity() }, drop: NO_SUBTREE_OF_ANOTHER_BOOK }));
      expect(out).toEqual({ ...stripped(MASTER_RULES_REVISED_RULES), book: BOOK, name: "Fixture" });
    });
    it("every page is mapped, and the base is not changed", () => {
      const before = structuredClone(MASTER_RULES_REVISED_RULES);
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK }));
      expect(MASTER_RULES_REVISED_RULES).toEqual(before);
      expect(out.constructionPage).toBe(7115);
      expect(out.underweight.page).toBe(7116);
      expect(out.checkPages.weight).toBe(7116);
      expect(out.bladePages.hatchet).toBe(7138);
      expect(out.cost.tables).toEqual({ mech: 7149, vehicle: 7150, protomech: 7150, infantry: 7150 });
      expect(out.cost.pricePage).toBe(7151);
      expect(out.vehicle?.heavyGauss?.page).toBe(7138);
      expect(out.units?.suits!.entries[0]?.pages.every((p) => p > 7000)).toBe(true);
      expect(out.protomech?.pages.chassis).toBe(7124);
    });
    it("a page with no entry throws and names its path", () => {
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ pages: { map: shifted([116]) }, drop: NO_SUBTREE_OF_ANOTHER_BOOK }))).toThrow(/underweight\.page|checkPages\.weight/);
    });
    it("drop removes subtrees, and one that resolves to nothing throws", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: [...NO_SUBTREE_OF_ANOTHER_BOOK, "protomech"] }));
      expect([out.levelThree, out.cost.levelThree, out.vehicle?.levelThree, out.protomech]).toEqual([undefined, undefined, undefined, undefined]);
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: ["nothing.here"] }))).toThrow(/nothing\.here/);
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: [...NO_SUBTREE_OF_ANOTHER_BOOK, "cost.tables.protomech", "cost.tables.protomech"] }))).toThrow(/cost\.tables\.protomech/);
    });
    it("a remaining subtree of another book throws, naming it", () => {
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: ["cost.levelThree", "vehicle.levelThree", "units.levelThree"] }))).toThrow(/levelThree.*Maximum Tech/);
    });
    it("absent removes the key or the array item, and a number sets the page", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, pages: { map: shifted(), byPath: { "checkPages.slots-stealth": "absent", "munitionFills.2": "absent", "bladePages.sword": 5133 } } }));
      expect(Object.hasOwn(out.checkPages, "slots-stealth")).toBe(false);
      expect(out.munitionFills).toHaveLength(3);
      expect(out.munitionFills.some((fill) => fill.fills.includes("improved-narc-launcher"))).toBe(false);
      expect(out.bladePages.sword).toBe(5133);
    });
    it("absent removes several array items by their base indexes", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, pages: { map: shifted(), byPath: { "munitionFills.0": "absent", "munitionFills.2": "absent" } } }));
      expect(out.munitionFills.map((fill) => fill.ammo[0])).toEqual(["ammo-narc-explosive", "ammo-thunder-fascam-artillery"]);
    });
    it("sets a byPath on a rule field the patch itself adds: the patch is merged before the paths are applied (plan fourth-edition, task 2)", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, rules: { tonnage: { min: 10, max: 100, step: 5, page: 116 } }, pages: { map: shifted(), byPath: { "tonnage.page": 40 } } }));
      // The field the base has no `tonnage` for is the patch's; its page is the path's, not the base page the patch wrote.
      expect(out.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 40 });
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, pages: { map: shifted(), byPath: { "tonnage.page": 40 } } }))).toThrow(/tonnage\.page/);
    });
    it("a byPath that resolves to nothing throws", () => {
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, pages: { map: shifted(), byPath: { "checkPages.no-such-check": 5 } } }))).toThrow(/checkPages\.no-such-check/);
    });
    it("rules are deep-merged over the base, and an array replaces", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, rules: { armorRounding: "nearest", vehicle: { engines: ["ice", "standard"] }, cost: { unpriced: ["x"] } } }));
      expect(out.vehicle?.engines).toEqual(["ice", "standard"]);
      expect(out.vehicle?.motives).toEqual(MASTER_RULES_REVISED_RULES.vehicle?.motives);
      expect(out.cost.unpriced).toEqual(["x"]);
    });
    it("takes out a fixed entry whose part the edition's list drops (plan 1998, task 12)", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, parts: { minus: ["suit:sylph", "platoon:foot-rifle"] } }));
      const suits = out.units?.suits!.entries.map((entry) => entry.id) ?? [];
      expect(suits).not.toContain("sylph");
      expect(suits).toContain("gnome");
      expect(suits).toHaveLength((MASTER_RULES_REVISED_RULES.units?.suits!.entries.length ?? 0) - 1);
      expect(out.units?.platoons.entries.map((entry) => entry.id)).not.toContain("foot-rifle");
      expect(out.units?.platoons.entries).toHaveLength((MASTER_RULES_REVISED_RULES.units?.platoons.entries.length ?? 0) - 1);
      // A part of the list that is no entry is no entry's business.
      expect(deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, parts: { minus: ["engine:light"] } })).units?.suits!.entries).toHaveLength(MASTER_RULES_REVISED_RULES.units?.suits!.entries.length ?? 0);
    });
    it("merges a unit overlay after the pages are mapped, so its own pages are the edition's", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, unitOverlays: { gnome: { pages: [62], armor: 15 } } }));
      const gnome = out.units?.suits!.entries.find((entry) => entry.id === "gnome");
      expect(gnome?.pages).toEqual([62]);
      expect(gnome?.armor).toBe(15);
      // Every other field of the entry stays as the base has it, and the other entries are untouched.
      expect([gnome?.name, gnome?.techBase]).toEqual(["Gnome", "clan"]);
      expect(out.units?.suits!.entries.find((entry) => entry.id === "salamander")?.pages.every((page) => page > 7000)).toBe(true);
    });
    it("an overlay for an entry the edition has none of throws, naming it", () => {
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, unitOverlays: { "no-such-suit": { armor: 1 } } }))).toThrow(/no-such-suit/);
      // An entry this edition's own list drops is one it has none of either.
      expect(() => deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK, parts: { minus: ["suit:sylph"] }, unitOverlays: { sylph: { armor: 1 } } }))).toThrow(/sylph/);
    });
    it("sets book and name from the diff", () => {
      const out = deriveRules(MASTER_RULES_REVISED_RULES, diff({ drop: NO_SUBTREE_OF_ANOTHER_BOOK }));
      expect([out.book, out.name]).toEqual([BOOK, "Fixture"]);
    });
  });

  describe("repeatsBase", () => {
    it("names the leaf paths whose value equals the base's", () => {
      expect(repeatsBase(MASTER_RULES_REVISED_RULES, { armorRounding: "nearest" })).toEqual(["armorRounding"]);
      expect(repeatsBase(MASTER_RULES_REVISED_RULES, { underweight: { page: 116, level: "error" } })).toEqual(["underweight.page", "underweight.level"]);
    });
    it("names none where the value differs, arrays included", () => {
      expect(repeatsBase(MASTER_RULES_REVISED_RULES, { vehicle: { engines: ["ice", "standard", "xl", "xl-clan"] } })).toEqual([]);
      expect(repeatsBase(MASTER_RULES_REVISED_RULES, { vehicle: { engines: ["ice", "standard", "xl", "xl-clan", "light"] } })).toEqual(["vehicle.engines"]);
      expect(repeatsBase(MASTER_RULES_REVISED_RULES, { underweight: { page: 110 } })).toEqual([]);
    });
  });
});
