// Clubbing (Stardate Vol. 3 No. 2, pp. 81-84) on the map board: a limb blown off, picked up, swung and broken, and the variants a table may switch off.
import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { checkUnit } from "./board-check";
import { criticalChance, type CritSlot } from "./critical";
import { damageLocation } from "./damage";
import { emptyMap } from "./format";
import { heatAfter } from "./move";
import { CLUBBING_ID, clubDamage } from "./options/clubbing";
import { NO_SELECTION, withOption, withSetting } from "./play-options";
import { rulesFor } from "./play-options-registry";
import { turnHeatParts } from "./play-options";
import { seedForTotal, slotsOf, testMech, withHits } from "./test-mech";
import { readBoard, type BoardUnit } from "./units";

const field = emptyMap("Field", 8, 8);
const arm = (): CritSlot[] => [
  { kind: "shoulder", label: "Shoulder" },
  { kind: "upperArm", label: "Upper Arm Actuator" },
  { kind: "lowerArm", label: "Lower Arm Actuator" },
  { kind: "hand", label: "Hand Actuator" },
  { kind: "weapon", label: "Medium Laser", mount: "arm-laser" },
];
const laser = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, heat: 3, location: "RA" };
const club = { code: "LA", of: "Wreck", hazards: [] as NonNullable<BoardUnit["club"]>["hazards"] };

/** Red, with two whole arms, stands next to Blue; each faces the other. */
const red = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "r", name: "Red", side: 0, column: 4, row: 5, facing: 0, slots: { ...slotsOf(), LA: arm(), RA: arm() }, weapons: [laser], ...patch });
const blue = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "b", name: "Blue", side: 1, column: 4, row: 4, facing: 3, ...patch });

/** The rule with only the variants named. */
const only = (...on: string[]) => ["broken", "balance", "heat", "shoulder", "exploding"].reduce((held, id) => withSetting(held, CLUBBING_ID, id, on.includes(id) ? 1 : 0), withOption(NO_SELECTION, CLUBBING_ID, true));

const board = (units: BoardUnit[], options = only()): ClassicBoard => ({ ...newBoard({ map: field.name, mapFile: field, edition: "total-warfare", options }, 1), phase: "play", accepted: [true, true], units });

const swing = (overhead = false): BoardOrder => ({ kind: "club", from: { column: 4, row: 5 }, to: { column: 4, row: 4 }, overhead });
const grab: BoardOrder = { kind: "grab", at: { column: 4, row: 5 } };

function played(from: ClassicBoard, order: BoardOrder, seed = 5): { red: BoardUnit; blue: BoardUnit; line: string; board: ClassicBoard } {
  const result = playBoard(from, 0, order, seed);
  if ("error" in result) throw new Error(result.error);
  const find = (id: string): BoardUnit => result.board.units.find((unit) => unit.id === id)!;
  return { red: find("r"), blue: find("b"), line: result.lines.join(" "), board: result.board };
}
const refused = (from: ClassicBoard, order: BoardOrder): string => {
  const result = playBoard(from, 0, order, 5);
  return "error" in result ? result.error : "accepted";
};
/** The first outcome, over the seeds, whose line matches. */
function until(from: ClassicBoard, order: BoardOrder, line: RegExp): ReturnType<typeof played> {
  for (let seed = 1; seed < 4000; seed += 1) {
    const result = played(from, order, seed);
    if (line.test(result.line)) return result;
  }
  throw new Error(`no seed gives ${String(line)}`);
}

