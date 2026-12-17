import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { playBoard, type BoardOrder } from "./board-actions";
import { newBoard } from "./board-state";
import { emptyMap } from "./format";
import { finishModeChange, modeChangeProblem, modeName, type ModeSheet } from "./modes";
import { testMech, withHits } from "./test-mech";
import type { BoardUnit } from "./units";
import { withModes, type UnitChoice } from "../ui/maps/unitChoices";

const field = emptyMap("Field", 8, 8);

const mechSheet = (): ModeSheet => {
  const base = testMech();
  return { name: "'Mech mode", role: "mech", move: 4, weapons: [], mech: { jump: 1, sinks: 10, locations: structuredClone(base.locations), slots: structuredClone(base.slots) } };
};
const vtolSheet = (): ModeSheet => ({
  name: "VTOL mode",
  role: "vehicle",
  move: 7,
  weapons: [],
  extra: {
    vehicle: { motive: "vtol", fusion: true, cruise: 7 },
    locations: { f: { armor: 10, structure: 5 }, l: { armor: 8, structure: 5 }, r: { armor: 8, structure: 5 }, b: { armor: 6, structure: 5 }, rot: { armor: 2, structure: 2 } },
  },
});

/** A transformable test unit in 'Mech mode, with both sheets. */
const ravelin = (patch: Partial<BoardUnit> = {}): BoardUnit =>
  testMech({ id: "r", name: "Ravelin RVL-1 ('Mech mode)", side: 0, column: 4, row: 6, modes: { sheets: [mechSheet(), vtolSheet()], now: "'Mech mode" }, ...patch });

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

describe("mode names and pairing", () => {
  it("names a mode by its sheet", () => {
    expect(modeName("mech", undefined)).toBe("'Mech mode");
    expect(modeName("vehicle", "vtol")).toBe("VTOL mode");
    expect(modeName("vehicle", "hydrofoil")).toBe("Hydrofoil mode");
  });

  it("joins library records with Conversion Gear and the same name, and leaves the rest alone", () => {
    const choice = (key: string, role: UnitChoice["role"], mode: string | undefined): UnitChoice =>
      ({ key, name: "Ravelin RVL-1", tons: 50, role, move: role === "mech" ? 4 : 7, ...(mode ? { conv: true, modeName: mode } : {}) }) as UnitChoice;
    const joined = withModes([choice("a", "mech", "'Mech mode"), choice("b", "vehicle", "VTOL mode"), choice("c", "mech", undefined)]);
    expect(joined[0]?.modes?.map((m) => m.name)).toEqual(["'Mech mode", "VTOL mode"]);
    expect(joined[1]?.modes).toHaveLength(2);
    expect(joined[2]?.modes).toBeUndefined();
    expect(withModes([choice("a", "mech", "'Mech mode")])[0]?.modes).toBeUndefined();
  });
});

describe("starting a mode change on the board", () => {
  it("takes the turn: the unit stands still, fires nothing and is refused other orders", () => {
    const started = played(board([ravelin()]), change);
    const unit = started.board.units[0];
    expect(unit?.modes?.changing).toBe("VTOL mode");
    expect(unit?.spent).toBe(0);
    expect(unit?.fired).toBe(true);
    expect(started.lines[0]).toMatch(/begins to change to VTOL mode/);
    expect(refused(started.board, { kind: "move", from: where, to: { column: 4, row: 5 }, jump: false })).toMatch(/is changing to VTOL mode/);
    expect(refused(started.board, change)).toMatch(/is changing to VTOL mode/);
  });

  it("refuses a unit that moved, fired, is prone, has a destroyed leg or a hit Conversion Gear", () => {
    expect(refused(board([ravelin({ spent: 1 })]), change)).toMatch(/moved or fired/);
    expect(refused(board([ravelin({ fired: true })]), change)).toMatch(/moved or fired/);
    expect(refused(board([ravelin({ prone: true })]), change)).toMatch(/prone/);
    const legless = ravelin();
    legless.locations = { ...legless.locations, LL: { armor: 0, structure: 0 } };
    expect(refused(board([legless]), change)).toMatch(/destroyed leg/);
    const gear = ravelin();
    gear.slots = { ...gear.slots, RA: [{ kind: "none", label: "Conversion Gear", hit: true }] };
    expect(modeChangeProblem(gear)).toMatch(/Conversion Gear jams/);
    expect(refused(board([ravelin()]), { kind: "mode", at: where, to: "Hover mode" })).toMatch(/has no Hover mode/);
  });
});

describe("the End Phase of a change", () => {
  it("swaps the sheet and carries the damage over by side", () => {
    const hurt = ravelin();
    hurt.locations = { ...hurt.locations, CT: { armor: 14, rear: 5, structure: 16 }, LA: { armor: 3, structure: 8 }, RT: { armor: 10, rear: 1, structure: 12 } };
    const started = played(board([hurt]), change);
    const ended = played(started.board, { kind: "endTurn" });
    const vtol = ended.board.units[0];
    expect(vtol?.role).toBe("vehicle");
    expect(vtol?.move).toBe(7);
    expect(vtol?.name).toBe("Ravelin RVL-1 (VTOL mode)");
    expect(vtol?.modes?.now).toBe("VTOL mode");
    expect(vtol?.modes?.changing).toBeUndefined();
    expect(vtol?.vehicle?.motive).toBe("vtol");
    // Front 6 lost, left 3, rear 3: marked off the VTOL's front, left and back.
    expect(vtol?.locations?.f).toEqual({ armor: 4, structure: 5 });
    expect(vtol?.locations?.l).toEqual({ armor: 5, structure: 5 });
    expect(vtol?.locations?.r).toEqual({ armor: 8, structure: 5 });
    expect(vtol?.locations?.b).toEqual({ armor: 3, structure: 5 });
    expect(ended.lines.join(" ")).toMatch(/changes to VTOL mode/);
  });

  it("fails the change when a critical hit strikes during it", () => {
    const started = played(board([ravelin()]), change);
    const unit = started.board.units[0];
    if (!unit) throw new Error("no unit");
    const done = finishModeChange(withHits(unit, "LA", 3));
    expect(done?.text).toMatch(/fails/);
    expect(done?.unit.role).toBe("mech");
    expect(done?.unit.modes?.changing).toBeUndefined();
  });

  it("keeps the rotor's damage and the 'Mech's slot hits for the return", () => {
    const vtol = ravelin({ modes: { sheets: [mechSheet(), vtolSheet()], now: "'Mech mode" } });
    const toVtol = finishModeChange({ ...withHits(vtol, "LA", 4), modes: { ...vtol.modes!, changing: "VTOL mode", critsAtStart: 1 } })?.unit;
    if (!toVtol) throw new Error("no change");
    toVtol.locations = { ...toVtol.locations, rot: { armor: 0, structure: 1 } };
    const toMech = finishModeChange({ ...toVtol, modes: { ...toVtol.modes!, changing: "'Mech mode", critsAtStart: 0 } })?.unit;
    expect(toMech?.role).toBe("mech");
    expect(toMech?.slots?.LA?.[4]?.hit).toBe(true);
    const back = finishModeChange({ ...toMech!, modes: { ...toMech!.modes!, changing: "VTOL mode", critsAtStart: 1 } })?.unit;
    expect(back?.locations?.rot).toEqual({ armor: 0, structure: 1 });
  });
});
