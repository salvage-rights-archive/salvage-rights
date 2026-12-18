import { describe, expect, it } from "vitest";
import { rollDice } from "@salvage-rights/shared";
import { hexDistance, lineOfSight, pointToHex, shotProblem, shotsOpen, armourLeft, shoot, isOut, toHitTerms, weaponWorks } from "./fire";
import { testMech, withHits } from "./test-mech";
import { centreOf, emptyMap, setHex } from "./format";
import type { BoardUnit, LocationState } from "./units";
import type { BoardWeapon } from "./weapons";

/** A flat 8 by 8 map of clear ground, so a shot test is about the shot and not the ground. */
const map = emptyMap("Test ground", 8, 8);

/** A medium laser: 5 points, and nine hexes of reach. Kept with no location, as a board saved before locations. */
const laser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };

/** A small laser: 3 points, and three hexes of reach. */
const small: BoardWeapon = { name: "Small Laser", short: 1, medium: 2, long: 3, damage: 3 };

/** An LRM 20: twenty missiles of 1 point, in groupings of five, harder to aim inside six hexes. */
const lrm: BoardWeapon = { name: "LRM 20", minimum: 6, short: 7, medium: 14, long: 21, damage: 1, missiles: 20, group: 5 };

/** A full biped's armor and structure: 20 armor and 10 structure everywhere, torsos with 5 rear armor. */
const locations = (): Partial<Record<string, LocationState>> => ({
  HD: { armor: 9, structure: 3 },
  CT: { armor: 20, rear: 5, structure: 10 },
  LT: { armor: 20, rear: 5, structure: 10 },
  RT: { armor: 20, rear: 5, structure: 10 },
  LA: { armor: 20, structure: 10 },
  RA: { armor: 20, structure: 10 },
  LL: { armor: 20, structure: 10 },
  RL: { armor: 20, structure: 10 },
});

const unit = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m1",
  name: "Marauder MAD-3R",
  tons: 75,
  side: 0,
  column: 1,
  row: 1,
  facing: 0,
  role: "mech",
  weight: "heavy",
  move: 4,
  spent: 0,
  armour: 45,
  damage: 0,
  weapons: [laser],
  ...patch,
});

const scout = (patch: Partial<BoardUnit> = {}): BoardUnit =>
  unit({ id: "s1", name: "Stinger STG-3R", tons: 20, side: 1, column: 3, row: 1, armour: 12, ...patch });

/** The first seed from 1 up whose shot lands, or misses, so a test does not hang on the dice. */
const seedWhere = (fire: (seed: number) => string, want: RegExp): number => {
  for (let seed = 1; seed < 400; seed += 1) if (want.test(fire(seed))) return seed;
  throw new Error(`no seed gives ${String(want)}`);
};

describe("the range between two hexes", () => {
  it("counts one per step, along the way a unit walks", () => {
    expect(hexDistance({ column: 1, row: 1 }, { column: 1, row: 2 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 2, row: 1 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 2, row: 2 })).toBe(1);
    expect(hexDistance({ column: 1, row: 1 }, { column: 1, row: 4 })).toBe(3);
    expect(hexDistance({ column: 1, row: 1 }, { column: 4, row: 1 })).toBe(3);
    expect(hexDistance({ column: 2, row: 2 }, { column: 2, row: 2 })).toBe(0);
  });

  it("finds the hex a point on the board falls in", () => {
    for (const place of [{ column: 1, row: 1 }, { column: 2, row: 3 }, { column: 5, row: 4 }]) {
      const middle = centreOf(place.column, place.row, 1);
      expect(pointToHex(middle.x, middle.y)).toEqual(place);
    }
  });
});

