// Infantry against 'Mechs (Stardate Vol. 3 No. 4, pp. 255 and 258-259) on the map board: heat sinks, leg actuators, swarming, shaking a swarm off, and dispersing.
import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { checkUnit } from "./board-check";
import { hitsOn } from "./critical";
import { emptyMap, setHex, type MapFile } from "./format";
import { hitPlatoon } from "./infantry";
import { platoonDamage } from "./infantry-attacks";
import { heatAfter } from "./move";
import { INFANTRY_ATTACKS_ID, swarmLocation } from "./options/infantry-against-mechs";
import { NO_SELECTION, withOption, withSetting } from "./play-options";
import { testMech } from "./test-mech";
import { readBoard, type BoardUnit } from "./units";

const field = emptyMap("Field", 8, 8);
const laser = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, heat: 3, location: "CT" };
const on = withOption(NO_SELECTION, INFANTRY_ATTACKS_ID, true);

/** Red's platoon of 28, each doing half a point, stands behind nobody: it is next to Blue's 'Mech, which faces it. */
const foot = (patch: Partial<BoardUnit> = {}): BoardUnit => ({ id: "f", name: "Foot Platoon", tons: 0, side: 0, column: 4, row: 5, facing: 0, role: "infantry", move: 1, spent: 0, troopers: { left: 28, full: 28, divisor: 1, mechanized: false, hit: 0.5 }, ...patch });
const mech = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "m", name: "Blue", side: 1, column: 4, row: 4, facing: 3, sinks: 12, weapons: [laser], ...patch });
const board = (units: BoardUnit[] = [foot(), mech()], options = on, map: MapFile = field, patch: Partial<ClassicBoard> = {}): ClassicBoard => ({
  ...newBoard({ map: map.name, mapFile: map, edition: "total-warfare", options }, 1),
  phase: "play",
  accepted: [true, true],
  units,
  ...patch,
});
const spot = { column: 4, row: 4 };
const assault = (how: "sinks" | "foam" | "actuators" | "swarm", leg?: "left" | "right"): BoardOrder => ({ kind: "assault", from: { column: 4, row: 5 }, to: spot, how, ...(leg === undefined ? {} : { leg }) });

function played(from: ClassicBoard, order: BoardOrder, seed = 5, seat: 0 | 1 = 0): { board: ClassicBoard; line: string; mech: BoardUnit; foot: BoardUnit | undefined } {
  const result = playBoard(from, seat, order, seed);
  if ("error" in result) throw new Error(result.error);
  return { board: result.board, line: result.lines.join(" "), mech: result.board.units.find((unit) => unit.id === "m")!, foot: result.board.units.find((unit) => unit.id === "f") };
}
const refused = (from: ClassicBoard, order: BoardOrder, seat: 0 | 1 = 0): string => {
  const result = playBoard(from, seat, order, 5);
  return "error" in result ? result.error : "accepted";
};
function until(from: ClassicBoard, order: BoardOrder, line: RegExp, seat: 0 | 1 = 0): ReturnType<typeof played> {
  for (let seed = 1; seed < 4000; seed += 1) {
    const result = played(from, order, seed, seat);
    if (line.test(result.line)) return result;
  }
  throw new Error(`no seed gives ${String(line)}`);
}
/** Blue's 'Mech with the platoon on it, on Blue's turn or on Red's next one. */
const ridden = (turn: 1 | 2, active: 0 | 1, patch: Partial<BoardUnit> = {}, map = field): ClassicBoard =>
  board([mech({ riders: { unit: foot({ fired: true }), boarded: 1 }, ...patch })], on, map, { turn: { turn, active, seed: 1, initiative: null } });

