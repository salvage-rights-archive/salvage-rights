// Water by motive type on the Classic board (Movement Cost Table, p. 52): vessels only in water, surface craft across it
// at 1 MP, tracked and wheeled vehicles kept out of Depth 1+ unless amphibious, and the running bar for 'Mechs only.
import { describe, expect, it } from "vitest";
import { emptyMap, neighbours, setHex } from "./format";
import type { MapFile, TerrainKind } from "./format";
import { facingBetween, stepCost, waterMotive } from "./move";
import type { BoardUnit } from "./units";

/** The hex straight ahead of a unit on column 2, row 2 facing north (facing 0), so the step needs no turn. */
const AHEAD = neighbours(emptyMap("Water", 5, 5), 2, 2).find((place) => facingBetween({ column: 2, row: 2 }, place) === 0)!;

/** A unit on column 2, row 2 facing north. */
const vehicle = (motive: string, patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "v1",
  name: "Test craft",
  tons: 30,
  side: 0,
  column: 2,
  row: 2,
  facing: 0,
  role: "vehicle",
  weight: "light",
  move: 6,
  spent: 0,
  vehicle: { motive, fusion: true, cruise: 6 },
  ...patch,
});

const mech = (patch: Partial<BoardUnit> = {}): BoardUnit => ({ ...vehicle("tracked"), id: "m1", role: "mech", weight: "medium", vehicle: undefined, move: 4, ...patch });

/** A clear map with the unit's own hex and the hex ahead painted. */
function board(here: TerrainKind, ahead: TerrainKind): MapFile {
  let map = emptyMap("Water", 5, 5);
  map = setHex(map, 2, 2, { terrain: here });
  return setHex(map, AHEAD.column, AHEAD.row, { terrain: ahead });
}

const step = (map: MapFile, unit: BoardUnit) => stepCost(map, [unit], unit, AHEAD);

describe("water by motive type on the Classic board (p. 52)", () => {
  it("names how each motive type treats water", () => {
    expect(waterMotive(vehicle("hydrofoil"))).toBe("naval");
    expect(waterMotive(vehicle("submarine"))).toBe("naval");
    expect(waterMotive(vehicle("naval"))).toBe("naval");
    expect(waterMotive(vehicle("hover"))).toBe("surface");
    expect(waterMotive(vehicle("wige"))).toBe("surface");
    expect(waterMotive(vehicle("vtol"))).toBe("surface");
    expect(waterMotive(vehicle("tracked"))).toBe("barred");
    expect(waterMotive(vehicle("wheeled", { vehicle: { motive: "wheeled", fusion: true, cruise: 6, amphibious: true } }))).toBeUndefined();
    expect(waterMotive(mech())).toBeUndefined();
  });

  it("keeps a hydrofoil, naval vessel or submarine in water of Depth 1 or more, 1 MP a hex at any depth", () => {
    for (const motive of ["hydrofoil", "naval", "submarine"]) {
      expect(step(board("depth-1", "depth-2"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
      expect(step(board("depth-2", "water"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
      const ashore = step(board("depth-1", "clear"), vehicle(motive));
      expect(ashore.ok).toBe(false);
      if (!ashore.ok) expect(ashore.problem).toContain("moves only in water of Depth 1 or more");
    }
  });

  it("lets a submarine cross a sea floor, and keeps a surface vessel off it", () => {
    expect(step(board("seafloor", "seafloor"), vehicle("submarine"))).toMatchObject({ ok: true, cost: 1 });
    expect(step(board("seafloor", "seafloor"), vehicle("hydrofoil")).ok).toBe(false);
  });

  it("lets a hovercraft, WiGE or VTOL cross water of any depth at 1 MP, and run over it", () => {
    for (const motive of ["hover", "wige", "vtol"]) {
      expect(step(board("clear", "depth-2"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
      expect(step(board("depth-2", "water"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
      expect(step(board("depth-1", "clear"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
      expect(step(board("clear", "depth-1"), vehicle(motive, { spent: 6, move: 6 })).ok).toBe(true);
    }
  });

  it("keeps a tracked or wheeled vehicle out of Depth 1+ water unless it is amphibious", () => {
    for (const motive of ["tracked", "wheeled"]) {
      const wet = step(board("clear", "depth-1"), vehicle(motive));
      expect(wet.ok).toBe(false);
      if (!wet.ok) expect(wet.problem).toContain("amphibious");
      expect(step(board("clear", "clear"), vehicle(motive))).toMatchObject({ ok: true, cost: 1 });
    }
    const amphibious = vehicle("tracked", { vehicle: { motive: "tracked", fusion: true, cruise: 6, amphibious: true } });
    expect(step(board("clear", "depth-1"), amphibious).ok).toBe(true);
  });

  it("still lets a 'Mech wade at the water's cost and depth, and bars it from running in (p. 53)", () => {
    expect(step(board("clear", "depth-1"), mech())).toMatchObject({ ok: true, cost: 3 });
    const running = step(board("clear", "depth-1"), mech({ spent: 3 }));
    expect(running.ok).toBe(false);
  });
});
