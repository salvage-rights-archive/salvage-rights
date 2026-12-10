// The Master Rules, Revised infantry and battle armor entries, against the figures of audit D and audit C (pp. 61-73, 150, 155, 158).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { BV1_UNITS } from "./bv1";
import { MASTER_RULES_REVISED_COST } from "./cost-master-rules";
import { MASTER_RULES_REVISED_UNITS as U } from "./master-rules-units";
import { listedUnits, rowListed, rulesetOf } from "./rulesets";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const platoon = (id: string) => U.platoons.entries.find((e) => e.id === id)!;
const suit = (id: string) => U.suits!.entries.find((e) => e.id === id)!;

describe("the fifteen platoon types (p. 61)", () => {
  it("are three motives by five weapons, with the printed MP and troopers", () => {
    expect(U.platoons.entries).toHaveLength(15);
    expect(U.platoons.entries.filter((e) => e.motive === "foot").every((e) => e.mp.ground === 1 && e.mp.jump === undefined && e.troopers["inner-sphere"] === 28 && e.troopers.clan === 25)).toBe(true);
    expect(platoon("motorized-rifle").mp).toEqual({ ground: 3 });
    expect(platoon("motorized-laser").mp).toEqual({ ground: 2 });
    expect(platoon("jump-machine-gun").mp).toEqual({ ground: 1, jump: 3 });
    expect(platoon("jump-srm").mp).toEqual({ ground: 1, jump: 2 });
    expect(platoon("jump-rifle").troopers).toEqual({ "inner-sphere": 21, clan: 25 });
  });
  it("print the damage bands and range rows of p. 62", () => {
    expect(U.platoons.damage.rifle).toEqual([4, 8, 12, 16, 20, 24, 28]);
    expect(U.platoons.damage["mg-flamer"]).toEqual([4, 7, 10, 13, 16, 19, 22, 25, 27, 28]);
    expect(U.platoons.damage["laser-srm"]).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28]);
    expect(U.platoons.range.srm).toEqual([-1, 0, 0, 2, 2, 4, 4]);
    expect(U.platoons.range.rifle).toEqual([-2, 0, 2, null, null, null, null]);
    expect(U.platoons.range.flamer).toEqual([-1, 0, 2, null, null, null, null]);
    expect(U.platoons.range["machine-gun"]).toEqual([-2, 0, 2, 4, null, null, null]);
  });
});

describe("the twenty suits (pp. 61-71)", () => {
  it("are five Clan and fifteen Inner Sphere lines, a Point of five or a squad of four", () => {
    const clan = U.suits!.entries.filter((s) => s.techBase === "clan");
    expect(clan.map((s) => s.id)).toEqual(["elemental", "gnome", "salamander", "sylph", "undine"]);
    expect(U.suits!.entries).toHaveLength(20);
    expect(clan.every((s) => s.troopers === 5)).toBe(true);
    expect(U.suits!.entries.filter((s) => s.techBase === "inner-sphere").every((s) => s.troopers === 4)).toBe(true);
  });
  it("carry the printed armor, motion and flags", () => {
    expect([suit("elemental").armor, suit("kanazuchi").armor, suit("sylph").armor]).toEqual([10, 15, 5]);
    expect([suit("fenrir").quad, suit("sloth").quad, suit("kage").quad]).toEqual([true, true, undefined]);
    expect([suit("kage").move, suit("fenrir").move, suit("kanazuchi").move]).toEqual([{ jump: 4 }, { ground: 4 }, { ground: 1 }]);
    expect(U.suits!.entries.filter((s) => !s.antiMech).map((s) => s.id)).toEqual(["gnome", "undine", "fenrir", "infiltrator-stealth", "kanazuchi", "sloth"]);
    // The book gives the Sylph's VTOL motion no MP (p. 65), so none is made up; the Infiltrator Mk. II takes the standard row (our reading, tested below).
    expect(suit("sylph").move).toEqual({ ground: 1, mode: "vtol" });
  });
  it("offer Fenrir five weapon sets and the Kanazuchi one", () => {
    expect(suit("fenrir").options).toHaveLength(5);
    expect(suit("kanazuchi").options).toHaveLength(1);
  });
  it("name only catalog rows that the edition lists", () => {
    for (const s of U.suits!.entries) for (const o of s.options) for (const w of o.weapons) if ("row" in w) expect([s.id, w.row, catalog.byId(w.row) !== undefined && rowListed(w.row, rulesetOf(EDITION))]).toEqual([s.id, w.row, true]);
  });
  it("name weapons that the book's tables print the figures of (damage and range of the catalog row under the edition)", () => {
    const row = (id: string) => catalog.rowFor(id, EDITION)!;
    expect([row("small-laser-is").damage, row("flamer-is").damage, row("machine-gun-is").damage, row("er-small-laser-clan").damage, row("micro-pulse-laser-clan").damage]).toEqual(["3", "2", "2", "5", "3"]);
    expect([row("small-laser-is").range, row("medium-pulse-laser-is").range, row("srm-4-is").range, row("er-small-laser-clan").range]).toEqual([[0, 1, 2, 3], [0, 2, 4, 6], [0, 3, 6, 9], [0, 2, 4, 6]]);
  });
});

