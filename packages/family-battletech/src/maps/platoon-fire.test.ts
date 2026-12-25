// Weapon attacks by conventional infantry (Total Warfare pp. 213-217) and their field guns (TO:AUE p. 123), from the saved record to the hit.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog, type Catalog } from "../rules/catalog";
import { newInfantryRecord, type InfantryRecord } from "../rules/infantry/platoon";
import { infantryChoices, unitFromChoice } from "../ui/maps/unitChoices";
import { checkUnit } from "./board-check";
import { fireProblem, shoot, shotProblem, toHitTerms } from "./fire";
import { emptyMap } from "./format";
import { hitByPlatoon, hitPlatoon } from "./infantry";
import { endOfTurn, remaining } from "./move";
import { platoonVolley } from "./platoon-fire";
import { testMech } from "./test-mech";
import { readBoard, type BoardUnit } from "./units";
import { weaponRows } from "./weapon-rows";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const map = emptyMap("Field", 12, 12);
const table = (): ReadonlyMap<string, never> => new Map(Object.entries(weaponRows(catalog))) as never;

/** A saved platoon put on the board as the page does it. */
function placed(patch: Partial<InfantryRecord>, at = { column: 4, row: 8 }, side: 0 | 1 = 0): BoardUnit {
  const record = { ...newInfantryRecord({ year: 3060, name: "Foot", model: "Platoon" }, "i"), motive: "foot", primary: "inf-auto-rifle-is", secondary: { weapon: null, perSquad: 0 }, squads: 4, perSquad: 7, ...patch } as InfantryRecord;
  const choice = infantryChoices([{ id: "i", record } as never], catalog)[0];
  if (choice === undefined) throw new Error("no choice");
  return { ...unitFromChoice(choice, side, at, 0), id: `p${String(side)}` };
}
const target = (row: number): BoardUnit => testMech({ id: "m", name: "Blue", side: 1, column: 4, row, facing: 3 });
const troops = (patch: Partial<NonNullable<BoardUnit["troopers"]>>): BoardUnit => ({
  id: "t", name: "Troops", tons: 0, side: 1, column: 1, row: 1, facing: 0, role: "infantry", move: 1, spent: 0,
  troopers: { left: 28, full: 28, divisor: 1, mechanized: false, ...patch },
});

describe("a platoon's weapons from its record", () => {
  it("come to the board as one attack, with the range row and damage of its record sheet, and pass the shared table's check", () => {
    const foot = placed({});
    expect(foot.weapons).toHaveLength(1);
    const weapon = foot.weapons![0]!;
    // An auto-rifle has Base Range 1: 0, +2 and +4 at one, two and three hexes (Total Warfare p. 215).
    expect([weapon.short, weapon.medium, weapon.long, weapon.troops?.mods.slice(1)]).toEqual([1, 2, 3, [0, 2, 4]]);
    expect(Math.abs(weapon.damage - 28 * foot.troopers!.hit!) < 0.001).toBe(true);
    expect(checkUnit(foot, table())).toBeNull();
    expect(checkUnit({ ...foot, weapons: [{ ...weapon, damage: 90 }] }, table())).toMatch(/not one a platoon of its size could carry/);
    expect(checkUnit({ ...foot, weapons: [{ ...weapon, troops: { mods: [-2, 0, 0, 0, 0, 0] } }] }, table())).toMatch(/not one a platoon/);
    // A saved board keeps them.
    expect(readBoard(map, { units: [foot] }).units[0]?.weapons).toEqual(foot.weapons);
  });

  it("move as the record says: a hover platoon is no foot platoon", () => {
    const hover = placed({ motive: "hover", squads: 4, perSquad: 5 });
    expect(hover.move).toBe(5);
    expect(checkUnit(hover, table())).toBeNull();
  });
});

