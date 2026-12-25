import { describe, expect, it } from "vitest";
import { SOLARIS7_ARTICLE_MUNITIONS } from "../data/solaris7-mech-gear";
import { METALLIC_SMOKE_AMMO } from "../data/metallic-smoke";
import { SOLARIS7_MUNITIONS } from "../data/solaris7-weapon-figures";
import { BATTLE_ARMOR_BV, CASE_ROWS, DEAD_FIRE_AMMO_BV, DEFENSIVE_MUNITIONS, EQUIPMENT_BV, FACTORED_MUNITIONS, FLUID_MUNITIONS, LAM_BV, LAUNCHER_MUNITIONS, SPECIAL_MUNITIONS, UNFIXED, UNLISTED_IS_ZERO, WEAPON_BV, PHYSICAL_BV } from "../data/bv";
import { AMMUNITION } from "../data/equipment/ammunition";
import { GOTHIC_EQUIPMENT } from "../data/equipment/gothic";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { PLEIADES_EQUIPMENT } from "../data/pleiades-mechworks";
import { TRANSFORMABLE_EQUIPMENT } from "../data/transformable-gear";
import { EXTENDABLE_TURRET_EQUIPMENT } from "../data/extendable-turret";
import { DARK_PHOENIX_GEAR } from "../data/dark-phoenix";
import { CLAN_2830_GEAR } from "../data/clan-2830";
import { DRAGONS_HOBBIES_GEAR } from "../data/dragons-hobbies";
import { VIDEO_GAME_GEAR } from "../data/video-game-weapons";
import { ORION_GEAR } from "../data/orion-gear";
import { FROGGIE_GEAR } from "../data/froggie-gear";
import { HEAVY_METAL_GEAR } from "../data/heavy-metal-gear";
import { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } from "../data/old-site-gear";
import { SOLARIS7_MECH_GEAR } from "../data/solaris7-mech-gear";
import { SOLARIS7_VEHICLE_GEAR } from "../data/solaris7-vehicle-gear";
import { SOLARIS7_WEAPONS } from "../data/solaris7-weapons";
import { ARCHAEOLOGY_EQUIPMENT } from "../data/archaeology-tro";
import { battleValue, skillMultiplier, speedFactor } from "./bv";
import { priceOf } from "./cost";
import { createCatalog, expand } from "./catalog";
import type { EquipmentRow } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import type { LocationCode, MechRecord, Mount } from "./mech";
import { stemOf } from "./walk";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER, ...GOTHIC_EQUIPMENT, ...PLEIADES_EQUIPMENT, ...TRANSFORMABLE_EQUIPMENT, ...EXTENDABLE_TURRET_EQUIPMENT, ...SOLARIS7_VEHICLE_GEAR, ...SOLARIS7_MECH_GEAR, ...DRAGONS_HOBBIES_GEAR, ...VIDEO_GAME_GEAR, ...FROGGIE_GEAR, ...DAMAGE_INC_GEAR, ...GAUSS_BEAR_GEAR, ...ORION_GEAR, ...CLAN_2830_GEAR, ...DARK_PHOENIX_GEAR, ...SOLARIS7_WEAPONS, ...HEAVY_METAL_GEAR, ...ARCHAEOLOGY_EQUIPMENT]));

