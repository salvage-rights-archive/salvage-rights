import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { isOut } from "./damage";
import { emptyMap } from "./format";
import { finishModeChange, modeChangeProblem, modeName, strikeOnSheet, wearMode, type ModeSheet } from "./modes";
import { weaponArcs } from "./arcs";
import { testMech, withHits } from "./test-mech";
import type { BoardUnit } from "./units";
import { unitFromChoice, withModes, type UnitChoice } from "../ui/maps/unitChoices";

const field = emptyMap("Field", 8, 8);

const mechMode: ModeSheet = { name: "'Mech mode", role: "mech", move: 4, jump: 1 };
const vtolMode: ModeSheet = { name: "VTOL mode", role: "vtol", move: 7, vehicle: { motive: "vtol", fusion: true, cruise: 7 }, rotor: { armor: 2, structure: 3 } };
const trackMode: ModeSheet = { name: "Tracked mode", role: "vehicle", move: 4, vehicle: { motive: "tracked", fusion: true, cruise: 4 } };

/** A transformable test unit on its one 'Mech sheet, in 'Mech mode. */
const ravelin = (patch: Partial<BoardUnit> = {}): BoardUnit =>
  testMech({ id: "r", name: "Ravelin RVL-1 ('Mech mode)", side: 0, column: 4, row: 6, modes: { sheets: [mechMode, vtolMode], now: "'Mech mode", rotor: { armor: 2, structure: 3 } }, ...patch });
const inVtol = (patch: Partial<BoardUnit> = {}): BoardUnit => wearMode(ravelin(patch), vtolMode);

const board = (units: BoardUnit[]): ClassicBoard => ({ ...newBoard({ map: field.name, mapFile: field }, 1), phase: "play", accepted: [true, true], units });
const where = { column: 4, row: 6 };
const change: BoardOrder = { kind: "mode", at: where, to: "VTOL mode" };

function played(from: ClassicBoard, order: BoardOrder): { board: ClassicBoard; lines: string[] } {
  const result = playBoard(from, 0, order, 5);
  if ("error" in result) throw new Error(result.error);
  return result;
}
const refused = (from: ClassicBoard, order: BoardOrder): string => {
  const result = playBoard(from, 0, order, 5);
  return "error" in result ? result.error : "accepted";
};

describe("mode names and the one sheet", () => {
  it("names a mode by its kind", () => {
    expect(modeName("mech", undefined)).toBe("'Mech mode");
    expect(modeName("vtol", "vtol")).toBe("VTOL mode");
    expect(modeName("vehicle", "hydrofoil")).toBe("Hydrofoil mode");
  });

  it("places a transformable unit on its 'Mech sheet whichever mode is picked", () => {
    const base = testMech();
    const mech = { key: "a", name: "Ravelin RVL-1", tons: 30, role: "mech", move: 4, conv: true, modeName: "'Mech mode", mech: { jump: 1, locations: base.locations, slots: base.slots }, weapons: [] } as UnitChoice;
    const vtol = { key: "b", name: "Ravelin RVL-1", tons: 30, role: "vtol", move: 7, conv: true, modeName: "VTOL mode", extra: { vehicle: { motive: "vtol", fusion: true, cruise: 7 }, locations: { f: { armor: 5, structure: 3 }, rot: { armor: 2, structure: 3 } } } } as UnitChoice;
    const plain = { key: "c", name: "Locust", tons: 20, role: "mech", move: 6 } as UnitChoice;
    const joined = withModes([mech, vtol, plain]);
    expect(joined[2]?.modes).toBeUndefined();
    const placed = unitFromChoice(joined[1] as UnitChoice, 0, where, 0);
    expect(placed.name).toBe("Ravelin RVL-1 (VTOL mode)");
    expect(placed.role).toBe("vtol");
    expect(placed.move).toBe(7);
    expect(placed.locations?.CT).toBeDefined();
    expect(placed.locations?.f).toBeUndefined();
    expect(placed.slots?.CT).toBeDefined();
    expect(placed.jump).toBeUndefined();
    expect(placed.modes?.rotor).toEqual({ armor: 2, structure: 3 });
    expect(unitFromChoice(joined[0] as UnitChoice, 0, where, 0).jump).toBe(1);
  });
});

