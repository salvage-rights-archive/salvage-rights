// Battle Value 1 of a ProtoMech: Master Rules, Revised, "Calculating ProtoMech BV" (printed pp. 155-156) over the conventional vehicle method (p. 154), the speed and defensive tables of p. 153, the Clan
// weapon and equipment table of pp. 157-158, the ProtoMech Missile Weapons BV table (p. 155) and the skill multipliers (p. 158). Master Rules, Revised prints no worked ProtoMech. Technical Readout: 3060
// (FanPro 10987) does: its ProtoMech chapter (p. 195) says the method is the Master Rules vehicle method with the changes of pp. 155-156, and each of its eight designs (pp. 196-203, built in
// master-rules-designs.ts) prints its Battle Value. All eight are worked here by hand, every step in a comment, and the method reaches every printed figure. Maximum Tech, Revised (FanPro 35013) p. 99
// ("ProtoMech Table") prints other figures for five of them (Siren 53, Satyr 102, Centaur 138, Hydra 140, Minotaur 368). No reading of the method gives them: rounding each rating before adding them
// fits the Minotaur and misses the Gorgon, leaving the ammunition out fits the Centaur and misses the Hydra, and dropping the jump from the movement modifier changes none. So the Readout governs here.
import { beforeAll, describe, expect, it } from "vitest";
import { PROTO_DEFENSIVE } from "../../data/bv1";
import { bvLabel } from "../../data/editions";
import { protoBookUi } from "../../ui/protomech/book";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { protoBattleValue1 } from "./bv1";
import { protoBattleValueFor } from "./battle-value";
import { protoBattleValue } from "./rating";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";
import { MASTER_RULES as MR, PUBLISHED, published } from "./master-rules-designs";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MR): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });
const roc = (): ProtoRecord => published("Roc");

