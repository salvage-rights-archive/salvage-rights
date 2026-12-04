// Battle Value 1 with the Level Three rules of Maximum Tech, Revised (FanPro 35013) printed pp. 90-92, read against the page images (plan 9, task 11): the weapon and equipment rows of p. 90, the engine
// multipliers, armor and structure, the cockpits, the gyro, the supercharger, the signature, heat and targeting rules. Each test says its arithmetic. The book's base is the Master Rules system (pp. 152-159),
// which a 'Mech with none of these items values exactly as it did.
import { beforeAll, describe, expect, it } from "vitest";
import { bv1AmmoEntry, bv1Entry, SKILL_MULTIPLIER } from "../data/bv1";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import type { LocationCode, MechRecord } from "./mech";
import { armorPoints, structureTotal } from "./walk";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const base = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", mounts: [], ...patch });
const withChassis = (patch: Partial<MechRecord["chassis"]>, record: MechRecord = base()): MechRecord => ({ ...record, chassis: { ...record.chassis, ...patch } });
const bv = (record: MechRecord, pilot = { gunnery: 4, piloting: 5 }) => battleValue1(record, catalog, pilot);
const at = (id: string, location: LocationCode, slot = 0) => mount(`${id}-${location}-${String(slot)}`, id, location, slot);

describe("the weapon and equipment rows of p. 90", () => {
  // [id, item BV, ammunition BV a ton]; the single-shot figures are below.
  const ROWS: readonly (readonly [string, number, number?])[] = [
    ["x-pulse-laser-large-is", 178], ["x-pulse-laser-medium-is", 71], ["x-pulse-laser-small-is", 21], ["vehicular-grenade-launcher-is", 1], ["heavy-flamer-is", 20, 3],
    ["light-ac-2-is", 30, 3], ["light-ac-5-is", 62, 5], ["long-tom-cannon-is", 348, 48], ["sniper-cannon-is", 115, 16], ["thumper-cannon-is", 58, 7],
    ["thunderbolt-5-is", 64, 8], ["thunderbolt-10-is", 127, 16], ["thunderbolt-15-is", 229, 26], ["thunderbolt-20-is", 305, 35],
    ["angel-ecm-is", 100], ["bloodhound-active-probe-is", 25], ["laser-anti-missile-system-is", 105], ["laser-anti-missile-system-clan", 105],
    ["er-pulse-laser-large-clan", 271], ["er-pulse-laser-medium-clan", 116], ["er-pulse-laser-small-clan", 36], ["vehicular-grenade-launcher-clan", 1],
    ["streak-lrm-5-clan", 87, 11], ["streak-lrm-10-clan", 173, 22], ["streak-lrm-15-clan", 260, 32], ["streak-lrm-20-clan", 346, 43], ["angel-ecm-clan", 100],
  ];
  it("carry the item BV and the ammunition BV a ton the table prints", () => {
    for (const [id, item, ammo] of ROWS) {
      expect([id, bv1Entry(id)?.bv]).toEqual([id, item]);
      if (ammo !== undefined) expect([id, bv1Entry(id)?.ammoBv, bv1AmmoEntry(id.replace(/^/, "ammo-"))?.ammoBv]).toEqual([id, ammo, ammo]);
    }
  });
  it("carry the single-shot figures: Thunderbolt 5 13, 10 25, 15 46, 20 61, Streak LRM 5 17, 10 35, 15 52, 20 69 (a fifth of the item, rounded)", () => {
    expect(["thunderbolt-5-is", "thunderbolt-10-is", "thunderbolt-15-is", "thunderbolt-20-is"].map((id) => bv1Entry(id)?.oneShotBv)).toEqual([13, 25, 46, 61]);
    expect(["streak-lrm-5-clan", "streak-lrm-10-clan", "streak-lrm-15-clan", "streak-lrm-20-clan"].map((id) => bv1Entry(id)?.oneShotBv)).toEqual([17, 35, 52, 69]);
  });
  it("count a weapon at its row: a Long Tom cannon in the right torso adds 348 to the weapons, its ton of ammunition 48", () => {
    const plain = bv(base());
    const armed = bv(base({ mounts: [at("long-tom-cannon-is", "RT")] }));
    expect((armed.offensive.baseWeaponRating ?? 0) - (plain.offensive.baseWeaponRating ?? 0)).toBe(348);
    const fed = bv(base({ mounts: [at("long-tom-cannon-is", "RT"), { ...at("ammo-long-tom-cannon-is", "LT"), name: "ammo" }] }));
    expect(fed.offensive.ammunition).toBe(48);
  });
  it("count the Laser AMS and the Angel ECM as defensive equipment: 105 and 100 added to the Defensive Battle Rating, no ammunition", () => {
    expect(bv(base({ mounts: [at("laser-anti-missile-system-is", "RT")] })).defensive.equipment).toBe(105);
    expect(bv(base({ mounts: [at("angel-ecm-is", "RT")] })).defensive.equipment).toBe(100);
  });
  it("count the PPC and its capacitor as one weapon: 247, and 321 with an ER PPC (pp. 90)", () => {
    const solo = (id: string) => bv(base({ mounts: [at(id, "RA")] })).offensive.baseWeaponRating;
    const paired = (id: string) => bv(base({ mounts: [at(id, "RA", 0), at("ppc-capacitor-is", "RA", 3)] })).offensive.baseWeaponRating;
    expect([solo("ppc-is"), paired("ppc-is")]).toEqual([176, 247]);
    expect([solo("er-ppc-is"), paired("er-ppc-is")]).toEqual([229, 321]);
  });
  it("raise the launcher an Artemis V serves 30 percent: an LRM 20 at 181 counts 235.3 (p. 90, the Artemis IV rule's 20 percent made 30)", () => {
    const launcher = bv(base({ mounts: [{ ...at("lrm-20-is", "RT"), id: "l" }, { ...at("artemis-v-clan", "RT", 5), linkedTo: "l" }] }));
    // The Clan Artemis V on an Inner Sphere launcher is not a legal build, but the rule is the launcher's: 181 x 1.3 = 235.3.
    expect(launcher.offensive.weapons[0]?.modifiedBv).toBeCloseTo(235.3, 5);
  });
});

