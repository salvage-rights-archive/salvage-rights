// The Master Rules, Revised infantry and battle armor figures, every row of each table, written out from the page images beside the data (not from it): the 15 platoon types (pp. 61, 62, 150, 155), the 20 suits
// (pp. 63-71, 150, 155) and the attack, missile, leg, swarm and swarm hit tables (pp. 63, 72, 73). A wrong figure in any row fails here, not only in the rows the other tests spot-check.
import { describe, expect, it } from "vitest";
import { BV1_UNITS } from "./bv1";
import { MASTER_RULES_REVISED_COST } from "./cost-master-rules";
import { MASTER_RULES_REVISED_UNITS as U } from "./master-rules-units";
import type { SuitMove } from "./master-rules-units";

describe("the fifteen platoon types: movement, troopers, price and Battle Value (pp. 61, 150, 155)", () => {
  // id, ground MP, jump MP, Inner Sphere troopers, Clan troopers, price (the same for a Clan platoon, our reading of p. 150), BV, anti-'Mech trained BV
  const PLATOONS: [string, number, number | undefined, number, number, number, number, number][] = [
    ["foot-rifle", 1, undefined, 28, 25, 600_000, 23, 32],
    ["foot-machine-gun", 1, undefined, 28, 25, 800_000, 31, 47],
    ["foot-flamer", 1, undefined, 28, 25, 800_000, 28, 41],
    ["foot-laser", 1, undefined, 28, 25, 1_200_000, 37, 60],
    ["foot-srm", 1, undefined, 28, 25, 1_400_000, 60, 60],
    ["motorized-rifle", 3, undefined, 28, 25, 960_000, 28, 42],
    ["motorized-machine-gun", 3, undefined, 28, 25, 1_280_000, 39, 63],
    ["motorized-flamer", 3, undefined, 28, 25, 1_280_000, 35, 54],
    ["motorized-laser", 2, undefined, 28, 25, 1_920_000, 42, 70],
    ["motorized-srm", 2, undefined, 28, 25, 2_240_000, 70, 70],
    ["jump-rifle", 1, 3, 21, 25, 1_200_000, 29, 46],
    ["jump-machine-gun", 1, 3, 21, 25, 1_600_000, 37, 62],
    ["jump-flamer", 1, 3, 21, 25, 1_600_000, 32, 51],
    ["jump-laser", 1, 2, 21, 25, 2_400_000, 41, 71],
    ["jump-srm", 1, 2, 21, 25, 2_800_000, 71, 71],
  ];
  const priceRow = (id: string): string => `${id.split("-")[0]}:${id.endsWith("machine-gun") || id.endsWith("flamer") ? "mg-flamer" : id.split("-")[1]}`;
  it("are these fifteen, in the order of the Infantry Units Table", () => {
    expect(U.platoons.entries.map((e) => e.id)).toEqual(PLATOONS.map(([id]) => id));
  });
  it("have the printed movement and troopers", () => {
    expect(U.platoons.entries.map((e) => [e.id, e.mp.ground, e.mp.jump, e.troopers["inner-sphere"], e.troopers.clan])).toEqual(PLATOONS.map(([id, ground, jump, is, clan]) => [id, ground, jump, is, clan]));
  });
  it("have the printed price, five times for anti-'Mech training, and the printed Battle Values", () => {
    const prices = MASTER_RULES_REVISED_COST.units!.platoons;
    expect(U.platoons.entries.map((e) => [e.id, prices[priceRow(e.id) as keyof typeof prices]])).toEqual(PLATOONS.map(([id, , , , , price]) => [id, price]));
    expect(Object.keys(prices)).toHaveLength(12);
    expect(PLATOONS.map(([id]) => [id, BV1_UNITS.platoons[id]])).toEqual(PLATOONS.map(([id, , , , , , bv, antiMech]) => [id, { bv, antiMech }]));
  });
});