describe("the line of sight on flat ground (pp. 99-100)", () => {
  it("is clear over open ground, and the two ends are left out of it", () => {
    expect(lineOfSight(map, { column: 1, row: 1 }, { column: 1, row: 4 })).toEqual({ clear: true, woods: 0 });
    expect(lineOfSight(map, { column: 1, row: 1 }, { column: 5, row: 5 })).toEqual({ clear: true, woods: 0 });
  });

  it("is stopped by a building on the way, and says which hex", () => {
    const town = setHex(map, 1, 2, { terrain: "building", elevation: 2 });
    expect(lineOfSight(town, { column: 1, row: 1 }, { column: 1, row: 4 })).toEqual({
      clear: false,
      blocker: { column: 1, row: 2 },
      why: "Building at column 1, row 2 rises to level 2 and blocks the line of sight (p. 100).",
    });
    expect(lineOfSight(town, { column: 1, row: 2 }, { column: 1, row: 4 })).toEqual({ clear: true, woods: 0 });
  });

  it("is stopped by a cliff, counts woods on the way, and is stopped by three hexes of woods", () => {
    expect(lineOfSight(setHex(map, 1, 3, { terrain: "cliff" }), { column: 1, row: 1 }, { column: 1, row: 4 }).clear).toBe(false);
    expect(lineOfSight(setHex(map, 1, 3, { terrain: "woods" }), { column: 1, row: 1 }, { column: 1, row: 4 })).toEqual({ clear: true, woods: 1 });
    let forest = map;
    for (const row of [2, 3, 4]) forest = setHex(forest, 1, row, { terrain: "woods" });
    expect(lineOfSight(forest, { column: 1, row: 1 }, { column: 1, row: 6 })).toMatchObject({ clear: false, why: "Three hexes of woods on the way block the line of sight (p. 100)." });
  });
});

describe("whether a shot may be taken", () => {
  it("lets a unit fire at an enemy its weapon reaches, with a clear line", () => {
    expect(shotProblem(map, [unit(), scout()], unit(), scout())).toBeNull();
  });

  it("refuses a unit on the same side, and a unit out of the fight", () => {
    const friend = scout({ side: 0 });
    expect(shotProblem(map, [unit(), friend], unit(), friend)).toBe("Stinger STG-3R is on your own side.");
    expect(shotProblem(map, [unit(), scout({ damage: 12 })], unit(), scout({ damage: 12 }))).toBe("Stinger STG-3R is already out of the fight.");
  });

  it("refuses a target beyond the reach of every weapon on the unit, and says how far each goes", () => {
    const far = scout({ column: 1, row: 8 });
    expect(shotProblem(map, [unit({ weapons: [small] }), far], unit({ weapons: [small] }), far)).toBe(
      "Stinger STG-3R is 7 hexes away. The longest weapon on Marauder MAD-3R reaches 3 hexes.",
    );
  });

  it("fires a torso weapon only forward, an arm weapon also into its side (p. 105)", () => {
    // The target on 2,2 lies to the shooter's right side (the shooter faces north on 1,1).
    const side = scout({ column: 2, row: 2 });
    const torso = unit({ weapons: [{ ...laser, location: "RT" }] });
    const arm = unit({ weapons: [{ ...laser, location: "RA" }] });
    expect(shotProblem(map, [torso, side], torso, side)).toBe("Stinger STG-3R lies outside the firing arc of every weapon on Marauder MAD-3R that reaches it (pp. 105-106).");
    expect(shotProblem(map, [arm, side], arm, side)).toBeNull();
    // A torso twisted right brings the side into the torso's forward arc (p. 105).
    expect(shotProblem(map, [torso, side], { ...torso, twist: 1 }, side)).toBeNull();
  });

  it("fires behind only with a rear-mounted weapon or flipped arms (p. 106)", () => {
    const target = scout({ column: 5, row: 6, facing: 0 });
    const shooter = unit({ column: 5, row: 5, weapons: [{ ...laser, location: "LA" }] });
    expect(shotProblem(map, [shooter, target], shooter, target)).toMatch(/outside the firing arc/);
    const flipped = { ...shooter, armsFlipped: true };
    expect(shotProblem(map, [flipped, target], flipped, target)).toBeNull();
    const rear = unit({ column: 5, row: 5, weapons: [{ ...laser, location: "CT", rear: true }] });
    expect(shotProblem(map, [rear, target], rear, target)).toBeNull();
  });

  it("refuses a unit with no weapon the board can read, and a unit that has fired", () => {
    expect(shotProblem(map, [unit({ weapons: [] }), scout()], unit({ weapons: [] }), scout())).toBe("Marauder MAD-3R carries no weapon the board can read.");
    expect(shotProblem(map, [unit({ fired: true }), scout()], unit({ fired: true }), scout())).toBe("Marauder MAD-3R has fired this turn.");
  });

  it("refuses a shot through a building, and says what stops it", () => {
    const town = setHex(map, 1, 2, { terrain: "building", elevation: 2 });
    const behind = scout({ column: 1, row: 4 });
    expect(shotProblem(town, [unit(), behind], unit(), behind)).toBe("Building at column 1, row 2 rises to level 2 and blocks the line of sight (p. 100).");
  });

  it("lists the enemies a unit may fire at now", () => {
    const near = scout({ column: 2, row: 2 });
    const far = scout({ id: "s2", column: 1, row: 8 });
    expect(shotsOpen(map, [unit({ weapons: [small] }), near, far], unit({ weapons: [small] })).map((target) => target.id)).toEqual(["s1"]);
  });
});