describe("the suits' notes and weapons, with the page each rule is on", () => {
  const noteOn = (id: string, page: number, words: RegExp) => suit(id).notes.some((n) => n.page === page && words.test(n.text));
  it("word the Sylph's attacker movement modifier as the errata do, on p. 65", () => {
    expect(noteOn("sylph", 65, /jumping/)).toBe(true);
    expect(suit("sylph").notes.some((n) => /standard attacker/.test(n.text))).toBe(false);
    expect(suit("sylph").notes.some((n) => n.page === 66 && /bomb/.test(n.text))).toBe(true);
  });
  it("cite the Infiltrator's lifted four-shot limit to the book's Rules Changes, p. 161", () => {
    expect(noteOn("infiltrator-stealth", 161, /four shots/)).toBe(true);
    expect(suit("infiltrator-stealth").notes.some((n) => n.page === 69 && /four shots/.test(n.text))).toBe(false);
  });
  it("carry the play rules an entry prints: the Kage probe line (p. 70), the Fenrir hits (p. 68), the Sloth tables (p. 71), the Infiltrator grenade (p. 69), the Undine pooled missiles (p. 66)", () => {
    expect(noteOn("kage", 70, /probe/)).toBe(true);
    expect(noteOn("fenrir", 68, /Missiles Table/)).toBe(true);
    expect(noteOn("sloth", 71, /Missiles Table/) && noteOn("sloth", 71, /8 to hit/)).toBe(true);
    expect(noteOn("infiltrator-stealth", 69, /1D6/)).toBe(true);
    expect(noteOn("undine", 66, /added up/)).toBe(true);
  });
  it("give the Infiltrator Mk. II the standard movement row, as our reading of pp. 66 and 69 (the book says only that it is faster and prints no MP)", () => {
    expect(suit("infiltrator-mk-ii").move).toBeUndefined();
    expect(noteOn("infiltrator-mk-ii", 69, /standard row/)).toBe(true);
  });
  it("give the Undine's torpedo the minimum range of the LRM 5 it works as (6, p. 121)", () => {
    const torpedo = suit("undine").options[0]!.weapons.find((w) => "name" in w);
    expect(torpedo).toMatchObject({ minimum: 6, range: ["1-7", "8-14", "15-21"] });
  });
  it("store the salvos or shots each weapon has, for the boxes of the sheet (pp. 63-71)", () => {
    const shots = (id: string, option?: string) => (option === undefined ? suit(id).options[0]! : suit(id).options.find((o) => o.id === option)!).weapons.map((w) => [("row" in w ? w.row : w.name), w.shots, w.count ?? 1]);
    expect(shots("elemental", "flamer")[0]).toEqual(["srm-2-clan", 2, 1]);
    expect(shots("gnome")[1]).toEqual(["Advanced SRM-2 (2 shots)", 2, 1]);
    expect(shots("fenrir", "srm-4")[0]).toEqual(["srm-4-is", 4, 1]);
    expect(shots("purifier", "narc")[0]).toEqual(["Compact Narc launcher (two salvos)", 2, 1]);
    expect(shots("undine")[1]).toEqual(["Torpedo rack (one salvo, as an LRM 5)", 1, 1]);
    expect(shots("kanazuchi")[1]).toEqual(["srm-2-is", 1, 2]);
    expect(shots("standard-is", "srm")[0]).toEqual(["srm-2-is", 2, 1]);
    // A suit with no weapon that runs out has none.
    expect(shots("kage", "flamer")[0]).toEqual(["flamer-is", undefined, 1]);
  });
  it("mark the options that carry a TAG, and no others (Fa Shih, Kage and Purifier)", () => {
    const tagged = U.suits!.entries.flatMap((s) => s.options.filter((o) => o.tag === true).map((o) => `${s.id}:${o.id}`));
    expect(tagged).toEqual(["fa-shih:tag", "kage:tag", "purifier:tag"]);
  });
  it("read the Gray Death Light Scout's weapons from the unarmored infantry table (p. 62) and print no damage of their own", () => {
    const scout = suit("gray-death-light-scout").options.map((o) => [o.id, o.weapons.map((w) => ("infantry" in w ? w.infantry : "no"))]);
    expect(scout).toEqual([["rifle", ["rifle"]], ["flamer", ["flamer"]], ["machine-gun", ["machine-gun"]], ["laser", ["laser"]], ["srm", ["srm"]]]);
    expect(JSON.stringify(suit("gray-death-light-scout"))).not.toContain("Damage Table");
  });
  it("let the Undine make a leg attack in deep water, where it makes no other anti-'Mech attack (p. 66)", () => {
    expect([suit("undine").antiMech, suit("undine").legInWater]).toEqual([false, true]);
    expect(U.suits!.entries.filter((s) => s.legInWater === true).map((s) => s.id)).toEqual(["undine"]);
  });
});