describe("the engine multipliers (p. 91)", () => {
  it("replace the internal structure factor, as the XL engine's does in the base system", () => {
    const table: [string, number][] = [["large", 1.125], ["xxl-clan", 0.75], ["large-xl-clan", 0.75], ["large-xxl-clan", 0.5], ["xxl", 0.5], ["large-xl", 0.75], ["large-xxl", 0.375]];
    const record = base({ tons: 80 });
    const points = structureTotal(record);
    for (const [type, multiplier] of table) expect([type, bv(withChassis({ engine: { type, rating: 480 } }, record)).defensive.structure]).toEqual([type, Math.round(points * multiplier * 1000) / 1000]);
    expect(bv(record).defensive.structure).toBe(points * 1.5);
  });
});

describe("armor and structure (p. 90, p. 92)", () => {
  it("counts hardened armor four times, not twice, and takes 1 from the Running MP in the defensive and speed figures", () => {
    const plain = bv(base());
    const hard = bv(withChassis({ armorType: "hardened" }));
    expect(plain.defensive.armor).toBe(armorPoints(base()) * 2);
    expect(hard.defensive.armor).toBe(armorPoints(base()) * 4);
    // A 50 t 'Mech with a 200 engine walks 4 and runs 6; hardened armor runs 5 (Walking unchanged).
    expect([plain.offensive.runMP, hard.offensive.runMP]).toEqual([6, 5]);
  });
  it("doubles the points of the locations that wear hardened armor, in a patchwork 'Mech, and leaves the rest at 2", () => {
    const patchy = bv({ ...base(), patchwork: { LA: "hardened" } });
    // Standard armor 2 a point everywhere but the left arm (8 points): 8 x 4 for it, the rest at 2.
    expect(patchy.defensive.armor).toBe((armorPoints(base()) - 8) * 2 + 8 * 4);
  });
  it("doubles reinforced structure's BV and halves composite's", () => {
    const points = structureTotal(base()) * 1.5;
    expect([bv(withChassis({ structure: "reinforced" })).defensive.structure, bv(withChassis({ structure: "composite" })).defensive.structure]).toEqual([points * 2, points * 0.5]);
  });
  it("adds 5 to the Defensive Battle Rating for each slot component armor covers", () => {
    // A medium laser takes 1 slot, so its armor weighs 0.5 t and covers 1 slot.
    const plain = bv(base({ mounts: [{ ...at("medium-laser-is", "RA"), id: "ml" }] }));
    const armored = bv(base({ mounts: [{ ...at("medium-laser-is", "RA"), id: "ml" }, { ...at("armored-component-is", "RA", 1), linkedTo: "ml" }] }));
    expect(armored.defensive.subtotal - plain.defensive.subtotal).toBe(5);
  });
});

