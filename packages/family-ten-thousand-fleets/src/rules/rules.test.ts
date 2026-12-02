import { describe, expect, it } from "vitest";
import { bandFor, inRange, rangeModifier } from "./ranges";
import { check } from "./dice";
import {
  criticalFor,
  resolveAttack,
  wearArmour,
  withDefence,
  type AttackResult,
} from "./combat";
import {
  buildUnit,
  massOf,
  requisitionValue,
  validateUnit,
} from "./construction";
import { SAMPLE_UNITS, sampleUnitById } from "./data";
import type { Environment, Facing, UnitDesign } from "./types";
import { weaponById } from "./catalog";

const fixed = (value: number) => () => value;

const unit = (id: string): UnitDesign => {
  const found = sampleUnitById(id);
  if (!found) throw new Error(`Missing sample unit ${id}`);
  return found;
};

const attack = (
  target: UnitDesign,
  weaponId: string,
  distanceKm: number,
  environment: Environment,
  gunnery = 4,
  facing: Facing = "front",
): AttackResult => {
  const result = resolveAttack({
    weaponId,
    attackerGunnery: gunnery,
    distanceKm,
    environment,
    target,
    facing,
    rng: fixed(0.5),
  });
  if (!result) throw new Error(`Missing weapon ${weaponId}`);
  return result;
};

describe("range bands", () => {
  it("measures ground fire in kilometres and puts the long guns in strategic fire", () => {
    expect(
      ["knife", "close", "short", "medium", "long", "extreme", "strategic"].map(
        (_, index) =>
          bandFor([0.05, 0.3, 1, 3, 9, 36, 370][index] ?? 0, "ground"),
      ),
    ).toEqual([
      "knife",
      "close",
      "short",
      "medium",
      "long",
      "extreme",
      "strategic",
    ]);
    expect(rangeModifier("strategic")).toBe(8);
  });

  it("measures space fire in thousands of kilometres up to a light-second", () => {
    expect(
      [100, 1000, 8000, 100000, 300000, 400000].map((km) =>
        bandFor(km, "space"),
      ),
    ).toEqual(["knife", "close", "short", "medium", "long", "extreme"]);
  });

  it("checks a weapon's own effective range, not just the band", () => {
    const laser = weaponById("light-laser");
    const railgun = weaponById("railgun");
    if (!laser || !railgun) throw new Error("Missing catalogue weapon");
    expect([
      inRange(laser, 9, "ground"),
      inRange(laser, 9.1, "ground"),
      inRange(laser, 15, "space"),
      inRange(laser, 15.1, "space"),
    ]).toEqual([true, false, true, false]);
    expect([
      inRange(railgun, 370, "ground"),
      inRange(railgun, 371, "ground"),
    ]).toEqual([true, false]);
  });
});

describe("2D6 checks", () => {
  it("keeps a natural 2 a failure and a natural 12 a success", () => {
    expect(check(100, 0, fixed(0)).success).toBe(false);
    expect(check(100, 0, fixed(0.999)).success).toBe(true);
  });
});

describe("AP against AV", () => {
  const tyro = unit("t3-tyro");

  it("a light laser does not get through a Tyro's front armour; it takes 0.1 AV off", () => {
    const result = attack(tyro, "light-laser", 3, "ground");
    expect(result.hit).toBe(true);
    expect(result.penetrated).toBe(false);
    expect(result.damage).toBe(0);
    expect(result.defenceAfter.av).toBeCloseTo(4.9, 5);
  });

  it("ten hits wear a full point of AV and still do not get through", () => {
    let facing = tyro;
    for (let shot = 0; shot < 10; shot++) {
      const hit = attack(facing, "light-laser", 3, "ground");
      expect(hit.penetrated).toBe(false);
      facing = withDefence(facing, "front", hit.defenceAfter);
    }
    expect(facing.defence.front?.av).toBeCloseTo(4, 5);
  });

  it("wear cannot take a facing below zero", () => {
    expect(wearArmour(0)).toBe(0);
    expect(wearArmour(0.05)).toBe(0);
    expect(wearArmour(1)).toBeCloseTo(0.9, 5);
  });

  it("a railgun's rating beats light armour and destroys the location", () => {
    const result = attack(tyro, "railgun", 3, "ground", 10);
    expect(result.penetrated).toBe(true);
    expect(result.destroyed).toBe(true);
  });

  it("a naval laser at a light-second matches a carrier's front rating and destroys it", () => {
    const result = attack(
      unit("iss-carrier"),
      "naval-laser",
      300000,
      "space",
      10,
    );
    expect(result.band).toBe("long");
    expect(result.penetrated).toBe(true);
    expect(result.destroyed).toBe(true);
  });

  it("reports an out-of-range shot without rolling it", () => {
    const result = attack(tyro, "light-laser", 10, "ground");
    expect(result.inRange).toBe(false);
    expect(result.hit).toBe(false);
    expect(result.roll.die).toBe(0);
  });

  it("maps criticals from 2D6", () => {
    expect([
      criticalFor(fixed(0)),
      criticalFor(fixed(0.42)),
      criticalFor(fixed(0.999)),
    ]).toEqual(["weapon", "sensors", "catastrophic"]);
  });
});

describe("construction", () => {
  it("builds every sample unit inside its mass budget and with no findings", () => {
    for (const design of SAMPLE_UNITS) {
      expect(validateUnit(design), design.id).toEqual([]);
      expect(massOf(design), design.id).toBeLessThanOrEqual(design.mass + 0.1);
    }
  });

  it("reports a design that spends more than its budget", () => {
    const over = buildUnit({
      id: "over",
      name: "Over",
      class: "mech",
      mass: 5,
      speedKph: 10,
      armourTypeId: "light",
      armour: { front: 12, side: 12, rear: 12 },
      weapons: [],
      batteries: 0,
    });
    expect(validateUnit(over).map((finding) => finding.code)).toContain("mass");
  });

  it("reports an unknown weapon while keeping the record readable", () => {
    const bad: UnitDesign = {
      ...unit("t3-tyro"),
      weapons: [{ weaponId: "not-a-weapon", count: 1 }],
    };
    expect(validateUnit(bad).map((finding) => finding.code)).toContain(
      "weapon",
    );
  });

  it("prices a unit by mass, weapons, and armour, and a veteran costs more than a regular", () => {
    const tyro = unit("t3-tyro");
    const veteran: UnitDesign = { ...tyro, quality: "veteran" };
    expect(requisitionValue(tyro)).toBeGreaterThan(0);
    expect(requisitionValue(veteran)).toBeGreaterThan(requisitionValue(tyro));
    expect(requisitionValue(unit("iss-carrier"))).toBeGreaterThan(0);
  });
});
