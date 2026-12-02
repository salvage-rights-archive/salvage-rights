import { describe, expect, it } from "vitest";
import {
  buildUnit,
  loadBalance,
  spareCapacity,
  validateUnit,
  type UnitInput,
} from "./construction";
import { DEFAULT_RULESET, withExtension } from "./extensions";
import { baseMp } from "./movement";

// A deliberately light 40 t scout: 16 t of frame, thin plate, one gun, four batteries.
const lightInput: UnitInput = {
  id: "test-light-scout",
  name: "Light Scout",
  class: "mech",
  mass: 40,
  speedKph: 18,
  armourTypeId: "light",
  armour: { front: 4, side: 3, rear: 2 },
  weapons: [{ weaponId: "light-autocannon", count: 1, mount: "fixed" }],
  batteries: 4,
  crew: 1,
};

const lightScout = buildUnit(lightInput);

describe("spare tonnage", () => {
  it("measures what the budget has left", () => {
    const spare = spareCapacity(lightScout);
    expect(spare.tons).toBeGreaterThan(10);
    expect(spare.fraction).toBeCloseTo(spare.tons / 40, 5);
  });

  it("pays out in battery charges, speed and handling", () => {
    const spare = spareCapacity(lightScout);
    expect(spare.batteryCharges).toBe(Math.min(6, Math.floor(spare.tons)));
    expect(spare.speedBonusKph).toBeGreaterThan(0);
    expect(spare.speedBonusKph).toBeLessThanOrEqual(Math.round(18 * 0.2));
    expect(spare.handlingBonus).toBe(1);
    expect(spare.advisory).toMatch(/missing kit/i);
  });

  it("buys real movement, not just a label", () => {
    expect(baseMp(lightScout)).toBe(2);
    const historical = withExtension(DEFAULT_RULESET, "spare-tonnage", false);
    expect(baseMp(lightScout, historical)).toBe(1);
  });

  it("gives nothing when the module is off", () => {
    const historical = withExtension(DEFAULT_RULESET, "spare-tonnage", false);
    expect(spareCapacity(lightScout, historical)).toEqual({
      tons: 0,
      fraction: 0,
      batteryCharges: 0,
      speedBonusKph: 0,
      handlingBonus: 0,
    });
  });

  it("gives nothing to a design already over its budget", () => {
    const over = buildUnit({ ...lightInput, id: "test-over", mass: 10 });
    expect(spareCapacity(over).tons).toBe(0);
    expect(spareCapacity(over).handlingBonus).toBe(0);
  });
});

describe("load balance", () => {
  it("counts only mounts that declare a side", () => {
    const balance = loadBalance(lightScout);
    expect(balance.left).toBe(0);
    expect(balance.right).toBe(0);
    expect(balance.centre).toBe(0.5);
    expect(balance.balanced).toBe(true);
  });

  it("flags a machine carrying much more on one side", () => {
    const lopsided = buildUnit({
      ...lightInput,
      id: "test-lopsided",
      weapons: [
        { weaponId: "medium-laser", count: 1, side: "left" },
        { weaponId: "light-autocannon", count: 1, side: "right" },
      ],
    });
    const balance = loadBalance(lopsided);
    expect(balance.left).toBe(4);
    expect(balance.right).toBe(0.5);
    expect(balance.heavySide).toBe("left");
    expect(balance.balanced).toBe(false);
    expect(validateUnit(lopsided).some((finding) => finding.code === "balance")).toBe(true);
    expect(spareCapacity(lopsided).handlingBonus).toBe(0);
  });

  it("accepts a matched pair and rejects equal counts of unequal mass", () => {
    const matchedCounts = buildUnit({
      ...lightInput,
      id: "test-matched-counts",
      weapons: [{ weaponId: "light-laser", count: 2, side: "left" }],
      equipment: [{ equipmentId: "recon-suite", side: "right" }],
    });
    // 4 t of laser on the left against 1 t of sensor on the right: equal counts are not equal mass.
    expect(loadBalance(matchedCounts).balanced).toBe(false);

    const even = buildUnit({
      ...lightInput,
      id: "test-even",
      weapons: [
        { weaponId: "light-laser", count: 1, side: "left" },
        { weaponId: "light-laser", count: 1, side: "right" },
      ],
    });
    expect(loadBalance(even).balanced).toBe(true);
    expect(spareCapacity(even).handlingBonus).toBe(1);
  });

  it("stops reporting when the module is off", () => {
    const lopsided = buildUnit({
      ...lightInput,
      id: "test-lopsided-off",
      weapons: [{ weaponId: "medium-laser", count: 1, side: "left" }],
    });
    const historical = withExtension(DEFAULT_RULESET, "load-balance", false);
    expect(validateUnit(lopsided, historical).some((f) => f.code === "balance")).toBe(false);
    expect(spareCapacity(lopsided, historical).handlingBonus).toBe(1);
  });
});
