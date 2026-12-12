import { describe, expect, it } from "vitest";
import type { EquipmentRow } from "../rules/catalog";
import { bestWeapon, rangeBand, readWeapons, type BoardWeapon } from "./weapons";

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
      { name: "LRM 20", minimum: 6, short: 7, medium: 14, long: 21, damage: 1, missiles: 20, group: 5 },
    ]);
  });

  it("keeps where each weapon sits, so its firing arc is known, and its minimum range", () => {
    const weapons = readWeapons(
      [
        { equipmentId: "medium-laser", location: "LA" },
        { equipmentId: "medium-laser", location: "CT", rear: true },
        { equipmentId: "ac-20", location: "RT" },
      ],
      lookup,
    );
    expect(weapons).toEqual([
      { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, location: "LA" },
      { name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, location: "CT", rear: true },
      { name: "AC/20", minimum: 3, short: 3, medium: 6, long: 9, damage: 20, location: "RT" },
    ]);
  });

  it("leaves out gear that is not a weapon, a mount with nothing in it, and a repeat of a weapon in the same place", () => {
    const weapons = readWeapons([{ equipmentId: "heat-sink" }, { equipmentId: null }, { equipmentId: "medium-laser" }, { equipmentId: "medium-laser" }], lookup);
    expect(weapons.map((weapon) => weapon.name)).toEqual(["Medium Laser"]);
  });

  it("keeps the mount ids of a repeated weapon and its Type, for critical hits and infantry damage", () => {
    const typed = (id: string): EquipmentRow | undefined => (id === "medium-laser" ? row({ id, name: "Medium Laser", range: [0, 3, 6, 9], damage: "5", type: "DE" }) : undefined);
    const weapons = readWeapons([{ id: "m1", equipmentId: "medium-laser", location: "LA" }, { id: "m2", equipmentId: "medium-laser", location: "LA" }], typed);
    expect(weapons).toEqual([{ name: "Medium Laser", short: 3, medium: 6, long: 9, damage: 5, location: "LA", mounts: ["m1", "m2"], type: "DE" }]);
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

