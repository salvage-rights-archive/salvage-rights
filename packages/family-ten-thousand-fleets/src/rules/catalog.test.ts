import { describe, expect, it } from "vitest";
import {
  ARMOUR_TYPES,
  EQUIPMENT,
  WEAPONS,
  armourTypesFor,
  canCarryWeapon,
  weaponById,
  weaponSectionsFor,
} from "./catalog";
import type { UnitClass } from "./types";

const weaponIds = (unitClass: UnitClass): readonly string[] =>
  weaponSectionsFor(unitClass).flatMap((section) =>
    section.weapons.map((weapon) => weapon.id),
  );

const armourIds = (unitClass: UnitClass): readonly string[] =>
  armourTypesFor(unitClass).map((armour) => armour.id);

describe("gear by unit class", () => {
  it("gives a ground unit ground weapons and no naval or infantry gear", () => {
    const weapons = weaponIds("mech");
    expect(weapons).toContain("light-autocannon");
    expect(weapons).toContain("crow-foot-rockets");
    expect(weapons).not.toContain("naval-laser");
    expect(weapons).not.toContain("infantry-rifle");
    expect(weapons).not.toContain("ground-mine");
    expect(armourIds("mech")).not.toContain("warship");
  });

  it("gives infantry small arms and support weapons only", () => {
    const weapons = weaponIds("infantry");
    expect(weapons).toContain("infantry-rifle");
    expect(weapons).toContain("man-portable-missile");
    expect(weapons).toContain("ground-mine");
    expect(weapons).not.toContain("light-autocannon");
    expect(weapons).not.toContain("naval-laser");
  });

  it("gives a spacecraft naval guns and the space-capable ground weapons", () => {
    const weapons = weaponIds("spacecraft");
    expect(weapons).toContain("naval-laser");
    expect(weapons).toContain("space-mine");
    expect(weapons).toContain("light-laser");
    expect(weapons).not.toContain("infantry-rifle");
    expect(weapons).not.toContain("war-club");
    expect(armourIds("spacecraft")).toContain("warship");
    expect(canCarryWeapon("mech", "naval-laser")).toBe(false);
    expect(canCarryWeapon("spacecraft", "naval-laser")).toBe(true);
  });
});

describe("catalogue ids", () => {
  it("keeps every weapon, armour type and equipment id unique", () => {
    for (const [label, entries] of [
      ["weapons", WEAPONS],
      ["armour", ARMOUR_TYPES],
      ["equipment", EQUIPMENT],
    ] as const) {
      const ids = entries.map((entry) => entry.id);
      expect({ label, ids: [...new Set(ids)] }).toEqual({ label, ids });
    }
  });

  it("keeps the CO-4 at its canon ground range", () => {
    const co4 = weaponById("co-4-laser-rifle");
    expect(co4?.name).toBe("CO-4 Laser Rifle");
    expect(co4?.mass).toBe(4);
    expect(co4?.rangeKm.ground).toBe(12);
  });

  it("gives each unit class a unique equipment list", () => {
    for (const unitClass of ["mech", "infantry", "spacecraft"] as const) {
      const ids = weaponIds(unitClass);
      expect({ unitClass, ids: [...new Set(ids)] }).toEqual({ unitClass, ids });
    }
  });
});
