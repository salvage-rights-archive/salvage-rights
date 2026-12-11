// BattleSpace Rulebook pp. 64-76: every expectation is a figure of the book's own worked examples (a 5,000-ton Clan fighter carrier, a 95,000-ton Clan
// JumpShip with its drive, sail and station-keeping engine), a line of its tables, or a sentence's example, read on the page images.
import { describe, expect, it } from "vitest";
import { bsDropShip, bsLarge, bsMaxThrust, bsPumpTons } from "./battlespace-construction";

describe("DropShip construction (the p. 64-68 worked example: a 5,000-ton Clan military aerodyne, Safe Thrust 5)", () => {
  const carrier = bsDropShip({ mass: 5000, shape: "aerodyne", use: "military", techBase: "clan", safeThrust: 5, si: 10 });
  it("sizes the engine, fuel, structure and bridge as the example does, gives its free heat sinks and armor points, and keeps the printed armor limit formula", () => {
    expect(carrier.engineTons).toBe(1525);
    expect(carrier.maxThrust).toBe(8);
    expect(carrier.fuelPointsPerTon).toBe(6);
    expect(carrier.tonsPerBurnDay).toBe(1.84);
    expect(carrier.structureTons).toBe(250);
    expect(carrier.bridgeTons).toBe(37.5);
    expect(bsPumpTons(337)).toBe(7);
    // The free heat sinks and the armor points the example counts.
    expect(carrier.freeHeatSinks).toBe(76);
    // 40 tons at 2 points each, and a tenth of the SI to each of four facings: 84 points, 21 a facing.
    expect(carrier.armorPointsPerTon).toBe(2);
    expect(40 * (carrier.armorPointsPerTon ?? 0) + 4 * carrier.armorPerFacingBonus).toBe(84);
    // The printed armor limit formula (3.6 tons an SI for an aerodyne), though the example's 45 tons is the spheroid's 4.5.
    expect(carrier.armorLimitTons).toBe(36);
    expect(bsDropShip({ mass: 5000, shape: "spheroid", use: "military", techBase: "clan", safeThrust: 5, si: 10 }).armorLimitTons).toBe(45);
  });
  it("prints the text's own examples (a 1,000-ton Inner Sphere craft of Thrust 3 has a 195-ton engine; the same Clan craft 183), rounds free heat sinks up, reads the civilian burn-day, and adds a tenth to a tug's structure", () => {
    expect(bsDropShip({ mass: 1000, shape: "aerodyne", use: "military", techBase: "inner-sphere", safeThrust: 3, si: 25 }).engineTons).toBe(195);
    expect(bsDropShip({ mass: 1000, shape: "aerodyne", use: "military", techBase: "clan", safeThrust: 3, si: 25 }).engineTons).toBe(183);
    // A 1,000-ton craft of Max Thrust 5 needs SI 5 at least: 25 tons of structure as an aerodyne, 10 as a spheroid (the text prints "SI of 25" and "SI of 10" for the tons).
    expect(bsDropShip({ mass: 1000, shape: "aerodyne", use: "military", techBase: "inner-sphere", safeThrust: 3, si: 5 }).structureTons).toBe(25);
    expect(bsDropShip({ mass: 1000, shape: "spheroid", use: "military", techBase: "inner-sphere", safeThrust: 3, si: 5 }).structureTons).toBe(10);
    // A spheroid's free heat sinks round up, military and civilian, as the table's examples do.
    // A military spheroid with a 150-ton engine: 150 / 4 = 37.5, 38. A civilian one with a 300-ton engine: 300 / 14 = 21.4, 22.
    const military = bsDropShip({ mass: 3000, shape: "spheroid", use: "military", techBase: "inner-sphere", safeThrust: 1, si: 10 });
    expect(military.engineTons).toBe(195);
    const heat = (engine: number, use: "military" | "civilian") => {
      // Pick a mass and thrust that give the wanted engine tons, 6.5 percent a point.
      const mass = engine / 0.065;
      return bsDropShip({ mass, shape: "spheroid", use, techBase: "inner-sphere", safeThrust: 1, si: 10 }).freeHeatSinks;
    };
    expect(heat(150, "military")).toBe(38);
    expect(heat(300, "civilian")).toBe(22);
    // A civilian craft's burn-day by mass, and the table's end rows.
    expect(bsDropShip({ mass: 1000, shape: "spheroid", use: "civilian", techBase: "inner-sphere", safeThrust: 2, si: 10 }).tonsPerBurnDay).toBe(2.82);
    expect(bsDropShip({ mass: 100000, shape: "spheroid", use: "civilian", techBase: "inner-sphere", safeThrust: 2, si: 10 }).tonsPerBurnDay).toBe(8.83);
    expect(bsDropShip({ mass: 40000, shape: "spheroid", use: "military", techBase: "inner-sphere", safeThrust: 2, si: 10 }).fuelPointsPerTon).toBe(2);
    // A tug's structure has a tenth added.
    expect(bsDropShip({ mass: 1000, shape: "spheroid", use: "military", techBase: "inner-sphere", safeThrust: 3, si: 10, tug: true }).structureTons).toBe(22);
  });
});

describe("Maximum Thrust", () => {
  it("is 1.5 times Safe Thrust, rounded up (the Sparrowhawk's printed 1 would give 2, not its 15)", () => {
    expect([bsMaxThrust(3), bsMaxThrust(5), bsMaxThrust(11), bsMaxThrust(1)]).toEqual([5, 8, 17, 2]);
  });
});

describe("JumpShip construction (the p. 72-73 worked example: a 95,000-ton Clan JumpShip, standard core)", () => {
  const ship = bsLarge({ kind: "jumpship", mass: 95000, techBase: "clan", safeThrust: 0.2, si: 3 });
  it("sizes the K-F drive, its integrity and the sail, the station-keeping engine, its fuel and the pumps, and a standard core's structure", () => {
    expect(ship.kfDriveTons).toBe(90250);
    expect(ship.kfDriveIntegrity).toBe(2.7);
    expect(ship.sailTons).toBe(43);
    expect(ship.sailIntegrity).toBe(3);
    expect(ship.engineTons).toBe(1140);
    expect(ship.tonsPerBurnDay).toBe(9.77);
    expect(ship.fuelPointsPerTon).toBe(2);
    expect(bsPumpTons(400)).toBe(8);
    // A standard core's structure is a hundred-and-fiftieth of the mass (the p. 74 example: 100,000 tons, 667).
    expect(bsLarge({ kind: "jumpship", mass: 100000, techBase: "inner-sphere", safeThrust: 0.2, si: 1 }).structureTons).toBe(666.67);
  });
});

describe("WarShip construction", () => {
  it("weighs a 500,000-ton WarShip's Thrust 3 engine at 90,000 tons and its compact core at 45.25 percent of the mass (pp. 72-73)", () => {
    const ship = bsLarge({ kind: "warship", mass: 500000, techBase: "inner-sphere", safeThrust: 3, compactCore: true, si: 23 });
    expect(ship.engineTons).toBe(90000);
    expect(ship.kfDriveTons).toBe(226250);
    expect(ship.sailTons).toBe(55);
    // It needs 11,500 tons of structure for a minimum SI of 23 at 500,000 tons (the p. 74 example).
    expect(bsLarge({ kind: "warship", mass: 500000, techBase: "inner-sphere", safeThrust: 3, compactCore: true, si: 23 }).structureTons).toBe(11500);
  });
});
