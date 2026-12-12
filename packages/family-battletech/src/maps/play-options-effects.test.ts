// Automation: a rule that is switched on changes everything in play it touches, by itself. Each test turns a seeded option on and reads the effect in the board's own modules (fire, move, weapons, turn),
// against the figures printed on BattleTechnology Issue 0201 (pp. 46, 48, 51, 52, 53).
import { describe, expect, it } from "vitest";
import { hexDistance, shoot, shotProblem, shotsOpen } from "./fire";
import { emptyMap, setHex } from "./format";
import { allowanceOf, legalSteps, remaining, resetMovement, setRunning, stepCost } from "./move";
import { NO_RULES, NO_SELECTION, bracketsFor, groundAt, readSelection, scopeOf, withOption, withScope, withSetting, type PlayOption } from "./play-options";
import { PLAY_OPTIONS, registerPlayOption, rulesFor } from "./play-options-registry";
import { EXTREME_MISSILE_TABLE, extremeMissileHits, maximumRange } from "./options/extended-range";
import { fullStepsUnder } from "./options/gravity";
import { closeTurn } from "./turn";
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

const wide = emptyMap("Wide ground", 130, 8);
const gun = (weapon: BoardWeapon, patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: 1,
  row: 1,
  facing: 0,
  role: "mech",
  move: 4,
  spent: 0,
  armour: 45,
  damage: 0,
  weapons: [weapon],
  ...patch,
});
const target = (column: number, patch: Partial<BoardUnit> = {}): BoardUnit => ({ ...gun(mediumLaser), id: "s1", name: "Stinger STG-3R", tons: 20, side: 1, column, armour: 400, weapons: [], ...patch });

