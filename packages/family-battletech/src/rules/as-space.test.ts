import { describe, expect, it } from "vitest";
import { AS_AUGMENTATIONS, AS_COMPANION_OPTIONS, AS_QUIRKS } from "../data/as-companion";
import { AS_CALCULATORS, calculatorsFor } from "./as-battlefield";
import { defaults, sum, type CalcValues } from "./as-calc";
import { QUIRK_ROLLS, quirkTerms } from "./as-quirks";
import { dockingTerms, engagementControl, highSpeedDamage, jumpTerms, orbitPoints, sectorsPerTurn } from "./as-space";

const run = (id: string, answers: CalcValues = {}): string => {
  const calc = AS_CALCULATORS.find((c) => c.id === id);
  if (!calc) throw new Error(id);
  return calc.run({ ...defaults(calc), ...answers }).join(" ");
};

describe("the Capital Radar Map (Companion pp. 72-76)", () => {
  it("moves one sector, two at a Thrust of 10 after the zone's cut, none without Thrust", () => {
    expect(sectorsPerTurn(10, 0, "inner")).toBe(2);
    expect(sectorsPerTurn(10, 1, "inner")).toBe(1);
    expect(sectorsPerTurn(19, 0, "middle")).toBe(1);
    expect(sectorsPerTurn(20, 0, "middle")).toBe(2);
    expect(sectorsPerTurn(3, 0, "peripheral")).toBe(1);
    expect(sectorsPerTurn(3, 3, "central")).toBe(0);
  });
  it("burns fuel by the zone a fighter ends in, and lets gravity pull", () => {
    expect(run("space-movement", { to: "outer" })).toMatch(/burns 3 fuel .*: 1 left/);
    expect(run("space-movement", { to: "outer", hog: "1" })).toMatch(/burns 5 fuel and runs dry/);
    expect(run("space-movement", { thrust: "1", ground: "1" })).toMatch(/it falls/);
    expect(run("space-movement", { thrust: "2", ground: "1" })).not.toMatch(/falls/);
  });
});

describe("engagement control (Companion pp. 78-80)", () => {
  const side = (roll: number, thrust: number) => ({ skill: 4, thrust, roll, modifier: 0 });
  it("gives the results of the book's own example", () => {
    expect(engagementControl(side(7, 6), side(5, 6))).toEqual({ won: [true, true], totals: [10, 8], picks: 0 });
    expect(engagementControl(side(6, 6), side(11, 6))).toEqual({ won: [true, true], totals: [9, 14], picks: 1 });
    expect(engagementControl(side(3, 4), side(8, 4))).toEqual({ won: [false, true], totals: [4, 10], picks: 1 });
    expect(engagementControl(side(7, 4), side(7, 4))).toEqual({ won: [true, true], totals: [9, 9], picks: null, fixed: "M" });
  });
  it("falls to Long range when both fail, and breaks a tie by the margin", () => {
    expect(engagementControl(side(2, 4), side(3, 8)).fixed).toBe("L");
    expect(engagementControl(side(8, 2), side(7, 4)).picks).toBe(0);
  });
  it("lets only fighters tail, and never a station", () => {
    const rolls = { rollA: "9", rollB: "2" };
    expect(run("space-engagement", rolls)).toMatch(/attacker tails the defender/);
    expect(run("space-engagement", { ...rolls, typeB: "ship" })).toMatch(/No tailing modifier/);
    expect(run("space-engagement", { typeB: "station", rollA: "9", rollB: "9" })).toMatch(/attacker chooses its own arc/);
    expect(run("space-engagement", { ...rolls, grapple: "start" })).toMatch(/grapple holds/);
  });
});

