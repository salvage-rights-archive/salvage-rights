// Automation: a rule that is switched on changes everything in play it touches, by itself. Each test turns a seeded option on and reads the effect in the board's own modules (fire, move, weapons, end phase),
// against the figures printed on BattleTechnology Issue 0201 (pp. 46, 48, 51, 52, 53).
import { describe, expect, it } from "vitest";
import { endPhase } from "./endphase";
import { hexDistance, shoot, shotProblem, shotsOpen } from "./fire";
import { emptyMap, setHex } from "./format";
import { allowance, jumpAllowance, legalSteps, remaining, stepCost } from "./move";
import { NO_RULES, NO_SELECTION, bracketsFor, groundAt, readSelection, scopeOf, withOption, withScope, withSetting, type PlayOption } from "./play-options";
import { PLAY_OPTIONS, registerPlayOption, rulesFor } from "./play-options-registry";
import { EXTREME_MISSILE_TABLE, HORIZON_HEXES, extremeMissileHits, maximumRange } from "./options/extended-range";
import { fullStepsUnder } from "./options/gravity";
import type { BoardUnit } from "./units";
import { bestWeapon, weaponKind, type BoardWeapon } from "./weapons";

const EDITION = "total-warfare";
const EXTENDED = "extended-range-0103-a";
const GRAVITY = "low-gravity-0103-b";
const VACUUM = "vacuum-heat-0103-b";

const on = (...ids: string[]) => rulesFor(ids.reduce((selection, id) => withOption(selection, id, true), NO_SELECTION), EDITION);
const gravityAt = (gravity: number) => rulesFor(withSetting(withOption(NO_SELECTION, GRAVITY, true), GRAVITY, "gravity", gravity), EDITION);

const mediumLaser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };
const ppc: BoardWeapon = { name: "PPC", short: 6, medium: 12, long: 18, damage: 10, heat: 10 };
const ac10: BoardWeapon = { name: "AC/10", short: 5, medium: 10, long: 15, damage: 10 };
const mg: BoardWeapon = { name: "Machine Gun", short: 1, medium: 2, long: 3, damage: 2 };
const flamer: BoardWeapon = { name: "Flamer", short: 1, medium: 2, long: 3, damage: 2, heat: 3 };
const lrm20: BoardWeapon = { name: "LRM 20", short: 7, medium: 14, long: 21, damage: 1, missiles: 20, heat: 6 };

/** A long strip of open ground: the shooter stands near the bottom facing up it, so every target ahead is in its front arc. */
const BASE = 395;
const long = emptyMap("Long ground", 4, 400);
const open = emptyMap("Open ground", 8, 8);
const gun = (weapon: BoardWeapon, patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: 2,
  row: BASE,
  facing: 0,
  role: "mech",
  move: 4,
  spent: 0,
  armour: 45,
  damage: 0,
  weapons: [weapon],
  ...patch,
});
/** A target this many hexes straight ahead of the shooter. */
const target = (distance: number, patch: Partial<BoardUnit> = {}): BoardUnit => ({
  ...gun(mediumLaser),
  id: "s1",
  name: "Stinger STG-3R",
  tons: 20,
  side: 1,
  row: BASE - distance,
  facing: 3,
  armour: 400,
  weapons: [],
  ...patch,
});
/** The first line a run of seeds gives that says the shot hit. */
const firstHit = (fire: (seed: number) => string): string | undefined => {
  for (let seed = 1; seed < 600; seed += 1) {
    const line = fire(seed);
    if (line.includes("a hit.")) return line;
  }
  return undefined;
};

