import { describe, expect, it } from "vitest";
import { vehicleAttackDirection } from "./arcs";
import { isOut } from "./damage";
import { endOfTurn, remaining } from "./move";
import { seedForTotal } from "./test-mech";
import type { BoardUnit } from "./units";
import { drivingModifier, strikeVehicle, vehicleCritical, vehicleFireModifier, vehicleLocations, vehicleWeaponWorks } from "./vehicles";

const tank = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "v",
  name: "Bulldog",
  tons: 60,
  side: 1,
  column: 3,
  row: 3,
  facing: 0,
  role: "vehicle",
  move: 4,
  spent: 0,
  locations: vehicleLocations(["f", "l", "r", "b", "t"], { f: 30, l: 20, r: 20, b: 10, t: 20 }, 6),
  vehicle: { motive: "tracked", fusion: false, cruise: 4, ammo: 60 },
  weapons: [
    { name: "Large Laser", short: 5, medium: 10, long: 15, damage: 8, location: "t", type: "DE", mounts: ["w1"] },
    { name: "SRM 4", short: 3, medium: 6, long: 9, damage: 2, missiles: 4, location: "f", type: "M, C", mounts: ["w2", "w3"] },
  ],
  ...patch,
});

describe("a vehicle's attack directions (p. 192)", () => {
  it("strikes the front only through the front hexside, the rear through the rear one, a side through the four others", () => {
    const facingNorth = { column: 3, row: 3, facing: 0 as const };
    expect(vehicleAttackDirection(facingNorth, { column: 3, row: 1 })).toBe("front");
    expect(vehicleAttackDirection(facingNorth, { column: 5, row: 3 })).toBe("right");
    expect(vehicleAttackDirection(facingNorth, { column: 1, row: 3 })).toBe("left");
    expect(vehicleAttackDirection(facingNorth, { column: 3, row: 5 })).toBe("rear");
  });
});

describe("damage to a vehicle (pp. 192-198)", () => {
  it("puts each grouping on a location by the vehicle table, armor first, and destroys the vehicle when one location's structure is gone", () => {
    for (let seed = 1; seed < 60; seed += 1) {
      const hit = strikeVehicle(tank(), [5], "front", seed);
      expect(hit.places).toHaveLength(1);
      expect(hit.places[0]).toMatch(/^5 on the (front|left side|right side|turret)/);
    }
    const struck = strikeVehicle(tank({ locations: vehicleLocations(["f", "l", "r", "b", "t"], { f: 0, l: 0, r: 0, b: 0, t: 0 }, 6) }), [10], "front", 7);
    expect(isOut(struck.unit)).toBe(true);
    expect(struck.places[0]).toContain("which destroys the vehicle (p. 128)");
  });

  it("rolls motive damage where the table says, and the driving modifiers count once each (p. 193)", () => {
    let seen = false;
    for (let seed = 1; seed < 300 && !seen; seed += 1) {
      const hit = strikeVehicle(tank(), [1], "left", seed);
      seen = hit.notes.some((note) => note.startsWith("Motive roll"));
      if (seen) expect(hit.notes.find((note) => note.startsWith("Motive roll"))).toMatch(/Motive roll \d+ \+ 2 = \d+/);
    }
    expect(seen).toBe(true);
    const vehicle = { motive: "tracked", fusion: true, cruise: 4, motiveHits: ["minor", "minor", "heavy"] };
    expect(drivingModifier(vehicle)).toBe(4);
  });

  it("reads the critical table by location, 2-5 nothing (p. 194)", () => {
    expect(vehicleCritical(tank(), "f", seedForTotal(5)).notes[0]).toContain("no critical hit");
    const commander = vehicleCritical(tank(), "f", seedForTotal(10));
    expect(commander.notes[0]).toContain("Commander Hit");
    expect(commander.unit.vehicle?.stunned).toBe(true);
    expect(vehicleFireModifier(commander.unit.vehicle!)).toBe(1);
    const killed = vehicleCritical(tank(), "f", seedForTotal(12));
    expect(killed.notes[0]).toContain("Crew Killed");
    expect(isOut(killed.unit)).toBe(true);
  });

  it("sets off all the ammunition on the structure, or on the rear armor with CASE and a stunned crew (p. 194)", () => {
    const blast = vehicleCritical(tank(), "b", seedForTotal(11));
    expect(blast.notes[0]).toContain("Ammunition");
    expect(isOut(blast.unit)).toBe(true);
    const cased = vehicleCritical(tank({ vehicle: { motive: "tracked", fusion: false, cruise: 4, ammo: 60, case: true } }), "b", seedForTotal(11));
    expect(cased.unit.locations?.b).toEqual({ armor: 0, structure: 6 });
    expect(cased.unit.vehicle?.stunned).toBe(true);
    expect(isOut(cased.unit)).toBe(false);
  });

  it("explodes an ICE vehicle's fuel tank, and treats it as an engine hit with a fusion engine (pp. 194-195)", () => {
    expect(isOut(vehicleCritical(tank(), "b", seedForTotal(12)).unit)).toBe(true);
    const fusion = vehicleCritical(tank({ vehicle: { motive: "tracked", fusion: true, cruise: 4 } }), "b", seedForTotal(12));
    expect(fusion.notes[0]).toContain("engine hit");
    expect(fusion.unit.vehicle?.immobile).toBe(true);
    expect(remaining(fusion.unit)).toBe(0);
    // Energy weapons stop after an engine hit; missiles still fire (p. 195).
    expect(vehicleWeaponWorks(fusion.unit, fusion.unit.weapons![0]!)).toBe(false);
    expect(vehicleWeaponWorks(fusion.unit, fusion.unit.weapons![1]!)).toBe(true);
  });

  it("moves down the column past what cannot happen: the board's vehicles carry no cargo (p. 194)", () => {
    const cargo = vehicleCritical(tank(), "l", seedForTotal(6));
    expect(cargo.notes[0]).toContain("moved down the column");
  });

  it("jams a weapon until the end of the vehicle's own turn (p. 195, our reading)", () => {
    const jam = vehicleCritical(tank(), "t", seedForTotal(8));
    expect(jam.notes[0]).toContain("Weapon Malfunction");
    expect(jam.unit.weapons?.[0]?.jammed).toBe(true);
    const [cleared] = endOfTurn([jam.unit], 1);
    expect(cleared?.weapons?.[0]?.jammed).toBeUndefined();
  });

  it("puts a tenth of the damage on a VTOL's rotor and slows it (p. 196)", () => {
    const vtol = tank({ role: "vtol", locations: vehicleLocations(["f", "l", "r", "b", "rot"], { f: 10, l: 10, r: 10, b: 10, rot: 2 }, 3), vehicle: { motive: "vtol", fusion: true, cruise: 8 }, move: 8 });
    for (let seed = 1; seed < 200; seed += 1) {
      const hit = strikeVehicle(vtol, [10], "front", seed);
      if (hit.places[0]?.startsWith("1 on the rotor") === true) {
        expect(hit.unit.move).toBeLessThanOrEqual(7);
        return;
      }
    }
    throw new Error("no seed hit the rotor");
  });
});
