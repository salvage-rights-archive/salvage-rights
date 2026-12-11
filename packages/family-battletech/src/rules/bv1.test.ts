// Battle Value 1 of a 'Mech under Master Rules, Revised (BattleTech Master Rules, Revised Edition, FanPro 35000, printed pp. 152-159).
// Every figure is read from that book's pages (the audit, reader C section 2, read on the page images); nothing is taken from the current
// (BV2) tables. The first test is the book's own worked example, the Goshawk of p. 159, with every intermediate number it prints.
import { beforeAll, describe, expect, it } from "vitest";
import { ARTEMIS, ARTEMIS_AMMO, C3, NO_BV_OF_THEIR_OWN, PHYSICAL, SPEED_FACTOR, TAG_ARROW, TARGETING_COMPUTER, bv1AmmoEntry, bv1Entry, launcherOfOneShot } from "../data/bv1";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { battleValue1, skillMultiplier1, speedFactor1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
import { bipedRecord, mount } from "./fixtures";
import { editRecord, setMyomer } from "./mech";
import type { MechRecord, Mount } from "./mech";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A mount with the placement and flags a test needs. */
const at = (id: string, equipmentId: string, location: Mount["location"], extra: Partial<Mount> = {}): Mount => ({ ...mount(id, equipmentId, location, null), ...extra });

// ---------------------------------------------------------------------------------------------------------------------------------
// The Goshawk (p. 159), a Clan 'Mech
// ---------------------------------------------------------------------------------------------------------------------------------
// 55 tons, a Clan XL engine (rating 330: walks 6, runs 9), 11 double heat sinks (22), six jump jets, armor factor 173 (the standard
// 55-ton structure is 91 points), one Large Pulse Laser, three Medium Pulse Lasers, a targeting computer, four Machine Guns with half a
// ton of ammunition, two Streak SRM-2 with a ton of ammunition. The ammunition sits in a side torso, where a Clan 'Mech's is not counted.
function goshawk(patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId: EDITION, techBase: "clan", year: null, rulesLevel: "standard" });
  return {
    ...base,
    id: "goshawk",
    name: { chassis: "Goshawk", model: "GSK-1" },
    tons: 55,
    chassis: { ...base.chassis, engine: { type: "xl-clan", rating: 330 }, heatSinks: { type: "double-clan", count: 11 } },
    // 9 + 32 + 24 + 24 + 18 + 18 + 24 + 24 = 173
    armor: { HD: { front: 9 }, CT: { front: 24, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 18 }, RA: { front: 18 }, LL: { front: 24 }, RL: { front: 24 } },
    mounts: [
      at("lpl", "large-pulse-laser-clan", "RA"),
      at("mpl-1", "medium-pulse-laser-clan", "LA"),
      at("mpl-2", "medium-pulse-laser-clan", "LT"),
      at("mpl-3", "medium-pulse-laser-clan", "RT"),
      at("tc", "targeting-computer-clan", "CT"),
      at("mg-1", "machine-gun-clan", "LA"),
      at("mg-2", "machine-gun-clan", "LA"),
      at("mg-3", "machine-gun-clan", "RA"),
      at("mg-4", "machine-gun-clan", "RA"),
      at("mg-ammo", "ammo-machine-gun-half-clan", "RT"),
      at("ss-1", "streak-srm-2-clan", "LT"),
      at("ss-2", "streak-srm-2-clan", "RT"),
      at("ss-ammo", "ammo-streak-srm-2-clan", "LT"),
      ...[1, 2, 3, 4, 5, 6].map((n) => at(`jj-${String(n)}`, "jump-jet-clan", n % 2 ? "LL" : "RL")),
    ],
    ...patch,
  };
}

