// The MechWarrior columns of Chart 5 (p. 43) and Chart 6 (p. 44) of BattleTechnology Issue 12 (1990), as shared RPG gear: the figures as printed, canon by the year of the issue,
// and kept apart from the BattleTroops figures (data/battletechnology-underwater.ts) and the Classic conversion of those (rules/battletechnology-missing.test.ts).
import { describe, expect, it } from "vitest";
import { UNDERWATER_MELEE, UNDERWATER_WEAPONS } from "../../data/battletechnology-underwater";
import { RPG_EDITIONS } from "../convert";
import { itemStanding, rpgEditionsOf } from "../engine/canon";
import { catalogFor } from "../engine/catalog";
import { MW1 } from "../mw1/module";
import { MW2 } from "../mw2/module";
import { SHARED_GEAR } from "./index";
import { UNDERWATER_MELEE_12, UNDERWATER_RANGED_12, UNDERWATER_WEAPONS_12 } from "./bt-12-underwater-weapons";

describe("issue 12, Chart 5: the MechWarrior ranges and dice", () => {
  it("holds every weapon of the chart once, in the chart's order, with the short, medium and long ranges and the damage as printed", () => {
    expect(UNDERWATER_RANGED_12.map((i) => [i.name, i.stats.short, i.stats.medium, i.stats.long, i.stats.damage])).toEqual([
      ["Light Spear Gun (underwater)", 1, 2, 5, "1D6"],
      ["Heavy Spear Gun (underwater)", 2, 4, 7, "1D6 +2"],
      ["Tranq Gun (underwater)", 1, 2, 3, "special (see 3025 equipment guide)"],
      ["Laser Pistol (underwater)", 2, 3, 6, "4D6"],
      ["Laser Rifle (underwater)", 4, 11, 24, "4D6 +2"],
      ["Blazer (underwater)", 4, 11, 24, "8D6 +4"],
      ["SRT Pack (underwater)", 10, 36, 54, "5D6 + 6"],
      ["Man Pack PPC (underwater)", 8, 17, 28, "5D6 + 9"],
      ["Semi Portable PPC (underwater)", 15, 35, 50, "10D6 +6"],
      ["Semi Portable Laser (underwater)", 10, 30, 60, "7D6 + 12"],
      ["Semi Portable Heavy Laser (underwater)", 15, 40, 70, "10D6 +12"],
      ["LAW-T (underwater)", 3, 9, 20, "4D6 +6"],
      ["VLAW-T (underwater)", 2, 6, 13, "2D6 +3"],
      ["Heavy SRT-Pack (underwater)", 13, 40, 48, "10D6 +6"],
    ]);
    // Same weapons, same order, as the BattleTroops columns the data module keeps.
    expect(UNDERWATER_RANGED_12.map((i) => i.name.replace(" (underwater)", ""))).toEqual(UNDERWATER_WEAPONS.map((one) => one.name));
    expect(UNDERWATER_RANGED_12.every((i) => i.cite.page === "p. 43" && i.source?.page === "p. 43")).toBe(true);
  });

  it("holds Chart 6's damage as printed, the Dagger's slip and minimum of 1 kept beside it", () => {
    expect(UNDERWATER_MELEE_12.map((i) => [i.name, i.stats.damage, i.cite.page])).toEqual([
      ["Dagger (underwater)", "1D6-3", "p. 44"],
      ["Sword (underwater)", "1D6 +1", "p. 44"],
      ["Vibrodagger (underwater)", "2D6", "p. 44"],
      ["Vibroblade (underwater)", "3D6", "p. 44"],
      ["Stunstick (underwater)", "1D6 -2", "p. 44"],
      ["Bang Stick (underwater)", "3D6 +2", "p. 44"],
    ]);
    expect(UNDERWATER_MELEE_12.map((i) => i.name.replace(" (underwater)", ""))).toEqual(UNDERWATER_MELEE.map((one) => one.name));
    const dagger = UNDERWATER_MELEE_12[0];
    expect([dagger?.stats["damage-min"], dagger?.stats["printed-damage"]]).toEqual([1, "21D6-3 (min of 1)"]);
    expect(dagger?.slip).toMatch(/21D6-3/);
    expect(UNDERWATER_MELEE_12.slice(1).every((i) => i.slip === undefined)).toBe(true);
    expect(UNDERWATER_MELEE_12[5]?.stats["uses-per-melee"]).toBe(1);
  });

  it("prints no weight or price, so says so, and completes nothing: the figures are all the chart's", () => {
    expect(UNDERWATER_WEAPONS_12.every((i) => i.unprinted?.join() === "weight-kg,cost" && i.completed === undefined && i.cost === undefined)).toBe(true);
    expect(new Set(SHARED_GEAR.map((i) => i.id)).size).toBe(SHARED_GEAR.length);
    expect(UNDERWATER_WEAPONS_12.every((i) => SHARED_GEAR.includes(i))).toBe(true);
  });
});

describe("the year of the issue decides where the weapons are canon", () => {
  it("is 1990: absent from the First Edition (1986), canon in the Second Edition and the Third, Licensed non-canon in the later books", () => {
    expect(UNDERWATER_WEAPONS_12.every((i) => i.source?.year === 1990 && i.source.issue === "12")).toBe(true);
    expect(rpgEditionsOf(1990)).toEqual({ canon: ["mw2", "mw3"], apocryphal: ["classic-rpg", "atow", "destiny"] });
    const laser = UNDERWATER_WEAPONS_12[3];
    if (laser === undefined) throw new Error("no laser pistol");
    expect(RPG_EDITIONS.map((e) => itemStanding(laser, e.id))).toEqual([undefined, "canon", "canon", "apocryphal", "apocryphal", "apocryphal"]);
    expect(catalogFor(MW1, "equipment").filter((e) => e.def.id.startsWith("bt-12-"))).toEqual([]);
    const second = catalogFor(MW2, "equipment").filter((e) => e.def.id.startsWith("bt-12-"));
    expect(second).toHaveLength(UNDERWATER_WEAPONS_12.length);
    expect(second.every((e) => e.standing === "canon" && e.def.category === "weapon")).toBe(true);
  });
});
