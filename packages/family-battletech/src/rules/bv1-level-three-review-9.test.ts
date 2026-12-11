// Battle Value 1 of a 'Mech under Master Rules, Revised with Maximum Tech's Level Three rules: what the ninth review found (T2, T15, T18, T23, T24, T28, T29, T30, T38). Figures are read on the page images of Maximum Tech,
// Revised (FanPro 35013): the hot engines p. 58, the improved jump jets p. 81, the Battle Value rules pp. 90-92. Each test says its arithmetic.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED } from "../data/rulesets";
import { atLevelThree, battleValue1, specialAmmoBv } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import type { LocationCode, MechRecord } from "./mech";
import { atLevelThree as atLevel } from "../data/rulesets";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const base = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", mounts: [], ...patch });
const withChassis = (patch: Partial<MechRecord["chassis"]>, record: MechRecord = base()): MechRecord => ({ ...record, chassis: { ...record.chassis, ...patch } });
const bv = (record: MechRecord) => battleValue1(record, catalog, { gunnery: 4, piloting: 5 });
const at = (id: string, location: LocationCode, slot = 0) => mount(`${id}-${location}-${String(slot)}`, id, location, slot);
const jets = (id: string, count: number) => Array.from({ length: count }, (_, i) => at(id, "CT", i));

describe("the heat movement makes, with the hot engines and the improved jump jets (pp. 58, 81, 92)", () => {
  const heat = (record: MechRecord) => bv(record).offensive.movementHeat;
  const xxlRunning = (type: string) => heat(withChassis({ engine: { type, rating: 200 } }));
  const xxlJets = (count: number) => heat(withChassis({ engine: { type: "xxl", rating: 200 } }, base({ mounts: jets("jump-jet-is", count) })));
  const improvedJets = (count: number) => heat(base({ mounts: jets("improved-jump-jet-is", count) }));
  const bothJets = (count: number) => heat(withChassis({ engine: { type: "xxl", rating: 200 } }, base({ mounts: jets("improved-jump-jet-is", count) })));
  eachRow([
    ["is 2 running and a jump's 1 a hex (3 at least) for a standard engine and standard jets", () => [heat(base()), heat(base({ mounts: jets("jump-jet-is", 5) })), heat(base({ mounts: jets("jump-jet-is", 2) }))], [2, 5, 3]],
    // p. 58: an extra-extralight engine, whether Inner Sphere or Clan, large or not.
    ["is 6 running for an xxl engine", () => ["xxl", xxlRunning("xxl")], ["xxl", 6]],
    ["is 6 running for an xxl-clan engine", () => ["xxl-clan", xxlRunning("xxl-clan")], ["xxl-clan", 6]],
    ["is 6 running for a large-xxl engine", () => ["large-xxl", xxlRunning("large-xxl")], ["large-xxl", 6]],
    ["is 6 running for a large-xxl-clan engine", () => ["large-xxl-clan", xxlRunning("large-xxl-clan")], ["large-xxl-clan", 6]],
    ["is only 2 running for an XL engine", () => xxlRunning("xl"), 2],
    ["doubles a jump's heat for an extra-extralight engine, at least 6: 5 jets 10, 2 jets 6 (the running figure is 6)", () => [xxlJets(5), xxlJets(2)], [10, 6]],
    ["halves a jump's heat for improved jump jets, a point for every 2 hexes or part of 2, at least 3: 5 jets 3, 8 jets 4, 12 jets 6 (p. 81)", () => [improvedJets(5), improvedJets(8), improvedJets(12)], [3, 4, 6]],
    ["takes both together as the improved jets' figure doubled, at least 6: 8 improved jets give 4, doubled 8 (our reading of pp. 58 and 81, which do not say how the two meet)", () => [bothJets(8), bothJets(5)], [8, 6]],
  ])("movement heat %s", (_label, actual, expected) => {
    expect(actual()).toEqual(expected);
  });
  it("counts in the heat step: two medium lasers (6 heat) and an XXL engine's running 6 make 12 against 10 sinks, so the heat adjustment applies; they do not with a standard engine (6 + 2 = 8)", () => {
    const armed = (record: MechRecord) => ({ ...record, mounts: [at("medium-laser-is", "RA"), at("medium-laser-is", "LA")] });
    expect(bv(armed(base())).offensive.heatAdjusted).toBeUndefined();
    expect(bv(armed(withChassis({ engine: { type: "xxl", rating: 200 } }))).offensive.heatAdjusted).toBeDefined();
  });
});