describe("the to-hit number (pp. 117-118)", () => {
  const terms = (shooter: BoardUnit, target: BoardUnit, weapon: BoardWeapon = laser, range = 2, woods = 0, ground = map) =>
    toHitTerms(shooter, target, weapon, range, woods, ground).terms.map((term) => [term.label, term.value]);

  it("adds the attacker's movement mode, not its points", () => {
    expect(terms(unit({ spent: 3 }), scout())).toContainEqual(["walked", 1]);
    expect(terms(unit({ spent: 5 }), scout())).toContainEqual(["ran", 2]);
    expect(terms(unit({ spent: 1, jumped: true, jump: 4 }), scout())).toContainEqual(["jumped", 3]);
    expect(terms(unit({ prone: true }), scout())).toContainEqual(["prone", 2]);
    // No attacker movement for infantry (p. 106).
    expect(terms(unit({ role: "infantry", spent: 1 }), scout())).not.toContainEqual(["walked", 1]);
  });

  it("adds the hexes the target moved, not its points, and +1 more for a jump", () => {
    expect(terms(unit(), scout({ spent: 8, hexes: 2 }))).not.toContainEqual(expect.arrayContaining(["target moved 2 hexes"]));
    expect(terms(unit(), scout({ spent: 7, hexes: 5 }))).toContainEqual(["target moved 5 hexes", 2]);
    expect(terms(unit(), scout({ hexes: 4, jumped: true }))).toEqual(expect.arrayContaining([["target moved 4 hexes", 1], ["target jumped", 1]]));
  });

  it("adds woods between and in the target's hex, partial cover for a standing 'Mech in Depth 1 water, and a prone target", () => {
    expect(terms(unit(), scout(), laser, 2, 2, setHex(map, 3, 1, { terrain: "woods" }))).toEqual(expect.arrayContaining([["2 woods between", 2], ["woods", 1]]));
    const pond = setHex(map, 3, 1, { terrain: "depth-1" });
    expect(terms(unit(), scout(), laser, 2, 0, pond)).toContainEqual(["partial cover", 1]);
    expect(terms(unit(), scout({ role: "vehicle" }), laser, 2, 0, pond)).not.toContainEqual(["partial cover", 1]);
    expect(terms(unit(), scout({ prone: true }), laser, 1)).toContainEqual(["prone target, adjacent", -2]);
    expect(terms(unit(), scout({ prone: true }), laser, 3)).toContainEqual(["prone target", 1]);
    expect(terms(unit(), scout({ immobile: true }))).toContainEqual(["immobile target", -4]);
  });

  it("adds the heat the shooter carries, and the minimum range", () => {
    expect(terms(unit({ heat: 8 }), scout())).toContainEqual(["heat 8", 1]);
    expect(terms(unit({ heat: 7 }), scout())).not.toContainEqual(["heat 7", 0]);
    // An LRM 20 at 4 hexes: 6 - 4 + 1 = 3 (p. 118).
    expect(terms(unit(), scout(), lrm, 4)).toContainEqual(["minimum range 6", 3]);
  });

  it("holds a shot whose number is over 12 (p. 106)", () => {
    const shooter = unit({ spent: 1, jumped: true, jump: 4, heat: 30 });
    const shot = shoot([shooter, scout({ hexes: 25 })], shooter, scout({ hexes: 25 }), 5, map);
    expect(shot.line).toMatch(/more than 12, so the shot cannot hit \(p\. 106\)\.$/);
    expect(shot.units[0]?.fired).toBeUndefined();
  });
});