describe("starting a mode change", () => {
  it("takes the turn: the unit stands still, fires nothing and is refused other orders", () => {
    const started = played(board([ravelin()]), change);
    const unit = started.board.units[0];
    expect(unit?.modes?.changing).toBe("VTOL mode");
    expect(unit?.spent).toBe(0);
    expect(unit?.fired).toBe(true);
    expect(refused(started.board, { kind: "move", from: where, to: { column: 4, row: 5 }, jump: false })).toMatch(/is changing to VTOL mode/);
  });

  it("refuses what locks the mode, with the Land-Air 'Mech's limits on flight", () => {
    expect(refused(board([ravelin({ spent: 1 })]), change)).toMatch(/moved or fired/);
    expect(refused(board([ravelin({ prone: true })]), change)).toMatch(/prone/);
    expect(refused(board([withHits(ravelin(), "CT", 3)]), change)).toMatch(/gyro hit/);
    expect(refused(board([withHits(ravelin(), "LL", 1)]), change)).toMatch(/actuator hit/);
    expect(refused(board([withHits(ravelin(), "LL", 3)]), change)).toBe("accepted");
    expect(refused(board([ravelin({ modes: { sheets: [mechMode, vtolMode], now: "'Mech mode", rotor: { armor: 0, structure: 0 } } })]), change)).toMatch(/rotor is destroyed/);
    const gear = ravelin();
    gear.slots = { ...gear.slots, RA: [{ kind: "none", label: "Conversion Gear", hit: true }] };
    expect(modeChangeProblem(gear)).toMatch(/Conversion Gear jams/);
    // A ground vehicle mode is the QuadVee's: a gyro hit does not stop the change.
    const tripod = testMech({ modes: { sheets: [mechMode, trackMode], now: "'Mech mode" } });
    expect(modeChangeProblem(withHits(tripod, "CT", 3), "Tracked mode")).toBeNull();
  });

  it("locks a rotor-wing vehicle in its mode once its rotor, which is also its wing, is destroyed", () => {
    const wigeMode: ModeSheet = { name: "WiGE mode", role: "vehicle", move: 6, vehicle: { motive: "wige", fusion: true, cruise: 6 } };
    const box = { armor: 5, structure: 3 };
    const rotorWing = (rot: { armor: number; structure: number }): BoardUnit => ({
      ...testMech({ id: "b", name: "Bartizan BTZ-1", modes: { sheets: [vtolMode, wigeMode], now: "VTOL mode" } }),
      role: "vtol",
      vehicle: { motive: "vtol", fusion: true, cruise: 8 },
      locations: { f: box, l: box, r: box, b: box, rot },
    });
    expect(modeChangeProblem(rotorWing({ armor: 2, structure: 3 }), "WiGE mode")).toBeNull();
    expect(modeChangeProblem(rotorWing({ armor: 0, structure: 0 }), "WiGE mode")).toMatch(/wing it folds into/);
    expect(modeChangeProblem(rotorWing({ armor: 0, structure: 0 }))).toMatch(/locked in its mode/);
  });
});

