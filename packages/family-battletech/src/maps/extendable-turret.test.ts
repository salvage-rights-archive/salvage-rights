// Thunder's extendable turret on the Classic map board (maps/extendable-turret.ts, data/extendable-turret.ts rules C to F).
import { describe, expect, it } from "vitest";
import type { ClassicBoard } from "../table/games/classic";
import { weaponTable } from "../table/weapon-table";
import { playBoard, type BoardOrder } from "./board-actions";
import { checkUnit } from "./board-check";
import { newBoard } from "./board-state";
import { turretJammed } from "./extendable-turret";
import { shoot, shotProblem, toHitTerms } from "./fire";
import { emptyMap, setHex, type MapFile } from "./format";
import { fall } from "./pilot";
import { testMech, withHits } from "./test-mech";
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";

/** A medium laser in the left torso turret, and a heavier gun in the right torso. */
const turretLaser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, heat: 3, location: "LT", mounts: ["tl"] };
const torsoGun: BoardWeapon = { name: "Large Laser", short: 5, medium: 10, long: 15, damage: 8, heat: 8, location: "RT", mounts: ["ll"] };

/** The test 'Mech with an extendable turret in its left torso: slots 3 and 4 there. */
const turreted = (patch: Partial<BoardUnit> = {}): BoardUnit => {
  const base = testMech(patch);
  const slots = { ...(base.slots ?? {}) };
  slots.LT = (slots.LT ?? []).map((one, at) => (at === 2 || at === 3 ? { kind: "equipment" as const, label: "Extendable Turret", mount: "xt" } : one));
  return { ...base, slots, extTurret: { location: "LT", mount: "xt", weapons: ["tl"] }, weapons: [turretLaser, torsoGun], ...patch };
};

/** Red stands south of Blue, each facing the other, with a Level 2 building midway between them. */
const red = (patch: Partial<BoardUnit> = {}): BoardUnit => turreted({ id: "r", name: "Red Popper", side: 0, column: 4, row: 6, facing: 0, ...patch });
const blue = (patch: Partial<BoardUnit> = {}): BoardUnit => turreted({ id: "b", name: "Blue Popper", side: 1, column: 4, row: 2, facing: 3, ...patch });
const walled = (elevation = 2): MapFile => setHex(emptyMap("Field", 8, 8), 4, 4, { terrain: "building", elevation });

const board = (units: BoardUnit[], map: MapFile = walled()): ClassicBoard => ({ ...newBoard({ map: map.name, mapFile: map }, 1), phase: "play", accepted: [true, true], units });
function played(from: ClassicBoard, order: BoardOrder, seat: 0 | 1 = 0): { board: ClassicBoard; lines: string[] } {
  const result = playBoard(from, seat, order, 5);
  if ("error" in result) throw new Error(result.error);
  return result;
}
const refused = (from: ClassicBoard, order: BoardOrder): string => {
  const result = playBoard(from, 0, order, 5);
  return "error" in result ? result.error : "accepted";
};
const raise = (up: boolean): BoardOrder => ({ kind: "raise", at: { column: 4, row: 6 }, up });

describe("raising and lowering (rule C)", () => {
  it("raises and lowers the turret in the 'Mech's own turn", () => {
    const up = played(board([red(), blue()]), raise(true));
    expect(up.board.units[0]?.turretRaised).toBe(true);
    expect(up.lines[0]).toContain("raises its turret");
    expect(played(up.board, raise(false)).board.units[0]?.turretRaised).toBeUndefined();
  });

  it("refuses a 'Mech with no turret, a prone 'Mech and a jammed turret", () => {
    expect(refused(board([testMech({ side: 0, column: 4, row: 6 }), blue()]), raise(true))).toMatch(/no extendable turret/);
    expect(refused(board([red({ prone: true }), blue()]), raise(true))).toMatch(/prone and cannot raise/);
    expect(refused(board([withHits(red(), "LT", 2), blue()]), raise(true))).toMatch(/jammed lowered/);
  });

  it("comes down when the 'Mech moves or falls, but not when it is jammed (rule F)", () => {
    const moved = played(board([red({ turretRaised: true }), blue()], emptyMap("Field", 8, 8)), { kind: "move", from: { column: 4, row: 6 }, to: { column: 4, row: 7 }, jump: false });
    expect(moved.board.units.find((u) => u.id === "r")?.turretRaised).toBeUndefined();
    expect(fall(red({ turretRaised: true }), 7, 0).unit.turretRaised).toBeUndefined();
    const jammed = withHits(red({ turretRaised: true }), "LT", 3);
    expect(turretJammed(jammed)).toBe(true);
    expect(fall(jammed, 7, 0).unit.turretRaised).toBe(true);
  });
});