describe("cockpits and the gyro (p. 91)", () => {
  const skill = (gunnery: number, piloting: number) => SKILL_MULTIPLIER.rows[gunnery]?.[piloting];
  it("adds the center torso armor, front and rear, times 2 for a torso-mounted cockpit, and uses the modified Piloting Skill", () => {
    const plain = bv(base());
    const torso = bv(withChassis({ cockpit: "torso-mounted" }));
    expect(torso.defensive.subtotal - plain.defensive.subtotal).toBe((14 + 4) * 2);
    // Gunnery 4, Piloting 5 with a +1 modification is Piloting 6.
    expect(torso.skillMultiplier).toBe(skill(4, 6));
  });
  it("uses the modified Piloting Skill for a small cockpit (+1)", () => {
    expect(bv(withChassis({ cockpit: "small" })).skillMultiplier).toBe(skill(4, 6));
  });
  it("takes 25 off the Defensive Battle Rating, adds 5 percent to the weapons and uses the improved Piloting Skill (-1) for the enhanced imaging cockpit", () => {
    const record = base({ mounts: [at("er-large-laser-clan", "RA"), { ...at("enhanced-imaging-interface-clan", "HD", 5) }], techBase: "clan" });
    const without = bv({ ...record, mounts: record.mounts.slice(0, 1) });
    const withEi = bv(record);
    expect(withEi.defensive.subtotal - without.defensive.subtotal).toBe(-25);
    expect((withEi.offensive.baseWeaponRating ?? 0) - (without.offensive.baseWeaponRating ?? 0)).toBeCloseTo(249 * 0.05, 6);
    expect(withEi.skillMultiplier).toBe(skill(4, 4));
  });
  it("makes the weapons +25 percent for enhanced imaging with a targeting computer: the computer's 20 and the cockpit's 5", () => {
    const record = base({ techBase: "clan", mounts: [at("er-large-laser-clan", "RA"), at("targeting-computer-clan", "LT"), at("enhanced-imaging-interface-clan", "HD", 5)] });
    const result = bv(record);
    expect(result.offensive.targetingComputer).toBeCloseTo(249 * 0.2, 6);
    expect((result.offensive.baseWeaponRating ?? 0)).toBeCloseTo(249 + 249 * 0.2 + 249 * 0.05, 6);
  });
  it("adds 25 for a command console and 30 for a heavy-duty gyro", () => {
    const plain = bv(base());
    expect(bv(base({ mounts: [at("cockpit-command-console-is", "HD", 5)] })).defensive.subtotal - plain.defensive.subtotal).toBe(25);
    expect(bv(withChassis({ gyro: "heavy-duty" })).defensive.subtotal - plain.defensive.subtotal).toBe(30);
  });
});

