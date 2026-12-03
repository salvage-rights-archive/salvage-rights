// Battle Value 1 of a ProtoMech: Master Rules, Revised, "Calculating ProtoMech BV" (printed pp. 155-156) over the conventional vehicle method (p. 154), the speed and defensive tables of p. 153, the Clan
// weapon and equipment table of pp. 157-158, the ProtoMech Missile Weapons BV table (p. 155) and the skill multipliers (p. 158). The book prints no worked ProtoMech, so three are worked here by hand, and
// they are the ProtoMechs Maximum Tech, Revised prints a Battle Value for (p. 99, "ProtoMech Table"); the Mordel set holds a record of their builds (never their BV2). Every step is in a comment.
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel } from "../../data/editions";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { protoBattleValue1 } from "./bv1";
import { protoBattleValueFor } from "./battle-value";
import { protoBattleValue } from "./rating";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MR): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });

/** Roc (7 t; Maximum Tech, Revised prints 284). Armor 31 (3 + 10 + 4 + 4 + 7 + 3); structure 2 + 7 + 2 + 2 + 4 + 1 = 18 points, half 9; tonnage 7; no defensive equipment: 31 + 9 + 7 = 47. Running 8 hexes is Target Movement
 *  Modifier +3 (7 to 9 hexes, p. 33); jumping 5 hexes is +2 and a jump adds 1 = +3. Highest +3, Defensive Movement Factor 1.3, +0.1 for a ProtoMech = 1.4. Defensive Battle Rating 47 x 1.4 = 65.8.
 *  ER Medium Laser 108 (Clan table); no ammunition. Speed Factor of Running 8 + Jumping 5 = 13: 2.02. Offensive 108 x 2.02 = 218.16. 65.8 + 218.16 = 283.96, which rounds to 284. */
const roc = (): ProtoRecord => make({ tons: 7, walk: 5, jump: 5, heatSinks: 5, mainGun: true, armor: { hd: 3, t: 10, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("l", "er-medium-laser-clan", "mg")] });
/** Harpy (2 t; 28). Armor 11; structure 1 + 2 + 1 + 1 + 2 = 7, half 3.5; tonnage 2: 16.5. Running 5 is +2; jumping 3 is +1, +1 for the jump = +2. Factor 1.2 + 0.1 = 1.3. Defensive 16.5 x 1.3 = 21.45.
 *  Machine Gun 5; 20 shots x 5 kg = 100 kg of ammunition: 100 / 1,000 x 1 (ammunition BV a ton) = 0.1. Base 5.1; Speed Factor of 5 + 3 = 8: 1.37. Offensive 5.1 x 1.37 = 6.987. 21.45 + 6.987 = 28.437, 28. */
const harpy = (): ProtoRecord => make({ tons: 2, walk: 3, jump: 3, armor: { hd: 2, t: 4, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("g", "machine-gun-clan", "t", { shots: 20 })] });
/** Gorgon (8 t; 213). Armor 34 (4 + 12 + 4 + 4 + 7 + 3); structure 2 + 8 + 2 + 2 + 5 + 1 = 20, half 10; tonnage 8: 52. Running 6 is +2, no jump: 1.2 + 0.1 = 1.3. Defensive 52 x 1.3 = 67.6.
 *  ER Micro Laser 7. LRM 10 tubes 109, its ammunition 14 a ton (the Clan table, p. 157, since the ProtoMech table has no LRM 10): 12 volleys x 10 missiles x 25 / 3 = 1,000 kg: 1 x 14 = 14.
 *  Base 7 + 109 + 14 = 130; Speed Factor of 6: 1.12. Offensive 130 x 1.12 = 145.6. 67.6 + 145.6 = 213.2, 213. */
const gorgon = (): ProtoRecord =>
  make({ tons: 8, walk: 4, heatSinks: 1, mainGun: true, armor: { hd: 4, t: 12, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("e", "er-micro-laser-clan", "t"), mount("m", "lrm-5-clan", "mg", { tubes: 10, shots: 12 })] });