describe("the End Phase of a change", () => {
  it("keeps the one sheet: the same locations, slots and damage, and the new mode's movement", () => {
    const hurt = ravelin();
    hurt.locations = { ...hurt.locations, CT: { armor: 14, rear: 5, structure: 16 } };
    const started = played(board([withHits(hurt, "LA", 4)]), change);
    const ended = played(started.board, { kind: "endTurn" });
    const vtol = ended.board.units[0];
    expect(vtol?.role).toBe("vtol");
    expect(vtol?.move).toBe(7);
    expect(vtol?.name).toBe("Ravelin RVL-1 (VTOL mode)");
    expect(vtol?.vehicle?.motive).toBe("vtol");
    expect(vtol?.locations?.CT).toEqual({ armor: 14, rear: 5, structure: 16 });
    expect(vtol?.slots?.LA?.[4]?.hit).toBe(true);
    expect(vtol?.jump).toBeUndefined();
    const back = finishModeChange({ ...(vtol as BoardUnit), modes: { ...(vtol?.modes as NonNullable<BoardUnit["modes"]>), changing: "'Mech mode", critsAtStart: 1 } })?.unit;
    expect(back?.role).toBe("mech");
    expect(back?.jump).toBe(1);
    expect(back?.vehicle).toBeUndefined();
  });

  it("fails the change when a critical hit strikes during it", () => {
    const started = played(board([ravelin()]), change).board.units[0] as BoardUnit;
    const done = finishModeChange(withHits(started, "LA", 4));
    expect(done?.text).toMatch(/fails/);
    expect(done?.unit.role).toBe("mech");
  });
});

describe("damage in a vehicle mode lands on the 'Mech sheet", () => {
  it("in VTOL mode: 'Mech locations or the rotor box, never vehicle locations, and the unit is not out for a lost arm", () => {
    let unit = inVtol();
    let seed = 1;
    for (let n = 0; n < 40; n += 1) {
      const hit = strikeOnSheet(unit, [5], n % 2 === 0 ? "front" : "left", seed, false);
      unit = hit.unit;
      seed = hit.seed;
    }
    expect(Object.keys(unit.locations ?? {}).every((code) => ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"].includes(code))).toBe(true);
    const lost = Object.values(unit.locations ?? {}).reduce((n, loc) => n + (loc?.armor ?? 0), 0);
    expect(lost).toBeLessThan(Object.values(inVtol().locations ?? {}).reduce((n, loc) => n + (loc?.armor ?? 0), 0));
    const armless = inVtol();
    armless.locations = { ...armless.locations, LA: { armor: 0, structure: 0 } };
    expect(isOut(armless)).toBe(false);
  });

  it("a destroyed rotor brings it down and keeps it from flying again", () => {
    const low = inVtol({ modes: { sheets: [mechMode, vtolMode], now: "'Mech mode", rotor: { armor: 0, structure: 1 } } });
    let unit = low;
    let seed = 3;
    for (let n = 0; n < 30 && (unit.modes?.rotor?.structure ?? 1) > 0; n += 1) {
      const hit = strikeOnSheet(unit, [10], "front", seed, false);
      unit = hit.unit;
      seed = hit.seed;
    }
    expect(unit.modes?.rotor?.structure).toBe(0);
    expect(unit.vehicle?.immobile).toBe(true);
    // On a clean sheet a lost rotor bars only the way back into the air.
    const crashed = inVtol({ modes: { sheets: [mechMode, vtolMode], now: "'Mech mode", rotor: { armor: 0, structure: 0 } } });
    expect(modeChangeProblem(crashed, "'Mech mode")).toBeNull();
    expect(modeChangeProblem(wearMode(crashed, mechMode), "VTOL mode")).toMatch(/rotor is destroyed/);
  });

  it("on its tracks: the 'Mech combat rules, as a QuadVee's", () => {
    const tracked = wearMode(testMech({ modes: { sheets: [mechMode, trackMode], now: "'Mech mode" } }), trackMode);
    const hit = strikeOnSheet(tracked, [5, 5, 5], "front", 7, false);
    expect(Object.keys(hit.unit.locations ?? {})).toContain("CT");
    expect(hit.places).toHaveLength(3);
  });

  it("fires 'Mech-mounted weapons in fixed arcs, legs aft in flight", () => {
    expect(weaponArcs({ role: "vtol" }, { location: "LL" }).arcs).toEqual(["rear"]);
    expect(weaponArcs({ role: "vehicle" }, { location: "LL" }).arcs).toEqual(["front"]);
    expect(weaponArcs({ role: "vtol" }, { location: "RA" })).toEqual({ arcs: ["front", "right"], turns: "feet" });
    expect(weaponArcs({ role: "vtol" }, { location: "CT", rear: true }).arcs).toEqual(["rear"]);
  });
});