describe("attacks in space (Companion pp. 79-87)", () => {
  it("counts capital weapons one range closer and adds for small targets", () => {
    expect(run("space-attack", { weapon: "cap", band: "L", small: "1" })).toMatch(/Target Number 11 \(Skill 4, Medium range \+2, small target \+5\)/);
    expect(run("space-attack", { band: "L" })).toMatch(/Target Number 8 /);
    expect(run("space-attack", { screens: "6" })).toMatch(/screens \+4/);
    expect(run("space-attack", { weapon: "msl", pnt: "2" })).toMatch(/stops the missiles/);
  });
  it("adds Thrust to a high-speed attack and takes double off, least 1", () => {
    expect(highSpeedDamage(4, 6, 3)).toBe(7);
    expect(highSpeedDamage(4, 3, 4)).toBe(2);
    expect(highSpeedDamage(4, 1, 6)).toBe(1);
    expect(run("space-long-shots", { how: "speed" })).toMatch(/Target Number 12 /);
    expect(run("space-long-shots", { how: "speed", far: "1" })).toMatch(/Target Number 18 /);
    expect(run("space-long-shots", { next: "1" })).toMatch(/Target Number 12 \(Skill 4, Extreme range \+6, next sector \+2\)/);
  });
  it("shares orbital fire over one point for every 50 damage", () => {
    expect([49, 50, 100, 149].map(orbitPoints)).toEqual([1, 1, 2, 2]);
    expect(run("space-orbit", { weapon: "msl", delay: "4" })).toMatch(/3 ground turns later/);
  });
});

describe("docking and jumps (Companion pp. 87-89)", () => {
  it("adds up the tables", () => {
    const dock = { skill: 4, size: 2, adrift: false, engaged: false, extra: 0, thruster: false, parentAdrift: false, parentEngaged: false, arms: false };
    expect(sum(dockingTerms(dock)).total).toBe(4);
    expect(sum(dockingTerms({ ...dock, size: 3, engaged: true, parentEngaged: true, extra: 1 })).total).toBe(9);
    const leap = { skill: 4, inSystem: false, kfHits: 0, moved: false, ground: false, zone: "central" as const };
    expect(sum(jumpTerms(leap)).total).toBe(4);
    expect(sum(jumpTerms({ ...leap, zone: "outer" })).total).toBe(6);
    expect(sum(jumpTerms({ ...leap, ground: true })).total).toBe(8);
    expect(sum(jumpTerms({ ...leap, ground: true, zone: "peripheral", inSystem: true, moved: true, kfHits: 2 })).total).toBe(13);
  });
  it("stops a ship whose drive has taken too many hits", () => {
    expect(run("space-jump", { kf: "3" })).toMatch(/KF drive is out/);
    expect(run("space-jump", { kf: "3", ship: "warship" })).toMatch(/Target Number 7/);
  });
});

describe("design quirks (Companion pp. 59-67)", () => {
  it("lists each once, with a page, a cost on the right side of 0 and a plain text", () => {
    const all = [...AS_QUIRKS, ...AS_AUGMENTATIONS, ...AS_COMPANION_OPTIONS];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) expect(q.text, q.id).toMatch(/\.$/);
    for (const q of AS_QUIRKS) if (typeof q.cost === "number") expect(q.bad === true ? q.cost <= 0 : q.cost > 0, q.id).toBe(true);
    for (const r of QUIRK_ROLLS) expect(AS_QUIRKS.some((q) => q.id === r.id), r.id).toBe(true);
  });
  it("changes a Target Number only for the rolls it belongs to", () => {
    expect(quirkTerms("S", ["improved-targeting-short", "easy-to-pilot"], ["low-profile"])).toEqual([["Improved Targeting (Short)", -1], ["Narrow/Low Profile", 1]]);
    expect(quirkTerms("physical", ["battlefists", "easy-to-pilot"], ["low-profile"]).map(([, n]) => n)).toEqual([-1, -1]);
    expect(run("quirk-attack", { "a-variable-range": "1", "a-poor-targeting-short": "1" })).toMatch(/cannot be combined/);
  });
  it("rolls the quirks that go wrong low and those that go wrong high", () => {
    expect(run("quirk-rolls", { quirk: "ammo-feed", roll: "4" })).toMatch(/4: it jams/);
    expect(run("quirk-rolls", { quirk: "ammo-feed", roll: "5" })).toMatch(/nothing happens/);
    expect(run("quirk-rolls", { quirk: "poor-life-support", heat: "3", roll: "8" })).toMatch(/11: its crew is stunned/);
  });
  it("shows only where optional rules do", () => {
    expect(calculatorsFor(false).some((c) => c.group === "space" || c.id.startsWith("quirk"))).toBe(false);
  });
});