describe("a shot that rolls the attack", () => {
  const fire = (shooter: BoardUnit, target: BoardUnit, seed: number) => shoot([shooter, target], shooter, target, seed, map);

  it("names the terms, the roll and the side it strikes, and can miss", () => {
    const hitSeed = seedWhere((seed) => fire(unit(), scout(), seed).line, /a hit/);
    const missSeed = seedWhere((seed) => fire(unit(), scout(), seed).line, /a miss/);
    expect(fire(unit(), scout(), hitSeed).line).toContain("Gunnery 4 + short range 0 (p. 118) = 4; rolled");
    expect(fire(unit(), scout(), missSeed).line).toMatch(/rolled \d+, a miss\.$/);
    expect(fire(unit(), scout(), hitSeed).units[0]).toMatchObject({ fired: true });
  });

  it("strikes the side of the target from the p. 119 diagram, not the firing arc", () => {
    // From 8,5 the target on 5,5 facing north is struck in front: 79 degrees is ahead of the 90 degree line.
    const target = scout({ column: 5, row: 5 });
    const shooter = unit({ column: 8, row: 5, facing: 4 });
    expect(fire(shooter, target, 3).line).toContain("front arc");
    // A torso twist does not change the side struck.
    expect(fire(unit({ column: 6, row: 6 }), { ...target, twist: -1 }, 3).line).toContain("right arc");
  });

  it("puts a single weapon's damage on one location, armor first", () => {
    const target = scout({ locations: locations() });
    const seed = seedWhere((s) => fire(unit(), target, s).line, /a hit/);
    const shot = fire(unit(), target, seed);
    expect(shot.line).toMatch(/a hit\. 5 points: 5 on the [a-z ]+(\(rear\))?/);
    expect(armourLeft(shot.units[1] ?? target)).toBe(armourLeft(target) - 5);
  });

  it("rolls a fresh 2D6 on the Cluster Hits Table, apart from the to-hit roll (p. 116)", () => {
    const shooter = unit({ weapons: [lrm], column: 1, row: 1, facing: 3 });
    const target = scout({ column: 1, row: 8, facing: 3 });
    const seed = seedWhere((s) => fire(shooter, target, s).line, /a hit/);
    const toHit = rollDice(seed);
    const cluster = rollDice(toHit.seed);
    const line = fire(shooter, target, seed).line;
    expect(line).toContain(`rolled ${String(toHit.total)}, a hit. Cluster roll ${String(cluster.total)}:`);
    expect(line).toMatch(/missiles hit \(p\. 116\)\./);
  });

  it("groups an LRM's damage in fives, each grouping on a location of its own (pp. 120, 303)", () => {
    const shooter = unit({ weapons: [lrm], facing: 3 });
    const target = scout({ column: 1, row: 8, facing: 3, locations: locations() });
    const seed = seedWhere((s) => fire(shooter, target, s).line, /a hit/);
    const line = fire(shooter, target, seed).line;
    const hits = Number(/: (\d+) of 20 missiles hit/.exec(line)?.[1]);
    expect(line.split(" on the ").length - 1).toBe(Math.ceil(hits / 5));
  });

  it("hits with every missile of a Streak, and builds no heat when it fails to lock (p. 138)", () => {
    const streak: BoardWeapon = { name: "Streak SRM 2", short: 3, medium: 6, long: 9, damage: 2, missiles: 2, group: 2, streak: true, heat: 2 };
    const shooter = unit({ weapons: [streak] });
    const hit = fire(shooter, scout(), seedWhere((s) => fire(shooter, scout(), s).line, /a hit/));
    expect(hit.line).toContain("All 2 Streak missiles hit (p. 138). 4 points:");
    const miss = fire(shooter, scout(), seedWhere((s) => fire(shooter, scout(), s).line, /a miss/));
    expect(miss.units[0]?.heatBuilt).toBe(0);
  });

  it("puts the shot's heat on the shooter for the End Phase, not on the heat it fires with", () => {
    const hot = unit({ heat: 8, weapons: [{ ...laser, heat: 3 }] });
    const shot = fire(hot, scout(), 4);
    expect(shot.line).toContain("+ heat 8 1 (p. 118)");
    expect(shot.units[0]).toMatchObject({ heat: 8, heatBuilt: 3 });
  });

  it("refuses a rack the table prints no column for", () => {
    const odd = { ...lrm, name: "LRM 35", missiles: 35, minimum: 0 };
    const shot = fire(unit({ weapons: [odd] }), scout(), 5);
    expect(shot.line).toBe("LRM 35 carries 35 tubes, and the Cluster Hits Table prints no column for that rack (p. 116). It prints 2 to 30, and 40.");
    expect(shot.units[1]).toMatchObject({ damage: 0 });
  });

  it("takes a unit out when its damage reaches its armour, or its center torso is destroyed", () => {
    const hurt = scout({ damage: 9 });
    const hit = fire(unit(), hurt, seedWhere((s) => fire(unit(), hurt, s).line, /a hit/));
    expect(isOut(hit.units[1] ?? hurt)).toBe(true);
    expect(hit.line).toContain("is out of the fight.");
  });

  it("reads a board kept before damage was tracked as unhurt", () => {
    const old: BoardUnit = { id: "m1", name: "Old 'Mech", tons: 50, side: 0, column: 1, row: 1, facing: 0, role: "mech", move: 4, spent: 0 };
    expect(isOut(old)).toBe(false);
    expect(armourLeft(old)).toBe(30);
  });
});