describe("movement, signature and heat (pp. 91-92)", () => {
  it("lets the supercharger raise the Defensive Movement Factor's top speed and add 1 to the Speed Factor total, as MASC does", () => {
    const plain = bv(base());
    const charged = bv(base({ mounts: [at("supercharger-is", "CT", 8)] }));
    expect(plain.offensive.speedMP).toBe(6);
    expect(charged.offensive.speedMP).toBe(7);
    // Walking 4, doubled to 8 hexes: Target Movement Modifier +3 (7-9 hexes) against +2 for running 6.
    expect([plain.defensive.targetModifier, charged.defensive.targetModifier]).toEqual([2, 3]);
  });
  it("adds 0.5 to the Defensive Movement Factor for the null-signature system and its 10 heat to the maximum potential heat", () => {
    const plain = bv(base());
    const hidden = bv(base({ mounts: [at("null-signature-system-is", "CT", 8)] }));
    expect(hidden.defensive.factor - plain.defensive.factor).toBeCloseTo(0.5, 9);
    expect(hidden.offensive.totalWeaponHeat - plain.offensive.totalWeaponHeat).toBe(10);
  });
  it("adds 1 to the heat sink capacity for each coolant pod", () => {
    const capacity = (r: MechRecord) => bv(r).offensive.heatSinkCapacity ?? 0;
    expect(capacity(base({ mounts: [at("coolant-pod-is", "LT"), at("coolant-pod-is", "RT")] })) - capacity(base())).toBe(2);
  });
  it("takes 5, not 20, a ton off for explosive ammunition in a location with CASE II", () => {
    const ammo = (location: LocationCode) => ({ ...at("ammo-ac-10-is", location), id: "ammo" });
    const exposed = bv(base({ mounts: [ammo("LA")] })).defensive.explosiveAmmo;
    const protectedBy = bv(base({ mounts: [ammo("LA"), at("case-ii-is", "LA", 5)] })).defensive.explosiveAmmo;
    expect([exposed, protectedBy]).toEqual([20, 5]);
  });
});

describe("targeting (p. 91)", () => {
  it("adds 10 percent to the weapons for a variable-range targeting system", () => {
    const plain = bv(base({ mounts: [at("large-laser-is", "RA")] }));
    const tuned = bv(base({ mounts: [at("large-laser-is", "RA"), at("variable-range-targeting-is", "HD", 5)] }));
    expect((tuned.offensive.baseWeaponRating ?? 0) - (plain.offensive.baseWeaponRating ?? 0)).toBeCloseTo(124 * 0.1, 6);
  });
  it("counts rear weapons at full value, in the weapons and in the heat, with Multi-Trac II", () => {
    const rear = { ...at("large-laser-is", "CT"), rear: true as const };
    const front = at("large-laser-is", "RA");
    const plain = bv(base({ mounts: [front, rear] }));
    const tracked = bv(base({ mounts: [front, rear, at("multi-trac-ii-is", "HD", 5)] }));
    expect([(plain.offensive.baseWeaponRating ?? 0), (tracked.offensive.baseWeaponRating ?? 0)]).toEqual([186, 248]); // 124 + half of 124, then 124 + 124
    expect(tracked.offensive.totalWeaponHeat - plain.offensive.totalWeaponHeat).toBe(8);
  });
});

describe("what Maximum Tech gives no rule for", () => {
  it("counts 0 and says p. 90 gives it none: the long-range targeting system has no rule (the coolant pod has one, p. 92, and is counted in the heat figure)", () => {
    const result = bv(base({ mounts: [at("long-range-targeting-is", "HD", 5)] }));
    expect(result.zeroByRule.some((z) => /no significant effect/.test(z.why) && /p\. 90/.test(z.why))).toBe(true);
    expect(result.unvalued).toEqual([]);
  });
});