let n = 0;
/** A mount of a catalog row; the placement does not matter to Battle Value, only the location does. */
const m = (equipmentId: string, location: LocationCode | null = "CT", extra: Partial<Mount> = {}): Mount => ({
  ...mount(`m${(n += 1)}`, equipmentId, location, null),
  name: equipmentId,
  techBase: equipmentId.endsWith("-clan") ? "clan" : "inner-sphere",
  ...extra,
});
const many = (count: number, id: string, location: LocationCode | null = "CT") => Array.from({ length: count }, () => m(id, location));
const spread = (...points: number[]): MechRecord["armor"] => {
  const locations: LocationCode[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"];
  return Object.fromEntries(locations.map((l, i) => [l, { front: points[i] ?? 0 }]));
};
/** The fixture biped, 50 tons walking 4, with its equipment replaced. */
const biped = (mounts: Mount[], patch: Partial<MechRecord> = {}) => bipedRecord({ mounts, ...patch });

describe("worked examples from the book (TechManual Battle Value v4.1, pp. 304-305)", () => {
  // MON-66 Mongoose: 25 tons, 89 points of ferro-fibrous armor, 43 points of endo steel, 10 single heat sinks, walks 8.
  const mongoose = bipedRecord({
    tons: 25,
    chassis: { engine: { type: "standard", rating: 200 }, gyro: "standard", cockpit: "standard", structure: "endo-steel", armorType: "ferro-fibrous", myomer: "standard", heatSinks: { type: "single", count: 10 } },
    armor: spread(9, 20, 14, 14, 8, 8, 8, 8),
    mounts: [...many(3, "medium-laser-is", "RA"), m("small-laser-is", "LA"), m("beagle-active-probe-is", "HD")],
  });

  it("the Mongoose is 758: defensive 433.3, weapon rating 172, speed factor 1.89", () => {
    const bv = battleValue(mongoose, catalog);
    expect(bv.defensive.subtotal).toBe(309.5);
    expect(bv.defensive.rating).toBe(433.3);
    expect(bv.offensive.heatEfficiency).toBe(14);
    expect(bv.offensive.weaponRating).toBe(172);
    expect(bv.offensive.speedFactor).toBe(1.89);
    expect(bv.baseBv).toBe(758);
    expect(bv.complete).toBe(true);
  });

  // TDR-10SE Thunderbolt: 65 tons walking 4, MASC, jump 4, 12 double heat sinks, targeting computer, endo steel, 200 armor.
  const thunderbolt = bipedRecord({
    tons: 65,
    chassis: { engine: { type: "standard", rating: 260 }, gyro: "standard", cockpit: "standard", structure: "endo-steel", armorType: "standard", myomer: "standard", heatSinks: { type: "double", count: 12 } },
    armor: spread(9, 40, 30, 30, 20, 20, 25, 26),
    mounts: [
      m("er-ppc-is", "RA"), ...many(3, "er-medium-laser-is", "LA"), m("lrm-10-is", "LT"), m("ammo-lrm-10-is", "LT"),
      m("guardian-ecm-suite-is", "HD"), m("masc-is", "RT"), m("targeting-computer-is", "RT"), ...many(4, "jump-jet-is", "LL"),
    ],
  });

  it("the Thunderbolt's defensive rating is 954.85 and its weapons are halved after the heat runs out", () => {
    const bv = battleValue(thunderbolt, catalog);
    expect(bv.defensive.explosiveAmmo).toBe(15);
    expect(bv.defensive.subtotal).toBe(734.5);
    expect(bv.defensive.targetModifier).toBe(3);
    expect(bv.defensive.rating).toBe(954.85);
    expect(bv.offensive.heatEfficiency).toBe(26);
    expect(bv.offensive.totalWeaponHeat).toBe(34);
    expect(bv.offensive.speedFactor).toBe(1.63);
    const halved = bv.offensive.weapons.filter((w) => w.counted === "half");
    expect(halved.map((w) => w.modifiedBv)).toEqual([77.5]);
  });

  it("the Thunderbolt is the printed 2,008: the targeting computer's 25 percent is its weapons' x1.25, counted once", () => {
    const bv = battleValue(thunderbolt, catalog);
    expect(bv.offensive.equipment).toBe(0);
    expect(bv.offensive.weaponRating).toBe(646);
    expect(bv.baseBv).toBe(2008);
  });
});

describe("the DemolitionMech of the v4.1 worked example (TechManual Battle Value v4.1, p. 305)", () => {
  // WI-DM: 35 tons, walks 3 (runs 5), a fuel cell engine, industrial structure and 85 points of industrial armor, one single heat sink,
  // a rock cutter, a wrecking ball and a small laser, an industrial cockpit without Advanced Fire Control.
  const demolition = bipedRecord({
    unitType: "industrialmech",
    tons: 35,
    chassis: { engine: { type: "fuel-cell", rating: 105 }, gyro: "standard", cockpit: "industrial", structure: "industrial", armorType: "industrial", myomer: "standard", heatSinks: { type: "single", count: 1 } },
    armor: spread(9, 20, 12, 12, 8, 8, 8, 8),
    mounts: [m("rock-cutter-is", "RA"), m("wrecking-ball-is", "LA"), m("small-laser-is", "RT")],
  });

  it("is 380: defensive 328.2 (structure 0.5, fuel cell 1.0), weapon rating 58, offensive 52.2 after the IndustrialMech's 0.9", () => {
    const bv = battleValue(demolition, catalog);
    expect(bv.defensive.subtotal).toBe(273.5);
    expect(bv.defensive.rating).toBe(328.2);
    // The v4.1 worked example prints heat efficiency 5 (a walking heat of 2); Total Warfare errata v11.01 p. 158 (newer) gives a fuel cell no movement heat, so 6 + 1.
    // The 380 is unchanged: the one small laser never nears the efficiency either way.
    expect(bv.offensive.heatEfficiency).toBe(7);
    expect(bv.offensive.weaponRating).toBe(58);
    expect(bv.offensive.speedFactor).toBe(1);
    expect(bv.baseBv).toBe(380);
  });
});

describe("Land-Air 'Mech and tripod (Interstellar Operations: Alternate Eras pp. 186, 188)", () => {
  // The Phoenix Hawk LAM's defensive side: 128 armor, 83 structure, 50 tons, jump 5 (AirMech flank 23), one fuel slot.
  const lam = bipedRecord({
    configuration: "lam",
    tons: 50,
    chassis: { engine: { type: "standard", rating: 250 }, gyro: "standard", cockpit: "standard", structure: "standard", armorType: "standard", myomer: "standard", heatSinks: { type: "single", count: 12 } },
    armor: spread(9, 30, 20, 20, 14, 14, 10, 11),
    mounts: [...many(5, "jump-jet-is", "LL"), m("lam-fuel-is", "CT")],
  });

  it("a standard LAM uses AirMech flank for its target modifier, counts fuel as explosive and adds 9 to Heat Efficiency", () => {
    const bv = battleValue(lam, catalog);
    expect(bv.defensive.explosiveAmmo).toBe(15);
    // The printed example gives the gyro as 55 x 0.5 = 27.5 for this 50-ton 'Mech; 50 x 0.5 = 25 here, so 454.5 where the book has 457 (and 727.2 where it has 731.2).
    expect(bv.defensive.subtotal).toBe(454.5);
    expect(bv.defensive.targetModifier).toBe(6);
    expect(bv.defensive.rating).toBe(727.2);
    expect(bv.offensive.heatEfficiency).toBe(13); // 9 + 12 - 8 (flank 23 / 3)
    expect(bv.offensive.speedMP).toBe(20); // run 8 + half of flank 23, rounded normally
    expect(bv.offensive.speedFactor).toBe(3);
  });

  it("a bimodal LAM is treated as a normal 'Mech for movement", () => {
    const bv = battleValue({ ...lam, configuration: "bimodal-lam" }, catalog);
    expect(bv.defensive.targetModifier).toBe(3); // jump 5: +2, plus 1 for jumping; running 8: +3
    expect(bv.offensive.speedMP).toBe(11); // run 8 + half of jump 5 rounded up
  });

  it("a tripod is a biped with the third leg's structure counted", () => {
    const base = battleValue(biped([]), catalog).defensive.structure;
    const tripod = battleValue(biped([], { configuration: "tripod" }), catalog).defensive.structure;
    expect(tripod - base).toBe(12 * 1.5);
  });
});

describe("the method's rules", () => {
  it("explosive ammunition costs 15 a slot where the book says it is exposed", () => {
    const cases: [string, Partial<MechRecord>, LocationCode, string[], number][] = [
      ["center torso, standard engine", {}, "CT", [], 15],
      ["side torso without CASE", {}, "LT", [], 15],
      ["side torso with CASE", {}, "LT", ["LT"], 0],
      ["arm without CASE", {}, "LA", [], 15],
      ["arm with CASE in the arm", {}, "LA", ["LA"], 0],
      ["arm with CASE in the next location inward", {}, "LA", ["LT"], 0],
      ["leg, even with CASE", {}, "LL", ["LL"], 15],
      ["Inner Sphere XL engine, CASE does not help", { chassis: { ...bipedRecord().chassis, engine: { type: "xl", rating: 200 } } }, "LT", ["LT"], 15],
      ["Clan 'Mech, side torso", { techBase: "clan" }, "LT", [], 0],
      ["Clan 'Mech, center torso", { techBase: "clan" }, "CT", [], 15],
    ];
    for (const [label, patch, loc, protectedBy, expected] of cases) {
      const mounts = [m("ammo-ac-5-is", loc), ...protectedBy.map((l) => m("case-is", l as LocationCode))];
      expect(battleValue(biped(mounts, patch), catalog).defensive.explosiveAmmo, label).toBe(expected);
    }
  });

  it("CASE II takes the penalty off ammunition and Gauss weapons in its own location and one out, but not in the legs (TO:AUE p. 193)", () => {
    const exposed = (ammo: LocationCode, caseIi: LocationCode) => battleValue(biped([m("ammo-ac-5-is", ammo), m("case-ii-is", caseIi)]), catalog).defensive.explosiveAmmo;
    expect(exposed("CT", "CT")).toBe(0);
    expect(exposed("LA", "LT")).toBe(0);
    expect(exposed("LT", "CT")).toBe(0);
    expect(exposed("LL", "LT")).toBe(15);
  });

  it("prototype CASE leaves 8 points on a protected ammunition slot", () => {
    expect(battleValue(biped([m("ammo-ac-5-is", "LT"), m("prototype-case-is", "LT")]), catalog).defensive.explosiveAmmo).toBe(8);
  });

  it("a Radical Heat Sink System adds the heat sink count x 0.4 to Heat Efficiency (IO:AE p. 190)", () => {
    const plain = battleValue(biped([]), catalog);
    const radical = battleValue(biped([m("radical-heat-sink-is", "LT")]), catalog);
    expect(radical.offensive.heatEfficiency - plain.offensive.heatEfficiency).toBeCloseTo(bipedRecord().chassis.heatSinks.count * 0.4, 5);
    expect(radical.unvalued).toEqual([]);
  });

  it("Gauss weapons, and the items the books treat as one, cost one point a slot, but the Gauss ammunition is not explosive", () => {
    expect(battleValue(biped([m("gauss-rifle-is", "RT"), m("ammo-gauss-rifle-is", "RT")]), catalog).defensive.explosiveAmmo).toBe(7);
    expect(battleValue(biped([m("risc-emergency-coolant-system-is", "RT")]), catalog).defensive.explosiveAmmo).toBe(1);
  });

  it("ammunition counts up to the BV of its weapons and no more", () => {
    const bv = battleValue(biped([m("ac-2-is", "RA"), ...many(10, "ammo-ac-2-is", "RT")]), catalog);
    expect(bv.offensive.ammunition).toBe(37);
  });

  it("rear-firing weapons count half, or the forward ones do when they are worth less", () => {
    const rear = battleValue(biped([m("medium-laser-is", "LT"), m("medium-laser-is", "CT", { rear: true })]), catalog);
    expect(rear.offensive.weapons.map((w) => w.modifiedBv).sort()).toEqual([23, 46]);
    const flipped = battleValue(biped([m("small-laser-is", "LT"), m("medium-laser-is", "CT", { rear: true })]), catalog);
    expect(flipped.offensive.weapons.find((w) => w.name === "small-laser-is")?.modifiedBv).toBe(4.5);
  });

  it("Artemis IV adds 20 percent to its launcher and not to the ammunition", () => {
    const launcher = m("lrm-10-is", "LT");
    const bv = battleValue(biped([launcher, m("artemis-iv-is", "LT", { linkedTo: launcher.id }), m("ammo-lrm-10-is", "LT")]), catalog);
    expect(bv.offensive.weapons[0]?.modifiedBv).toBe(108);
    expect(bv.offensive.ammunition).toBe(11);
  });

  it("Artemis-capable ammunition is exact and worth the standard bin, with no 1.2 on it", () => {
    const launcher = m("lrm-10-is", "LT");
    const artemis = m("artemis-iv-is", "LT", { linkedTo: launcher.id });
    const standard = battleValue(biped([launcher, artemis, m("ammo-lrm-10-is", "LT")]), catalog);
    const capable = battleValue(biped([launcher, artemis, m("ammo-artemis-capable-is", "LT")]), catalog);
    expect(capable.complete).toBe(true);
    expect(capable.offensive.ammunition).toBe(standard.offensive.ammunition);
  });

  it("a bin that says its launcher is worth that launcher's ammunition, whatever else on the unit could fire it", () => {
    const launchers = [m("lrm-20-is", "LT"), m("srm-4-is", "RT")];
    const standard = battleValue(biped([...launchers, m("ammo-lrm-20-is", "LT")]), catalog);
    const named = battleValue(biped([...launchers, m("ammo-artemis-capable-is", "LT", { loadedAs: "ammo-lrm-20-is" })]), catalog);
    expect([named.complete, named.total]).toEqual([true, standard.total]);
    expect(battleValue(biped([...launchers, m("ammo-artemis-capable-is", "LT")]), catalog).complete).toBe(false);
  });

  it("ER and HE ATM ammunition is worth the ATM's own ammunition, and is reported when two sizes could take it", () => {
    const one = battleValue(biped([m("atm-6-clan", "RA"), m("ammo-er-atm-clan", "RT"), m("ammo-he-atm-clan", "RT")]), catalog);
    expect(one.complete).toBe(true);
    expect(one.offensive.ammunition).toBe(52); // two tons at 26
    const two = battleValue(biped([m("atm-3-clan", "RA"), m("atm-6-clan", "LA"), m("ammo-er-atm-clan", "RT")]), catalog);
    expect(two.unvalued.map((u) => u.name)).toEqual(["ammo-er-atm-clan"]);
  });

  it("ER and HE ATM ammunition in an iATM is worth the iATM's own ammunition (IO:AE pp. 59, 190)", () => {
    const bv = battleValue(biped([m("improved-atm-6-clan", "RA"), m("ammo-er-atm-clan", "RT"), m("ammo-he-atm-clan", "RT")]), catalog);
    expect(bv.complete).toBe(true);
    expect(bv.offensive.ammunition).toBe(78); // two tons at 39
  });

  it("Dead-Fire ammunition is worth the figure of its launcher's size (an MML by mode), and is reported when two sizes could take it or none can", () => {
    const sizes: [string, string, number][] = [
      ["lrm-5-is", "lrm", 9], ["lrm-10-is", "lrm", 17], ["lrm-15-is", "lrm", 26], ["lrm-20-is", "lrm", 35],
      ["srm-2-is", "srm", 4], ["srm-4-is", "srm", 7], ["srm-6-is", "srm", 10],
      ["mml-3-is", "lrm", 6], ["mml-5-is", "lrm", 9], ["mml-7-is", "lrm", 12], ["mml-9-is", "lrm", 17],
      ["mml-3-is", "srm", 6], ["mml-5-is", "srm", 8], ["mml-7-is", "srm", 11], ["mml-9-is", "srm", 15],
    ];
    for (const [launcher, family, perTon] of sizes) {
      const bv = battleValue(biped([m(launcher, "RA"), m(`ammo-dead-fire-${family}-is`, "RT")]), catalog);
      expect(bv.offensive.ammunition, `${launcher} ${family}`).toBe(perTon);
      expect(bv.complete, `${launcher} ${family}`).toBe(true);
    }
    const two = battleValue(biped([m("lrm-5-is", "RA"), m("lrm-10-is", "LA"), m("ammo-dead-fire-lrm-is", "RT")]), catalog);
    expect(two.unvalued.map((u) => u.why)).toEqual([expect.stringContaining("different sizes")]);
    const none = battleValue(biped([m("srm-4-is", "RA"), m("ammo-dead-fire-lrm-is", "RT")]), catalog);
    expect(none.unvalued.map((u) => u.why)).toEqual([expect.stringContaining("no launcher")]);
  });

  it("Retro-Streak ammunition adds 15 a ton to the Defensive Battle Value; the improved ATM munitions are x2.0 and x1.3 of their launcher's ammunition, the fuel-air shells x1.4 (x1.0 for Arrow IV) (IO:AE p. 190)", () => {
    const retro = battleValue(biped([m("streak-srm-4-is", "RA"), m("ammo-retro-streak-srm-is", "RT")]), catalog);
    expect([retro.defensive.equipment, retro.offensive.ammunition, retro.complete]).toEqual([15, 0, true]);
    // The total is held to the BV of the Streak launchers that can fire it.
    const many100 = battleValue(biped([m("streak-srm-4-is", "RA"), ...many(100, "ammo-retro-streak-srm-is", "RT")]), catalog);
    expect(many100.defensive.equipment).toBeGreaterThan(15);
    expect(many100.defensive.equipment).toBeLessThan(1500);
    const factored: [string, string, number][] = [
      ["improved-atm-6-clan", "ammo-improved-magnetic-pulse-atm-clan", 78], ["improved-atm-6-clan", "ammo-improved-inferno-atm-clan", 50.7],
      ["arrow-iv-is", "ammo-fuel-air-arrow-iv-is", 30], ["thumper-artillery-is", "ammo-fuel-air-thumper-is", 7], ["sniper-artillery-clan", "ammo-fuel-air-sniper-clan", 15.4],
      ["thumper-cannon-is", "ammo-fuel-air-thumper-cannon-is", 7], ["sniper-cannon-clan", "ammo-fuel-air-sniper-cannon-clan", 14], ["long-tom-cannon-is", "ammo-fuel-air-long-tom-cannon-is", 57.4],
    ];
    for (const [launcher, ammo, perTon] of factored) {
      const bv = battleValue(biped([m(launcher, "RA"), m(ammo, "RT")]), catalog);
      expect(bv.offensive.ammunition, ammo).toBeCloseTo(perTon, 6);
      expect(bv.complete, ammo).toBe(true);
    }
    expect(battleValue(biped([m("ammo-fuel-air-thumper-is", "RT")]), catalog).unvalued.map((u) => u.why)).toEqual([expect.stringContaining("no launcher")]);
  });

  it("stealth armor adds 10 to movement heat and 2 to the target modifier", () => {
    const plain = battleValue(biped([]), catalog);
    const stealth = battleValue(biped([], { chassis: { ...bipedRecord().chassis, armorType: "stealth" } }), catalog);
    expect(stealth.offensive.movementHeat - plain.offensive.movementHeat).toBe(10);
    expect(stealth.defensive.targetModifier - plain.defensive.targetModifier).toBe(2);
  });

  it("triple-strength myomer multiplies tonnage by 1.5 and adds 1 to the walking speed; MASC doubles it only when its mount is there", () => {
    const bv = battleValue(biped([m("tsm-is", "LT")]), catalog);
    expect(bv.offensive.tonnage).toBe(75);
    expect(bv.offensive.runMP).toBe(8); // walk 4 + 2 at 9 heat, less the 1 that heat takes: 5 x 1.5, rounded up
    expect(battleValue(biped([m("masc-is", "RT")]), catalog).offensive.runMP).toBe(8);
    expect(battleValue(biped([], { chassis: { ...bipedRecord().chassis, myomer: "masc" } }), catalog).offensive.runMP).toBe(6);
  });

  it("a Supercharger doubles the walking speed (Triple-Strength Myomer first), and 2.5 times with MASC, for the speed and defensive factors (TO:AUE pp. 157, 194)", () => {
    expect(battleValue(biped([m("supercharger-is", "CT")]), catalog).offensive.runMP).toBe(8);
    expect(battleValue(biped([m("supercharger-is", "CT"), m("masc-is", "RT")]), catalog).offensive.runMP).toBe(10);
    expect(battleValue(biped([m("supercharger-is", "CT"), m("tsm-is", "LT")]), catalog).offensive.runMP).toBe(10);
  });

  it("a Partial Wing adds 2 Jumping MP to a light or medium Mech and 1 to a heavy one that can jump, and 3 to Heat Efficiency, without adding jump heat (TO:AUE pp. 106-107, 194)", () => {
    const wings = [m("partial-wing-is", "LT"), m("partial-wing-is", "RT")];
    const jumper = (extra: Mount[], tons = 50) => battleValue(biped([...many(4, "jump-jet-is", "LL"), ...extra], { tons }), catalog).offensive;
    const plain = jumper([]);
    const wing = jumper(wings);
    expect(wing.jumpMP).toBe(plain.jumpMP + 2);
    expect(wing.movementHeat).toBe(plain.movementHeat);
    expect(wing.heatEfficiency).toBe(plain.heatEfficiency + 3);
    expect(jumper(wings, 70).jumpMP).toBe(jumper([], 70).jumpMP + 1);
    const noJets = battleValue(biped(wings), catalog).offensive;
    expect([noJets.jumpMP, noJets.heatEfficiency]).toEqual([0, battleValue(biped([]), catalog).offensive.heatEfficiency + 3]);
  });

  it("a small cockpit takes 5 percent off the total", () => {
    const plain = battleValue(biped([m("medium-laser-is", "RA")]), catalog).baseBv;
    const small = battleValue(biped([m("medium-laser-is", "RA")], { chassis: { ...bipedRecord().chassis, cockpit: "small" } }), catalog).baseBv;
    expect(small).toBe(Math.floor(plain * 0.95 + 0.5));
  });

  it("the speed factor follows the table and then the formula", () => {
    const rows: [number, number][] = [[0, 0.44], [12, 1.89], [25, 3.74], [26, 3.89]];
    for (const [mp, expected] of rows) expect(speedFactor(mp), `${mp} MP`).toBe(expected);
  });

  it("the pilot's skills multiply the rounded Battle Value", () => {
    const rows: [number, number, number][] = [[4, 5, 1], [4, 4, 1.1], [3, 4, 1.32], [5, 6, 0.86], [0, 0, 2.42]];
    for (const [gunnery, piloting, expected] of rows) expect(skillMultiplier({ gunnery, piloting })).toBe(expected);
    const base = battleValue(biped([m("medium-laser-is", "RA")]), catalog);
    expect(battleValue(biped([m("medium-laser-is", "RA")]), catalog, { gunnery: 3, piloting: 4 }).total).toBe(Math.floor(base.baseBv * 1.32 + 0.5));
  });
});

describe("what the book does not print", () => {
  it("is reported and left out, never thrown over or guessed; equipment in no table counts 0, a special munition does not", () => {
    const mounts = [m("medium-laser-is", "RA"), { ...m("x", null), equipmentId: null, name: "Frobnicator" }, m("ammo-inferno-is", "LT"), m("lift-hoist-is", "LA")];
    const bv = battleValue(biped(mounts, { chassis: { ...bipedRecord().chassis, gyro: "mystery", heatSinks: { type: "plasma", count: 10 } } }), catalog);
    expect(bv.complete).toBe(false);
    expect(bv.unvalued.map((u) => u.name).sort()).toEqual(["Frobnicator", "ammo-inferno-is", "gyro type \"mystery\"", "heat sink type \"plasma\""]);
    expect(bv.zeroByRule.map((u) => u.name)).toEqual(["lift-hoist-is"]);
    expect(bv.offensive.weapons).toHaveLength(1);
  });

  it("a mine dispenser is worth a 10-point minefield of the standard mine (TO:AUE pp. 195, 197)", () => {
    const bv = battleValue(biped([m("vehicular-mine-dispenser-is", "LT")]), catalog);
    expect([bv.offensive.equipment, bv.unvalued]).toEqual([8, []]);
  });
});

describe("the tables", () => {
  it("name only catalog rows (weapons, equipment and their ammunition)", () => {
    const ids = new Set(catalog.all().map((r) => r.id));
    const named = [...WEAPON_BV, ...EQUIPMENT_BV, ...BATTLE_ARMOR_BV].flatMap((g) => g.rows.flatMap(([id, , , o]) => [id, ...(o?.ammo ?? [])]));
    expect(named.filter((id) => !ids.has(id))).toEqual([]);
  });
});
describe("Tactical Operations equipment", () => {
  it("an interface cockpit multiplies the Final BV by 1.30, and with no gyro the 'Mech counts a standard one (IO:AE p. 187)", () => {
    const chassis = bipedRecord().chassis;
    const plain = battleValue(biped([m("medium-laser-is", "RA")]), catalog);
    const machina = battleValue(biped([m("medium-laser-is", "RA")], { chassis: { ...chassis, cockpit: "interface", gyro: "none" } }), catalog);
    expect([machina.defensive.gyro, machina.complete]).toEqual([plain.defensive.gyro, true]);
    expect(machina.baseBv).toBe(Math.round((plain.defensive.rating + plain.offensive.rating) * 1.3));
  });

  it("a PPC with a capacitor is worth the table's pair BV and runs 5 hotter", () => {
    const ppc = m("er-ppc-is", "RA");
    const bv = battleValue(biped([ppc, m("ppc-capacitor-is", "RA", { linkedTo: ppc.id })]), catalog);
    expect(bv.offensive.weapons[0]).toMatchObject({ unmodifiedBv: 343, heat: 20 });
    expect(bv.defensive.explosiveAmmo).toBe(4); // the pair is a Gauss weapon for the defensive rating: 3 + 1 slots
  });

  it("a Clan ER PPC with a capacitor is worth 548 and runs 5 hotter, as the Inner Sphere pairs do, and says the figure is not printed (owner 2026-12-03)", () => {
    const ppc = m("er-ppc-clan", "RA");
    const bv = battleValue(biped([ppc, m("ppc-capacitor-is", "RA", { linkedTo: ppc.id })]), catalog);
    expect(bv.offensive.weapons[0]).toMatchObject({ unmodifiedBv: 548, heat: 20 });
    expect(bv.offensive.weapons[0]?.notes.join(" ")).toMatch(/not printed/);
    expect(bv.unvalued).toEqual([]);
    expect(bv.defensive.explosiveAmmo).toBe(3); // 2 slots of Clan ER PPC and 1 of capacitor
  });

  it("a laser insulator takes 1 off its laser's heat, and coolant pods add heat capacity but cost defensive points", () => {
    const laser = m("er-large-laser-is", "RA");
    expect(battleValue(biped([laser, m("laser-insulator-is", "RA", { linkedTo: laser.id })]), catalog).offensive.weapons[0]?.heat).toBe(11);
    const plain = battleValue(biped([]), catalog);
    const pods = battleValue(biped(many(5, "coolant-pod-is", "LT")), catalog);
    expect(pods.offensive.heatEfficiency - plain.offensive.heatEfficiency).toBe(10); // 10 sinks x 5 pods / 5
    expect(pods.defensive.explosiveAmmo).toBe(5);
  });

  it("the chain whip is its fixed damage times 1.725, whatever the 'Mech weighs", () => {
    expect(battleValue(biped([m("chain-whip-is", "RA")]), catalog).offensive.equipment).toBe(5.175);
  });

  it("every catalog row is valued, counted 0 by the book's rule, or one the books leave open", () => {
    const known = new Set<string>();
    for (const g of [...WEAPON_BV, ...EQUIPMENT_BV, ...BATTLE_ARMOR_BV]) for (const [id, , a, o] of g.rows) { known.add(id); if (a !== undefined) for (const x of o?.ammo ?? [`ammo-${id}`]) known.add(x); }
    const zero = (r: EquipmentRow) => r.kind !== "ammunition" && UNLISTED_IS_ZERO.books.includes(r.cite.book);
    const physical = (r: EquipmentRow) => r.id in PHYSICAL_BV.rows;
    // Alternative munitions added from TO:AUE p. 229 (mortar, remote sensor dispenser and Copperhead rounds): their Battle Value is the Battle Value work's to settle.
    const newMunitions = (r: EquipmentRow) => /^ammo-(mortar|copperhead|remote-sensor-dispenser)-/.test(r.id);
    // The mine and grenade choices are never mounted (their BV is the dispenser's or launcher's); Retro-Streak, the improved ATM and the fuel-air shells are valued by rule (data/bv.ts).
    const byRule = (r: EquipmentRow) => r.choiceFor !== undefined || stemOf(r.id) in FACTORED_MUNITIONS.rows || FLUID_MUNITIONS.stems.includes(stemOf(r.id)) || stemOf(r.id) in DEFENSIVE_MUNITIONS.rows;
    // Rows only Master Rules, Revised prints (onlyEditions, no current book): their Battle Value is the edition's BV1 work, which the edition waits for.
    const oldEditionOnly = (r: EquipmentRow) => r.onlyEditions !== undefined;
    const leftOpen = (r: EquipmentRow) => byRule(r) || physical(r) || oldEditionOnly(r) || r.id in UNFIXED || SPECIAL_MUNITIONS.stems.includes(stemOf(r.id)) || LAUNCHER_MUNITIONS.stems.includes(stemOf(r.id)) || SOLARIS7_MUNITIONS.includes(stemOf(r.id)) || METALLIC_SMOKE_AMMO.includes(stemOf(r.id)) || SOLARIS7_ARTICLE_MUNITIONS.includes(stemOf(r.id)) || stemOf(r.id) in DEAD_FIRE_AMMO_BV.family || newMunitions(r);
    // Abomination-only rows (Gothic) have no Battle Value: Abominations carry none.
    const abominationOnly = (r: EquipmentRow) => r.units?.length === 1 && r.units[0] === "abomination";
    const open = catalog.all().filter((r) => !abominationOnly(r) && !known.has(r.id) && !zero(r) && !leftOpen(r) && !["heat-sink", "jump-jet"].includes(r.kind) && !LAM_BV.fuelSlotIds.includes(r.id) && !(r.id in CASE_ROWS));
    expect(open.map((r) => r.id)).toEqual([]);
  });
});

describe("Dark Age, signature and enhancement rules (TO:AUE pp. 192-194, IO:AE pp. 185, 190)", () => {
  const plain = battleValue(biped([]), catalog); // 50 tons, walks 4: target modifier +2, movement heat 2, BV 475
  const faster = { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 250 } } }; // walks 5, runs 8: target modifier +3

  it("the signature systems raise the defensive target modifier: +2 for the long-range ones, to at least +3 for the Void, +1 more on a tie", () => {
    const stealth = { chassis: { ...bipedRecord().chassis, armorType: "stealth" } };
    const cases: [string, string, Partial<MechRecord>, number][] = [
      ["Chameleon LPS", "chameleon-lps-is", {}, 4],
      ["Null-Signature", "null-signature-system-is", {}, 4],
      ["Void-Signature below +3", "void-signature-system-is", {}, 3],
      ["Void-Signature above +3", "void-signature-system-is", stealth, 4],
      ["Void-Signature on a tie", "void-signature-system-is", faster, 4],
    ];
    for (const [label, id, patch, expected] of cases) expect(battleValue(biped([m(id, "CT")], patch), catalog).defensive.targetModifier, label).toBe(expected);
  });

  it("the Chameleon LPS and the Null-Signature System together are cumulative: +2 each, +4 in all", () => {
    const both = biped([m("chameleon-lps-is", "CT"), m("null-signature-system-is", "LT")]);
    expect(battleValue(both, catalog).defensive.targetModifier).toBe(plain.defensive.targetModifier + 4);
  });

  it("the Null-Signature System (10) and the Chameleon LPS (6) add their heat to movement heat together", () => {
    const heat = (...ids: string[]) => battleValue(biped(ids.map((id) => m(id, "CT"))), catalog).offensive.movementHeat - plain.offensive.movementHeat;
    expect([heat("null-signature-system-is"), heat("chameleon-lps-is"), heat("null-signature-system-is", "chameleon-lps-is")]).toEqual([10, 6, 16]);
  });

  it("an armored component adds 5 percent of the protected item's BV for each of its slots to the defensive rating, or 5 a slot for an item with no BV (TO:AUE p.192, table note J p.195)", () => {
    const gauss = m("gauss-rifle-is", "RT");
    const armored = biped([gauss, m("armored-component-is", "RT", { linkedTo: gauss.id })]);
    expect(battleValue(armored, catalog).defensive.equipment - battleValue(biped([gauss]), catalog).defensive.equipment).toBe(0.05 * 320 * 7);
    const bare = m("ac-2-is", "LT"); // 1 slot... a weapon with a BV of its own
    const bareArmored = biped([bare, m("armored-component-is", "LT", { linkedTo: bare.id })]);
    const slots = catalog.factsOf(bare, biped([bare]))?.slots ?? 0;
    const bvOf = battleValue(biped([bare]), catalog).offensive.weapons[0]?.unmodifiedBv ?? 0;
    expect(battleValue(bareArmored, catalog).defensive.equipment).toBeCloseTo(0.05 * bvOf * slots, 5);
    const jets = m("jump-jet-is", "LL"); // no BV of its own: 5 points a slot
    expect(battleValue(biped([jets, m("armored-component-is", "LL", { linkedTo: jets.id })]), catalog).defensive.equipment).toBe(5);
  });

  it("an armored component linked to no item stands for that many slots of a fixed part (its amount), 5 defensive points each", () => {
    const base = battleValue(biped([]), catalog).defensive.equipment;
    expect(battleValue(biped([m("armored-component-is", "CT", { amount: 3 })]), catalog).defensive.equipment - base).toBe(15);
    expect(battleValue(biped([m("armored-component-is", "HD")]), catalog).defensive.equipment - base).toBe(5);
  });

  it("an armored component on the gyro takes 5 percent of the gyro's own BV a slot, as the gyro is counted in the defensive rating", () => {
    const plain = battleValue(biped([]), catalog).defensive;
    const armored = battleValue(biped([m("armored-component-is", "CT", { amount: 4, armors: "gyro" })]), catalog).defensive;
    expect(plain.gyro).toBeGreaterThan(0);
    expect(armored.equipment - plain.equipment).toBeCloseTo(4 * 0.05 * plain.gyro, 6);
  });

  it("HarJel II and III multiply the armor BV of their location and cost a defensive point a slot", () => {
    const rows: [string, number, number][] = [["harjel-ii-clan", 202, 1], ["harjel-iii-clan", 204, 2]]; // the left arm's 8 points x 2.5 x 0.1 or 0.2 on 200
    for (const [id, armor, slots] of rows) {
      const bv = battleValue(biped([m(id, "LA")]), catalog);
      expect(bv.defensive.armor, id).toBe(armor);
      expect(bv.defensive.explosiveAmmo, id).toBe(slots);
    }
  });

  it("a Blue Shield adds 0.2 to the armor and structure modifiers and takes a point in every location but the head, less those CASE protects (TO:AUE pp. 192-193)", () => {
    const shield = (["CT", "LT", "RT", "LA", "RA", "LL", "RL"] as const).map((l) => m("blue-shield-is", l));
    const plain = battleValue(biped([]), catalog).defensive;
    const bare = battleValue(biped(shield), catalog);
    expect(bare.defensive.armor).toBeCloseTo(plain.armor * 1.2, 6);
    expect(bare.defensive.structure).toBeCloseTo(plain.structure * 1.2, 6);
    expect(bare.defensive.explosiveAmmo).toBe(7);
    expect([bare.unvalued, bare.zeroByRule]).toEqual([[], []]);
    // One mount standing for the whole system counts the same, and CASE in the left torso protects it and the arm that hangs on it.
    expect(battleValue(biped([m("blue-shield-is", "CT"), m("case-is", "LT")]), catalog).defensive.explosiveAmmo).toBe(5);
    // Added to the armor type's own modifier, not multiplied with it.
    const reactive = (mounts: Mount[]) => battleValue(biped(mounts, { chassis: { ...bipedRecord().chassis, armorType: "reactive" } }), catalog).defensive.armor;
    expect(reactive(shield) / reactive([])).toBeCloseTo(1.7 / 1.5, 6);
  });

  it("the Null and Void-Signature Systems take their 10 heat, and the Chameleon LPS its 6, from the heat efficiency (TO:AUE pp. 112, 148, 157)", () => {
    const efficiency = (id?: string) => battleValue(biped(id === undefined ? [] : [m(id, "LT")]), catalog).offensive.heatEfficiency;
    expect(["null-signature-system-is", "void-signature-system-is", "chameleon-lps-is"].map((id) => efficiency() - efficiency(id))).toEqual([10, 10, 6]);
  });

  it("super-cooled myomer counts movement heat as 0 unless the unit has jump jets or a UMU", () => {
    const cases: [string, Mount[], Partial<MechRecord>, number][] = [
      ["mounted", [m("super-cooled-myomer-is", "LA")], {}, 0],
      ["named in the chassis", [], { chassis: { ...bipedRecord().chassis, myomer: "super-cooled" } }, 0],
      ["with jump jets", [m("super-cooled-myomer-is", "LA"), m("jump-jet-is", "LL")], {}, 3],
      ["with a UMU, which counts as a jump jet (TO:AUE p.192)", [m("super-cooled-myomer-is", "LA"), m("umu-is", "LL")], {}, 3],
    ];
    for (const [label, mounts, patch, heat] of cases) expect(battleValue(biped(mounts, patch), catalog).offensive.movementHeat, label).toBe(heat);
  });

  it("counts the extra heat an XXL engine makes moving: 6 running, twice a jump's and at least 6, which improved jump jets cancel (TO:AUE, XXL Fusion Engine)", () => {
    const heat = (mounts: Mount[], type = "xxl") => battleValue(biped(mounts, { chassis: { ...bipedRecord().chassis, engine: { type, rating: 200 } } }), catalog).offensive.movementHeat;
    expect([heat([]), heat([], "xxl-clan"), heat([], "xl"), heat([], "large-xxl")]).toEqual([6, 6, 2, 6]);
    expect([heat(many(2, "jump-jet-is", "LL")), heat(many(4, "jump-jet-is", "LL")), heat(many(4, "jump-jet-is", "LL"), "xl")]).toEqual([6, 8, 4]);
    expect(heat(many(7, "improved-jump-jet-is", "LL"))).toBe(7);
  });

  it("a RISC laser pulse module makes its laser worth 15 percent more, and the heat sink override kit the whole BV 1 percent", () => {
    const laser = m("medium-laser-is", "RA");
    const module = battleValue(biped([laser, m("risc-laser-pulse-module-is", "RA", { linkedTo: laser.id })]), catalog);
    expect(module.offensive.weapons[0]).toMatchObject({ unmodifiedBv: 46, modifiedBv: 52.9 });
    expect(plain.baseBv).toBe(475);
    expect(battleValue(biped([m("risc-heat-sink-override-kit-is", "CT")]), catalog).baseBv).toBe(480);
  });

  it("a smart robotic control system has no value of its own and multiplies the whole BV by 0.85 (IO:AE p. 190)", () => {
    const bv = battleValue(biped([m("smart-robotic-control-system-is", "CT")]), catalog);
    expect(plain.baseBv).toBe(475);
    expect(bv.baseBv).toBe(404);
    expect(bv.complete).toBe(true);
    expect(bv.modifiers.controlSystem).toBe(0.85);
    expect(plain.modifiers.controlSystem).toBeUndefined();
  });

  it("an Actuator Enhancement System makes the weapons in its arm worth a quarter more and adds a tenth of the tonnage for each limb", () => {
    const bv = battleValue(biped([m("er-ppc-is", "RA"), m("er-ppc-is", "LA"), m("aes-arm-is", "RA"), m("aes-leg-is", "LL")]), catalog);
    expect(bv.offensive.weapons.map((w) => w.modifiedBv).sort((a, b) => a - b)).toEqual([229, 286.25]);
    expect(bv.offensive.tonnage).toBe(60);
  });

  it("claws are 1 damage per 7 tons rounded up, doubled by Triple-Strength Myomer, times 1.275", () => {
    expect(battleValue(biped([m("claws-is", "RA")]), catalog).offensive.equipment).toBe(10.2);
    expect(battleValue(biped([m("claws-is", "RA"), m("tsm-is", "LT")]), catalog).offensive.equipment).toBe(20.4);
    // Industrial TSM follows the TSM rules for damage (Total Warfare p. 143).
    expect(battleValue(biped([m("claws-is", "RA")], { chassis: { ...bipedRecord().chassis, myomer: "industrial-tsm" } }), catalog).offensive.equipment).toBe(20.4);
  });

  it("a lance is 1 damage per 5 tons rounded up, doubled by Triple-Strength Myomer, times 1", () => {
    expect(battleValue(biped([m("lance-is", "RA")]), catalog).offensive.equipment).toBe(10);
    expect(battleValue(biped([m("lance-is", "RA"), m("tsm-is", "LT")]), catalog).offensive.equipment).toBe(20);
  });

  it("talons are worth only the damage they add to one kick (1.5 times the kick, after Triple-Strength Myomer), counted once however many legs carry them", () => {
    const legs = (extra: Mount[] = [], patch: Partial<MechRecord> = {}) => biped([m("talons-clan", "LL"), m("talons-clan", "RL"), ...extra], patch);
    // 50 tons: kick 10, with talons 15, so 5; with Triple-Strength Myomer kick 20, with talons 30, so 10.
    expect(battleValue(legs(), catalog).offensive.equipment).toBe(5);
    expect(battleValue(legs([m("tsm-is", "LT")]), catalog).offensive.equipment).toBe(10);
    // 75 tons: kick 15, with talons 22.5 rounded up to 23, so 8. 100 tons: 20, 30, so 10, and 20 with Triple-Strength Myomer.
    expect(battleValue(legs([], { tons: 75 }), catalog).offensive.equipment).toBe(8);
    expect(battleValue(legs([], { tons: 100 }), catalog).offensive.equipment).toBe(10);
    expect(battleValue(legs([m("tsm-is", "LT")], { tons: 100 }), catalog).offensive.equipment).toBe(20);
    expect(battleValue(legs(), catalog).unvalued).toEqual([]);
  });

  it("the bulldozer and the aquatic survival system are defensive equipment", () => {
    for (const [id, bv] of [["bulldozer-is", 10], ["aquatic-survival-system-clan", 9]] as const) expect(battleValue(biped([m(id, "RA")]), catalog).defensive.equipment, id).toBe(bv);
  });
});