describe("the Goshawk of p. 159", () => {
  it("is worked out step by step to the printed 2,243", () => {
    const bv = battleValue1(goshawk(), catalog);
    const d = bv.defensive;
    // Defensive Battle Rating
    expect(d.armor).toBe(346); // 173 x 2
    expect(d.structure).toBeCloseTo(102.375, 6); // 91 x 1.125, the Clan XL engine's rate
    expect(d.tonnage).toBe(55);
    expect(d.equipment).toBe(0);
    expect(d.armor + d.structure + (d.tonnage ?? 0) + d.equipment).toBeCloseTo(503.375, 6); // the subtotal before the subtractions
    expect(d.explosiveAmmo).toBe(0); // the ammunition is in a side torso of a Clan 'Mech
    expect(d.heatSubtraction).toBe(40); // (30 - 22) x 5
    expect(d.subtotal).toBeCloseTo(463.375, 6); // 503.375 - 40
    expect(d.targetModifier).toBe(3); // the jump of 6 hexes: +2, and +1 for jumping; running 9 hexes is +3 too
    expect(d.factor).toBe(1.3);
    expect(d.rating).toBeCloseTo(602.3875, 6); // 463.375 x 1.3
    expect(d.gyro).toBe(0); // BV1 has no gyro term

    // Offensive Battle Rating
    const o = bv.offensive;
    const lines = Object.fromEntries(o.weapons.map((w) => [w.mountId, w.modifiedBv]));
    expect(lines.lpl).toBe(265);
    expect(["mpl-1", "mpl-2", "mpl-3"].reduce((s, id) => s + (lines[id] ?? 0), 0)).toBe(333); // 3 x 111
    expect(o.targetingComputer).toBeCloseTo(119.6, 6); // (265 + 333) x 0.2: the machine guns and the missiles are not linked
    expect(["mg-1", "mg-2", "mg-3", "mg-4"].reduce((s, id) => s + (lines[id] ?? 0), 0)).toBe(20); // 4 x 5
    expect(["ss-1", "ss-2"].reduce((s, id) => s + (lines[id] ?? 0), 0)).toBe(80); // 2 x 40
    expect(o.ammunition).toBeCloseTo(5.5, 6); // half a ton of machine gun ammunition 0.5, a ton of Streak SRM-2 ammunition 5
    expect(o.baseWeaponRating).toBeCloseTo(823.1, 6); // 598 + 119.6 + 20 + 0.5 + 80 + 5
    expect(o.totalWeaponHeat + o.movementHeat).toBe(30); // 10 + 3 x 4 + 2 x (2 / 2) = 24 of weapons, 6 of jumping
    expect(o.heatAdjusted?.x).toBeCloseTo(603.606667, 5); // (22 x 823.1) / 30
    expect(o.heatAdjusted?.y).toBeCloseTo(109.746667, 5); // (823.1 - X) / 2
    expect(o.weaponRating).toBeCloseTo(713.353333, 5); // X + Y, the Modified Weapon Battle Rating
    expect(o.runMP).toBe(9);
    expect(o.jumpMP).toBe(6);
    expect(o.speedMP).toBe(15); // 9 + 6 + 0
    expect(o.speedFactor).toBe(2.3);
    // The book prints 1,640.72667 here, twice: a slip. 713.3533334 x 2.30 = 1,640.71267, which is what its own total (2,243.100167) fits.
    expect(o.rating).toBeCloseTo(1640.712667, 5);

    // Final
    expect(bv.baseBv).toBe(2243); // 602.3875 + 1,640.712667 = 2,243.100167
    expect(bv.skillMultiplier).toBe(1);
    expect(bv.total).toBe(2243);
    expect(bv.complete).toBe(true);
    expect(bv.unvalued).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------
// An Inner Sphere 'Mech worked by hand
// ---------------------------------------------------------------------------------------------------------------------------------
// 50 tons, an XL engine of 250 (walks 5, runs 8), 10 single heat sinks, armor factor 125, the 50-ton structure (83 points).
// Armor: 9 + (20 + 6) + (14 + 4) + (14 + 4) + 12 + 12 + 15 + 15 = 125.
function innerSphere(mounts: Mount[], patch: Partial<MechRecord> = {}, chassis: Partial<MechRecord["chassis"]> = {}): MechRecord {
  const base = bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard" });
  return {
    ...base,
    id: "hand",
    tons: 50,
    chassis: { ...base.chassis, engine: { type: "xl", rating: 250 }, heatSinks: { type: "single", count: 10 }, ...chassis },
    armor: { HD: { front: 9 }, CT: { front: 20, rear: 6 }, LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, LA: { front: 12 }, RA: { front: 12 }, LL: { front: 15 }, RL: { front: 15 } },
    mounts,
    ...patch,
  };
}
/** The same 'Mech with a standard engine (structure 83 x 1.5 = 124.5); every test below that does not say otherwise uses it. */
const standard = (mounts: Mount[], patch: Partial<MechRecord> = {}, chassis: Partial<MechRecord["chassis"]> = {}) => innerSphere(mounts, patch, { engine: { type: "standard", rating: 250 }, ...chassis });

describe("an Inner Sphere 'Mech with an XL engine, explosive ammunition, a rear weapon and too much heat", () => {
  // Weapons: an AC/10 (124, heat 3) with 2 tons of ammunition (15 a ton) in the right torso, a Large Laser (124, heat 8), two Medium Lasers (46 each,
  // heat 3 each) in the arms, and a Medium Laser (46, heat 3) in the center torso firing to the rear.
  const hand = () =>
    innerSphere([
      at("ac", "ac-10-is", "RT"),
      at("ammo", "ammo-ac-10-is", "RT"),
      at("ammo-2", "ammo-ac-10-is", "RT"),
      at("ll", "large-laser-is", "LT"),
      at("ml-1", "medium-laser-is", "LA"),
      at("ml-2", "medium-laser-is", "RA"),
      at("ml-rear", "medium-laser-is", "CT", { rear: true }),
    ]);
  it("is worked out to 771", () => {
    const bv = battleValue1(hand(), catalog);
    const d = bv.defensive;
    // Defensive: armor 125 x 2 = 250; structure 83 x 0.75 (an Inner Sphere XL engine) = 62.25; tonnage 50; no defensive equipment: 362.25.
    expect(d.armor).toBe(250);
    expect(d.structure).toBe(62.25);
    // Explosive ammunition: an Inner Sphere XL 'Mech loses 20 for every ton wherever it is carried: 2 tons x 20 = 40. 362.25 - 40 = 322.25.
    expect(d.explosiveAmmo).toBe(40);
    // Maximum potential heat: AC/10 3 + Large Laser 8 + two Medium Lasers 6 = 17 (the rear laser's heat is ignored) + 2 for running = 19. The sinks take 10.
    // (19 - 10) x 5 = 45. 322.25 - 45 = 277.25.
    expect(d.heatSubtraction).toBe(45);
    expect(d.subtotal).toBe(277.25);
    // Running 8 hexes is a Target Movement Modifier of +3 (7 to 9 hexes): factor 1.3. 277.25 x 1.3 = 360.425.
    expect(d.targetModifier).toBe(3);
    expect(d.rating).toBeCloseTo(360.425, 6);
    // Offensive: AC/10 124 + Large Laser 124 + 2 x 46 = 92 + the rear laser at half (23) = 363; ammunition 2 tons x 15 = 30; base 393.
    const o = bv.offensive;
    expect(o.weapons.find((w) => w.mountId === "ml-rear")?.modifiedBv).toBe(23);
    expect(o.ammunition).toBe(30);
    expect(o.baseWeaponRating).toBe(393);
    // Heat 19 against 10 sinks: X = (10 x 393) / 19 = 206.842105; Y = (393 - X) / 2 = 93.078947; X + Y = 299.921053.
    expect(o.heatAdjusted?.x).toBeCloseTo(206.842105, 5);
    expect(o.weaponRating).toBeCloseTo(299.921053, 5);
    // Speed: running 8 + jumping 0 = 8, factor 1.37. 299.921053 x 1.37 = 410.891842.
    expect(o.speedMP).toBe(8);
    expect(o.rating).toBeCloseTo(410.891842, 5);
    // 360.425 + 410.891842 = 771.316842
    expect(bv.baseBv).toBe(771);
  });
});

/** The defensive subtraction for explosive ammunition and Gauss rifles of a record. */
const explosive = (record: MechRecord) => battleValue1(record, catalog).defensive.explosiveAmmo;

describe("Review focus 2: no heat step when the heat sinks out-dissipate the heat (p. 153)", () => {
  // A Large Laser (heat 8) and two Medium Lasers (3 each) is 14; running adds 2: 16.
  const lasers = [at("ll", "large-laser-is", "LT"), at("ml-1", "medium-laser-is", "LA"), at("ml-2", "medium-laser-is", "RA")];
  it("takes nothing off and does not adjust the weapons, with sinks to spare", () => {
    const bv = battleValue1(standard(lasers, {}, { heatSinks: { type: "single", count: 20 } }), catalog);
    expect(bv.defensive.heatSubtraction).toBe(0);
    expect(bv.offensive.heatAdjusted).toBeUndefined();
    expect(bv.offensive.weaponRating).toBe(216); // 124 + 46 + 46, unadjusted
    expect(bv.offensive.rating).toBeCloseTo(216 * 1.37, 6);
  });
  it("takes nothing off when the sinks only just cover it (16 against 16): the step is for heat that exceeds the capacity", () => {
    const bv = battleValue1(standard(lasers, {}, { heatSinks: { type: "single", count: 16 } }), catalog);
    expect(bv.defensive.heatSubtraction).toBe(0);
    expect(bv.offensive.heatAdjusted).toBeUndefined();
  });
  it("takes (16 - 15) x 5 = 5 off, and halves the excess, when it is one over", () => {
    const bv = battleValue1(standard(lasers, {}, { heatSinks: { type: "single", count: 15 } }), catalog);
    expect(bv.defensive.heatSubtraction).toBe(5);
    // X = (15 x 216) / 16 = 202.5; Y = (216 - 202.5) / 2 = 6.75; 209.25
    expect(bv.offensive.weaponRating).toBeCloseTo(209.25, 6);
  });
  it("leaves an anti-missile system's heat out of the maximum potential heat: it is defensive equipment (p. 152), not one of the weapons fired (p. 153)", () => {
    // The same lasers (14) and 2 for running: 16 against 16 sinks. The AMS (heat 1, defensive, BV 32) would make it 17 and cost 5 points and a heat step; the figure
    // printed for the Grim Reaper GRM-R-PR29 in Maximum Tech, Revised (p. 99, 1,133) is only reached without it. Our reading before: the AMS fires, so its heat counts.
    // Defensive: (250 + 124.5 + 50 + 32) x 1.3 = 593.45. Offensive: 216 x 1.37 = 295.92 (no step). 593.45 + 295.92 = 889.37.
    const bv = battleValue1(standard([...lasers, at("ams", "ams-is", "CT")], {}, { heatSinks: { type: "single", count: 16 } }), catalog);
    expect(bv.offensive.totalWeaponHeat).toBe(14);
    expect(bv.defensive.heatSubtraction).toBe(0);
    expect(bv.offensive.heatAdjusted).toBeUndefined();
    expect(bv.defensive.rating).toBeCloseTo(593.45, 6);
    expect(bv.baseBv).toBe(889);
  });
  it("counts a double heat sink as 2 and Ultra heat doubled, Streak heat halved (p. 153)", () => {
    // An Ultra AC/10 (heat 4, doubled: 8) and a Streak SRM-4 (heat 3, halved: 1.5): 9.5, running 2: 11.5 against 5 double sinks (10).
    const bv = battleValue1(standard([at("u", "ultra-ac-10-is", "RT"), at("s", "streak-srm-4-is", "LT")], {}, { heatSinks: { type: "double", count: 5 } }), catalog);
    expect(bv.offensive.totalWeaponHeat).toBe(9.5);
    expect(bv.defensive.heatSubtraction).toBe(7.5); // (11.5 - 10) x 5
  });
});

describe("Review focus 3: explosive ammunition and Gauss rifles (p. 153)", () => {
  const ammo = (location: Mount["location"], extra: Partial<Mount> = {}) => at("ammo", "ammo-ac-10-is", location, extra);
  const protect = (location: Mount["location"]) => at("case", "case-is", location);
  const lightEngine = { engine: { type: "light", rating: 250 } };
  const clanLrm = (engine: string, loc: Mount["location"]) => innerSphere([at("ammo", "ammo-lrm-10-clan", loc)], { techBase: "clan" }, { engine: { type: engine, rating: 250 } });
  const clanGauss = (loc: Mount["location"], id: string) => innerSphere([at("g", id, loc)], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 } });
  type Row = [string, MechRecord, number];
  const loc4 = ["CT", "HD", "LL", "RL"] as const;
  // Each row: what it checks, the record, the points taken off (20 a ton).
  const rows: Row[] = [
    // A standard-engine Inner Sphere 'Mech: the center torso, head and legs, with or without CASE.
    ...loc4.map((loc): Row => [`takes 20 a ton from a standard-engine Inner Sphere 'Mech's ${loc}`, standard([ammo(loc)]), 20]),
    ["takes 20 a ton from the center torso with CASE: CASE does not help there", standard([ammo("CT"), protect("CT")]), 20],
    // A side torso with no CASE, and nothing with CASE in it.
    ["takes 20 a ton from a side torso with no CASE", standard([ammo("LT")]), 20],
    ["takes nothing from a side torso with CASE in it", standard([ammo("LT"), protect("LT")]), 0],
    ["takes 20 from a side torso when the other torso's CASE is not in its location", standard([ammo("LT"), protect("RT")]), 20],
    // An arm unless CASE is in the arm or the torso next inward.
    ["takes 20 a ton from an arm with no CASE", standard([ammo("LA")]), 20],
    ["takes nothing from an arm when the next location inward is the left torso with CASE", standard([ammo("LA"), protect("LT")]), 0],
    ["takes nothing from the right arm with CASE in the right torso", standard([ammo("RA"), protect("RT")]), 0],
    ["takes 20 from the right arm when the CASE is on the wrong side", standard([ammo("RA"), protect("LT")]), 20],
    ["takes nothing from an arm with CASE in its own location", standard([ammo("LA"), protect("LA")]), 0],
    // A Light engine is treated as a standard one.
    ["treats a Light engine as a standard one: CASE in the side torso", standard([ammo("LT"), protect("LT")], {}, lightEngine), 0],
    ["treats a Light engine as a standard one: no CASE", standard([ammo("LT")], {}, lightEngine), 20],
    // An Inner Sphere 'Mech with an XL engine: wherever it is, CASE or not.
    ...(["CT", "HD", "LL", "LT", "LA"] as const).map((loc): Row => [`takes 20 a ton wherever it is, CASE or not, from an Inner Sphere XL 'Mech: ${loc}`, innerSphere([ammo(loc), protect("LT"), protect("RT")]), 20]),
    // A Clan 'Mech, whatever its engine: only the center torso, head and legs.
    ...["xl-clan", "standard"].flatMap((engine) => [
      ...loc4.map((loc): Row => [`takes 20 a ton from a Clan 'Mech's ${loc}, ${engine} engine`, clanLrm(engine, loc), 20]),
      ...(["LT", "RT", "LA", "RA"] as const).map((loc): Row => [`takes nothing from a Clan 'Mech's ${loc}, ${engine} engine`, clanLrm(engine, loc), 0]),
    ]),
    // The tons a bin holds.
    ["counts half a ton of machine gun ammunition as 10", standard([at("a", "ammo-machine-gun-half-is", "CT")]), 10],
    ["counts 3 tons as 60", standard([ammo("CT"), at("b", "ammo-ac-10-is", "CT"), at("c", "ammo-ac-10-is", "LL")]), 60],
    // A Gauss rifle is a ton of explosive ammunition where it is, by the same location rules, and its own ammunition is none.
    ["counts a Gauss rifle in the center torso", standard([at("g", "gauss-rifle-is", "CT")]), 20],
    ["counts a Gauss rifle in an arm", standard([at("g", "gauss-rifle-is", "RA")]), 20],
    ["counts nothing for a Gauss rifle in an arm with CASE in the torso", standard([at("g", "gauss-rifle-is", "RA"), protect("RT")]), 0],
    ["counts a Gauss rifle in an arm with an XL engine", standard([at("g", "gauss-rifle-is", "RA")], {}, { engine: { type: "xl", rating: 250 } }), 20],
    // The rifle's 20 only: Gauss ammunition does not explode.
    ["counts the rifle's 20 only, as Gauss ammunition does not explode", standard([at("g", "gauss-rifle-is", "RA"), at("ammo", "ammo-gauss-rifle-is", "RA"), at("ammo-2", "ammo-gauss-rifle-is", "CT")]), 20],
    ["counts a Clan Gauss rifle in the center torso", clanGauss("CT", "gauss-rifle-clan"), 20],
    ["counts nothing for a Clan Gauss rifle in a side torso", clanGauss("RT", "gauss-rifle-clan"), 0],
  ];
  eachRow(rows)("%s", (_label, record, expected) => {
    expect(explosive(record)).toBe(expected);
  });
  it("never takes the running total below 1 (p. 152)", () => {
    // A 20-ton 'Mech with no armor: structure 33 x 1.5 = 49.5, tonnage 20: 69.5. Five tons of AC/10 ammunition in the center torso: 100 off, so 1 - not -30.5.
    const bare = standard([...[1, 2, 3, 4, 5].map((n) => at(`a${String(n)}`, "ammo-ac-10-is", "CT"))], { tons: 20, armor: {} }, { engine: { type: "standard", rating: 100 } });
    const bv = battleValue1(bare, catalog);
    expect(bv.defensive.explosiveAmmo).toBe(100);
    expect(bv.defensive.subtotal).toBe(1);
    expect(bv.defensive.rating).toBeCloseTo(1.3 * 1, 6); // running 8 hexes: +3. (A 20-ton 100 engine walks 5, runs 8.)
  });
});

describe("Review focus 4: rear-mounted weapons (p. 153)", () => {
  const rear = (id: string, equipmentId: string, location: Mount["location"] = "CT") => at(id, equipmentId, location, { rear: true });
  it("counts a rear weapon at half, ammunition at full, and does not count its heat", () => {
    // An AC/5 in the left torso (70, heat 1, 1 ton of ammunition at 9) and a Medium Laser firing rearward (46: 23). Rear 46 is less than the 70 forward.
    const bv = battleValue1(standard([at("ac", "ac-5-is", "LT"), at("a", "ammo-ac-5-is", "LT"), rear("ml", "medium-laser-is")]), catalog);
    const line = bv.offensive.weapons.find((w) => w.mountId === "ml");
    expect(line?.modifiedBv).toBe(23);
    expect(line?.counted).toBe("rear half");
    expect(bv.offensive.baseWeaponRating).toBe(70 + 23 + 9);
    expect(bv.offensive.totalWeaponHeat).toBe(1); // the rear laser's 3 is ignored
  });
  it("swaps the arcs when the rear weapons are worth more: the forward ones count half and their heat is ignored", () => {
    // An AC/5 (70, heat 1) forward and two rear Large Lasers (124 each, heat 8 each): rear 248 is more than 70, so the rear arc is the front.
    // Counted: 35 + 124 + 124 = 283. Heat counted: 8 + 8 = 16 (the AC/5's 1 is ignored), plus 2 for running: 18 against 10 sinks: (18 - 10) x 5 = 40.
    const bv = battleValue1(standard([at("ac", "ac-5-is", "LT"), rear("ll-1", "large-laser-is"), rear("ll-2", "large-laser-is", "RT")]), catalog);
    expect(bv.offensive.weapons.find((w) => w.mountId === "ac")?.modifiedBv).toBe(35);
    expect(bv.offensive.weapons.find((w) => w.mountId === "ll-1")?.modifiedBv).toBe(124);
    expect(bv.offensive.totalWeaponHeat).toBe(16);
    expect(bv.defensive.heatSubtraction).toBe(40);
    // X = (10 x 283) / 18 = 157.222222; (283 + X) / 2 = 220.111111
    expect(bv.offensive.weaponRating).toBeCloseTo(220.111111, 5);
  });
  it("does not swap when the rear total only equals the rest (the book says higher)", () => {
    // A Medium Laser forward in an arm (46) and one to the rear (46): equal, so the rear one is the half.
    const bv = battleValue1(standard([at("f", "medium-laser-is", "LA"), rear("r", "medium-laser-is")]), catalog);
    expect(bv.offensive.weapons.find((w) => w.mountId === "f")?.modifiedBv).toBe(46);
    expect(bv.offensive.weapons.find((w) => w.mountId === "r")?.modifiedBv).toBe(23);
  });
  it("counts an arm's weapons among the other arcs (an arm cannot fire to the rear)", () => {
    // A Large Laser in the right arm (124) against a Large Pulse Laser to the rear (119): the arm's 124 is the larger, so the rear one is halved.
    const bv = battleValue1(standard([at("arm", "large-laser-is", "RA"), rear("r", "large-pulse-laser-is")]), catalog);
    expect(bv.offensive.weapons.find((w) => w.mountId === "r")?.modifiedBv).toBe(59.5);
  });
  it("halves a rear weapon for the targeting computer and the C3 share too", () => {
    const bv = battleValue1(standard([at("f", "medium-laser-is", "LA"), rear("r", "medium-laser-is"), at("tc", "targeting-computer-is", "CT")]), catalog);
    expect(bv.offensive.targetingComputer).toBeCloseTo(0.2 * (46 + 23), 6); // 13.8
  });
});

describe("Review focus 5: the items valued as a share of what they link (pp. 157-158)", () => {
  // A 50-ton standard-engine 'Mech: armor 250, structure 124.5, tonnage 50 = 424.5; running 8 is +3: 424.5 x 1.3 = 551.85. Speed 8: 1.37.
  it("values a targeting computer at 20 percent of the lasers, PPCs, Gauss rifles and autocannon it links, rear ones halved, no ammunition", () => {
    // Medium Laser 46, rear Medium Laser 23, Machine Gun 5 (not linked), AC/5 70 with its ammunition (9; not counted for it): linked 46 + 23 + 70 = 139; 139 x 0.2 = 27.8.
    const bv = battleValue1(
      standard([at("f", "medium-laser-is", "LA"), at("r", "medium-laser-is", "CT", { rear: true }), at("mg", "machine-gun-is", "RA"), at("ac", "ac-5-is", "RT"), at("a", "ammo-ac-5-is", "RT"), at("case", "case-is", "RT"), at("tc", "targeting-computer-is", "CT")], {}, { heatSinks: { type: "single", count: 20 } }),
      catalog,
    );
    expect(bv.offensive.targetingComputer).toBeCloseTo(27.8, 6);
    // base: 46 + 23 + 5 + 70 + 9 + 27.8 = 180.8; x 1.37 = 247.696; + 551.85 = 799.546
    expect(bv.offensive.baseWeaponRating).toBeCloseTo(180.8, 6);
    expect(bv.baseBv).toBe(800);
  });
  it("values a C3 master, slave or improved C3 computer at 35 percent of the unit's weapons, added to the final BV", () => {
    // Medium Laser 46, rear Medium Laser 23, SRM-4 39; its ammunition (5) and the AMS (defensive) are not in the share: 108 x 0.35 = 37.8.
    // Defensive: (250 + 124.5 + 50 + the AMS 32) x 1.3 = 456.5 x 1.3 = 593.45 (the SRM ammunition is in a torso with CASE).
    // Offensive: (46 + 23 + 39 + 5) x 1.37 = 113 x 1.37 = 154.81 (heat 3 + 3 + 2 = 8, within 10; the AMS adds none). 593.45 + 154.81 = 748.26; + 37.8 = 786.06.
    const weapons = [at("f", "medium-laser-is", "LA"), at("r", "medium-laser-is", "CT", { rear: true }), at("s", "srm-4-is", "RT"), at("a", "ammo-srm-4-is", "RT"), at("case", "case-is", "RT"), at("ams", "ams-is", "LT")];
    const without = battleValue1(standard(weapons), catalog);
    expect(without.defensive.equipment).toBe(32);
    expect(without.defensive.rating).toBeCloseTo(593.45, 6);
    expect(without.baseBv).toBe(748);
    for (const id of ["c3-computer-master-is", "c3-computer-slave-is", "improved-c3-computer-is"]) {
      const bv = battleValue1(standard([...weapons, at("c3", id, "CT")]), catalog);
      expect(bv.additions?.find((a) => /C3/.test(a.label))?.points, id).toBeCloseTo(37.8, 6);
      expect(bv.baseBv, id).toBe(786);
    }
  });
  it("leaves artillery out of the C3 share", () => {
    const base = [at("f", "medium-laser-is", "LA"), at("c3", "c3-computer-slave-is", "CT")];
    const plain = battleValue1(standard(base, {}, { heatSinks: { type: "single", count: 30 } }), catalog);
    const withThumper = battleValue1(standard([...base, at("t", "thumper-artillery-is", "RT")], {}, { heatSinks: { type: "single", count: 30 } }), catalog);
    expect(plain.additions?.find((a) => /C3/.test(a.label))?.points).toBeCloseTo(16.1, 6); // 46 x 0.35
    expect(withThumper.additions?.find((a) => /C3/.test(a.label))?.points).toBeCloseTo(16.1, 6);
  });
  it("raises an Artemis IV launcher by 20 percent and not its ammunition", () => {
    // SRM-4 (39 x 1.2 = 46.8) with a ton of ammunition (5): 51.8; x 1.37 = 70.966; + 551.85 = 622.816.
    const protectedAmmo = [at("a", "ammo-srm-4-is", "LT"), at("case", "case-is", "LT")];
    const linked = battleValue1(standard([at("s", "srm-4-is", "RT"), at("art", "artemis-iv-is", "RT", { linkedTo: "s" }), ...protectedAmmo]), catalog);
    expect(linked.offensive.weapons.find((w) => w.mountId === "s")?.modifiedBv).toBeCloseTo(46.8, 6);
    expect(linked.offensive.ammunition).toBe(5);
    expect(linked.baseBv).toBe(623);
    // Without a link it goes to the launcher in its own location.
    const located = battleValue1(standard([at("s", "srm-4-is", "RT"), at("art", "artemis-iv-is", "RT"), ...protectedAmmo]), catalog);
    expect(located.baseBv).toBe(623);
    // A head Artemis serves a center torso launcher (p. 131).
    const head = battleValue1(standard([at("s", "lrm-10-is", "CT"), at("art", "artemis-iv-is", "HD")]), catalog);
    expect(head.offensive.weapons.find((w) => w.mountId === "s")?.modifiedBv).toBeCloseTo(108, 6); // 90 x 1.2
  });
  it("reports an Artemis IV with no launcher to serve", () => {
    const bv = battleValue1(standard([at("art", "artemis-iv-is", "RT"), at("s", "srm-4-is", "LT")]), catalog);
    expect(bv.complete).toBe(false);
    expect(bv.unvalued.map((u) => u.name)).toContain("art");
  });
  it("values MASC and triple-strength myomer through the movement factors, with no BV of their own", () => {
    const laser = [at("ml", "medium-laser-is", "LA")];
    // Without: running 8 (+3, 1.3) and speed 8 (1.37): 424.5 x 1.3 = 551.85 + 46 x 1.37 = 63.02 = 614.87.
    expect(battleValue1(standard(laser), catalog).baseBv).toBe(615);
    // MASC doubles the Walking MP for running: 10 hexes is +4 (1.4); speed is 8 + 0 + 1 = 9: 1.50. 424.5 x 1.4 = 594.3 + 46 x 1.5 = 69 = 663.3.
    const masc = battleValue1(standard([...laser, at("m", "masc-is", "RT")]), catalog);
    expect(masc.defensive.targetModifier).toBe(4);
    expect(masc.offensive.speedFactor).toBe(1.5);
    expect(masc.baseBv).toBe(663);
    expect(masc.zeroByRule.map((z) => z.name)).toContain("m");
    // Triple-strength myomer on a 6-walking 'Mech (engine 300): Walking MP 7 when hot, running ceil(7 x 1.5) = 11 is +4 (1.4); without it 9 hexes is +3.
    // Speed 9 + 0 + 1 = 10: 1.63. 424.5 x 1.4 = 594.3 + 46 x 1.63 = 74.98 = 669.28.
    const tsm = battleValue1(standard(laser, {}, { engine: { type: "standard", rating: 300 }, myomer: "tsm" }), catalog);
    expect(tsm.defensive.targetModifier).toBe(4);
    expect(tsm.offensive.speedFactor).toBe(1.63);
    expect(tsm.baseBv).toBe(669);
    expect(battleValue1(standard(laser, {}, { engine: { type: "standard", rating: 300 } }), catalog).defensive.targetModifier).toBe(3);
  });
  it("adds 10 to the maximum heat of the heat adjustment and 0.2 to the Speed Factor for stealth armor", () => {
    // Two Medium Lasers (46 each, heat 3 each): 6 + 2 for running = 8 against 10 sinks: no step without stealth; with it 18: X = (10 x 92) / 18 = 51.111111;
    // (92 + X) / 2 = 71.555556. Speed 1.37 + 0.2 = 1.57: 112.342222. The defensive heat step is the book's text without the 10: 551.85 + 112.342222 = 664.192.
    const lasers = [at("a", "medium-laser-is", "LA"), at("b", "medium-laser-is", "RA")];
    expect(battleValue1(standard(lasers), catalog).offensive.heatAdjusted).toBeUndefined();
    const stealth = battleValue1(standard(lasers, {}, { armorType: "stealth" }), catalog);
    expect(stealth.offensive.speedFactor).toBeCloseTo(1.57, 6);
    expect(stealth.offensive.weaponRating).toBeCloseTo(71.555556, 5);
    expect(stealth.defensive.heatSubtraction).toBe(0);
    expect(stealth.baseBv).toBe(664);
  });
  it("adds 200 to the final BV of a unit with Arrow IV and homing missiles that also has a TAG", () => {
    const arrow = [at("arrow", "arrow-iv-is", "RT"), at("hom", "ammo-arrow-iv-homing-is", "LT")];
    const without = battleValue1(standard(arrow, {}, { heatSinks: { type: "single", count: 20 } }), catalog);
    const tagged = battleValue1(standard([...arrow, at("tag", "tag-is", "HD")], {}, { heatSinks: { type: "single", count: 20 } }), catalog);
    expect(without.complete).toBe(true); // the homing ammunition has its figure: the Arrow IV ammunition's (pp. 131-132, 156)
    expect(without.offensive.ammunition).toBe(11);
    expect(tagged.baseBv - without.baseBv).toBe(200);
    expect(tagged.additions?.map((a) => a.points)).toContain(200);
    expect(without.additions?.map((a) => a.points) ?? []).not.toContain(200);
  });
});

describe("Review focus 6: an item with no BV1 figure marks the total incomplete and is named", () => {
  it("names a special munition the tables print no figure for, and leaves it out", () => {
    const record = standard([at("ml", "medium-laser-is", "LA"), at("ap", "ammo-armor-piercing-is", "RT")]);
    const bv = battleValue1(record, catalog);
    expect(bv.complete).toBe(false);
    expect(bv.unvalued.map((u) => u.name)).toEqual(["ap"]);
    expect(bv.unvalued[0]?.why).toMatch(/BV1|Battle Value/);
    expect(bv.offensive.ammunition).toBe(0);
    // it still explodes: a ton in the right torso of a standard-engine 'Mech without CASE costs 20
    expect(bv.defensive.explosiveAmmo).toBe(20);
  });
  it("names an item the catalog does not know", () => {
    const bv = battleValue1(standard([at("x", "no-such-item", "LA")]), catalog);
    expect(bv.complete).toBe(false);
    expect(bv.unvalued.map((u) => u.name)).toEqual(["x"]);
  });
  it("is complete when every item has its figure", () => {
    expect(battleValue1(standard([at("ml", "medium-laser-is", "LA"), at("a", "ammo-ac-5-is", "LT"), at("ac", "ac-5-is", "RT")]), catalog).complete).toBe(true);
  });
});

describe("movement, defensive equipment and the other priced items", () => {
  it("reads the Target Movement Modifier from the hexes the 'Mech can run or jump (p. 33), jumping adding 1, and the Defensive Movement Factor from it (p. 153)", () => {
    // A 50-ton 'Mech with an engine of 50 x walk. Running is walk x 1.5 rounded up: 2, 3, 5, 6, 8, 9, 11 hexes for walking 1 to 7.
    const expected: [walk: number, modifier: number, factor: number][] = [[1, 0, 1], [2, 1, 1.1], [3, 2, 1.2], [4, 2, 1.2], [5, 3, 1.3], [6, 3, 1.3], [7, 4, 1.4]];
    for (const [walk, modifier, factor] of expected) {
      const bv = battleValue1(standard([], {}, { engine: { type: "standard", rating: 50 * walk } }), catalog);
      expect([walk, bv.defensive.targetModifier, bv.defensive.factor]).toEqual([walk, modifier, factor]);
    }
    const jets = (n: number) => Array.from({ length: n }, (_, i) => at(`jj-${String(i)}`, "jump-jet-is", i % 2 ? "LL" : "RL"));
    // Walking 1 (running 2 hexes, +0) with 2 jump jets: 2 hexes jumped is +0, and 1 more for jumping: +1. With 10 jets: 10 hexes is +4, +1 more: +5, the largest the table prints.
    expect(battleValue1(standard(jets(2), {}, { engine: { type: "standard", rating: 50 } }), catalog).defensive.targetModifier).toBe(1);
    const tenJets = battleValue1(standard(jets(10), {}, { engine: { type: "standard", rating: 50 }, heatSinks: { type: "single", count: 20 } }), catalog);
    expect(tenJets.defensive.targetModifier).toBe(5);
    expect(tenJets.defensive.factor).toBe(1.5);
  });
  it("makes the most heat by running (2) or jumping (1 a hex, at least 3)", () => {
    const heat = (jumps: number) => battleValue1(standard(Array.from({ length: jumps }, (_, i) => at(`jj-${String(i)}`, "jump-jet-is", "LL")), {}, { engine: { type: "standard", rating: 50 } }), catalog).offensive.movementHeat;
    expect([0, 1, 2, 3, 6].map(heat)).toEqual([2, 3, 3, 3, 6]);
  });
  it("counts a Rotary autocannon's heat for its six-shot burst (our reading of p. 153)", () => {
    // A Rotary AC/2 has heat 1 a shot; six shots make 6.
    expect(battleValue1(standard([at("r", "rotary-ac-2-is", "RT")]), catalog).offensive.totalWeaponHeat).toBe(6);
  });
  it("values an anti-missile system with its ammunition, and an anti-personnel pod, as defensive equipment (p. 152), not offensive", () => {
    // AMS 32 + 2 tons of its ammunition at 11 = 22 + a pod 1 = 55. The ammunition is in the center torso, where it also explodes: 40 off.
    const bv = battleValue1(standard([at("ams", "ams-is", "LT"), at("a1", "ammo-ams-is", "CT"), at("a2", "ammo-ams-is", "CT"), at("pod", "a-pods-is", "RT")]), catalog);
    expect(bv.defensive.equipment).toBe(55);
    expect(bv.defensive.explosiveAmmo).toBe(40);
    expect(bv.offensive.ammunition).toBe(0);
    expect(bv.offensive.weapons).toEqual([]);
    // The Clan system is worth 63 with ammunition at 21.
    const clan = innerSphere([at("ams", "ams-clan", "LT"), at("a", "ammo-ams-clan", "LT"), at("ecm", "ecm-suite-clan", "HD")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 } });
    expect(battleValue1(clan, catalog).defensive.equipment).toBe(63 + 21 + 61);
  });
  it("values a hatchet and a sword by their damage times 1.5 and 1.725, and the probes and Narc beacons at their figures", () => {
    // 50 tons: a hatchet does 50 / 5 = 10 (p. 40): 15. A sword does 50 / 10 + 1 = 6 (p. 147): 10.35. The Beagle probe is 10.
    expect(battleValue1(standard([at("h", "hatchet-is", "RA")]), catalog).offensive.equipment).toBeCloseTo(15, 6);
    expect(battleValue1(standard([at("s", "sword-is", "RA")]), catalog).offensive.equipment).toBeCloseTo(10.35, 6);
    expect(battleValue1(standard([at("p", "beagle-active-probe-is", "HD")]), catalog).offensive.equipment).toBe(10);
    // Narc missile beacon 30 and improved Narc launcher 75 are weapons, with no heat; their ammunition is 0 a ton.
    const narc = battleValue1(standard([at("n", "narc-missile-beacon-is", "RT"), at("i", "improved-narc-launcher-is", "LT"), at("a", "ammo-narc-missile-beacon-is", "CT")]), catalog);
    expect(narc.offensive.weaponRating).toBe(105);
    expect(narc.offensive.ammunition).toBe(0);
    expect(narc.complete).toBe(true);
    const clan = innerSphere([at("p", "active-probe-clan", "HD"), at("l", "light-active-probe-clan", "CT")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 } });
    expect(battleValue1(clan, catalog).offensive.equipment).toBe(19);
  });
  it("values a single-shot launcher at its one-shot figure and carries no ammunition for it", () => {
    // LRM-10 (OS): 18. LRM-5 (OS), Clan: 11.
    const bv = battleValue1(standard([at("o", "lrm-10-os-is", "RT")]), catalog);
    expect(bv.offensive.weapons[0]?.modifiedBv).toBe(18);
    expect(bv.complete).toBe(true);
    expect(battleValue1(innerSphere([at("o", "lrm-5-os-clan", "RT")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 } }), catalog).offensive.weapons[0]?.modifiedBv).toBe(11);
  });
  it("values an LB-X cluster round at the weapon's one printed ammunition figure (our reading of pp. 156-157)", () => {
    // LB 10-X: 19 a ton; a ton of cluster ammunition is worked at that.
    expect(battleValue1(standard([at("a", "ammo-lb-10-x-cluster-is", "CT")]), catalog).offensive.ammunition).toBe(19);
  });
});