describe("line of sight over a raised turret (rules D and E)", () => {
  const map = walled();

  it("is blocked by the building while both turrets are down", () => {
    expect(shotProblem(map, [], red(), blue())).toMatch(/Building/);
  });

  it("lets the shooter fire over its raised turret, with a turret weapon only (rule D)", () => {
    expect(shotProblem(map, [], red({ turretRaised: true }), blue())).toBeNull();
    const shot = shoot([red({ turretRaised: true }), blue()], red({ turretRaised: true }), blue(), 5, map);
    expect(shot.line).toContain("fires its Medium Laser");
    expect(shot.line).toContain("over its raised turret");
    // With a clear line, the heavier torso gun fires as usual.
    expect(shoot([red(), blue()], red(), blue(), 5, emptyMap("Field", 8, 8)).line).toContain("fires its Large Laser");
  });

  it("says why when no turret weapon reaches", () => {
    const far = blue({ row: 1 });
    const shooter = red({ turretRaised: true, weapons: [{ ...turretLaser, short: 1, medium: 2, long: 3 }, torsoGun] });
    expect(shotProblem(map, [], shooter, far)).toMatch(/no turret weapon reaches/);
  });

  it("lets an attacker fire at a raised turret it alone can see, at partial cover, hitting only the turret's location (rule E)", () => {
    const target = blue({ turretRaised: true });
    expect(shotProblem(map, [], red(), target)).toBeNull();
    const terms = toHitTerms(red(), target, torsoGun, 3, 0, map, undefined, true).terms;
    expect(terms.find((t) => t.label.includes("only the raised turret seen"))?.value).toBe(1);
    for (let seed = 1; seed < 60; seed += 1) {
      const shot = shoot([red(), target], red(), target, seed, map);
      const after = shot.units.find((u) => u.id === "b");
      for (const code of ["HD", "CT", "RT", "LA", "RA", "LL", "RL"]) expect(after?.locations?.[code], `${code} on seed ${String(seed)}`).toEqual(target.locations?.[code]);
      if (shot.line.includes("a hit.") && !shot.line.includes("on the left torso")) expect(shot.line).toContain("only the raised turret can be hit");
    }
  });

  it("does not see over a building as high as the raised turret (pp. 99-100)", () => {
    expect(shotProblem(walled(3), [], red({ turretRaised: true }), blue())).toMatch(/Building/);
    expect(shotProblem(walled(3), [], red(), blue({ turretRaised: true }))).toMatch(/Building/);
  });

  it("is still blocked by a wall next to the target as high as the target's eyes, even from a raised turret (p. 100)", () => {
    const close = setHex(emptyMap("Field", 8, 8), 4, 3, { terrain: "building", elevation: 2 });
    expect(shotProblem(close, [], red({ turretRaised: true }), blue())).toMatch(/Building/);
  });
});

describe("a placed unit", () => {
  it("starts lowered, and its turret must be one its record could have", () => {
    const fresh = red({ turretRaised: undefined });
    expect(checkUnit(fresh, weaponTable())).not.toMatch(/extendable turret/);
    expect(checkUnit(red({ turretRaised: true }), weaponTable())).toMatch(/starts the game lowered/);
    expect(checkUnit(red({ extTurret: { location: "LT", mount: "xt", weapons: ["ll"] } }), weaponTable())).toMatch(/extendable turret is not one its record could have/);
  });
});
