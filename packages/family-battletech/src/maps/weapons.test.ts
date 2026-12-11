import { describe, expect, it } from "vitest";
import type { EquipmentRow } from "../rules/catalog";
import { bestWeapon, clusters, missileHits, rangeBand, readWeapons, type BoardWeapon } from "./weapons";

const row = (patch: Partial<EquipmentRow>): EquipmentRow => ({ id: "x", name: "Medium Laser", kind: "weapon", ...patch }) as EquipmentRow;

const table = new Map<string, EquipmentRow>([
  ["medium-laser", row({ id: "medium-laser", name: "Medium Laser", range: [0, 3, 6, 9], damage: "5" })],
  ["lrm-20", row({ id: "lrm-20", name: "LRM 20", range: [6, 7, 14, 21], damage: "1/Msl" })],
  ["ac-20", row({ id: "ac-20", name: "AC/20", range: [3, 3, 6, 9], damage: "20" })],
  ["heat-sink", row({ id: "heat-sink", name: "Heat Sink", kind: "heat-sink" })],
]);

const lookup = (id: string): EquipmentRow | undefined => table.get(id);

describe("the weapons a unit carries", () => {
  it("reads the range bands and the damage from the equipment table", () => {
    const weapons = readWeapons([{ equipmentId: "medium-laser" }], lookup);
    expect(weapons).toEqual([{ name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 }]);
  });

  it("reads a missile launcher as one point per missile, with the rack size in its name", () => {
    expect(readWeapons([{ equipmentId: "lrm-20" }], lookup)).toEqual([
      { name: "LRM 20", short: 7, medium: 14, long: 21, damage: 1, missiles: 20 },
    ]);
  });

  it("leaves out gear that is not a weapon, a mount with nothing in it, and a repeat of a weapon", () => {
    const weapons = readWeapons([{ equipmentId: "heat-sink" }, { equipmentId: null }, { equipmentId: "medium-laser" }, { equipmentId: "medium-laser" }], lookup);
    expect(weapons.map((weapon) => weapon.name)).toEqual(["Medium Laser"]);
  });

  it("leaves out a weapon with no reach", () => {
    expect(readWeapons([{ equipmentId: "mace" }], (id) => (id === "mace" ? row({ id: "mace", name: "Mace", range: [0, 0, 0, 0] }) : undefined))).toEqual([]);
  });
});

describe("the band a shot falls in", () => {
  const laser: BoardWeapon = { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5 };

  it("is short, medium or long up to each band, and out of reach past the last", () => {
    expect(rangeBand(laser, 1)).toBe("short");
    expect(rangeBand(laser, 3)).toBe("short");
    expect(rangeBand(laser, 4)).toBe("medium");
    expect(rangeBand(laser, 7)).toBe("long");
    expect(rangeBand(laser, 9)).toBe("long");
    expect(rangeBand(laser, 10)).toBeNull();
  });

  it("picks the weapon that does the most damage at that distance", () => {
    const small: BoardWeapon = { name: "Small Laser", short: 1, medium: 2, long: 3, damage: 3 };
    const lrm: BoardWeapon = { name: "LRM 20", short: 7, medium: 14, long: 21, damage: 1, missiles: 20 };
    expect(bestWeapon([small, laser], 2)?.name).toBe("Medium Laser");
    expect(bestWeapon([small, laser], 8)?.name).toBe("Medium Laser");
    expect(bestWeapon([small, laser], 12)).toBeNull();
    expect(bestWeapon([laser, lrm], 12)?.name).toBe("LRM 20");
  });
});

describe("missiles and clusters", () => {
  it("lands none on a roll of 2, all on a roll of 12, and a share in between", () => {
    expect(missileHits(2, 20)).toBe(0);
    expect(missileHits(7, 20)).toBe(10);
    expect(missileHits(12, 20)).toBe(20);
    expect(missileHits(12, 6)).toBe(6);
  });

  it("splits damage into blocks of five, the last holding what is left", () => {
    expect(clusters(0)).toEqual([]);
    expect(clusters(5)).toEqual([5]);
    expect(clusters(13)).toEqual([5, 5, 3]);
  });
});