describe("hardened armor takes 1 from every running figure, MASC's and the supercharger's included (p. 90)", () => {
  // Walking 5 (rating 250 in 50 tons): running 8, MASC and the supercharger 10. The Target Movement Modifier is +4 at 10 to 17 hexes and +3 at 7 to 9; hardened armor makes 10 into 9 and 8 into 7.
  const walker = (extra: string[], armorType = "standard") => ({ ...withChassis({ engine: { type: "standard", rating: 250 }, armorType }, base()), mounts: extra.map((id, i) => at(id, "LT", i)) });
  eachRow([
    ["MASC's run", "masc-is"],
    ["the supercharger's run, the same way", "supercharger-is"],
  ])("lowers %s: +4 without hardened armor, +3 with it", (_label, id) => {
    expect([bv(walker([id])).defensive.targetModifier, bv(walker([id], "hardened")).defensive.targetModifier]).toEqual([4, 3]);
  });
});

describe("one rule for the level of a 'Mech: Level Three rules apply at Level Three and above, and a lowered 'Mech is valued as Level Two (T15)", () => {
  const armored = (rulesLevel: "standard" | "experimental") => ({ ...base({ rulesLevel }), armor: { ...base().armor, CT: { front: 20, rear: 5 } }, chassis: { ...base().chassis, armorType: "hardened" } });
  it("counts hardened armor 4 a point at Level Three and 2 a point at Level Two (p. 90)", () => {
    const high = bv(armored("experimental")).defensive.armor;
    const low = bv(armored("standard")).defensive.armor;
    expect(high).toBe(low * 2);
  });
  it("takes the engine's internal structure multiplier from Level Three only: an XXL is 0.5 at Level Three, and at Level Two the base system has no rate for it", () => {
    const xxl = (rulesLevel: "standard" | "experimental") => bv(withChassis({ engine: { type: "xxl", rating: 200 } }, base({ rulesLevel })));
    expect(xxl("experimental").unvalued.filter((u) => u.name.includes("engine"))).toEqual([]);
    expect(xxl("standard").unvalued.filter((u) => u.name.includes("engine")).length).toBe(1);
  });
  it("applies special ammunition by the same rule: an armor-piercing ton counts 6 times at Level Three and as the base tables value it at Level Two", () => {
    const loaded = (rulesLevel: "standard" | "experimental") => bv(base({ rulesLevel, mounts: [at("ac-10-is", "RT"), at("ammo-armor-piercing-is", "LT")] })).offensive.ammunition;
    expect(loaded("experimental")).toBe(15 * 6);
    expect(loaded("standard")).not.toBe(15 * 6);
  });
  it("reads the level from the ruleset: Level Three is the level of Maximum Tech's list, and is not read through a stand-in part", () => {
    expect(["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"].map((level) => atLevelThree({ editionId: MR, rulesLevel: level as MechRecord["rulesLevel"] }))).toEqual([false, true, true, true, true]);
    // A current edition reaches the older book's three dropped options at Licensed non-canon (plan 1998, task 8); Gothic has no such walk.
    expect([atLevelThree({ editionId: MR }), atLevelThree({ editionId: "total-warfare", rulesLevel: "experimental" }), atLevelThree({ editionId: "total-warfare", rulesLevel: "licensed-noncanon" }), atLevelThree({ editionId: "gothic", rulesLevel: "unlimited" })]).toEqual([false, false, true, false]);
    expect(atLevel(MASTER_RULES_REVISED, "experimental")).toBe(true);
    expect(atLevel(MASTER_RULES_REVISED, "standard")).toBe(false);
  });
});