describe("the hand-worked ProtoMechs, each against the Battle Value its Technical Readout: 3060 (FanPro 10987) page prints", () => {
  it("works Harpy out at 28.437, 28 (p. 196)", () => {
    // Armor 11; structure 1 + 2 + 1 + 1 + 2 = 7, half 3.5; tonnage 2: 16.5. Running 5 is +2; jumping 3 is +1, +1 for the jump = +2. Factor 1.2 + 0.1 = 1.3. Defensive 16.5 x 1.3 = 21.45.
    // Machine Gun 5; 20 shots x 5 kg = 100 kg of ammunition: 100 / 1,000 x 1 (ammunition BV a ton) = 0.1. Base 5.1; Speed Factor of 5 + 3 = 8: 1.37. Offensive 5.1 x 1.37 = 6.987. 21.45 + 6.987 = 28.437.
    const bv = protoBattleValue1(published("Harpy"), catalog);
    expect([bv.defensive.rating, bv.offensive.weapons, bv.offensive.rating, bv.total]).toEqual([21.45, 5.1, 6.987, 28]);
  });
  it("works Siren out at 51.73, 52 (p. 197): the +4 band for 15 hexes, and ammunition in two bins", () => {
    // Armor 12; structure 1 + 3 + 1 + 1 + 2 = 8, half 4; tonnage 3: 19. Running 15 hexes is 10 or more: Target Movement Modifier +4 (p. 33); no jump. Factor 1.4 + 0.1 = 1.5. Defensive 19 x 1.5 = 28.5.
    // Two Light Machine Guns 5 + 5; two bins of 10 shots x 5 kg = 50 kg each, 100 kg in all: 100 / 1,000 x 1 = 0.1. Base 10.1; Speed Factor of 15: 2.30. Offensive 10.1 x 2.30 = 23.23. 28.5 + 23.23 = 51.73.
    const bv = protoBattleValue1(published("Siren"), catalog);
    expect([bv.defensive.armor, bv.defensive.structure, bv.defensive.subtotal, bv.defensive.targetModifier, bv.defensive.factor, bv.defensive.rating]).toEqual([12, 4, 19, 4, 1.5, 28.5]);
    expect([bv.offensive.weapons, bv.offensive.speed, bv.offensive.speedFactor, bv.offensive.rating, bv.total]).toEqual([10.1, 15, 2.3, 23.23, 52]);
  });
  it("works Satyr out at 98.38, 98 (p. 198): the Light Active Probe is offensive equipment", () => {
    // Armor 12; structure 1 + 4 + 1 + 1 + 3 = 10, half 5; tonnage 4: 21. Running 11 is +4: 1.5. Defensive 21 x 1.5 = 31.5.
    // ER Small Laser 31 + Light Active Probe 7 (p. 158, a plain item of the offensive rating): 38; no ammunition. Speed Factor of 11: 1.76. Offensive 38 x 1.76 = 66.88. 31.5 + 66.88 = 98.38.
    const bv = protoBattleValue1(published("Satyr"), catalog);
    expect([bv.defensive.subtotal, bv.defensive.equipment, bv.defensive.rating]).toEqual([21, 0, 31.5]);
    expect([bv.offensive.weapons, bv.offensive.speedFactor, bv.offensive.rating, bv.total]).toEqual([38, 1.76, 66.88, 98]);
  });
  it("works Centaur out at 140.3, 140 (p. 199): launchers by the tube, and their ammunition by the kilogram", () => {
    // Armor 20; structure 1 + 5 + 1 + 1 + 1 + 3 = 12, half 6; tonnage 5: 31. Running 9 is +3: 1.3 + 0.1 = 1.4. Defensive 31 x 1.4 = 43.4.
    // ER Micro Laser 7; SRM 2 tubes 21 (the Clan table, p. 157: the ProtoMech table has no SRM 2) with 10 volleys x 2 missiles x 10 kg = 200 kg at 3 a ton = 0.6; LRM 3 tubes 35 with 8 volleys x 3 missiles
    // x 25 / 3 kg = 200 kg at 5 a ton = 1.0 (the book's own example prints 1.2 for it, a slip for 1.0). Base 7 + 21 + 35 + 0.6 + 1.0 = 64.6. Speed Factor of 9: 1.50. Offensive 64.6 x 1.5 = 96.9. 43.4 + 96.9 = 140.3.
    const bv = protoBattleValue1(published("Centaur"), catalog);
    expect([bv.defensive.rating, bv.offensive.weapons]).toEqual([43.4, 64.6]);
    expect(bv.lines.map((l) => [l.bv, Math.round(l.ammoBv * 1000) / 1000])).toEqual([[7, 0], [21, 0.6], [35, 1]]);
    expect([bv.offensive.speedFactor, bv.offensive.rating, bv.total]).toEqual([1.5, 96.9, 140]);
  });
  it("works Hydra out at 138.758, 139 (p. 200): a Streak SRM 3 at its own row, ammunition at 10 kg a missile", () => {
    // Armor 29; structure 2 + 6 + 1 + 2 + 2 + 4 = 17, half 8.5; tonnage 6: 43.5. Running 6 is +2: 1.2 + 0.1 = 1.3. Defensive 43.5 x 1.3 = 56.55.
    // Micro Pulse Laser 12; Streak SRM 3 59 (p. 155) with 10 volleys x 3 missiles x 10 kg = 300 kg at 8 a ton = 2.4. Base 12 + 59 + 2.4 = 73.4. Speed Factor of 6: 1.12. Offensive 73.4 x 1.12 = 82.208. 56.55 + 82.208 = 138.758.
    const bv = protoBattleValue1(published("Hydra"), catalog);
    expect([bv.defensive.rating, bv.offensive.weapons, bv.offensive.speedFactor, bv.offensive.rating, bv.total]).toEqual([56.55, 73.4, 1.12, 82.208, 139]);
  });
  it("works Roc out at 283.96, 284 (p. 201)", () => {
    // Armor 31 (3 + 10 + 4 + 4 + 7 + 3); structure 2 + 7 + 2 + 2 + 4 + 1 = 18 points, half 9; tonnage 7; no defensive equipment: 31 + 9 + 7 = 47. Running 8 hexes is Target Movement
    // Modifier +3 (7 to 9 hexes, p. 33); jumping 5 hexes is +2 and a jump adds 1 = +3. Highest +3, Defensive Movement Factor 1.3, +0.1 for a ProtoMech = 1.4. Defensive Battle Rating 47 x 1.4 = 65.8.
    // ER Medium Laser 108 (Clan table); no ammunition. Speed Factor of Running 8 + Jumping 5 = 13: 2.02. Offensive 108 x 2.02 = 218.16. 65.8 + 218.16 = 283.96, which rounds to 284.
    const bv = protoBattleValue1(roc(), catalog);
    expect([bv.defensive.armor, bv.defensive.structure, bv.defensive.subtotal, bv.defensive.targetModifier, bv.defensive.factor]).toEqual([31, 9, 47, 3, 1.4]);
    expect([bv.defensive.rating, bv.offensive.speed, bv.offensive.speedFactor, bv.offensive.rating]).toEqual([65.8, 13, 2.02, 218.16]);
    expect(bv.total).toBe(284);
  });
  it("works Gorgon out at 213.2, 213 (p. 202)", () => {
    // Armor 34 (4 + 12 + 4 + 4 + 7 + 3); structure 2 + 8 + 2 + 2 + 5 + 1 = 20, half 10; tonnage 8: 52. Running 6 is +2, no jump: 1.2 + 0.1 = 1.3. Defensive 52 x 1.3 = 67.6.
    // ER Micro Laser 7. LRM 10 tubes 109, its ammunition 14 a ton (the Clan table, p. 157, since the ProtoMech table has no LRM 10): 12 volleys x 10 missiles x 25 / 3 = 1,000 kg: 1 x 14 = 14.
    // Base 7 + 109 + 14 = 130; Speed Factor of 6: 1.12. Offensive 130 x 1.12 = 145.6. 67.6 + 145.6 = 213.2.
    const bv = protoBattleValue1(published("Gorgon"), catalog);
    expect([bv.defensive.rating, bv.offensive.weapons, bv.offensive.rating, bv.total]).toEqual([67.6, 130, 145.6, 213]);
  });
  it("works Minotaur out at 367.42, 367 (p. 203)", () => {
    // Armor 36; structure 2 + 9 + 2 + 2 + 5 = 20, half 10; tonnage 9: 55. Running 5 is +2; jumping 3 is +1, +1 = +2: 1.3. Defensive 55 x 1.3 = 71.5.
    // Two ER Medium Lasers 216; Speed Factor of 5 + 3 = 8: 1.37. Offensive 216 x 1.37 = 295.92. 71.5 + 295.92 = 367.42, which rounds to 367 (p. 154 keeps the fractions to the end).
    const bv = protoBattleValue1(published("Minotaur"), catalog);
    expect([bv.defensive.rating, bv.offensive.rating, bv.total]).toEqual([71.5, 295.92, 367]);
  });
  it("gives all eight of the printed figures, each on its own page", () => {
    expect(PUBLISHED.map((p) => [p.name, p.page, protoBattleValue1(p.build(), catalog).total])).toEqual(PUBLISHED.map((p) => [p.name, p.page, p.bv]));
    expect(PUBLISHED.map((p) => p.bv)).toEqual([28, 52, 98, 140, 139, 284, 213, 367]);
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

describe("the Artemis IV in a ProtoMech's Battle Value (pp. 157-158, note B)", () => {
  const torso = (artemis: boolean, tubes = 5) =>
    make({ tons: 9, walk: 3, mounts: [mount("l", "lrm-5-clan", "t", { tubes, shots: 4 }), ...(artemis ? [mount("a", "artemis-iv-clan", "t", { name: "Artemis IV" })] : [])] });
  it("adds 20 percent to the launcher it serves and nothing to its ammunition, and has no Battle Value of its own", () => {
    // LRM 5 (a standard size, the Clan table, p. 157): 55, and with Artemis IV 55 x 1.2 = 66. Its ammunition is 4 volleys x 5 missiles x 25 / 3 = 166.67, 167 kg at 7 a ton = 1.169, the same with or without.
    const plain = protoBattleValue1(torso(false), catalog);
    const served = protoBattleValue1(torso(true), catalog);
    expect([plain.lines[0]?.bv, served.lines[0]?.bv]).toEqual([55, 66]);
    expect(served.lines[0]?.ammoBv).toBe(plain.lines[0]?.ammoBv);
    expect(served.unvalued).toEqual([]);
    expect(served.noBv?.some((line) => line.startsWith("Artemis IV"))).toBe(true);
    // The weapons total rises by the 11 the bonus adds (66 - 55), before the Speed Factor.
    expect(served.offensive.weapons - plain.offensive.weapons).toBeCloseTo(11, 6);
  });
  it("is left out, and says so, when it serves no launcher: alone, or on a launcher the tables give no standard size", () => {
    const alone = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("a", "artemis-iv-clan", "t")] }), catalog);
    expect(alone.unvalued.map((u) => u.name)).toEqual(["a"]);
    const odd = protoBattleValue1(torso(true, 7), catalog);
    expect([odd.lines[0]?.bv, odd.unvalued.map((u) => u.name)]).toEqual([92, ["Artemis IV"]]); // LRM 7 is 92 in the ProtoMech table, p. 155, with no bonus
  });
});


