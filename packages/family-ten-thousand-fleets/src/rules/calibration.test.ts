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
  it("counts the stripping hits before a weapon opens a facing", () => {
    // A light laser (WR 4) against a Tyro's front (DR 5) strips it to 4, then gets through on the next hit.
    expect(hitsToOpen(4, 5)).toBe(1);
    // A railgun (WR 12) opens the same facing immediately.
    expect(hitsToOpen(12, 5)).toBe(0);
    // Equal ratings open at once, by the core rule.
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
    // One stripping hit, then three integrity points at one damage each.
    expect(hitsToKill(laser.rating, front, laser.damage)).toBe(4);
  });

  it("sorts the catalogue strongest first for a facing", () => {
    const tyro = sampleUnitById("t3-tyro");
    const front = tyro?.defence.front;
    if (!front) throw new Error("Tyro has no front");
    const table = stressTable(front);
    expect(table[0]?.rating).toBe(20);
    expect(
      table.every(
        (row, index) =>
          index === 0 || (table[index - 1]?.rating ?? 0) >= row.rating,
      ),
    ).toBe(true);
  });
});