describe("a round for a light autocannon is valued as one for a standard one (p. 76)", () => {
  it("counts armor-piercing rounds in a light AC/5 at 6 times its ammunition figure: 6 x 5 = 30 a ton", () => {
    expect(specialAmmoBv({ id: "ammo-armor-piercing-is" }, ["light-ac-5-is"], false)).toBe(30);
    expect(specialAmmoBv({ id: "ammo-armor-piercing-is" }, ["ac-10-is"], false)).toBe(90);
  });
  it("does not feed an Ultra autocannon, which p. 76 does not name", () => {
    expect(typeof specialAmmoBv({ id: "ammo-armor-piercing-is" }, ["ultra-ac-5-is"], false)).toBe("string");
  });
});

describe("engines the book gives no multiplier are the standard 1.5, not a gap in the figure (pp. 90-91)", () => {
  it("values a compact, a low-tech internal combustion and a large internal combustion 'Mech completely", () => {
    for (const type of ["compact", "ice-low-tech", "large-ice"]) {
      const result = bv(withChassis({ engine: { type, rating: type === "large-ice" ? 405 : 200 } }));
      expect([type, result.unvalued.filter((u) => u.name.includes("engine")), result.defensive.structure]).toEqual([type, [], expect.any(Number)]);
    }
    const standard = bv(base()).defensive.structure;
    expect(bv(withChassis({ engine: { type: "compact", rating: 200 } })).defensive.structure).toBe(standard);
  });
});

describe("what the figure says of an item with no Battle Value of its own (p. 90 and the page of its rule)", () => {
  const said = (id: string, location: LocationCode = "RT") => bv(base({ mounts: [at(id, location)] })).zeroByRule.map((z) => z.why).join(" | ");
  it("says an item with no rule has no significant effect (p. 90)", () => {
    expect(said("long-range-targeting-is", "HD")).toContain("no significant effect");
    expect(said("long-range-targeting-is", "HD")).toContain("p. 90");
  });
  it("says where an item with a rule is counted, and the page: the supercharger in the defensive and speed figures (p. 91), CASE II in the defensive (p. 92), the coolant pod in the heat (p. 92), variable-range targeting in the weapons (p. 91)", () => {
    expect(said("supercharger-is")).toMatch(/counted in the defensive and speed figures.*p\. 91/);
    expect(said("case-ii-is")).toMatch(/counted in the defensive figure.*p\. 92/);
    expect(said("coolant-pod-is")).toMatch(/counted in the heat figure.*p\. 92/);
    expect(said("variable-range-targeting-is", "HD")).toMatch(/counted in the weapon figure.*p\. 91/);
    expect(said("variable-range-targeting-is", "HD")).not.toContain("no significant effect");
  });
});

describe("variable-range targeting and enhanced imaging add to the weapons a targeting computer would (pp. 91; our reading of 'in the same way as a targeting computer')", () => {
  // The two shares are "in the same way as a targeting computer", which adds a fifth of its linked lasers, PPCs, Gauss rifles and autocannon only; a unit with both enhanced imaging and a computer has a total +25 percent
  // (5 and 20), on those same weapons. So the missiles of a 'Mech with variable-range targeting are not raised.
  const armed = (extra: string[]) => base({ mounts: [at("medium-laser-is", "RA"), at("lrm-10-is", "LT"), ...extra.map((id, i) => at(id, "HD", i))] });
  it("raises a laser by 10 percent and leaves an LRM launcher alone", () => {
    const plain = bv(armed([])).offensive.baseWeaponRating ?? 0;
    const ranged = bv(armed(["variable-range-targeting-is"])).offensive.baseWeaponRating ?? 0;
    const laser = bv(base({ mounts: [at("medium-laser-is", "RA")] })).offensive.baseWeaponRating ?? 0;
    expect(ranged - plain).toBeCloseTo(laser * 0.1, 5);
  });
});