describe("firing with damage, and at vehicles and platoons (pp. 127-128, 160, 192-198, 215-217)", () => {
  it("stops a shut-down or unconscious shooter, and one whose weapons are all knocked out", () => {
    expect(shotProblem(map, [], unit({ shutdown: true }), scout())).toContain("shut down");
    expect(shotProblem(map, [], unit({ unconscious: true }), scout())).toContain("unconscious");
    const gone = unit({ weapons: [{ ...laser, location: "LA" }], locations: { ...locations(), LA: { armor: 0, structure: 0 } } });
    expect(shotProblem(map, [], gone, scout())).toContain("out of action");
    expect(weaponWorks(gone, { ...laser, location: "RA" })).toBe(true);
  });

  it("adds a sensor hit, arm actuators and a shut-down target's immobile modifier", () => {
    const shooter = withHits(withHits(testMech({ side: 0, column: 1, row: 1, weapons: [{ ...laser, location: "LA" }] }), "HD", 1), "LA", 1);
    const { terms } = toHitTerms(shooter, scout({ shutdown: true }), { ...laser, location: "LA" }, 2, 0, map);
    expect(terms).toContainEqual({ label: "sensor hit", value: 2, page: 128 });
    expect(terms).toContainEqual({ label: "arm actuators hit", value: 1, page: 128 });
    expect(terms).toContainEqual(expect.objectContaining({ label: "immobile target", value: -4 }));
  });

  it("puts a hit on a platoon as troopers, doubled in the open", () => {
    const platoon = scout({ role: "infantry", tons: 0, armour: undefined, troopers: { left: 28, full: 28, divisor: 1, mechanized: false } });
    const seed = seedWhere((s) => shoot([unit(), platoon], unit(), platoon, s, map).line, /a hit/);
    const shot = shoot([unit(), platoon], unit(), platoon, seed, map);
    expect(shot.line).toContain("doubled in clear terrain: 2 (p. 216)");
    expect(shot.units[1]?.troopers?.left).toBe(26);
  });

  it("reads the vehicle hit table and attack direction for a vehicle", () => {
    const tank = scout({
      role: "vehicle",
      armour: undefined,
      locations: { f: { armor: 20, structure: 4 }, l: { armor: 20, structure: 4 }, r: { armor: 20, structure: 4 }, b: { armor: 20, structure: 4 } },
      vehicle: { motive: "tracked", fusion: true, cruise: 4 },
    });
    const seed = seedWhere((s) => shoot([unit(), tank], unit(), tank, s, map).line, /a hit/);
    const shot = shoot([unit(), tank], unit(), tank, seed, map);
    expect(shot.line).toMatch(/5 points: 5 on the (front|left side|right side|rear)/);
  });
});