describe("clubbing", () => {
  it("does a point for every 5 tons, halved for each arm actuator lost", () => {
    expect([0, 1, 2, 3, 4].map((lost) => clubDamage(80, lost))).toEqual([16, 8, 4, 2, 1]);
    expect([clubDamage(50, 0), clubDamage(75, 1), clubDamage(55, 1)]).toEqual([10, 8, 6]);
  });

  it("leaves a limb in the hex when a critical hit or a lost torso takes it off, with what may still go off in it", () => {
    const slots = { ...slotsOf(), LA: [...arm(), { kind: "weapon", label: "PPC", mount: "p" }, { kind: "weapon", label: "PPC", mount: "p" }, { kind: "ammo", label: "SRM 6 Ammo", mount: "s", boom: 10 }, { kind: "ammo", label: "AC/5 Ammo", mount: "g", hit: true }] as CritSlot[] };
    const off = criticalChance(testMech({ slots, column: 3, row: 2 }), "LA", seedForTotal(12)).unit;
    expect(off.limbs).toEqual([{ code: "LA", of: "Hunchback", column: 3, row: 2, hazards: ["ppc", "missiles"] }]);
    expect(damageLocation(testMech(), "LT", 22, false).unit.limbs?.map((limb) => limb.code)).toEqual(["LA"]);
    // An arm shot to pieces leaves nothing to swing.
    expect(damageLocation(testMech(), "LA", 14, false).unit.limbs).toBeUndefined();
  });

  it("is picked up by a 'Mech in the hex with two working hands, and takes its attacks for the turn", () => {
    const limb = { ...club, column: 4, row: 5 };
    const start = board([red(), blue({ limbs: [limb] })]);
    const result = played(start, grab);
    expect(result.red).toMatchObject({ club, fired: true, arms: "spent" });
    expect(result.blue.limbs).toBeUndefined();
    expect(refused(result.board, swing())).toBe("Red has used its arms this turn.");
    expect(refused(board([red(), blue()]), grab)).toBe("No arm or leg lies in this hex.");
    expect(refused(board([red({ slots: slotsOf() }), blue({ limbs: [limb] })]), grab)).toMatch(/two working hands; Red has none on its right arm/);
    expect(refused(board([red({ fired: true }), blue({ limbs: [limb] })]), grab)).toMatch(/has fired/);
    expect(refused(board([red(), blue({ limbs: [limb] })], NO_SELECTION), grab)).toBe("Clubbing is not switched on for this unit.");
  });

  it("goes off at 20 points when it is booby-trapped", () => {
    const start = board([red(), blue({ limbs: [{ ...club, column: 4, row: 5 }] })], withSetting(only(), CLUBBING_ID, "traps", 3));
    const blast = until(start, grab, /explodes for 20 points/);
    expect(blast.red.club).toBeUndefined();
    expect(until(start, grab, /rolled 9, none/).red.club).toEqual(club);
  });

  it("hits on 4 with the movement and actuator modifiers, on the punch table", () => {
    const hit = until(board([red({ club }), blue()]), swing(), /a hit/);
    expect(hit.line).toMatch(/Club 4 = 4; rolled \d+, a hit\. 10 on the /);
    expect(hit.line).not.toMatch(/leg/);
    expect(hit.red).toMatchObject({ club, fired: true, arms: "spent" });
    const hurt = withHits(red({ club }), "LA", 1, 2);
    expect(until(board([hurt, blue({ hexes: 3 })]), swing(), /a hit/).line).toMatch(/Club 4 \+ target moved 3 hexes 1 \(p\. 117\) \+ 2 arm actuators out 4 \(Stardate Vol\. 3 No\. 2, p\. 81\) = 9; rolled \d+, a hit\. 3 on the/);
    // No heat, no broken club and no lost balance: those variants are off.
    expect([hit.red.heatBuilt, hit.red.prone]).toEqual([undefined, undefined]);
  });

  it("is refused out of reach, behind, after an arm weapon was fired, and with a shoulder hit", () => {
    expect(refused(board([red({ club }), blue({ row: 3 })]), swing())).toBe("There is no unit on that hex.");
    expect(refused(board([red({ club, facing: 3 }), blue()]), swing())).toMatch(/not in front of Red/);
    expect(refused(board([red(), blue()]), swing())).toBe("Red holds no club.");
    expect(refused(board([withHits(red({ club }), "RA", 0), blue()]), swing())).toMatch(/shoulder hit/);
    const shot = played(board([red({ club }), blue()]), { kind: "fire", from: { column: 4, row: 5 }, to: { column: 4, row: 4 } });
    expect(shot.red.arms).toBe("fired");
    expect(refused(shot.board, swing())).toMatch(/has fired an arm-mounted weapon/);
    // A torso weapon does not stop the swing.
    const torso = played(board([red({ club, weapons: [{ ...laser, location: "CT" }] }), blue()]), { kind: "fire", from: { column: 4, row: 5 }, to: { column: 4, row: 4 } });
    expect(refused(torso.board, swing())).toBe("accepted");
  });

  it("ends the 'Mech's movement, and its arms are free again on its next turn", () => {
    const after = played(board([red({ club }), blue()]), swing());
    expect(refused(after.board, { kind: "move", from: { column: 4, row: 5 }, to: { column: 4, row: 6 }, jump: false })).toMatch(/used its arms/);
    const first = playBoard(after.board, 0, { kind: "endTurn" }, 5);
    if ("error" in first) throw new Error(first.error);
    const second = playBoard(first.board, 1, { kind: "endTurn" }, 5);
    if ("error" in second) throw new Error(second.error);
    expect(second.board.units.find((unit) => unit.id === "r")?.arms).toBeUndefined();
  });

  it("breaks after a hit on 8 or more, less 1 for each actuator lost, and what is left in it may go off", () => {
    const armed = board([red({ club: { ...club, hazards: ["flamer"] } }), blue()], only("broken", "exploding"));
    const burnt = until(armed, swing(), /flamer fuel: 6 or more sets it off; rolled \d+, and it catches Blue: 6 heat/);
    expect(burnt.red.club).toBeUndefined();
    expect(burnt.blue.heatBuilt).toBe(6);
    expect(until(armed, swing(), /catches Red: 6 heat/).red.heatBuilt).toBe(6);
    const shells = board([red({ club: { ...club, hazards: ["missiles"] } }), blue()], only("broken", "exploding"));
    expect(until(shells, swing(), /missile reloads: 8 or more sets it off; rolled \d+, and it catches/).line).toMatch(/catches (Red|Blue): 12 on the/);
    expect(until(board([withHits(red({ club }), "LA", 1), blue()], only("broken")), swing(), /rolled 8 - 1, and it holds/).red.club).toEqual(club);
    // Broken clubs off: it never breaks.
    for (let seed = 1; seed < 60; seed += 1) expect(played(board([red({ club }), blue()]), swing(), seed).red.club).toEqual(club);
  });

  it("makes 2 heat, and asks two piloting rolls of the attacker", () => {
    expect(played(board([red({ club }), blue()], only("heat")), swing()).red.heatBuilt).toBe(2);
    const start = board([red({ club }), blue()], only("balance"));
    const one = until(start, swing(), /keeps its feet.*loses its balance|loses its balance.*keeps its feet/);
    expect([one.red.prone, one.blue.phaseDamage, one.red.arms]).toEqual([undefined, undefined, "spent"]);
    expect(until(start, swing(), /loses its balance.*loses its balance/).red.prone).toBe(true);
    expect(until(start, swing(), /keeps its feet.*keeps its feet.*a hit/).blue.phaseDamage).toBe(10);
  });

  it("may lock a shoulder on an overhead swing, which stops the arm and adds heat until it is freed", () => {
    const start = board([red({ club }), blue()], only("shoulder"));
    const locked = until(start, swing(true), /locks at the shoulder/);
    expect(locked.blue.phaseDamage).toBeUndefined();
    const frozen = red({ frozen: "RA", club });
    const rules = rulesFor(only("shoulder"), "total-warfare");
    expect(turnHeatParts(frozen, null, rules)).toMatchObject([{ label: "a frozen shoulder", value: 1 }]);
    const held = board([frozen, blue()], only("shoulder"));
    expect(refused(held, swing())).toMatch(/locked at the shoulder/);
    expect(refused(held, { kind: "fire", from: { column: 4, row: 5 }, to: { column: 4, row: 4 } })).toMatch(/Every weapon on Red is out of action/);
    const thaw = (heat: number): BoardOrder => ({ kind: "thaw", at: { column: 4, row: 5 }, heat });
    const free = played(held, thaw(12));
    expect([free.red.frozen, free.red.heatBuilt, free.red.arms]).toEqual([undefined, 12, "thawing"]);
    expect(until(held, thaw(4), /stays locked/).red).toMatchObject({ frozen: "RA", heatBuilt: 4 });
    expect([refused(held, thaw(1)), refused(held, thaw(13))]).toEqual(["Freeing a shoulder takes 2 to 12 heat.", "Freeing a shoulder takes 2 to 12 heat."]);
    expect(heatAfter({ ...free.red, heat: 0 })).toBe(2);
  });

  it("rolls a hit to the head again once unless the swing was overhead", () => {
    const start = board([red({ club }), blue()], only("shoulder"));
    expect(until(start, swing(), /rolled again, as the swing was not overhead/).blue.phaseDamage).toBe(10);
    expect(until(start, swing(true), /a hit\. 10 on the head/).line).not.toMatch(/rolled again/);
  });

  it("is kept with a saved board, and is no fresh unit for a shared table", () => {
    const unit = red({ club: { ...club, hazards: ["ppc"] }, frozen: "LA", arms: "fired", limbs: [{ ...club, column: 2, row: 2 }] });
    const read = readBoard(field, JSON.parse(JSON.stringify({ units: [unit] }))).units[0];
    expect(read).toMatchObject({ club: { ...club, hazards: ["ppc"] }, frozen: "LA", arms: "fired", limbs: [{ ...club, column: 2, row: 2 }] });
    expect(checkUnit(red({ club, weapons: [] }), new Map())).toMatch(/not fresh/);
  });
});