describe("the tables", () => {
  it("print the attack, missile, leg and swarm tables with the rows the sheet leaves out", () => {
    expect(U.suits!.attack).toHaveLength(11);
    expect(U.suits!.attack[5]![2]).toBe(2); // row 7, three troopers
    expect(U.suits!.attack[5]![4]).toBe(3); // row 7, five troopers: 3
    expect(U.suits!.attack[10]).toEqual([1, 2, 3, 4, 5]);
    expect(U.suits!.missiles[9]![4]).toBe(10);
    expect(U.antiMech.leg.platoon[0]).toEqual([22, 4]);
    expect(U.antiMech.leg.platoon.at(-1)).toEqual([1, null]);
    expect(U.antiMech.leg.suit[0]).toEqual([4, 4]);
    expect(U.antiMech.leg.suit.at(-1)).toEqual([1, 12]);
    expect(U.antiMech.swarm.platoon[1]).toEqual([16, 10]);
    expect(U.antiMech.swarm.suit.at(-1)).toEqual([1, 10]);
    expect(U.antiMech.swarm.proneOrImmobile).toBe(-4);
    expect(U.antiMech.swarmHits[10]).toBe("HD");
  });
});

describe("the prices (p. 150)", () => {
  const cost = MASTER_RULES_REVISED_COST.units!;
  it("price the platoons by motive and weapon row, and the suits by id", () => {
    expect(cost.page).toBe(150);
    expect([cost.platoons["foot:rifle"], cost.platoons["foot:mg-flamer"], cost.platoons["motorized:laser"], cost.platoons["jump:srm"]]).toEqual([600_000, 800_000, 1_920_000, 2_800_000]);
    expect(cost.antiMechTimes).toBe(5);
    expect([cost.suits!.elemental, cost.suits!.gnome, cost.suits!.salamander, cost.suits!.sylph, cost.suits!.purifier, cost.suits["gray-death-light-scout"]]).toEqual([3_500_000, 5_250_000, 3_325_000, 3_325_000, 2_400_000, 1_650_000]);
    expect([cost.suits!.cavalier, cost.suits!.raiden, cost.suits["gray-death-standard"]]).toEqual([2_400_000, 2_400_000, 2_400_000]);
    expect(Object.keys(cost.suits).sort()).toEqual(U.suits!.entries.map((s) => s.id).sort());
    expect(Object.keys(cost.platoons)).toHaveLength(12);
  });
});