describe("what a unit leaves to its side (pp. 91-93)", () => {
  const note = (record: MechRecord) => bv(record).zeroByRule.map((z) => z.why).filter((why) => /200/.test(why));
  it("says beside the satellite uplink that its side adds 200 with the page, and adds none to the unit's figure", () => {
    const plain = bv(base());
    const result = bv(base({ mounts: [at("enhanced-satellite-uplink-is", "HD", 5)] }));
    expect(note(base({ mounts: [at("enhanced-satellite-uplink-is", "HD", 5)] }))).toEqual(["no BV of its own; its side adds 200, once for the side, not in this figure (Maximum Tech, Revised p. 91)"]);
    expect(result.total).toBe(plain.total);
    expect(result.additions).toEqual(plain.additions);
    expect(result.unvalued).toEqual([]);
  });
  it("says beside the command console that its side adds 200 too, with the page, on top of the 25 its own figure takes", () => {
    const record = base({ mounts: [at("cockpit-command-console-is", "HD", 5)] });
    expect(note(record)).toEqual(["its side adds 200, not in this figure, and an uplink's does not stack with it on a mobile HQ (Maximum Tech, Revised p. 91); its own 25 is in the defensive figure"]);
  });
});

describe("the heat of a defensive system (Master Rules, Revised pp. 152-153; Maximum Tech pp. 90, 99)", () => {
  // The Grim Reaper GRM-R-PR29 as Technical Readout: 3055 Upgrade (FanPro 35006) p. 45 prints it, read against the page image: 55 t, 275 XL, 10 double heat sinks, ferro-fibrous armor, LRM 20 and 2 t of ammunition (RT),
  // SRM 6 (LA) and 1 t (LT), ER large laser (RA), medium pulse laser (LA), an anti-missile system (CT) and 1 t (RT), CASE (LT). Armor: head 9, center torso 26 and 10, side torsos 18 and 8, arms 18, legs 26.
  const grim = (): MechRecord =>
    base({
      tons: 55,
      chassis: { engine: { type: "xl", rating: 275 }, gyro: "standard", cockpit: "standard", structure: "standard", armorType: "ferro-fibrous", myomer: "standard", heatSinks: { type: "double", count: 10 } },
      armor: { HD: { front: 9 }, CT: { front: 26, rear: 10 }, LT: { front: 18, rear: 8 }, RT: { front: 18, rear: 8 }, LA: { front: 18 }, RA: { front: 18 }, LL: { front: 26 }, RL: { front: 26 } },
      mounts: [
        at("lrm-20-is", "RT", 0), at("ammo-lrm-20-is", "RT", 5), at("ammo-lrm-20-is", "RT", 6), at("srm-6-is", "LA", 4), at("ammo-srm-6-is", "LT", 0),
        at("er-large-laser-is", "RA", 4), at("ams-is", "CT", 8), at("ammo-ams-is", "RT", 7), at("medium-pulse-laser-is", "LA", 6), at("case-is", "LT", 1),
      ],
    });
  it("leaves the anti-missile system's heat out of the weapons fired: the page's heat is the weapons' (our reading of p. 153, where p. 152 puts the system with the defensive equipment), and the printed 1,133 comes out", () => {
    const result = bv(grim());
    // The weapons' heat is 6 + 4 + 12 + 4 = 26 with 2 for running: 28 against the 20 of ten double sinks, 8 x 5 = 40 off the defensive rating.
    expect(result.offensive.totalWeaponHeat).toBe(26);
    expect(result.defensive.heatSubtraction).toBe(40);
    // Defensive: armor 185 x 2 = 370, structure 91 x 0.75 = 68.25, tonnage 55, the system 32 and its ammunition 11: 536.25, less 80 for the 4 t of ammunition (an extralight engine's slots take it anywhere) and 40 for heat = 416.25, x 1.3.
    expect(result.defensive.rating).toBeCloseTo(541.125, 6);
    expect(result.total).toBe(1133);
  });
  it("leaves a laser anti-missile system's heat out the same way, whatever its 2D6 prints", () => {
    const without = bv(base({ mounts: [at("er-large-laser-is", "RA", 4)] }));
    const withLaserAms = bv(base({ mounts: [at("er-large-laser-is", "RA", 4), at("laser-anti-missile-system-is", "CT", 8)] }));
    expect(withLaserAms.offensive.totalWeaponHeat).toBe(without.offensive.totalWeaponHeat);
  });
});