describe("the steps the screen lists", () => {
  it("run in the order of the method, with the defensive subtotal before the factor and the rounding before the skill, so each can be checked against the book", () => {
    const bv = protoBattleValue1(roc(), catalog);
    expect(bv.steps?.map((s) => s.label)).toEqual([
      "Armor factor",
      "Half the structure points",
      "Tonnage",
      "Defensive equipment",
      "Defensive subtotal",
      "Defensive movement factor",
      "Defensive Battle Rating",
      "Weapons, ammunition and equipment",
      "Speed factor",
      "Offensive Battle Rating",
      "Defensive + Offensive, rounded",
      "Skill multiplier",
      "BV1 for this pilot",
    ]);
    const step = (label: string) => bv.steps?.find((s) => s.label === label);
    // Roc: 31 + 9 + 7 + 0 = 47; 65.8 + 218.16 = 283.96, rounded 284 (p. 154 rounds here and nowhere before).
    expect(step("Defensive subtotal")).toMatchObject({ value: 47, note: "31 + 9 + 7 + 0" });
    expect(step("Defensive + Offensive, rounded")).toMatchObject({ value: 284, note: "65.8 + 218.16 = 283.96" });
    expect(step("Skill multiplier")).toMatchObject({ value: 1, note: "Gunnery 4, column 5: a ProtoMech pilot has no Piloting Skill" });
    expect(step("BV1 for this pilot")).toMatchObject({ value: 284 });
    // Gunnery 3 is 1.2: the rounded 284 x 1.2 = 340.8, 341.
    const better = protoBattleValue1(roc(), catalog, { gunnery: 3, piloting: 5 });
    expect([better.steps?.find((s) => s.label === "Skill multiplier")?.value, better.steps?.find((s) => s.label === "BV1 for this pilot")?.value]).toEqual([1.2, 341]);
  });
  it("says of a TAG that, with Arrow IV and homing missiles in its group, it adds to the final Battle Value (note A), not that a ProtoMech cannot carry them", () => {
    const bv = protoBattleValue1(make({ tons: 9, walk: 3, mounts: [mount("t", "tag-clan", "t")] }), catalog);
    expect(bv.noBv).toEqual(["t (no BV of its own; with Arrow IV and homing missiles it adds 200 to the final BV, p. 157)"]);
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

describe("the pages the ProtoMech Battle Value is worked on", () => {
  it("are data of the Battle Value tables: the vehicle method (p. 154) up to the ProtoMech changes (p. 156), and the screens build their range from them", () => {
    expect([PROTO_DEFENSIVE.vehiclePage, PROTO_DEFENSIVE.page]).toEqual([154, 156]);
    expect(protoBookUi(MR)?.bvPages).toBe("pp. 154-156");
    expect(protoBookUi("total-warfare")).toBeUndefined();
  });
});