/** Minotaur (9 t; Maximum Tech, Revised prints 368). Armor 36; structure 2 + 9 + 2 + 2 + 5 = 20, half 10; tonnage 9: 55. Running 5 is +2; jumping 3 is +1, +1 = +2: 1.3. Defensive 55 x 1.3 = 71.5.
 *  Two ER Medium Lasers 216; Speed Factor of 5 + 3 = 8: 1.37. Offensive 216 x 1.37 = 295.92. 71.5 + 295.92 = 367.42, which rounds to 367. The book's method gives 367, not the 368 Maximum Tech prints (the
 *  same build prices to the C-bill; 368 is what rounding each rating alone would give, 72 + 296, but p. 154 keeps the fractions to the end). */
const minotaur = (): ProtoRecord =>
  make({ tons: 9, walk: 3, jump: 3, heatSinks: 10, armor: { hd: 5, t: 15, la: 3, ra: 3, lg: 10, mg: 0 }, mounts: [mount("a", "er-medium-laser-clan", "t"), mount("b", "er-medium-laser-clan", "t")] });

describe("the hand-worked ProtoMechs", () => {
  it("works Roc out at 283.96, which rounds to the 284 Maximum Tech, Revised prints", () => {
    const bv = protoBattleValue1(roc(), catalog);
    expect([bv.defensive.armor, bv.defensive.structure, bv.defensive.subtotal, bv.defensive.targetModifier, bv.defensive.factor]).toEqual([31, 9, 47, 3, 1.4]);
    expect([bv.defensive.rating, bv.offensive.speed, bv.offensive.speedFactor, bv.offensive.rating]).toEqual([65.8, 13, 2.02, 218.16]);
    expect(bv.total).toBe(284);
  });
  it("works Harpy out at 28.437 and Gorgon at 213.2, the 28 and 213 Maximum Tech, Revised prints", () => {
    const harp = protoBattleValue1(harpy(), catalog);
    expect([harp.defensive.rating, harp.offensive.weapons, harp.offensive.rating, harp.total]).toEqual([21.45, 5.1, 6.987, 28]);
    const gor = protoBattleValue1(gorgon(), catalog);
    expect([gor.defensive.rating, gor.offensive.weapons, gor.offensive.rating, gor.total]).toEqual([67.6, 130, 145.6, 213]);
  });
  it("works the Minotaur out at 367.42, 367: Maximum Tech, Revised prints 368 for it, which the book's method does not reach", () => {
    const bv = protoBattleValue1(minotaur(), catalog);
    expect([bv.defensive.rating, bv.offensive.rating, bv.total]).toEqual([71.5, 295.92, 367]);
  });
});