describe("ammunition that rides on a launcher (pp. 131-132, note B pp. 157-158)", () => {
  const sinks = { heatSinks: { type: "single", count: 30 } };
  const caseLt = [at("case", "case-is", "LT")];
  it("values Artemis-capable ammunition at the per-ton figure of the launcher it feeds: an LRM-10 with Artemis IV is complete at 11 a ton", () => {
    // Artemis missiles are ordinary missiles for every purpose but price (p. 131); note B keeps only the ammunition out of the x1.2. LRM-10 ammunition is 11 a ton.
    const bv = battleValue1(standard([at("l", "lrm-10-is", "RT"), at("art", "artemis-iv-is", "RT", { linkedTo: "l" }), at("a", "ammo-artemis-capable-is", "LT"), ...caseLt], {}, sinks), catalog);
    expect(bv.complete).toBe(true);
    expect(bv.unvalued).toEqual([]);
    expect(bv.offensive.ammunition).toBe(11);
    expect(bv.offensive.weapons[0]?.modifiedBv).toBeCloseTo(108, 6); // the launcher's 90 x 1.2, not its ammunition
    // The Clan ammunition feeds a Clan launcher at that table's figure: LRM-10 is 14.
    const clan = innerSphere([at("l", "lrm-10-clan", "RT"), at("a", "ammo-artemis-capable-clan", "LT")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 }, ...sinks });
    expect(battleValue1(clan, catalog).offensive.ammunition).toBe(14);
    expect(battleValue1(clan, catalog).complete).toBe(true);
  });
  it("counts the same figure for several launchers that share it, and by the tons in the bin", () => {
    const bv = battleValue1(standard([at("l1", "lrm-10-is", "RT"), at("l2", "lrm-10-is", "RT"), at("a", "ammo-artemis-capable-is", "LT"), at("b", "ammo-artemis-capable-is", "LT"), ...caseLt], {}, sinks), catalog);
    expect(bv.complete).toBe(true);
    expect(bv.offensive.ammunition).toBe(22);
  });
  it("leaves it unvalued, and says why, when the launchers it could feed have different figures a ton", () => {
    // An LRM-10 (11 a ton) and an SRM-4 (5 a ton): which one the bin feeds is not on the record.
    const bv = battleValue1(standard([at("l", "lrm-10-is", "RT"), at("s", "srm-4-is", "RT"), at("a", "ammo-artemis-capable-is", "LT"), ...caseLt], {}, sinks), catalog);
    expect(bv.complete).toBe(false);
    expect(bv.unvalued.map((u) => u.name)).toEqual(["a"]);
    expect(bv.unvalued[0]?.why).toMatch(/different/);
    expect(bv.offensive.ammunition).toBe(0);
  });
  it("leaves it unvalued when no launcher it could feed is on the record", () => {
    const bv = battleValue1(standard([at("m", "medium-laser-is", "LA"), at("a", "ammo-artemis-capable-is", "LT"), ...caseLt]), catalog);
    expect(bv.unvalued.map((u) => u.name)).toEqual(["a"]);
    expect(bv.unvalued[0]?.why).toMatch(/launcher/);
  });
  it("values Arrow IV homing ammunition at the Arrow IV ammunition figure, Inner Sphere and Clan", () => {
    const is = battleValue1(standard([at("w", "arrow-iv-is", "RT"), at("h", "ammo-arrow-iv-homing-is", "LT"), ...caseLt], {}, sinks), catalog);
    expect(is.complete).toBe(true);
    expect(is.offensive.ammunition).toBe(11);
    const clan = innerSphere([at("w", "arrow-iv-clan", "RT"), at("h", "ammo-arrow-iv-homing-clan", "LT")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 }, ...sinks });
    expect(battleValue1(clan, catalog).complete).toBe(true);
    expect(battleValue1(clan, catalog).offensive.ammunition).toBe(11);
  });
  it("values a Long Tom at the table's 171 with its ammunition at 11 a ton, Inner Sphere and Clan", () => {
    const is = battleValue1(standard([at("w", "long-tom-artillery-is", "RT"), at("a", "ammo-long-tom-artillery-is", "LT"), ...caseLt], {}, sinks), catalog);
    expect(is.complete).toBe(true);
    expect(is.offensive.weapons[0]?.modifiedBv).toBe(171);
    expect(is.offensive.ammunition).toBe(11);
    const clan = innerSphere([at("w", "long-tom-artillery-clan", "RT"), at("a", "ammo-long-tom-artillery-clan", "LT")], { techBase: "clan" }, { engine: { type: "xl-clan", rating: 250 }, ...sinks });
    expect(battleValue1(clan, catalog).complete).toBe(true);
    expect(battleValue1(clan, catalog).offensive.weapons[0]?.modifiedBv).toBe(171);
    expect(battleValue1(clan, catalog).offensive.ammunition).toBe(11);
  });
});