describe("the Battle Values (p. 155)", () => {
  it("give the platoons their plain and anti-'Mech figures, with the machine gun and flamer apart", () => {
    expect(BV1_UNITS.page).toBe(155);
    expect(BV1_UNITS.scalePage).toBe(156);
    expect(BV1_UNITS.skillColumn).toBe(5);
    expect(BV1_UNITS.platoons["foot-rifle"]).toEqual({ bv: 23, antiMech: 32 });
    expect(BV1_UNITS.platoons["motorized-flamer"]).toEqual({ bv: 35, antiMech: 54 });
    expect(BV1_UNITS.platoons["jump-machine-gun"]).toEqual({ bv: 37, antiMech: 62 });
    expect(BV1_UNITS.platoons["foot-srm"]).toEqual({ bv: 60, antiMech: 60 });
    expect(Object.keys(BV1_UNITS.platoons)).toHaveLength(15);
  });
  it("give a suit its one printed figure, and the Gray Death Light Scout one figure for options that share it", () => {
    expect(BV1_UNITS.suits["elemental:small-laser"]).toEqual({ bv: 279 });
    expect(BV1_UNITS.suits["elemental:flamer"]).toEqual({ bv: 245 });
    expect(BV1_UNITS.suits!.gnome).toEqual({ bv: 360 });
    expect(BV1_UNITS.suits["standard-is:srm"]).toEqual({ bv: 132 });
    expect(BV1_UNITS.suits["fenrir:small-lasers"]).toEqual({ bv: 148 });
    expect(BV1_UNITS.suits["kage:tag"]).toEqual({ bv: 63 });
    expect(BV1_UNITS.suits["gray-death-light-scout:rifle-flamer"]).toEqual({ bv: 63 });
    expect(BV1_UNITS.suits["gray-death-light-scout:laser-srm"]).toEqual({ bv: 74 });
    const scout = suit("gray-death-light-scout").options;
    expect(scout.filter((o) => o.bv === "rifle-flamer").map((o) => o.id)).toEqual(["rifle", "flamer"]);
    for (const id of ["cavalier", "raiden", "gray-death-standard"]) expect(Object.keys(BV1_UNITS.suits).some((k) => k === id || k.startsWith(`${id}:`))).toBe(false);
  });
  it("have a row for every option of every suit that the book values, and no row for an option that does not exist", () => {
    const keys = new Set(Object.keys(BV1_UNITS.suits));
    const used = new Set<string>();
    const unvalued = new Set(["cavalier", "raiden", "gray-death-standard"]);
    for (const s of U.suits!.entries) {
      if (unvalued.has(s.id)) continue;
      for (const o of s.options) {
        const key = s.options.length === 1 ? s.id : `${s.id}:${o.bv ?? o.id}`;
        expect([key, keys.has(key)]).toEqual([key, true]);
        used.add(key);
      }
    }
    expect([...keys].filter((k) => !used.has(k))).toEqual([]);
  });
});

describe("which editions offer entries instead of construction", () => {
  it("is the edition alone", () => {
    expect(listedUnits(rulesetOf(EDITION))).toBe(U);
    for (const id of ["total-warfare", "bcr-tm", "gothic"]) expect(listedUnits(rulesetOf(id))).toBeUndefined();
  });
});