describe("the ProtoMech rules of p. 155-156", () => {
  it("adds the tonnage to the Defensive Battle Rating, has no Vehicle Type Modifier, counts the armor once and half the structure", () => {
    // 4 t, nothing mounted, walk 3 (run 5, +2): armor 10; structure 1 + 4 + 1 + 1 + 3 = 10, half 5; tonnage 4 = 19; x 1.3 = 24.7.
    const bv = protoBattleValue1(make({ tons: 4, walk: 3, armor: { hd: 4, t: 6, la: 0, ra: 0, lg: 0, mg: 0 } }), catalog);
    expect([bv.defensive.armor, bv.defensive.structure, bv.defensive.subtotal, bv.defensive.rating]).toEqual([10, 5, 19, 24.7]);
    expect(bv.total).toBe(25);
  });
  it("takes the Battle Value of a launcher by its tubes from the ProtoMech table, and a standard size from the Clan table", () => {
    const of = (id: string, tubes: number, shots = 0) => protoBattleValue1(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", id, "mg", { tubes, shots })] }), catalog).lines[0];
    // The odd steps of the table, as printed: LRM 7 is 92 and LRM 8 is 93; SRM 5 is 58; Streak SRM 3 is 59 and Streak SRM 5 is 99.
    expect([of("lrm-5-clan", 7)?.bv, of("lrm-5-clan", 8)?.bv, of("srm-2-clan", 5)?.bv, of("streak-srm-2-clan", 3)?.bv, of("streak-srm-2-clan", 5)?.bv]).toEqual([92, 93, 58, 59, 99]);
    // A standard size is not in the ProtoMech table: the Clan table prints LRM 10 109, SRM 2 21, Streak SRM 6 119.
    expect([of("lrm-5-clan", 10)?.bv, of("srm-2-clan", 2)?.bv, of("streak-srm-2-clan", 6)?.bv]).toEqual([109, 21, 119]);
    // Ammunition: the Centaur's 8 shots of LRM-3 weigh 200 kg, 200 / 1,000 = 0.2, and LRM 3 ammunition is 5 a ton: 0.2 x 5 = 1 (the book prints 1.2, a slip for 1.0).
    expect(of("lrm-5-clan", 3, 8)?.ammoBv).toBe(1);
  });
  it("keeps the fraction of ammunition by the kilogram, and does not cap it at the weapon's own Battle Value", () => {
    // A Machine Gun: 5 kg a shot at 1 a ton, so 60 shots = 300 kg = 0.3 (the weapon is 5, so the cap a current Battle Value keeps would not bite either; the fraction is kept).
    const bv = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("g", "machine-gun-clan", "t", { shots: 60 })] }), catalog);
    expect(bv.lines[0]?.ammoBv).toBeCloseTo(0.3, 6);
    expect(bv.offensive.weapons).toBeCloseTo(5.3, 6);
  });
  it("counts a weapon that fires to the rear at half, and swaps the arcs when the rear is worth more", () => {
    // Two ER Medium Lasers (108 each): one rear = 54 + 108 = 162. Both rear: the rear is worth more than the front, so the rear counts as the front: 216.
    const one = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("a", "er-medium-laser-clan", "t"), mount("b", "er-medium-laser-clan", "t", { rear: true })] }), catalog);
    const both = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("a", "er-medium-laser-clan", "t", { rear: true }), mount("b", "er-medium-laser-clan", "t", { rear: true })] }), catalog);
    expect([one.offensive.weapons, both.offensive.weapons]).toEqual([162, 216]);
  });
  it("counts an anti-missile system with its ammunition, which is not capped, as defensive equipment", () => {
    // AMS 63 + 2 shots x 40 kg = 80 kg at 21 a ton = 1.68: 64.68. A 4 t ProtoMech has 10 structure points, half 5, and tonnage 4: 5 + 4 + 64.68 = 73.68.
    const bv = protoBattleValue1(make({ tons: 4, walk: 3, mounts: [mount("s", "ams-clan", "t", { shots: 2 })] }), catalog);
    expect(bv.defensive.equipment).toBeCloseTo(64.68, 6);
    expect(bv.defensive.subtotal).toBeCloseTo(73.68, 6);
    expect(bv.offensive.weapons).toBe(0);
  });
  it("leaves out what the tables print no figure for, and says so", () => {
    const bv = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("x", "no-such-row", "t"), mount("t", "tag-clan", "t")] }), catalog);
    expect(bv.unvalued.map((u) => u.name)).toEqual(["x"]);
    expect(bv.noBv?.length).toBe(1); // a TAG has no BV of its own (p. 158 note A)
  });
  it("reads a very fast ProtoMech at the top of the Defensive Movement Factors, +5", () => {
    // Walk 15 on 2 t: run 23 is +4 (10 or more hexes); jump 15 is +4 and +1 for the jump = +5. Factor 1.5 + 0.1 = 1.6.
    const bv = protoBattleValue1(make({ tons: 2, walk: 15, jump: 15 }), catalog);
    expect([bv.defensive.targetModifier, bv.defensive.factor]).toEqual([5, 1.6]);
  });
});

describe("the skill multiplier", () => {
  it("uses the table's 5 column whatever the Piloting skill, because a ProtoMech pilot has none (p. 158)", () => {
    // Roc base 284. Gunnery 3: 1.20 -> 340.8 -> 341; Gunnery 5: 0.90 -> 255.6 -> 256; Gunnery 4 with any Piloting: 1.00.
    expect([3, 4, 5].map((gunnery) => protoBattleValue1(roc(), catalog, { gunnery, piloting: 2 }).total)).toEqual([341, 284, 256]);
    expect(protoBattleValue1(roc(), catalog, { gunnery: 4, piloting: 5 }).total).toBe(284);
  });
});

describe("BV1 is its own number", () => {
  it("is the figure the edition shows, and the current editions keep BV2", () => {
    expect(bvLabel(MR, "protomech")).toBe("BV1");
    expect(protoBattleValueFor(roc(), catalog).total).toBe(284);
    const current = { ...roc(), editionId: "total-warfare" };
    expect(bvLabel("total-warfare", "protomech")).toBe("BV2");
    expect(protoBattleValueFor(current, catalog).total).toBe(protoBattleValue(current, catalog).total);
    expect(protoBattleValueFor(current, catalog).total).not.toBe(284);
  });
});