describe("fix pass: smaller points of BV1", () => {
  const sinks = { heatSinks: { type: "single", count: 30 } };
  it("allows Artemis IV on a single-shot launcher (p. 131): the one-shot figure times 1.2", () => {
    // An LRM-10 (OS) is 18 (p. 156); with Artemis IV, 18 x 1.2 = 21.6.
    const bv = battleValue1(standard([at("o", "lrm-10-os-is", "RT"), at("art", "artemis-iv-is", "RT", { linkedTo: "o" })], {}, sinks), catalog);
    expect(bv.offensive.weapons[0]?.modifiedBv).toBeCloseTo(21.6, 6);
    expect(bv.unvalued).toEqual([]);
  });
  it("names an unvalued defensive item by its mount, as every other unvalued item is", () => {
    const row = catalog.rowFor("guardian-ecm-suite-is", EDITION);
    if (!row) throw new Error("no ecm row");
    // A defensive row the tables print no figure for: the Guardian suite under an id with no BV1 entry.
    const stub: Catalog = { ...catalog, rowFor: (id, edition) => (id === "ecm-suite-is" ? { ...row, id } : catalog.rowFor(id, edition)) };
    const bv = battleValue1(standard([at("ecm", "ecm-suite-is", "HD")]), stub);
    expect(bv.unvalued).toEqual([{ mountId: "ecm", name: "ecm", why: expect.stringContaining("BV1") }]);
  });
  it("lists a weapon with no printed heat and no BV1 figure once, with both reasons", () => {
    const bv = battleValue1(standard([at("p", "prototype-small-pulse-laser-is", "LA")]), catalog);
    expect(bv.unvalued).toHaveLength(1);
    expect(bv.unvalued[0]).toMatchObject({ mountId: "p", name: "p" });
    expect(bv.unvalued[0]?.why).toMatch(/BV1 figure/);
    expect(bv.unvalued[0]?.why).toMatch(/heat/);
  });
  it("says triple-strength myomer has no BV of its own once, not once for each of its slots", () => {
    const record = editRecord(standard([at("ml", "medium-laser-is", "LA")]), (d) => {
      setMyomer(d, "tsm", catalog);
    });
    expect(record.mounts.filter((m) => m.equipmentId === "tsm-is").length).toBeGreaterThan(1);
    const bv = battleValue1(record, catalog);
    expect(bv.zeroByRule).toHaveLength(1);
    expect(bv.zeroByRule[0]?.why).toMatch(/no BV of its own/);
  });
  it("says a C3 share is counted when the force has a complete network (note D, p. 157)", () => {
    const bv = battleValue1(standard([at("f", "medium-laser-is", "LA"), at("c3", "c3-computer-slave-is", "CT")]), catalog);
    const label = bv.additions?.find((a) => /C3/.test(a.label))?.label ?? "";
    expect(label).toMatch(/complete network/);
    expect(label).toMatch(/note D, p\. 157/);
  });
  it("works the Goshawk's heat step in the result: 24 from weapons and 6 from jumping, 30 against 22 sinks", () => {
    const o = battleValue1(goshawk(), catalog).offensive;
    expect(o.totalWeaponHeat).toBe(24);
    expect(o.movementHeat).toBe(6);
    expect(o.heatSinkCapacity).toBe(22);
    expect(o.stealthHeat).toBe(0);
    expect(o.heatAdjusted?.x).toBeCloseTo(603.606667, 5);
    // Stealth armor adds its 10 to the maximum heat of this step.
    expect(battleValue1(goshawk({ chassis: { ...goshawk().chassis, armorType: "stealth" } }), catalog).offensive.stealthHeat).toBe(10);
  });
  it("notes on each weapon line what changed its figure: Artemis, the rear arc", () => {
    const bv = battleValue1(standard([at("s", "srm-4-is", "RT"), at("art", "artemis-iv-is", "RT", { linkedTo: "s" }), at("r", "medium-laser-is", "CT", { rear: true })], {}, sinks), catalog);
    expect(bv.offensive.weapons.find((w) => w.mountId === "s")?.notes.join(" ")).toMatch(/x1\.2/);
    expect(bv.offensive.weapons.find((w) => w.mountId === "r")?.notes.join(" ")).toMatch(/half/);
  });
  it("counts the structure of a Light engine at 1.125 and an unknown engine type at 1.5, naming it", () => {
    // 50 tons: 83 structure points. Light: 83 x 1.125 = 93.375.
    expect(battleValue1(standard([], {}, { engine: { type: "light", rating: 250 } }), catalog).defensive.structure).toBeCloseTo(93.375, 6);
    const odd = battleValue1(standard([], {}, { engine: { type: "no-such-engine", rating: 250 } }), catalog);
    expect(odd.defensive.structure).toBeCloseTo(124.5, 6); // 83 x 1.5
    expect(odd.complete).toBe(false);
    expect(odd.unvalued[0]?.name).toContain("no-such-engine");
  });
  it("takes 20 a ton from ammunition in a four-legged 'Mech's front legs, CASE or not (they are legs, not arms)", () => {
    const quad = (mounts: Mount[], techBase: MechRecord["techBase"] = "inner-sphere") => innerSphere(mounts, { configuration: "quad", techBase }, { engine: { type: techBase === "clan" ? "xl-clan" : "standard", rating: 250 } });
    const ammo = (loc: Mount["location"]) => at("a", "ammo-ac-10-is", loc);
    expect(explosive(quad([ammo("FLL")]))).toBe(20);
    expect(explosive(quad([ammo("FRL"), at("case", "case-is", "RT")]))).toBe(20);
    expect(explosive(quad([at("a", "ammo-lrm-10-clan", "FLL")], "clan"))).toBe(20);
  });
  it("lets an Inner Sphere C3 master stand in for a TAG in the Arrow IV and homing missiles rule (note A, p. 157), and a slave not", () => {
    const arrow = [at("arrow", "arrow-iv-is", "RT"), at("hom", "ammo-arrow-iv-homing-is", "LT")];
    const heat = { heatSinks: { type: "single", count: 20 } };
    const master = battleValue1(standard([...arrow, at("c3", "c3-computer-master-is", "HD")], {}, heat), catalog);
    expect(master.additions?.map((a) => a.points)).toContain(200);
    const slave = battleValue1(standard([...arrow, at("c3", "c3-computer-slave-is", "HD")], {}, heat), catalog);
    expect(slave.additions?.map((a) => a.points) ?? []).not.toContain(200);
  });
  it("values the Clan heavy and light machine guns and leaves the Inner Sphere ones unvalued", () => {
    const clanEngine = { engine: { type: "xl-clan", rating: 250 }, ...sinks };
    const clan = innerSphere([at("h", "heavy-machine-gun-clan", "LA"), at("l", "light-machine-gun-clan", "RA"), at("ha", "ammo-heavy-machine-gun-clan", "CT"), at("la", "ammo-light-machine-gun-clan", "CT")], { techBase: "clan" }, clanEngine);
    const valued = battleValue1(clan, catalog);
    expect(valued.complete).toBe(true);
    expect(valued.offensive.weapons.map((w) => w.modifiedBv).sort()).toEqual([5, 6]);
    expect(valued.offensive.ammunition).toBe(2); // 1 a ton each
    const is = battleValue1(standard([at("h", "heavy-machine-gun-is", "LA"), at("l", "light-machine-gun-is", "RA")], {}, sinks), catalog);
    expect(is.complete).toBe(false);
    expect(is.unvalued.map((u) => u.name).sort()).toEqual(["h", "l"]);
  });
});