describe("a platoon's attack", () => {
  it("adds the hex's own modifier and no attacker movement (pp. 213, 215)", () => {
    const foot = { ...placed({}), spent: 1 };
    const { gunnery, terms } = toHitTerms(foot, target(6), foot.weapons![0]!, 2, 0, map);
    expect(gunnery).toBe(4);
    expect(terms).toEqual([{ label: "medium range", value: 2, page: 118, cite: "p. 215" }]);
    expect(shotProblem(map, [], foot, target(4), [])).toMatch(/reaches 3 hexes/);
  });

  it("rolls its troopers on the Cluster Hits Table: 15 troopers and a 7 are 9 hits (the example on p. 215)", () => {
    const lrm = troops({ left: 15, full: 15, hit: 0.44 });
    const lines = Array.from({ length: 60 }, (_, seed) => platoonVolley(lrm, seed + 1)).filter((one) => /roll 7:/.test(one.line));
    expect(lines.length > 0).toBe(true);
    expect(lines[0]).toMatchObject({ points: 4 });
    expect(lines[0]?.line).toMatch(/9 of 15 troopers hit/);
    // One trooper always hits, and more than 30 take two columns.
    expect(platoonVolley(troops({ left: 1, hit: 0.5 }), 1).line).toBe("1 of 1 troopers hit (p. 215), for 1 damage.");
    expect(platoonVolley(troops({ left: 36, full: 36, hit: 0.5 }), 1).line).toMatch(/^Cluster roll \d+ and \d+: /);
  });

  it("strikes a 'Mech in groups of two, each on its own location (p. 215)", () => {
    const foot = placed({});
    const mech = target(7);
    for (let seed = 1; seed < 40; seed += 1) {
      const shot = shoot([foot, mech], foot, mech, seed, map);
      expect(shot.units[0]?.fired).toBe(true);
      if (!/a hit/.test(shot.line)) continue;
      const total = Number(/ (\d+) points: /.exec(shot.line)?.[1]);
      const places = / points: ([^.]*)\./.exec(shot.line)?.[1]?.split("; ") ?? [];
      expect(places).toHaveLength(Math.ceil(total / 2));
      return;
    }
    throw new Error("no hit");
  });

  it("does its damage as it stands to another platoon, doubled in the open (p. 216)", () => {
    expect(hitByPlatoon(troops({}), 6, false, 1, false).unit.troopers?.left).toBe(22);
    expect(hitByPlatoon(troops({}), 6, false, 1, true).unit.troopers?.left).toBe(16);
    const burst = hitByPlatoon(troops({}), 6, true, 1, false);
    const lost = 28 - (burst.unit.troopers?.left ?? 0);
    expect(lost >= 7 && lost <= 12).toBe(true);
  });

  it("takes two points for each mechanized trooper, and keeps the odd one (the example on p. 217)", () => {
    const mech = troops({ mechanized: true });
    const hit = hitByPlatoon(mech, 15, false, 1, false);
    expect(hit.unit.troopers).toMatchObject({ left: 21, hurt: true });
    // In the open: 15 x 2 = 30 points, 15 troopers.
    expect(hitByPlatoon(mech, 15, false, 1, true).unit.troopers).toEqual({ left: 13, full: 28, divisor: 1, mechanized: true });
    expect(hitByPlatoon(hit.unit, 1, false, 1, false).unit.troopers).toEqual({ left: 20, full: 28, divisor: 1, mechanized: true });
    // Burst fire too: a machine gun's 2D6 takes six troopers at most, not twice what it rolls.
    for (let seed = 1; seed < 40; seed += 1) {
      const gun = hitPlatoon(mech, { name: "Machine Gun", short: 1, medium: 2, long: 3, damage: 2, type: "DB, AI" }, seed, false);
      expect(28 - (gun.unit.troopers?.left ?? 0) <= 6).toBe(true);
    }
  });
});

describe("what holds a platoon's fire", () => {
  it("two support weapons a squad: a foot platoon moves or shoots, not both", () => {
    const heavy = placed({});
    const still: BoardUnit = { ...heavy, weapons: heavy.weapons!.map((one) => ({ ...one, troops: { ...one.troops!, still: true as const } })) };
    expect(shotProblem(map, [], { ...still, spent: 1 }, target(7))).toMatch(/moves or shoots, not both/);
    const shot = shoot([still, target(7)], still, target(7), 1, map);
    expect(shot.units[0]?.planted).toBe(true);
    expect(remaining(shot.units[0]!)).toBe(0);
    expect(endOfTurn(shot.units, 1)[0]?.planted).toBeUndefined();
  });

  it("a Non-Penetrating weapon cannot hurt a 'Mech (p. 215)", () => {
    const foot = placed({});
    const soft: BoardUnit = { ...foot, weapons: foot.weapons!.map((one) => ({ ...one, troops: { ...one.troops!, soft: true as const } })) };
    expect(shotProblem(map, [], soft, target(7))).toMatch(/Non-Penetrating/);
    expect(shotProblem(map, [], soft, { ...troops({}), column: 4, row: 7 })).toBeNull();
  });

  it("a field gun reaches past the rifles, needs its crew, and cannot fire after moving (TO:AUE p. 123)", () => {
    const guns = placed({ motive: "motorized", fieldGun: { weapon: "ac-5-is", count: 1 } as InfantryRecord["fieldGun"] });
    const gun = guns.weapons?.find((one) => one.crew !== undefined);
    expect(gun).toMatchObject({ name: "Autocannon/5", crew: 8 });
    expect(checkUnit(guns, table())).toBeNull();
    expect(fireProblem(guns)).toBeNull();
    const far = { ...target(1), row: 1 };
    expect(shotProblem(map, [], guns, far)).toBeNull();
    expect(shotProblem(map, [], { ...guns, spent: 1 }, far)).toMatch(/reaches 3 hexes/);
    expect(shotProblem(map, [], { ...guns, troopers: { ...guns.troopers!, left: 7 } }, far)).toMatch(/reaches 3 hexes/);
    // Against another platoon in reach of the rifles, the rifles fire.
    const near: BoardUnit = { ...troops({}), column: 4, row: 7 };
    expect(shoot([guns, near], guns, near, 1, map).line).toMatch(/fires its Auto-Rifle/i);
  });

  it("a platoon kept without weapons says what to do", () => {
    expect(shotProblem(map, [], { ...troops({}), side: 0, column: 4, row: 8 }, target(7))).toMatch(/Place it again from your library/);
  });
});