describe("the damage and range tables of a platoon (p. 62)", () => {
  it("print each column's bands: the most troopers that still deal 1, 2, 3 ... points", () => {
    // Laser or SRM: 1-2, 3-4 ... 27-28 (14 rows). Machine gun or flamer: 1-4, 5-7, 8-10, 11-13, 14-16, 17-19, 20-22, 23-25, 26-27, 28. Rifle: 1-4, 5-8, 9-12, 13-16, 17-20, 21-24, 25-28.
    expect(U.platoons.damage["laser-srm"]).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28]);
    expect(U.platoons.damage["mg-flamer"]).toEqual([4, 7, 10, 13, 16, 19, 22, 25, 27, 28]);
    expect(U.platoons.damage.rifle).toEqual([4, 8, 12, 16, 20, 24, 28]);
  });
  it("print each weapon's range row, hexes 0 to 6", () => {
    expect(U.platoons.range).toEqual({
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    });
  });
});

describe("the twenty suits: armor, movement, flags, stealth, price and Battle Value (pp. 63-71, 150, 155)", () => {
  const STANDARD = undefined;
  // id, tech base, armor points, movement, four-legged, makes leg and swarm attacks, stealth, price
  // Movement: undefined is the standard row of the Infantry Units Table (3 Jump / 1 Ground, p. 61); a suit whose entry prints no ground figure has the 1 of that row.
  const SUITS: [string, "clan" | "inner-sphere", number, SuitMove | undefined, boolean, boolean, readonly [number | null, number, number] | "mimetic" | undefined, number][] = [
    ["elemental", "clan", 10, STANDARD, false, true, undefined, 3_500_000],
    ["gnome", "clan", 14, { jump: 2 }, false, false, undefined, 5_250_000],
    ["salamander", "clan", 7, STANDARD, false, true, undefined, 3_325_000],
    ["sylph", "clan", 5, { ground: 1, mode: "vtol" }, false, true, undefined, 3_325_000],
    ["undine", "clan", 8, { ground: 1, submerged: 3, mode: "underwater" }, false, false, undefined, 3_500_000],
    ["standard-is", "inner-sphere", 9, STANDARD, false, true, undefined, 2_400_000],
    ["achileus", "inner-sphere", 6, STANDARD, false, true, [1, 4, 7], 1_920_000],
    ["cavalier", "inner-sphere", 9, STANDARD, false, true, undefined, 2_400_000],
    ["fa-shih", "inner-sphere", 7, STANDARD, false, true, undefined, 2_250_000],
    ["fenrir", "inner-sphere", 5, { ground: 4 }, true, false, undefined, 3_000_000],
    ["gray-death-light-scout", "inner-sphere", 4, { jump: 4 }, false, true, undefined, 1_650_000],
    ["gray-death-standard", "inner-sphere", 9, STANDARD, false, true, undefined, 2_400_000],
    ["infiltrator-stealth", "inner-sphere", 5, { ground: 2 }, false, false, [null, 3, 6], 1_800_000],
    ["infiltrator-mk-ii", "inner-sphere", 6, STANDARD, false, true, [1, 3, 6], 2_600_000],
    ["kage", "inner-sphere", 5, { jump: 4 }, false, true, [null, 3, 6], 1_850_000],
    ["kanazuchi", "inner-sphere", 15, { ground: 1 }, false, false, undefined, 3_300_000],
    ["longinus", "inner-sphere", 9, STANDARD, false, true, undefined, 2_550_000],
    ["raiden", "inner-sphere", 9, STANDARD, false, true, undefined, 2_400_000],
    ["purifier", "inner-sphere", 6, STANDARD, false, true, "mimetic", 2_400_000],
    ["sloth", "inner-sphere", 5, { ground: 3 }, true, false, undefined, 1_800_000],
  ];
  it("are these twenty, Clan first", () => {
    expect(U.suits!.entries.map((s) => s.id)).toEqual(SUITS.map(([id]) => id));
  });
  it("have the printed tech base, troopers, armor, movement, shape, attack flag and stealth", () => {
    expect(U.suits!.entries.map((s) => [s.id, s.techBase, s.troopers, s.armor, s.move, s.quad === true, s.antiMech, s.stealth])).toEqual(
      SUITS.map(([id, base, armor, move, quad, anti, stealth]) => [id, base, base === "clan" ? 5 : 4, armor, move, quad, anti, stealth]),
    );
  });
  it("have the printed price", () => {
    expect(Object.entries(MASTER_RULES_REVISED_COST.units!.suits).sort(([a], [b]) => a.localeCompare(b))).toEqual(SUITS.map(([id, , , , , , , price]) => [id, price]).sort(([a], [b]) => String(a).localeCompare(String(b))));
  });
  it("have the printed Battle Value of every weapon set the book values, and none for the Cavalier, the Raiden and the Gray Death Standard", () => {
    expect(BV1_UNITS.suits).toEqual({
      "elemental:flamer": { bv: 245 }, "elemental:machine-gun": { bv: 234 }, "elemental:small-laser": { bv: 279 },
      gnome: { bv: 360 }, salamander: { bv: 247 }, sylph: { bv: 211 }, undine: { bv: 168 },
      "standard-is:flamer": { bv: 150 }, "standard-is:machine-gun": { bv: 141 }, "standard-is:small-laser": { bv: 177 }, "standard-is:srm": { bv: 132 },
      "achileus:flamer": { bv: 88 }, "achileus:machine-gun": { bv: 86 }, "achileus:small-laser": { bv: 95 },
      "fa-shih:flamer": { bv: 87 }, "fa-shih:machine-gun": { bv: 85 }, "fa-shih:small-laser": { bv: 94 }, "fa-shih:tag": { bv: 75 },
      "fenrir:medium-pulse-laser": { bv: 222 }, "fenrir:small-pulse-lasers": { bv: 138 }, "fenrir:small-lasers": { bv: 148 }, "fenrir:machine-guns": { bv: 106 }, "fenrir:srm-4": { bv: 166 },
      "gray-death-light-scout:rifle-flamer": { bv: 63 }, "gray-death-light-scout:machine-gun": { bv: 65 }, "gray-death-light-scout:laser-srm": { bv: 74 },
      "infiltrator-stealth": { bv: 60 }, "infiltrator-mk-ii": { bv: 121 },
      "kage:flamer": { bv: 79 }, "kage:machine-gun": { bv: 77 }, "kage:small-laser": { bv: 88 }, "kage:tag": { bv: 63 },
      kanazuchi: { bv: 251 },
      "longinus:flamer": { bv: 168 }, "longinus:machine-gun": { bv: 159 }, "longinus:small-laser": { bv: 195 },
      "purifier:er-small-laser": { bv: 184 }, "purifier:narc": { bv: 89 }, "purifier:tag": { bv: 70 },
      sloth: { bv: 109 },
    });
  });
});