describe("a platoon next to a 'Mech", () => {
  it("does its troopers' damage, half when it is dispersed", () => {
    expect([platoonDamage(foot()), platoonDamage(foot({ dispersed: true })), platoonDamage(foot({ troopers: { left: 7, full: 28, divisor: 1, mechanized: false, hit: 0.5 } }))]).toEqual([14, 7, 4]);
  });

  it("aims at the heat sinks at +2: a sink on 1-3, a leg on 4-5, the center torso on 6", () => {
    const sink = until(board(), assault("sinks"), /Location roll [1-3]\./);
    expect(sink.line).toMatch(/Gunnery 4 \+ aimed at the heat sinks 2 \(Stardate Vol\. 3 No\. 4, p\. 255\) = 6; rolled/);
    expect(hitsOn(sink.mech, "heatSink")).toBe(1);
    expect(sink.mech.phaseDamage).toBeUndefined();
    expect(heatAfter({ ...sink.mech, heat: 20 })).toBe(10);
    expect(until(board(), assault("sinks"), /Location roll [45]/).line).toMatch(/14 on the (left|right) leg/);
    expect(until(board(), assault("sinks"), /Location roll 6/).line).toMatch(/14 on the center torso/);
    // A 'Mech with no heat sink in its slots loses one of the engine's.
    expect(until(board([foot(), mech({ slots: { ...mech().slots, RT: [] } })]), assault("sinks"), /Location roll [1-3]\./).mech.sinks).toBe(11);
  });

  it("covers a sink in foam that water washes off", () => {
    const foamed = until(board(), assault("foam"), /covered in foam/);
    expect(foamed.mech).toMatchObject({ foam: 2 });
    expect(hitsOn(foamed.mech, "heatSink")).toBe(0);
    expect(heatAfter({ ...foamed.mech, heat: 20 })).toBe(10);
    expect(until(board(), assault("foam"), /misses the heat sinks/).mech.phaseDamage).toBeUndefined();
    const pond = setHex(field, 4, 3, { terrain: "depth-1" });
    const wet = played(board([mech({ foam: 2, facing: 0 })], on, pond, { turn: { turn: 1, active: 1, seed: 1, initiative: null } }), { kind: "move", from: spot, to: { column: 4, row: 3 }, jump: false }, 5, 1);
    expect(wet.mech.foam).toBeUndefined();
    expect(wet.line).toMatch(/washes the foam off/);
  });

  it("aims at the leg actuators of the leg it picks", () => {
    const struck = until(board(), assault("actuators", "right"), /In the right leg: (hip|foot|upper leg|lower leg)/);
    expect(["hip", "upperLeg", "lowerLeg", "foot"].reduce((sum, kind) => sum + hitsOn(struck.mech, kind as "hip", "RL"), 0)).toBe(1);
    expect(struck.mech.pending).toHaveLength(1);
    expect(until(board(), assault("actuators", "left"), /14 on the left leg/).line).toMatch(/Location roll [2-5]/);
    expect(until(board(), assault("actuators", "left"), /14 on the right leg/).line).toMatch(/Location roll [2-5]/);
  });

  it("needs a squad, the next hex, and a 'Mech that did not run or jump", () => {
    expect(refused(board([foot({ troopers: { left: 6, full: 28, divisor: 1, mechanized: false, hit: 0.5 } }), mech()]), assault("sinks"))).toMatch(/It takes 7 troopers/);
    expect(refused(board([foot({ row: 6 }), mech()]), { kind: "assault", from: { column: 4, row: 6 }, to: spot, how: "sinks" })).toMatch(/not in the next hex/);
    expect(refused(board([foot(), mech({ spent: 6 })]), assault("sinks"))).toMatch(/Blue ran this turn/);
    expect(refused(board([foot(), mech({ jumped: true, spent: 1 })]), assault("actuators"))).toMatch(/Blue jumped this turn/);
    expect(refused(board([foot({ fired: true }), mech()]), assault("sinks"))).toMatch(/has attacked this turn/);
    expect(refused(board([foot(), mech()], NO_SELECTION), assault("sinks"))).toMatch(/not switched on/);
    expect(refused(board([foot(), mech()], withSetting(on, INFANTRY_ATTACKS_ID, "foam", 0)), assault("foam"))).toMatch(/not switched on/);
    expect(refused(board([foot({ troopers: { left: 28, full: 28, divisor: 1, mechanized: false } }), mech()]), assault("sinks"))).toMatch(/no damage figure/);
  });
});

