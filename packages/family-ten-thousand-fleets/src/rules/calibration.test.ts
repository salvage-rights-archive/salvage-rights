import { describe, expect, it } from "vitest";
import {
  hitsToDestroy,
  hitsToKill,
  hitsToOpen,
  stressTable,
} from "./calibration";
import { weaponById } from "./catalog";
import { sampleUnitById } from "./data";

describe("armour stress calibration", () => {
  it("counts the wearing hits before a weapon opens a facing", () => {
    // A light laser (AP 4) wears a Tyro's front (AV 5) by 0.1 a hit: ten hits to 4.0, then the next gets through.
    expect(hitsToOpen(4, 5)).toBe(10);
    // One tenth of a point of wear is a single hit.
    expect(hitsToOpen(4.9, 5)).toBe(1);
    // A railgun (AP 12) opens the same facing immediately.
    expect(hitsToOpen(12, 5)).toBe(0);
    // Equal AP and AV open at once, by the core rule.
    expect(hitsToOpen(5, 5)).toBe(0);
  });

  it("adds the penetrating hits needed to take integrity down", () => {
    expect(hitsToDestroy(3, 1)).toBe(3);
    expect(hitsToDestroy(3, 4)).toBe(1);
    expect(hitsToDestroy(0, 1)).toBe(0);
  });

  it("prices the whole kill for a Tyro's front", () => {
    const tyro = sampleUnitById("t3-tyro");
    const laser = weaponById("light-laser");
    if (!tyro || !laser) throw new Error("Missing sample or weapon");
    const front = tyro.defence.front;
    if (!front) throw new Error("Tyro has no front");
    // Ten wearing hits, then three integrity points at one damage each.
    expect(hitsToKill(laser.ap, front, laser.damage)).toBe(13);
  });

  it("sorts the catalogue strongest first for a facing", () => {
    const tyro = sampleUnitById("t3-tyro");
    const front = tyro?.defence.front;
    if (!front) throw new Error("Tyro has no front");
    const table = stressTable(front);
    expect(table[0]?.ap).toBe(20);
    expect(
      table.every(
        (row, index) =>
          index === 0 || (table[index - 1]?.ap ?? 0) >= row.ap,
      ),
    ).toBe(true);
  });
});
