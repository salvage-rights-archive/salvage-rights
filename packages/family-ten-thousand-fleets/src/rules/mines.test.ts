import { describe, expect, it } from "vitest";
import { sampleUnitById } from "./data";
import {
  canLayMine,
  layMinefield,
  mineEnvironment,
  mineWeapons,
  triggerMinefield,
} from "./mines";
import { weaponById } from "./catalog";
import type { Rng } from "./dice";

const scripted = (values: readonly number[]): Rng => {
  let index = 0;
  return () => values[index++] ?? 0;
};

const tyro = () => {
  const found = sampleUnitById("t3-tyro");
  if (!found) throw new Error("Missing Tyro");
  return found;
};

describe("mine weapons", () => {
  it("gives infantry a ground mine, spacecraft a space mine, and mechs Crow's Foot rockets", () => {
    const ids = mineWeapons().map((weapon) => weapon.id);
    expect(ids).toEqual(
      expect.arrayContaining(["crow-foot-rockets", "ground-mine", "space-mine"]),
    );
    expect(mineEnvironment(weaponById("ground-mine")!)).toBe("ground");
    expect(mineEnvironment(weaponById("space-mine")!)).toBe("space");
    expect(mineEnvironment(weaponById("crow-foot-rockets")!)).toBe("ground");
    expect(canLayMine("ground-mine", "ground")).toBe(true);
    expect(canLayMine("ground-mine", "space")).toBe(false);
    expect(canLayMine("space-mine", "space")).toBe(true);
    expect(canLayMine("space-mine", "ground")).toBe(false);
    expect(canLayMine("naval-laser", "space")).toBe(false);
  });

  it("lays a field with its side, hex and strength, and refuses the wrong environment", () => {
    const field = layMinefield({
      id: "field-1",
      weaponId: "ground-mine",
      side: "Blue",
      environment: "ground",
      hex: " D4 ",
      strength: 6,
    });
    expect(field).toMatchObject({
      id: "field-1",
      side: "Blue",
      hex: "D4",
      strength: 6,
      armed: true,
      revealed: false,
    });
    expect(
      layMinefield({
        weaponId: "space-mine",
        side: "Red",
        environment: "ground",
        hex: "D4",
      }),
    ).toBeUndefined();
    expect(
      layMinefield({
        weaponId: "space-mine",
        side: "Red",
        environment: "space",
        hex: "",
      }),
    ).toBeUndefined();
  });
});

describe("triggering a minefield", () => {
  it("does not roll to hit: a ground mine strips a Tyro's front when its WR is lower", () => {
    const field = layMinefield({
      id: "field-1",
      weaponId: "ground-mine",
      side: "Blue",
      environment: "ground",
      hex: "D4",
      strength: 3,
    });
    if (!field) throw new Error("Missing field");
    const result = triggerMinefield({ minefield: field, target: tyro(), facing: "front" });
    expect(result?.penetrated).toBe(false);
    expect(result?.damage).toBe(0);
    expect(result?.defenceAfter).toEqual({ rating: 4, integrity: 3 });
    expect(result?.minefield).toMatchObject({
      strength: 2,
      armed: true,
      revealed: true,
    });
  });

  it("does damage when the rating reaches the armour, and rolls a critical", () => {
    const field = layMinefield({
      id: "field-2",
      weaponId: "ground-mine",
      side: "Blue",
      environment: "ground",
      hex: "E5",
      strength: 2,
    });
    if (!field) throw new Error("Missing field");
    const target = tyro();
    const result = triggerMinefield({
      minefield: field,
      target: {
        ...target,
        defence: { ...target.defence, side: { rating: 4, integrity: 3 } },
      },
      facing: "side",
      rng: scripted([0.1, 0.1]),
    });
    expect(result?.penetrated).toBe(true);
    expect(result?.damage).toBe(2);
    expect(result?.defenceAfter).toEqual({ rating: 4, integrity: 1 });
    expect(result?.critical).toBe("weapon");
    expect(result?.minefield).toMatchObject({
      strength: 1,
      armed: true,
      revealed: true,
    });
  });

  it("spends the last mine and refuses another trigger", () => {
    const field = layMinefield({
      id: "field-3",
      weaponId: "space-mine",
      side: "Red",
      environment: "space",
      hex: "F6",
      strength: 1,
    });
    if (!field) throw new Error("Missing field");
    const result = triggerMinefield({ minefield: field, target: tyro(), facing: "front" });
    expect(result?.minefield).toMatchObject({
      strength: 0,
      armed: false,
      revealed: true,
    });
    if (!result) throw new Error("Missing result");
    expect(
      triggerMinefield({ minefield: result.minefield, target: tyro(), facing: "front" }),
    ).toBeUndefined();
  });
});