describe("a swarm", () => {
  it("climbs a slow 'Mech in the open at +3, and does no harm in its first turn", () => {
    const up = until(board(), assault("swarm"), /a success/);
    expect(up.line).toMatch(/Gunnery 4 \+ swarming 3 \(Stardate Vol\. 3 No\. 4, p\. 258\) = 7/);
    expect(up.foot).toBeUndefined();
    expect(up.mech.riders).toMatchObject({ unit: { id: "f" }, boarded: 1 });
    expect(up.mech.phaseDamage).toBeUndefined();
    expect(refused(up.board, { kind: "riders", at: spot, target: "mech" })).toMatch(/attacks from its next turn/);
    expect(until(board([foot({ hexes: 3 }), mech()]), assault("swarm"), /a success/).line).toMatch(/moved 3 hexes to it 1/);
    expect(refused(board([foot(), mech({ hexes: 3 })]), assault("swarm"))).toMatch(/moved 3 hexes/);
    expect(refused(board([foot(), mech()], on, setHex(field, 4, 4, { terrain: "rough" })), assault("swarm"))).toMatch(/clear ground, a road or in light woods/);
  });

  it("attacks once a turn from its second turn, by the swarm's own table", () => {
    expect([2, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(swarmLocation)).toEqual(["CT", "CT", "RT", "LT", "RA", "LA", "RL", "RL", "LL", "LL"]);
    const order: BoardOrder = { kind: "riders", at: spot, target: "mech" };
    const hit = until(ridden(2, 0), order, /14 on the right torso/);
    expect(hit.line).toMatch(/Location roll 5, the right torso/);
    expect(hit.mech.dented).toContain("RT");
    expect(refused(hit.board, order)).toMatch(/has attacked this turn/);
    expect(until(ridden(2, 0), order, /Location roll (9|10|11|12).*In the right torso: Double Heat Sink destroyed/).mech.phaseDamage).toBeUndefined();
    // Where armor is missing the damage doubles, or one critical hit is certain.
    const open = ridden(2, 0, { dented: ["LA"] });
    expect(until(open, order, /Location roll 8.*double damage/).line).toMatch(/28 on the left arm/);
    expect(until(open, order, /Location roll 8.*rolled [56], a critical hit/).line).toMatch(/14 on the left arm/);
    // The 'Mech's own side cannot give the platoon's orders.
    expect(refused(ridden(2, 1), order, 1)).toMatch(/Foot Platoon belongs to Red/);
  });

  it("may force the cockpit at +5 and kill the warrior", () => {
    const killed = until(ridden(2, 0), { kind: "riders", at: spot, target: "warrior" }, /the warrior killed/);
    expect(killed.line).toMatch(/forcing the cockpit 5 .* = 9/);
    expect(killed.mech.pilotHits).toBe(6);
  });

  it("is shaken off by a piloting roll at +2 from a 'Mech that neither moves nor fires", () => {
    const shake: BoardOrder = { kind: "shake", at: spot };
    const off = until(ridden(1, 1), shake, /the platoon is lost/, 1);
    expect(off.mech.riders).toBeUndefined();
    expect(off.line).toMatch(/Piloting 5 \+ 2 = 7/);
    const held = until(ridden(1, 1), shake, /holds on/, 1);
    expect(held.mech.riders).toBeDefined();
    expect(held.mech.prone).toBeUndefined();
    expect(refused(held.board, { kind: "move", from: spot, to: { column: 4, row: 5 }, jump: false }, 1)).toMatch(/used its arms/);
    expect(refused(ridden(1, 1, { spent: 1 }), shake, 1)).toMatch(/takes the whole turn/);
  });

  it("may be thrown by a jump, and is lost to a fall, deep water or another unit's weapon", () => {
    const jump: BoardOrder = { kind: "move", from: spot, to: { column: 4, row: 3 }, jump: true };
    expect(until(ridden(1, 1, { facing: 0 }), jump, /threw it off on a [1-4]/, 1).mech.riders).toBeUndefined();
    expect(until(ridden(1, 1, { facing: 0 }), jump, /holds on to Blue through the jump on a [56]/, 1).mech.riders).toBeDefined();
    const deep = setHex(field, 4, 3, { terrain: "depth-2" });
    expect(played(ridden(1, 1, { facing: 0, move: 6 }, deep), { ...jump, jump: false }, 5, 1).mech.riders).toBeUndefined();
    const gun = testMech({ id: "g", name: "Red Gun", side: 0, column: 4, row: 7, facing: 0, weapons: [laser] });
    const shot = ridden(2, 0);
    const lost = played({ ...shot, units: [...shot.units, gun] }, { kind: "fire", from: { column: 4, row: 7 }, to: spot });
    expect(lost.mech.riders).toBeUndefined();
    expect(lost.line).toMatch(/Foot Platoon is lost from Blue: the 'Mech was attacked/);
    // The platoon moves with the 'Mech as long as it walks.
    expect(played(ridden(1, 1, { facing: 0 }), { ...jump, jump: false }, 5, 1).mech).toMatchObject({ row: 3, riders: { boarded: 1 } });
  });

  it("is kept with a saved board, and is no fresh unit for a shared table", () => {
    const unit = mech({ riders: { unit: foot(), boarded: 3, acted: 4 }, foam: 2, dented: ["LT"] });
    const read = readBoard(field, JSON.parse(JSON.stringify({ units: [unit, foot({ dispersed: true })] }))).units;
    expect(read[0]).toMatchObject({ riders: { unit: { id: "f", troopers: { hit: 0.5 } }, boarded: 3, acted: 4 }, foam: 2, dented: ["LT"] });
    expect(read[1]?.dispersed).toBe(true);
    expect(checkUnit(foot({ dispersed: true }), new Map())).toMatch(/not fresh/);
    expect(checkUnit(foot({ troopers: { left: 28, full: 28, divisor: 1, mechanized: false, hit: 40 } }), new Map())).toMatch(/more damage than any weapon/);
    expect(checkUnit(foot(), new Map())).toBeNull();
  });
});

describe("dispersing", () => {
  it("costs 1 MP, halves what the platoon takes and does, and ends with its next turn", () => {
    const wide = played(board(), { kind: "disperse", at: { column: 4, row: 5 } });
    expect(wide.foot).toMatchObject({ dispersed: true, spent: 1 });
    expect(refused(wide.board, { kind: "disperse", at: { column: 4, row: 5 } })).toMatch(/dispersed already/);
    const gun = { ...laser, damage: 20, type: "DE" };
    // 20 points are 2 troopers, 4 in the open, and 1 when dispersed.
    expect(hitPlatoon(foot(), gun, 1, true).unit.troopers?.left).toBe(24);
    expect(hitPlatoon(foot({ dispersed: true }), gun, 1, true).unit.troopers?.left).toBe(27);
    const passed = playBoard(wide.board, 0, { kind: "endTurn" }, 5);
    if ("error" in passed) throw new Error(passed.error);
    expect(passed.board.units.find((unit) => unit.id === "f")?.dispersed).toBe(true);
    const back = playBoard(passed.board, 1, { kind: "endTurn" }, 5);
    if ("error" in back) throw new Error(back.error);
    expect(back.board.units.find((unit) => unit.id === "f")?.dispersed).toBeUndefined();
  });
});