describe("extended range (0103-A)", () => {
  it("adds extreme and maximum range after long range, by weapon kind, and leaves the plain game's reach alone when off", () => {
    expect(bracketsFor(mediumLaser, NO_RULES).map((b) => b.id)).toEqual(["short", "medium", "long"]);
    const brackets = bracketsFor(mediumLaser, on(EXTENDED));
    expect(brackets.map((b) => [b.id, b.upTo, b.modifier])).toEqual([
      ["short", 3, 0],
      ["medium", 6, 2],
      ["long", 9, 4],
      ["extreme", 45, 8],
      ["maximum", 333, 11],
    ]);
    // p. 46: autocannon extreme x 5 then maximum x 1.5 (rounded up), machine gun x 10 then x 2, missiles and flamer none beyond extreme.
    expect(bracketsFor(ac10, on(EXTENDED)).map((b) => b.upTo)).toEqual([5, 10, 15, 75, 113]);
    expect(bracketsFor(mg, on(EXTENDED)).map((b) => b.upTo)).toEqual([1, 2, 3, 30, 60]);
    expect(bracketsFor(lrm20, on(EXTENDED)).map((b) => b.upTo)).toEqual([7, 14, 21, 105]);
    expect(bracketsFor(flamer, on(EXTENDED)).map((b) => b.upTo)).toEqual([1, 2, 3]);
    expect(bracketsFor({ name: "Gauss Rifle", short: 7, medium: 15, long: 22, damage: 15 }, on(EXTENDED))).toHaveLength(3);
    expect(weaponKind({ name: "ER PPC" })).toBe("ppc");
    expect(maximumRange("srm", 45)).toBeUndefined();
  });

  it("lets a shot reach past long range, with the hit number of 12 at extreme range and 15 at maximum", () => {
    const shooter = gun(mediumLaser);
    const far = target(21);
    expect(hexDistance(shooter, far)).toBe(20);
    expect(shotProblem(wide, [shooter, far], shooter, far)).toMatch(/is 20 hexes away\. The longest weapon on Marauder MAD-3R reaches 9 hexes\./);
    expect(shotsOpen(wide, [shooter, far], shooter)).toEqual([]);
    const rules = on(EXTENDED);
    expect(shotProblem(wide, [shooter, far], shooter, far, rules)).toBeNull();
    expect(shotsOpen(wide, [shooter, far], shooter, rules)).toEqual([far]);
    const extreme = shoot([shooter, far], shooter, far, 5, wide, rules);
    expect(extreme.line).toContain("(extreme range, 20 hexes)");
    expect(extreme.line).toContain("Gunnery 4 + extreme range 8 (p. 46) + movement 0 (p. 117) = 12;");
    const maximum = shoot([shooter, target(81)], shooter, target(81), 5, wide, rules);
    expect(maximum.line).toContain("(maximum range, 80 hexes)");
    expect(maximum.line).toContain("maximum range 11 (p. 46) + movement 0 (p. 117) = 15;");
    // Every other modifier applies as usual: a target that moved 5 hexes adds 2 (p. 117), and heat adds its own row.
    const moved = shoot([shooter, target(21, { spent: 5 })], shooter, target(21, { spent: 5 }), 5, wide, rules);
    expect(moved.line).toContain("= 14;");
    const hot = gun(mediumLaser, { heat: 8 });
    expect(shoot([hot, far], hot, far, 5, wide, rules).line).toContain("+ heat 8 1 (p. 118) = 13;");
  });

  it("rolls a salvo at extreme range on the Missile Hit Table: Extreme Range, and at long range on the ordinary table", () => {
    expect(extremeMissileHits(2, 20)).toBe(3);
    expect(extremeMissileHits(7, 10)).toBe(3);
    expect(extremeMissileHits(12, 20)).toBe(10);
    expect(extremeMissileHits(12, 8)).toBeUndefined();
    expect(EXTREME_MISSILE_TABLE).toHaveLength(11);
    const rules = on(EXTENDED);
    const shooter = gun(lrm20);
    const far = target(61);
    let seen: string | undefined;
    for (let seed = 1; seed < 60 && seen === undefined; seed += 1) {
      const result = shoot([shooter, far], shooter, far, seed, wide, rules);
      if (result.line.includes("a hit.")) seen = result.line;
    }
    expect(seen).toMatch(/\(extreme range, 60 hexes\)/);
    expect(seen).toMatch(/of 20 tubes hit \(p\. 48, extreme range table\)\./);
    const near = target(15);
    let plain: string | undefined;
    for (let seed = 1; seed < 60 && plain === undefined; seed += 1) {
      const result = shoot([shooter, near], shooter, near, seed, wide, rules);
      if (result.line.includes("a hit.")) plain = result.line;
    }
    expect(plain).toMatch(/of 20 tubes hit \(p\. 113\)\./);
  });

  it("picks the weapon that reaches, so a longer reach changes which weapon fires", () => {
    const weapons = [mediumLaser, ac10];
    expect(bestWeapon(weapons, 40)).toBeNull();
    expect(bestWeapon(weapons, 40, on(EXTENDED))?.name).toBe("AC/10");
    expect(bestWeapon(weapons, 20, on(EXTENDED))?.name).toBe("AC/10");
  });

  it("leaves the plain game exactly as it was when nothing is switched on", () => {
    const shooter = gun(mediumLaser);
    const near = target(3);
    expect(shoot([shooter, near], shooter, near, 9, wide, rulesFor(NO_SELECTION, EDITION))).toEqual(shoot([shooter, near], shooter, near, 9, wide));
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
    const hawk = gun(mediumLaser, { move: 6, running: true });
    expect(allowanceOf(hawk, NO_RULES)).toBe(9);
    expect(allowanceOf(hawk, gravityAt(0.12))).toBe(13);
    expect(allowanceOf({ ...hawk, running: undefined }, gravityAt(0.12))).toBe(6);
    expect(remaining(hawk, gravityAt(0.12))).toBe(13);
    // A jumping 'Mech with 6 jump points jumps 14 hexes at .12 G; one with none does not jump.
    expect(allowanceOf({ ...hawk, jump: 6 }, gravityAt(0.12), "jump")).toBe(14);
    expect(allowanceOf(hawk, gravityAt(0.12), "jump")).toBe(0);
  });

  it("moves a running unit farther on the board: the extra points are spent on steps", () => {
    const runner = gun(mediumLaser, { move: 2, running: true, facing: 3 });
    const steps = (rules: ReturnType<typeof gravityAt>, spent: number) => legalSteps(wide, [], { ...runner, spent }, rules).length;
    expect(steps(NO_RULES, 3)).toBe(0);
    expect(steps(gravityAt(0.2), 3)).toBeGreaterThan(0);
    const step = stepCost(wide, [], { ...runner, spent: 4 }, { column: 1, row: 2 }, gravityAt(0.2));
    expect(step.ok).toBe(true);
    expect(stepCost(wide, [], { ...runner, spent: 7 }, { column: 1, row: 2 }, gravityAt(0.2)).ok).toBe(false);
    expect(setRunning([runner], 1, 1, false)[0]?.running).toBeUndefined();
    expect(setRunning([{ ...runner, spent: 1 }], 1, 1, false)[0]?.running).toBe(true);
    expect(resetMovement([runner])[0]).not.toHaveProperty("running");
  });

  it("adds 1 to hit under .4 G for autocannon, PPC and missiles, and not for lasers or machine guns, nor at .4 G", () => {
    const hit = (weapon: BoardWeapon, rules: ReturnType<typeof gravityAt>) => {
      const shooter = gun(weapon);
      const near = target(3);
      return shoot([shooter, near], shooter, near, 5, wide, rules).line;
    };
    expect(hit(ppc, gravityAt(0.3))).toContain("+ recoil under 0.4 G 1 (p. 53) = 5;");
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

  it("adds 2 heat as the turn closes on open ground, 1 on rough ground and none for a prepared 'Mech, and the heat counts on the next shot", () => {
    const open = gun(mediumLaser);
    const onRough = gun(mediumLaser, { column: 2, row: 2 });
    const closed = closeTurn([open, onRough], rough, rules);
    expect(closed.units.map((one) => one.heat)).toEqual([2, 1]);
    expect(closed.notes).toEqual(["Marauder MAD-3R gains 2 heat: vacuum, open ground 2 (p. 52).", "Marauder MAD-3R gains 1 heat: vacuum, rough ground 1 (p. 52)."]);
    const prepared = rulesFor(withSetting(withOption(NO_SELECTION, VACUUM, true), VACUUM, "prepared", 1), EDITION);
    expect(closeTurn([open], rough, prepared).units[0]?.heat).toBe(0);
    // The plain game clears the heat.
    expect(closeTurn([{ ...open, heat: 9, fired: true, spent: 3 }], rough, NO_RULES).units[0]).toMatchObject({ heat: 0, fired: false, spent: 0 });
    // Eight heat is a +1 on the hit number (p. 118): a 'Mech that has built up heat in vacuum aims worse.
    const hot = gun(mediumLaser, { heat: 8 });
    const near = target(3);
    expect(shoot([hot, near], hot, near, 5, wide, rules).line).toContain("+ heat 8 1 (p. 118)");
  });

  it("adds a heat point for running past the normal top speed, which only low gravity allows", () => {
    const runner = gun(mediumLaser, { move: 4, running: true, spent: 6 });
    expect(closeTurn([runner], rough, rules).units[0]?.heat).toBe(2);
    expect(closeTurn([{ ...runner, spent: 7 }], rough, rules).units[0]?.heat).toBe(3);
  });

  it("stops a vehicle's chemical flamer firing and leaves a 'Mech's fusion flamer alone", () => {
    const tank = gun(flamer, { role: "vehicle", name: "Rommel Tank" });
    const mech = gun(flamer);
    const near = target(2);
    expect(shotProblem(wide, [tank, near], tank, near)).toBeNull();
    expect(shotProblem(wide, [tank, near], tank, near, rules)).toBe("Flamer on Rommel Tank is a chemical flamer, and a chemical flamer will not work in vacuum (p. 53).");
    expect(shotProblem(wide, [mech, near], mech, near, rules)).toBeNull();
  });
});

describe("the scope of a rule", () => {
  const scoped = (id: string, scope: Parameters<typeof withScope>[2]) => rulesFor(withScope(withOption(NO_SELECTION, id, true), id, scope), EDITION);

  it("applies a rule to the whole game, one side or chosen units, and only to the units in scope", () => {
    const red = gun(mediumLaser, { id: "mech:red" });
    const blue = gun(mediumLaser, { id: "mech:blue", side: 1 });
    const far = target(21);
    const farBlue = { ...far, side: 0 as const, id: "mech:farblue" };
    // Whole game: both sides reach.
    expect(shotProblem(wide, [red, far], red, far, on(EXTENDED))).toBeNull();
    // One side: Red reaches, Blue does not.
    expect(shotProblem(wide, [red, far], red, far, scoped(EXTENDED, { kind: "side", side: 0 }))).toBeNull();
    expect(shotProblem(wide, [blue, farBlue], blue, farBlue, scoped(EXTENDED, { kind: "side", side: 0 }))).toMatch(/reaches 9 hexes/);
    // Chosen units: only the one named.
    const only = scoped(EXTENDED, { kind: "units", ids: ["mech:red"] });
    expect(shotProblem(wide, [red, far], red, far, only)).toBeNull();
    expect(shotProblem(wide, [{ ...red, id: "mech:other" }, far], { ...red, id: "mech:other" }, far, only)).toMatch(/reaches 9 hexes/);
    expect(shoot([red, far], red, far, 5, wide, only).line).toContain("extreme range 8 (p. 46)");
  });

  it("scopes movement, recoil and heat to the unit, and the ground to a rule for the whole game", () => {
    const runner = gun(mediumLaser, { id: "mech:a", move: 4, running: true });
    const other = { ...runner, id: "mech:b" };
    const lowG = scoped(GRAVITY, { kind: "units", ids: ["mech:a"] });
    expect(allowanceOf(runner, lowG)).toBeGreaterThan(allowanceOf(other, lowG));
    expect(allowanceOf(other, lowG)).toBe(6);
    const rough = setHex(emptyMap("Rough ground", 4, 4), 1, 1, { terrain: "rough" });
    const sided = scoped(VACUUM, { kind: "side", side: 1 });
    expect(closeTurn([gun(mediumLaser), gun(mediumLaser, { side: 1, column: 2, row: 2 })], rough, sided).units.map((one) => one.heat)).toEqual([0, 2]);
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
    const runner = gun(mediumLaser, { move: 4, running: true, spent: 8, column: 2, row: 2 });
    expect(allowanceOf(runner, rules)).toBe(6 + 2);
    expect(closeTurn([runner], setHex(emptyMap("Rough ground", 4, 4), 2, 2, { terrain: "rough" }), rules).units[0]?.heat).toBe(2);
  });
});