describe("extended range (0103-A)", () => {
  it("adds extreme and maximum range after long range, by weapon kind, and leaves the plain game's reach alone when off", () => {
    expect(bracketsFor(mediumLaser, NO_RULES).map((b) => b.id)).toEqual(["short", "medium", "long"]);
    const brackets = bracketsFor(mediumLaser, on(EXTENDED));
    expect(brackets.map((b) => [b.id, b.upTo, b.modifier])).toEqual([
      ["short", 3, 0],
      ["medium", 6, 2],
      ["long", 9, 4],
      ["extreme", 45, 8],
      ["maximum", 376, 11],
    ]);
    expect(HORIZON_HEXES).toBe(376);
    // p. 46: autocannon extreme x 5 then maximum x 1.5 (rounded down, owner ruling 2026-12-12), machine gun x 10 then x 2, missiles and flamer none beyond extreme.
    expect(bracketsFor(ac10, on(EXTENDED)).map((b) => b.upTo)).toEqual([5, 10, 15, 75, 112]);
    expect(bracketsFor({ name: "AC/20", short: 3, medium: 6, long: 9, damage: 20 }, on(EXTENDED)).map((b) => b.upTo)).toEqual([3, 6, 9, 45, 67]);
    expect(bracketsFor(mg, on(EXTENDED)).map((b) => b.upTo)).toEqual([1, 2, 3, 30, 60]);
    expect(bracketsFor(lrm20, on(EXTENDED)).map((b) => b.upTo)).toEqual([7, 14, 21, 105]);
    expect(bracketsFor(flamer, on(EXTENDED)).map((b) => b.upTo)).toEqual([1, 2, 3]);
    expect(bracketsFor({ name: "Gauss Rifle", short: 7, medium: 15, long: 22, damage: 15 }, on(EXTENDED))).toHaveLength(3);
    expect(weaponKind({ name: "ER PPC" })).toBe("ppc");
    expect(maximumRange("srm", 45)).toBeUndefined();
  });

  it("lets a shot reach past long range, with the hit number of 12 at extreme range; maximum range (15) is more than 12 and is held (p. 106)", () => {
    const shooter = gun(mediumLaser);
    const far = target(20);
    expect(hexDistance(shooter, far)).toBe(20);
    expect(shotProblem(long, [shooter, far], shooter, far)).toMatch(/is 20 hexes away\. The longest weapon on Marauder MAD-3R reaches 9 hexes\./);
    expect(shotsOpen(long, [shooter, far], shooter)).toEqual([]);
    const rules = on(EXTENDED);
    expect(shotProblem(long, [shooter, far], shooter, far, rules)).toBeNull();
    expect(shotsOpen(long, [shooter, far], shooter, rules)).toEqual([far]);
    const extreme = shoot([shooter, far], shooter, far, 5, long, rules);
    expect(extreme.line).toContain("(extreme range, 20 hexes, ");
    expect(extreme.line).toContain("Gunnery 4 + extreme range 8 (p. 46) = 12");
    const maximum = shoot([shooter, target(80)], shooter, target(80), 5, long, rules);
    expect(maximum.line).toContain("+ maximum range 11 (p. 46) = 15, more than 12, so the shot cannot hit (p. 106).");
    // Owner 2026-12-12: the 0201 rule means maximum range to be fired; a better Gunnery (or a targeting system) brings the number in reach.
    const ace = gun(mediumLaser, { pilot: { gunnery: 1, piloting: 2 } });
    const aced = shoot([ace, target(80)], ace, target(80), 5, long, rules);
    expect(aced.line).toContain("Gunnery 1 + maximum range 11 (p. 46) = 12; rolled");
    // Every other modifier applies as usual: a target that moved 5 hexes adds 2 (p. 117), and heat adds its own row.
    const moved = shoot([shooter, target(20, { hexes: 5 })], shooter, target(20, { hexes: 5 }), 5, long, rules);
    expect(moved.line).toContain("+ target moved 5 hexes 2 (p. 117)");
    const hot = gun(mediumLaser, { heat: 8 });
    expect(shoot([hot, far], hot, far, 5, long, rules).line).toContain("+ heat 8 1 (p. 118)");
  });

  it("rolls a salvo at extreme range on the Missile Hit Table: Extreme Range, and at long range on the ordinary table", () => {
    expect(extremeMissileHits(2, 20)).toBe(3);
    expect(extremeMissileHits(7, 10)).toBe(3);
    expect(extremeMissileHits(12, 20)).toBe(10);
    expect(extremeMissileHits(12, 8)).toBeUndefined();
    expect(EXTREME_MISSILE_TABLE).toHaveLength(11);
    const rules = on(EXTENDED);
    const shooter = gun(lrm20);
    const far = target(60);
    const seen = firstHit((seed) => shoot([shooter, far], shooter, far, seed, long, rules).line);
    expect(seen).toMatch(/\(extreme range, 60 hexes, /);
    expect(seen).toMatch(/of 20 missiles hit \(p\. 48, extreme range table\)\./);
    const near = target(15);
    const plain = firstHit((seed) => shoot([shooter, near], shooter, near, seed, long, rules).line);
    expect(plain).toMatch(/of 20 missiles hit \(p\. 116\)\./);
  });

  it("picks the weapon that reaches, so a longer reach changes which weapon fires", () => {
    const weapons = [mediumLaser, ac10];
    expect(bestWeapon(weapons, 40)).toBeNull();
    expect(bestWeapon(weapons, 40, undefined, on(EXTENDED))?.name).toBe("AC/10");
    expect(bestWeapon(weapons, 20, undefined, on(EXTENDED))?.name).toBe("AC/10");
  });

  it("leaves the plain game exactly as it was when nothing is switched on", () => {
    const shooter = gun(mediumLaser);
    const near = target(3);
    expect(shoot([shooter, near], shooter, near, 9, long, rulesFor(NO_SELECTION, EDITION))).toEqual(shoot([shooter, near], shooter, near, 9, long));
    expect(rulesFor(withOption(NO_SELECTION, EXTENDED, true), "manual-1987")).toEqual([]);
  });
});

describe("low gravity (0103-B)", () => {
  it("counts the full steps under 1 G on thousandths, so .12 G is four steps of .2 and eight of .1", () => {
    expect(fullStepsUnder(0.12, 0.2)).toBe(4);
    expect(fullStepsUnder(0.12, 0.1)).toBe(8);
    expect(fullStepsUnder(0.2, 0.2)).toBe(4);
    expect(fullStepsUnder(0.5, 0.2)).toBe(2);
    expect(fullStepsUnder(0.95, 0.1)).toBe(0);
  });

  it("gives a running 'Mech one more hex for each full .2 G, as the page's Phoenix Hawk does (9 running points, 13 at .12 G)", () => {
    const hawk = gun(mediumLaser, { move: 6 });
    expect(allowance(hawk, NO_RULES)).toBe(9);
    expect(allowance(hawk, gravityAt(0.12))).toBe(13);
    expect(remaining(hawk, gravityAt(0.12))).toBe(13);
    // Infantry does not run, so the running bonus gives it nothing.
    expect(allowance({ ...hawk, role: "infantry" }, gravityAt(0.12))).toBe(6);
    // A jumping 'Mech with 6 jump points jumps 14 hexes at .12 G; one with none does not jump.
    expect(jumpAllowance({ ...hawk, jump: 6 }, gravityAt(0.12))).toBe(14);
    expect(allowance({ ...hawk, jump: 6, jumped: true }, gravityAt(0.12))).toBe(14);
    expect(jumpAllowance(hawk, gravityAt(0.12))).toBe(0);
  });

  it("moves a running unit farther on the board: the extra points are spent on steps, and on a jump", () => {
    const runner = gun(mediumLaser, { move: 2, facing: 3, column: 1, row: 1 });
    const steps = (rules: ReturnType<typeof gravityAt>, spent: number) => legalSteps(open, [], { ...runner, spent }, false, rules).length;
    expect(steps(NO_RULES, 3)).toBe(0);
    expect(steps(gravityAt(0.2), 3)).toBeGreaterThan(0);
    expect(stepCost(open, [], { ...runner, spent: 4 }, { column: 1, row: 2 }, false, gravityAt(0.2)).ok).toBe(true);
    expect(stepCost(open, [], { ...runner, spent: 7 }, { column: 1, row: 2 }, false, gravityAt(0.2)).ok).toBe(false);
    const jumper = { ...runner, jump: 2, jumped: true, spent: 2 };
    expect(stepCost(open, [], jumper, { column: 1, row: 2 }, true).ok).toBe(false);
    expect(stepCost(open, [], jumper, { column: 1, row: 2 }, true, gravityAt(0.5)).ok).toBe(true);
  });

  it("adds 1 to hit under .4 G for autocannon, PPC and missiles, and not for lasers or machine guns, nor at .4 G", () => {
    const hit = (weapon: BoardWeapon, rules: ReturnType<typeof gravityAt>) => {
      const shooter = gun(weapon);
      const near = target(3);
      return shoot([shooter, near], shooter, near, 5, long, rules).line;
    };
    expect(hit(ppc, gravityAt(0.3))).toContain("+ recoil under 0.4 G 1 (p. 53) + short range 0 (p. 118) = 5");
    expect(hit(ac10, gravityAt(0.3))).toContain("recoil under 0.4 G 1");
    expect(hit({ ...lrm20, short: 7 }, gravityAt(0.3))).toContain("recoil under 0.4 G 1");
    expect(hit(mediumLaser, gravityAt(0.3))).not.toContain("recoil");
    expect(hit(mg, gravityAt(0.3))).not.toContain("recoil");
    expect(hit(ppc, gravityAt(0.4))).not.toContain("recoil");
    expect(hit(ppc, NO_RULES)).not.toContain("recoil");
  });
});

describe("vacuum (0103-B)", () => {
  const rough = setHex(emptyMap("Rough ground", 4, 4), 2, 2, { terrain: "rough" });
  const rules = on(VACUUM);
  /** A 'Mech on the rough map with no heat sinks, so the heat the turn adds stays on it. */
  const hot = (patch: Partial<BoardUnit> = {}): BoardUnit => gun(mediumLaser, { column: 1, row: 1, sinks: 0, ...patch });

  it("adds 2 heat in the End Phase on open ground, 1 on rough ground and none for a prepared 'Mech; heat sinks work on it as on any heat", () => {
    const closed = endPhase([hot(), hot({ column: 2, row: 2 })], 0, 1, rough, rules);
    expect(closed.units.map((one) => one.heat)).toEqual([2, 1]);
    expect(closed.lines).toEqual(["Marauder MAD-3R gains 2 heat: vacuum, open ground 2 (p. 52).", "Marauder MAD-3R gains 1 heat: vacuum, rough ground 1 (p. 52)."]);
    const prepared = rulesFor(withSetting(withOption(NO_SELECTION, VACUUM, true), VACUUM, "prepared", 1), EDITION);
    expect(endPhase([hot()], 0, 1, rough, prepared).units[0]?.heat).toBe(0);
    // Ten heat sinks take the two points off again (pp. 158-159).
    expect(endPhase([hot({ sinks: 10 })], 0, 1, rough, rules).units[0]?.heat).toBe(0);
    // The plain game adds none.
    expect(endPhase([hot()], 0, 1, rough, NO_RULES).units[0]?.heat).toBe(0);
  });

  it("adds a heat point for running past the normal top speed, which only low gravity allows, and 2 for a jump", () => {
    // Walk 4, run 6: running costs 2 heat of its own (p. 159), vacuum on open ground 2.
    expect(endPhase([hot({ spent: 6 })], 0, 1, rough, rules).units[0]?.heat).toBe(4);
    expect(endPhase([hot({ spent: 7 })], 0, 1, rough, rules).units[0]?.heat).toBe(5);
    // A jump of 3 hexes builds 3 heat (p. 159), vacuum open ground 2 and jumping 2.
    const jumped = endPhase([hot({ jump: 3, jumped: true, spent: 3, hexes: 3 })], 0, 1, rough, rules);
    expect(jumped.units[0]?.heat).toBe(7);
    expect(jumped.lines[0]).toBe("Marauder MAD-3R gains 4 heat: vacuum, open ground 2 (p. 52), jumped 2 (p. 52).");
  });

  it("stops a vehicle's chemical flamer firing and leaves a 'Mech's fusion flamer alone", () => {
    const tank = gun(flamer, { role: "vehicle", name: "Rommel Tank" });
    const mech = gun(flamer);
    const near = target(2);
    expect(shotProblem(long, [tank, near], tank, near)).toBeNull();
    expect(shotProblem(long, [tank, near], tank, near, rules)).toBe("Flamer on Rommel Tank is a chemical flamer, and a chemical flamer will not work in vacuum (p. 53).");
    expect(shotProblem(long, [mech, near], mech, near, rules)).toBeNull();
  });
});

describe("the scope of a rule", () => {
  const scoped = (id: string, scope: Parameters<typeof withScope>[2]) => rulesFor(withScope(withOption(NO_SELECTION, id, true), id, scope), EDITION);

  it("applies a rule to the whole game, one side or chosen units, and only to the units in scope", () => {
    const red = gun(mediumLaser, { id: "mech:red" });
    const blue = gun(mediumLaser, { id: "mech:blue", side: 1 });
    const far = target(20);
    const farBlue = { ...far, side: 0 as const, id: "mech:farblue" };
    // Whole game: both sides reach.
    expect(shotProblem(long, [red, far], red, far, on(EXTENDED))).toBeNull();
    // One side: Red reaches, Blue does not.
    expect(shotProblem(long, [red, far], red, far, scoped(EXTENDED, { kind: "side", side: 0 }))).toBeNull();
    expect(shotProblem(long, [blue, farBlue], blue, farBlue, scoped(EXTENDED, { kind: "side", side: 0 }))).toMatch(/reaches 9 hexes/);
    // Chosen units: only the one named.
    const only = scoped(EXTENDED, { kind: "units", ids: ["mech:red"] });
    expect(shotProblem(long, [red, far], red, far, only)).toBeNull();
    expect(shotProblem(long, [{ ...red, id: "mech:other" }, far], { ...red, id: "mech:other" }, far, only)).toMatch(/reaches 9 hexes/);
    expect(shoot([red, far], red, far, 5, long, only).line).toContain("extreme range 8 (p. 46)");
  });

  it("scopes movement, recoil and heat to the unit, and the ground to a rule for the whole game", () => {
    const runner = gun(mediumLaser, { id: "mech:a", move: 4 });
    const other = { ...runner, id: "mech:b" };
    const lowG = scoped(GRAVITY, { kind: "units", ids: ["mech:a"] });
    expect(allowance(runner, lowG)).toBeGreaterThan(allowance(other, lowG));
    expect(allowance(other, lowG)).toBe(6);
    const rough = setHex(emptyMap("Rough ground", 4, 4), 1, 1, { terrain: "rough" });
    const vacuumForB = scoped(VACUUM, { kind: "units", ids: ["mech:b"] });
    const ended = endPhase([{ ...runner, sinks: 0, column: 2, row: 2 }, { ...other, sinks: 0, column: 3, row: 3 }], 0, 1, rough, vacuumForB);
    expect(ended.units.map((one) => one.heat)).toEqual([0, 2]);
    const probe: PlayOption = { ...(PLAY_OPTIONS[0] as PlayOption), id: "ground-probe", effects: { terrain: (ground) => ({ ...ground, cost: 7 }) } };
    const undo = registerPlayOption(probe);
    try {
      expect(groundAt(rough, 1, 1, scoped("ground-probe", { kind: "side", side: 0 }))?.rule.cost).toBe(2);
      expect(groundAt(rough, 1, 1, on("ground-probe"))?.rule.cost).toBe(7);
    } finally {
      undo();
    }
  });

  it("is kept in the selection, read leniently, and put back to the whole game when cleared", () => {
    const picked = withScope(withOption(NO_SELECTION, EXTENDED, true), EXTENDED, { kind: "units", ids: ["a", "b"] });
    expect(picked.scopes).toEqual({ [EXTENDED]: { kind: "units", ids: ["a", "b"] } });
    expect(readSelection(JSON.parse(JSON.stringify(picked)))).toEqual(picked);
    expect(readSelection({ enabled: [], settings: {}, scopes: { x: { kind: "side", side: 5 }, y: "junk", z: { kind: "side", side: 1 } } }).scopes).toEqual({ z: { kind: "side", side: 1 } });
    expect(scopeOf(picked, "other")).toEqual({ kind: "game" });
    expect(withScope(picked, EXTENDED, { kind: "game" }).scopes).toBeUndefined();
    expect(rulesFor(picked, EDITION)[0]?.scope).toEqual({ kind: "units", ids: ["a", "b"] });
    expect(rulesFor(withOption(NO_SELECTION, EXTENDED, true), EDITION)[0]?.scope).toBeUndefined();
  });
});

describe("rules together", () => {
  it("compose: low gravity and vacuum both change the same turn", () => {
    const rules = rulesFor(withOption(withOption(NO_SELECTION, GRAVITY, true), VACUUM, true), EDITION);
    expect(rules.map((one) => one.option.id)).toEqual([GRAVITY, VACUUM]);
    const runner = gun(mediumLaser, { move: 4, spent: 8, column: 2, row: 2, sinks: 0 });
    expect(allowance(runner, rules)).toBe(6 + 2);
    const ended = endPhase([runner], 0, 1, setHex(emptyMap("Rough ground", 4, 4), 2, 2, { terrain: "rough" }), rules);
    // Running 2 (p. 159), vacuum on rough ground 1, past the normal top speed 1.
    expect(ended.units[0]?.heat).toBe(4);
    expect(ended.lines[0]).toBe("Marauder MAD-3R gains 2 heat: vacuum, rough ground 1 (p. 52), ran past its normal top speed 1 (p. 52).");
  });
});