describe("items an IndustrialMech check against mordel.net turned up", () => {
  it("counts a fluid gun ammunition as inert (it carries water unless told otherwise) but an extended fuel tank slots as explosive", () => {
    const water = battleValue(biped([m("fluid-gun-is", "RA"), m("ammo-fluid-gun-is", "RT")]), catalog);
    expect(water.defensive.explosiveAmmo).toBe(0);
    // A named fluid is worth the gun's own ammunition and, unless it is Water, is explosive (TO:AUE pp. 173-175, 227); Inferno Fuel adds its 2.0 (p. 198), so 3 + 1.
    const fuel = battleValue(biped([m("fluid-gun-is", "RA"), m("ammo-flamer-inferno-fuel-is", "RT"), m("ammo-flamer-water-is", "RT")]), catalog);
    expect([fuel.defensive.explosiveAmmo, fuel.offensive.ammunition, fuel.unvalued]).toEqual([15, 4, []]);
    const tank = battleValue(biped([m("extended-fuel-tank-is", "CT")]), catalog);
    expect(tank.defensive.explosiveAmmo).toBeGreaterThan(0);
    expect(tank.defensive.explosiveAmmo % 15).toBe(0);
  });

  it("quarters the heat of a one-shot rocket launcher", () => {
    expect(battleValue(biped([m("rocket-launcher-10-is", "RA")]), catalog).offensive.totalWeaponHeat).toBe(0.75);
  });

  it("makes a one-shot and an improved one-shot row of a launcher: the table's second BV figure, a quarter of the heat, the weight and the price (TM pp.291, 317, 342; TO:AUE pp.138, 221)", () => {
    const rows = ["srm-6-os-is", "srm-6-ios-clan", "srm-2-ios-clan", "streak-srm-2-os-is"].map((id) => catalog.byId(id));
    expect(rows.map((r) => [r?.name, r?.tons])).toEqual([["SRM 6 (OS)", 3.5], ["SRM 6 (I-OS)", 1], ["SRM 2 (I-OS)", 0.25], ["Streak SRM 2 (OS)", 2]]);
    // The Inner Sphere one-shot option is extinct from 2800 to 3030, inside the Streak launcher's own years (2647 to 2845, then 3035).
    expect(rows[3]?.availability).toEqual([{ from: 2676, to: 2800 }, { from: 3035 }]);
    expect(rows.slice(0, 2).map((r) => (r ? priceOf(r)?.price : undefined))).toEqual([40_000, 64_000]);
    const bv = battleValue(biped([m("srm-6-os-is", "RA"), m("srm-6-ios-clan", "LA")]), catalog);
    expect([bv.offensive.weapons.map((w) => w.unmodifiedBv), bv.offensive.totalWeaponHeat, bv.unvalued]).toEqual([[12, 12], 2, []]);
  });

  it("counts each slot of a prototype improved jump jet as explosive equipment, 1 point (IO errata v1.21, the notes to the added IJJ-P entry)", () => {
    expect(battleValue(biped(many(3, "prototype-improved-jump-jet-is")), catalog).defensive.explosiveAmmo).toBe(3);
    expect(battleValue(biped(many(1, "jump-jet-is")), catalog).defensive.explosiveAmmo).toBe(0);
  });

  it("counts 2 heat a hex, at least 6, for prototype improved jump jets, and the longer jump of the jets and a Mechanical Jump Booster (IO:AE p.97; TO:AUE p.192)", () => {
    expect(battleValue(biped(many(2, "prototype-improved-jump-jet-is")), catalog).offensive.movementHeat).toBe(6);
    expect(battleValue(biped(many(4, "prototype-improved-jump-jet-is")), catalog).offensive.movementHeat).toBe(8);
    const booster = battleValue(biped([m("jump-jet-is", "CT"), m("mechanical-jump-booster-is", "LL", { amount: 6 }), m("mechanical-jump-booster-is", "RL", { amount: 6 })]), catalog);
    expect([booster.offensive.jumpMP, booster.offensive.movementHeat, booster.unvalued]).toEqual([6, 3, []]);
  });

  it("multiplies the weapons by 0.8 and the final BV by 0.95 for a drone operating system", () => {
    const without = battleValue(biped([m("large-laser-is", "RA")]), catalog);
    const drone = battleValue(biped([m("large-laser-is", "RA"), m("drone-operating-system-is", "HD")]), catalog);
    expect(drone.offensive.weapons[0]?.modifiedBv).toBeCloseTo((without.offensive.weapons[0]?.modifiedBv ?? 0) * 0.8);
    expect(drone.baseBv).toBeLessThan(without.baseBv * 0.96);
  });
});

describe("pilot interfaces take steps off the skills for the BV lookup (IO:AE pp. 183, 190)", () => {
  it("the virtual reality piloting pod makes a 4/5 crew count as 3/3, so the multiplier is 1.44", () => {
    const plain = battleValue(bipedRecord(), catalog);
    const pod = battleValue({ ...bipedRecord(), chassis: { ...bipedRecord().chassis, cockpit: "vrpp" } }, catalog);
    expect([plain.skillMultiplier, pod.skillMultiplier, pod.baseBv]).toEqual([1, 1.44, plain.baseBv]);
  });
});