describe("a Semi-Guided round counts 6 only with a TAG-equipped unit on the side, and the other figure is shown (p. 91, T29)", () => {
  const loaded = (extra: string[] = []) => base({ mounts: [at("lrm-10-is", "RT"), at("ammo-semi-guided-is", "LT"), ...extra.map((id, i) => at(id, "LA", i))] });
  it("shows a note with the figure it would be with a TAG, when the unit carries the rounds and no TAG", () => {
    const plain = bv(loaded());
    const withTag = bv(loaded(["tag-is"]));
    const note = plain.zeroByRule.find((z) => z.name.toLowerCase().includes("semi-guided"));
    expect(note?.why).toContain("p. 91");
    expect(note?.why).toContain(String(withTag.total));
    expect(withTag.zeroByRule.filter((z) => z.name.toLowerCase().includes("semi-guided") && z.why.includes("TAG-equipped")).length).toBe(0);
  });
});

describe("the book's unit tables print Level Two figures, and a Level Three figure says so (p. 6, T17)", () => {
  const hardened = (rulesLevel: "standard" | "experimental") => withChassis({ armorType: "hardened" }, base({ rulesLevel }));
  it("names the Level Two figure, the page of Maximum Tech's level text and the page of the rule that moves the figure, when a Level Three rule changes it", () => {
    const high = bv(hardened("experimental"));
    const low = bv(hardened("standard"));
    expect(high.total).not.toBe(low.total);
    expect(high.levelThreeNote).toContain(`At Level Two this unit is ${low.total.toLocaleString("en-US")}`);
    expect(high.levelThreeNote).toContain("Maximum Tech, Revised, p. 6");
    expect(high.levelThreeNote).toContain("p. 90");
  });
  it("says nothing at Level Two, or when no Level Three rule moves the figure", () => {
    expect(bv(hardened("standard")).levelThreeNote).toBeUndefined();
    expect(bv(base()).levelThreeNote).toBeUndefined();
    // A Level Three item with no rule of its own leaves the figure where Level Two has it.
    expect(bv(base({ mounts: [at("long-range-targeting-is", "HD")] })).levelThreeNote).toBeUndefined();
  });
});

describe("inferno fuel and Artemis V rounds count as the standard round does (pp. 90-91; review 9 T4 leftovers)", () => {
  // The Level Three table of special ammunition (p. 91) has no row for either, and a rule not addressed has no significant impact on BV (p. 90): each is worth the ammunition BV of the standard round of its weapon.
  const unvalued = (result: ReturnType<typeof bv>) => result.unvalued.map((u) => u.name);
  eachRow([
    ["the heavy flamer's inferno fuel as the standard fuel, 3 a ton (p. 90)", "heavy-flamer-is", "ammo-heavy-flamer-is", "ammo-inferno-fuel-heavy-flamer-is"],
    ["the vehicle flamer's inferno fuel as its standard fuel", "vehicle-flamer-is", "ammo-vehicle-flamer-is", "ammo-inferno-fuel-vehicle-flamer-is"],
  ])("values a ton of %s, and leaves nothing unvalued", (_label, flamer, standardFuel, infernoFuel) => {
    const standard = bv(base({ mounts: [at(flamer, "RA"), at(standardFuel, "RT")] }));
    const inferno = bv(base({ mounts: [at(flamer, "RA"), at(infernoFuel, "RT")] }));
    expect(unvalued(inferno)).toEqual([]);
    expect(inferno.total).toBe(standard.total);
  });
  it("values the Artemis V's round as the ammunition of the launcher it feeds, as the Artemis-capable round is (note B, pp. 157-158), and the Artemis V adds its 30 percent to the launcher only", () => {
    const mounts = (round: string) => [at("lrm-10-clan", "RA"), at("artemis-v-clan", "RA", 3), at(round, "RT")];
    const plain = bv(base({ techBase: "clan", mounts: [at("lrm-10-clan", "RA"), at("artemis-v-clan", "RA", 3), at("ammo-lrm-10-clan", "RT")] }));
    const capable = bv(base({ techBase: "clan", mounts: mounts("ammo-artemis-v-capable-clan") }));
    expect(unvalued(capable)).toEqual([]);
    expect(unvalued(plain)).toEqual([]);
    expect(unvalued(capable).some((name) => /ammo/.test(name))).toBe(false);
    expect(capable.total).toBe(plain.total);
  });
});