describe("the tables", () => {
  it("print the speed factor the formula gives, for every row of p. 153", () => {
    expect(SPEED_FACTOR.table).toHaveLength(26);
    SPEED_FACTOR.table.forEach((printed, total) => {
      expect(Math.round(((total - 5) / 10 + 1) ** 1.2 * 100) / 100, `speed ${String(total)}`).toBe(printed);
      expect(speedFactor1(total)).toBe(printed);
    });
    // Beyond the table the formula: ((28 - 5) / 10 + 1) ^ 1.2 = 3.3 ^ 1.2 = 4.19.
    expect(speedFactor1(28)).toBe(4.19);
  });
  it("hold the skill multipliers of p. 158: the corners, and the Gunnery 4 / Piloting 5 pilot at 1.00", () => {
    expect(skillMultiplier1({ gunnery: 0, piloting: 0 })).toBe(2.05);
    expect(skillMultiplier1({ gunnery: 0, piloting: 7 })).toBe(1.7);
    expect(skillMultiplier1({ gunnery: 7, piloting: 0 })).toBe(0.95);
    expect(skillMultiplier1({ gunnery: 7, piloting: 7 })).toBe(0.6);
    expect(skillMultiplier1({ gunnery: 4, piloting: 5 })).toBe(1);
    // a skill past the table's edge is held to it
    expect(skillMultiplier1({ gunnery: 8, piloting: 8 })).toBe(0.6);
  });
  it("apply the skill multiplier last, to the rounded Battle Value", () => {
    // The Goshawk, 2,243, at Gunnery 3 / Piloting 4: 1.25. 2,243 x 1.25 = 2,803.75, which rounds to 2,804.
    const bv = battleValue1(goshawk(), catalog, { gunnery: 3, piloting: 4 });
    expect(bv.baseBv).toBe(2243);
    expect(bv.skillMultiplier).toBe(1.25);
    expect(bv.total).toBe(2804);
  });
  it("rounds before the multiplier, in a case where multiplying the unrounded sum would give another figure", () => {
    // Our reading of p. 158. A 50-ton standard-engine 'Mech with one Medium Laser and 126 armor points: defensive (252 + 124.5 + 50) x 1.3 = 554.45, offensive 46 x 1.37 =
    // 63.02, together 617.47: the Battle Value rounds to 617. At Gunnery 0 / Piloting 0 (2.05): 617 x 2.05 = 1,264.85, which rounds to 1,265; the unrounded
    // 617.47 x 2.05 = 1,265.8135 would round to 1,266.
    const armor = { HD: { front: 10 }, CT: { front: 20, rear: 6 }, LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, LA: { front: 12 }, RA: { front: 12 }, LL: { front: 15 }, RL: { front: 15 } };
    const bv = battleValue1(standard([at("ml", "medium-laser-is", "LA")], { armor }), catalog, { gunnery: 0, piloting: 0 });
    expect(bv.baseBv).toBe(617);
    expect(bv.skillMultiplier).toBe(2.05);
    expect(bv.total).toBe(1265);
  });
  it("cover every weapon, equipment item and ammunition row the edition lists, or name it as one the book prints no BV for", () => {
    const ruled = [...ARTEMIS.ids, ...C3.ids, ...TARGETING_COMPUTER.ids, ...TAG_ARROW.tagIds];
    const stem = (id: string) => id.replace(/-(is|clan)$/, "");
    const unprinted: string[] = [];
    for (const [id] of MASTER_RULES_REVISED_LIST) {
      const row = catalog.rowFor(id, EDITION);
      if (!row) throw new Error(`no row ${id}`);
      if (row.kind === "jump-jet" || row.kind === "heat-sink") continue; // movement and cooling, not valued items
      const launcher = launcherOfOneShot(id);
      if (row.kind === "ammunition") {
        // Artemis-capable ammunition is worked at its launcher's figure on the record (its own tests are above), so it has no row of its own.
        if (!bv1AmmoEntry(id) && stem(id) !== ARTEMIS_AMMO.stem) unprinted.push(id);
      } else if (!(bv1Entry(id) || (launcher && bv1Entry(launcher)?.oneShotBv !== undefined) || ruled.includes(id) || Object.hasOwn(PHYSICAL.rows, stem(id)) || NO_BV_OF_THEIR_OWN.stems.includes(stem(id)))) {
        unprinted.push(id);
      }
    }
    // Every weapon and equipment row has its figure or its rule. The ammunition the tables print nothing for is the special munitions and the pods: the tables give an ammunition
    // figure for each weapon, not for each round fired from it.
    expect(unprinted.sort()).toEqual(
      [
        "ammo-thunder-fascam-artillery-clan", "ammo-thunder-fascam-artillery-is", "ammo-inferno-iv-is", "ammo-thunder-vibrabomb-iv-is",
        "ammo-narc-capable-clan", "ammo-narc-capable-is",
        "ammo-armor-piercing-clan", "ammo-armor-piercing-is", "ammo-flechette-clan", "ammo-flechette-is", "ammo-incendiary-ac-clan", "ammo-incendiary-ac-is", "ammo-precision-clan", "ammo-precision-is",
        "ammo-flare-lrm-clan", "ammo-flare-lrm-is", "ammo-fragmentation-clan", "ammo-fragmentation-is", "ammo-incendiary-lrm-clan", "ammo-incendiary-lrm-is", "ammo-inferno-clan", "ammo-inferno-is",
        "ammo-semi-guided-is", "ammo-swarm-clan", "ammo-swarm-is", "ammo-swarm-i-is", "ammo-swarm-i-clan", "ammo-thunder-clan", "ammo-thunder-is", "ammo-thunder-augmented-is", "ammo-thunder-inferno-is",
        "ammo-thunder-vibrabomb-is", "ammo-thunder-active-is",
        "ammo-improved-narc-ecm-is", "ammo-improved-narc-explosive-is", "ammo-improved-narc-haywire-is", "ammo-improved-narc-nemesis-is", "ammo-narc-explosive-clan", "ammo-narc-explosive-is",
        "ammo-er-atm-clan", "ammo-he-atm-clan",
      ].sort(),
    );
  });
});
