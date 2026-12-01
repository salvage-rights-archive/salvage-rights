import { describe, expect, it } from "vitest";
import {
  CARRY_ALLOWANCE_KG,
  FIRE_TEAM,
  kitLines,
  kitPrice,
  kitProblems,
  kitWeight,
  overweight,
  roundsCarried,
  fireTeamPrice,
  fireTeamReport,
  type KitLoadout,
} from "./kit";

const line = FIRE_TEAM[0]?.loadout as KitLoadout;
const gunner = FIRE_TEAM[1]?.loadout as KitLoadout;
const breacher = FIRE_TEAM[2]?.loadout as KitLoadout;
const antiArmour = FIRE_TEAM[3]?.loadout as KitLoadout;

describe("the kit budget", () => {
  it("adds the item table up, not the doc's worked totals", () => {
    // Rifle 4.0 + six magazines 2.4 + light plate 8 + two grenades 0.8 + medkit 1.5.
    expect(kitWeight(line)).toBe(16.7);
    // SAW 7.4 + four drums 3.6 + medium plate 16 + sling 0.5.
    expect(kitWeight(gunner)).toBe(27.5);
    // Shotgun 3.9 + six tubes 1.8 + light plate 8 + two charges 3.6 + two grenades 0.8.
    expect(kitWeight(breacher)).toBe(18.1);
    // Launcher 8.5 + two rounds 2.8 + light plate 8 + sling 0.5.
    expect(kitWeight(antiArmour)).toBe(19.8);
  });

  it("counts every line once and keeps the totals honest", () => {
    const lines = kitLines(line);
    expect(lines.every((entry) => entry.count > 0 && entry.kg > 0)).toBe(true);
    expect(lines.map((entry) => entry.item.name)).toContain("Rifle magazine");
    const summed = lines.reduce((total, entry) => total + entry.kg, 0);
    expect(Math.round(summed * 10) / 10).toBe(kitWeight(line));
  });

  it("prices a kit from mass, plate and gadgets, then the quality factor", () => {
    expect(kitPrice(line)).toBe(128);
    expect(kitPrice(gunner)).toBe(102);
    expect(kitPrice(breacher)).toBe(154);
    expect(kitPrice(antiArmour)).toBe(56);
    expect(kitPrice(line, "elite")).toBe(193);
    expect(kitPrice(line, "green")).toBe(103);
  });

  it("prices the whole fireteam inside a scenario budget", () => {
    expect(fireTeamPrice()).toBe(440);
    expect(fireTeamPrice()).toBeGreaterThanOrEqual(250);
    expect(fireTeamPrice()).toBeLessThanOrEqual(1200);
    for (const member of fireTeamReport()) expect(member.problems).toEqual([]);
  });

  it("charges a trooper for every started 5 kg over the allowance", () => {
    expect(overweight(line)).toEqual({ overKg: 0, mpPenalty: 0, toHitPenalty: 0 });
    const over: KitLoadout = {
      role: "line",
      weaponId: "heavy-machine-gun",
      reloads: 2,
      plateId: "plate-medium",
      tripod: true,
    };
    // HMG 12.5 + two belts 4.2 + medium plate 16 + tripod 6 = 38.7 kg against a 30 kg allowance.
    expect(kitWeight(over)).toBe(38.7);
    expect(overweight(over)).toEqual({ overKg: 8.7, mpPenalty: 2, toHitPenalty: 2 });
    // The heavy role carries the same kit without a penalty.
    expect(overweight({ ...over, role: "heavy" })).toEqual({ overKg: 0, mpPenalty: 0, toHitPenalty: 0 });
  });

  it("says why a kit is illegal instead of quietly allowing it", () => {
    const noTripod: KitLoadout = { role: "heavy", weaponId: "heavy-machine-gun", reloads: 2, plateId: "plate-medium" };
    expect(kitProblems(noTripod)).toContain("The heavy machine gun needs its tripod to fire from the ground.");

    const noSling: KitLoadout = { role: "line", weaponId: "marksman-rifle", reloads: 4, plateId: "plate-light" };
    expect(kitProblems(noSling).some((problem) => problem.includes("needs a sling"))).toBe(true);
    expect(kitProblems({ ...noSling, sling: true })).toEqual([]);

    const unknown: KitLoadout = { role: "line", weaponId: "plasma-toaster", reloads: 1 };
    expect(kitProblems(unknown)).toEqual(["Unknown weapon: plasma-toaster."]);
  });

  it("counts the rounds the HUD will show", () => {
    expect(roundsCarried(line)).toBe(180);
    expect(roundsCarried(gunner)).toBe(240);
    expect(roundsCarried(antiArmour)).toBe(2);
    expect(roundsCarried({ role: "line", weaponId: "infantry-rifle", reloads: 0 })).toBe(0);
  });

  it("keeps the allowances the doc states", () => {
    expect(CARRY_ALLOWANCE_KG).toEqual({ line: 30, assault: 40, heavy: 50 });
  });
});