describe("the battle armor and anti-'Mech tables (pp. 63, 72, 73)", () => {
  it("print the Battle Armor Attack Table, 2D6 rows 2 to 12 by 1 to 5 troopers active", () => {
    expect(U.suits!.attack).toEqual([
      [1, 1, 1, 1, 1], // 2
      [1, 1, 1, 2, 2], // 3
      [1, 1, 2, 2, 2], // 4
      [1, 1, 2, 2, 3], // 5
      [1, 1, 2, 2, 3], // 6
      [1, 2, 2, 3, 3], // 7
      [1, 2, 2, 3, 4], // 8
      [1, 2, 3, 3, 4], // 9
      [1, 2, 3, 4, 4], // 10
      [1, 2, 3, 4, 5], // 11
      [1, 2, 3, 4, 5], // 12
    ]);
  });
  it("print the Battle Armor Missiles Table, 2D6 rows 2 to 12 by 2, 4, 6, 8 and 10 missiles fired", () => {
    expect(U.suits!.missiles).toEqual([
      [1, 1, 2, 2, 3], // 2
      [1, 2, 2, 3, 3], // 3
      [1, 2, 3, 3, 4], // 4
      [1, 2, 3, 4, 6], // 5
      [1, 2, 4, 4, 6], // 6
      [1, 3, 4, 5, 6], // 7
      [2, 3, 4, 5, 6], // 8
      [2, 3, 5, 6, 8], // 9
      [2, 3, 5, 7, 8], // 10
      [2, 4, 6, 8, 10], // 11
      [2, 4, 6, 8, 10], // 12
    ]);
  });
  it("print the leg, swarm and swarm hit location tables", () => {
    expect(U.antiMech.leg).toEqual({ platoon: [[22, 4], [16, 7], [10, 10], [5, 12], [1, null]], suit: [[4, 4], [3, 7], [2, 10], [1, 12]] });
    expect(U.antiMech.swarm).toEqual({ platoon: [[22, 7], [16, 10], [1, null]], suit: [[4, 7], [1, 10]], proneOrImmobile: -4 });
    expect(U.antiMech.swarmHits).toEqual(["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"]);
  });
});
