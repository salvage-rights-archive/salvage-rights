// The printed C-bill costs of four 3025 'Mechs against our figure under Master Rules, Revised (plan 9, task 10; the cost buys the ammunition carried, Maximum Tech, Revised audit B 4.1).
// Maximum Tech's BattleMech table (p. 99 ff.) prints each cost; the builds are the 3025 record sheets' (WizKids 2002 print of BT 8603, read against the page images): weapons, ammunition, heat sinks, armor points by
// location, jump jets and the actuators each arm's critical table lists. The four 'Mechs: Vulcan VL-2T (sheet p. 34), Awesome AWS-8Q (p. 9), Marauder MAD-3R (p. 90) and Atlas AS7-D (p. 10).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord, Mount } from "./mech";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 'Mech from its sheet: the engine rating, single heat sinks, armor by location, the arms' actuators and the items (each one a ton of ammunition for a bin). Locations are where the sheet puts them; cost reads none. */
const build = (spec: { tons: number; rating: number; sinks: number; jets?: number; armor: MechRecord["armor"]; arms: MechRecord["arms"]; items: [id: string, location: Mount["location"]][] }): MechRecord => {
  const base = bipedRecord({ editionId: MR, year: null, rulesLevel: "standard", tons: spec.tons, armor: spec.armor, arms: spec.arms });
  const jets = Array.from({ length: spec.jets ?? 0 }, (_, i) => mount(`jj${String(i)}`, "jump-jet-is", "LL", i));
  const items = spec.items.map(([id, location], i) => mount(`m${String(i)}`, id, location, i));
  return { ...base, chassis: { ...base.chassis, engine: { type: "standard", rating: spec.rating }, heatSinks: { type: "single", count: spec.sinks } }, mounts: [...jets, ...items] };
};
const noHand = { lowerArm: true, hand: false };
const full = { lowerArm: true, hand: true };
const cost = (record: MechRecord) => unitCost(record, catalog).total;

describe("the published costs of 3025 'Mechs, Maximum Tech's table against ours", () => {
  it("Vulcan VL-2T: 3,462,900", () => {
    // 40 t, engine 240, 6 jump jets, 10 sinks, 80 armor points (head 8, CT 10/6, side torsos 8/4, arms 6, legs 10); AC/2 and a ton of ammunition, medium laser, flamer, machine gun and a ton of ammunition; neither arm has a hand.
    const vulcan = build({
      tons: 40, rating: 240, sinks: 10, jets: 6,
      armor: { HD: { front: 8 }, CT: { front: 10, rear: 6 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 10 }, RL: { front: 10 } },
      arms: { LA: noHand, RA: noHand },
      items: [["ac-2-is", "RT"], ["ammo-ac-2-is", "RT"], ["medium-laser-is", "LT"], ["flamer-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-is", "LT"]],
    });
    // Structural 2,344,000: cockpit 200,000, life support 50,000, sensors 80,000, musculature 80,000, structure 16,000, actuators (150 + 150 for the arms, no hands, + 350 + 350 for the legs) x 40 = 40,000,
    // jump jets 40 x 36 x 200 = 288,000, engine 5,000 x 240 x 40 / 75 = 640,000, gyro 3 x 300,000 = 900,000, armor 5 t = 50,000. Weapons 127,500; ammunition 1,000 + 1,000; (2,344,000 + 127,500 + 2,000) x 1.4.
    expect(cost(vulcan)).toBeCloseTo(3_462_900, 2);
  });
  it("Awesome AWS-8Q: 6,598,170", () => {
    // 80 t, engine 240, 28 sinks, 240 armor points (head 9, CT 30/19, side torsos 24/10, arms 24, legs 33); three PPCs, a small laser; the left arm has a hand, the right (a PPC) none; no ammunition.
    const awesome = build({
      tons: 80, rating: 240, sinks: 28,
      armor: { HD: { front: 9 }, CT: { front: 30, rear: 19 }, LT: { front: 24, rear: 10 }, RT: { front: 24, rear: 10 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 33 }, RL: { front: 33 } },
      arms: { LA: full, RA: noHand },
      items: [["ppc-is", "LT"], ["ppc-is", "RA"], ["ppc-is", "RT"], ["small-laser-is", "HD"]],
    });
    expect(cost(awesome)).toBeCloseTo(6_598_170, 2);
  });
  it("Marauder MAD-3R: 6,635,125", () => {
    // 75 t, engine 300, 16 sinks, 184 armor points (head 9, CT 35/10, side torsos 17/8, arms 22, legs 18); two PPCs, two medium lasers, an AC/5 and a ton of ammunition; neither arm has a hand.
    const marauder = build({
      tons: 75, rating: 300, sinks: 16,
      armor: { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 18 }, RL: { front: 18 } },
      arms: { LA: noHand, RA: noHand },
      items: [["ppc-is", "RA"], ["ppc-is", "LA"], ["medium-laser-is", "LA"], ["medium-laser-is", "RA"], ["ac-5-is", "RT"], ["ammo-ac-5-is", "LT"]],
    });
    expect(cost(marauder)).toBeCloseTo(6_635_125, 2);
  });
  it("Atlas AS7-D: ours is 9,626,000, which Maximum Tech prints 56,000 higher", () => {
    // 100 t, engine 300, 20 sinks, 304 armor points (head 9, CT 47/14, side torsos 32/10, arms 34, legs 41); AC/20 with 2 t of ammunition, LRM 20 with 2 t, SRM 6 with 1 t, four medium lasers; full arms.
    const atlas = build({
      tons: 100, rating: 300, sinks: 20,
      armor: { HD: { front: 9 }, CT: { front: 47, rear: 14 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: { front: 34 }, RA: { front: 34 }, LL: { front: 41 }, RL: { front: 41 } },
      arms: { LA: full, RA: full },
      items: [
        ["ac-20-is", "RT"], ["ammo-ac-20-is", "RT"], ["ammo-ac-20-is", "RT"], ["lrm-20-is", "LT"], ["ammo-lrm-20-is", "LT"], ["ammo-lrm-20-is", "LT"], ["srm-6-is", "LT"], ["ammo-srm-6-is", "LT"],
        ["medium-laser-is", "CT"], ["medium-laser-is", "CT"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
      ],
    });
    // Structural 3,916,000, weapons 790,000, ammunition 107,000, times 2: 9,626,000, which is also what the 2002 record sheet prints for it. Maximum Tech (p. 99 ff.) prints 9,682,000: 56,000 more, 28,000 before the
    // multiplier, which no item of the build explains (a ton of ammunition of the weapons here is 10,000, 30,000 or 27,000). The gap is unexplained and kept as it is.
    expect(cost(atlas)).toBeCloseTo(9_626_000, 2);
    expect(9_682_000 - cost(atlas)).toBeCloseTo(56_000, 2);
  });
});

// The 42 'Mech cost cells on which FASA's Maximum Tech (1999) and Maximum Tech, Revised print different figures (maximum-tech-1999-audit.md 5.1, every
// cell read on the page images of pp. 106-107). The Revised column is displaced by one row from the names for most of its run, which is how the two
// columns came to differ; the 1999 figures fit their tonnage and technology and the Revised ones do not, so neither is taken as ours until a record
// sheet settles it (the audit's open point 1). Our own builds for these 'Mechs are not in the tests: the table records both printings side by side.
const COST_CELLS_1999_AGAINST_REVISED: readonly (readonly [mech: string, maximumTech: number, revised: number])[] = [
  ["Hermes II HER-5S", 3_456_180, 3_205_160],
  ["Hermes III HER-4K", 3_200_680, 3_456_180],
  ["Highlander HGN-733", 8_307_180, 8_423_460],
  ["Huron Warrior HUR-WO-R4L", 8_279_001, 8_110_001],
  ["Huron Warrior HUR-WO-R4M", 8_264_001, 8_279_001],
  ["Hussar HSR-200-D", 2_790_840, 8_264_001],
  ["Hussar HSR-300-D", 2_563_340, 2_790_840],
  ["Imp IMP-2E", 9_420_000, 2_563_340],
  ["Imp IMP-3E", 22_330_000, 9_420_000],
  ["Jackal JA-KL-1532", 4_567_940, 22_330_000],
  ["JagerMech JM6-A", 5_514_576, 4_567_940],
  ["JagerMech JM6-DD", 11_393_526, 5_562_426],
  ["JagerMech JM6-S", 5_232_426, 11_393_526],
  ["Javelin JVN-10F", 2_361_840, 5_248_926],
  ["Javelin JVN-10N", 2_400_840, 2_361_840],
  ["Javelin JVN-10P", 2_370_940, 2_400_840],
  ["Jenner IIC", 7_454_025, 2_370_940],
  ["Jenner JR7-D", 3_198_376, 7_454_025],
  ["Jenner JR7-F", 3_121_426, 3_198_376],
  ["Jenner JR7-K", 3_306_376, 3_121_426],
  ["Katana CRK-5003-2", 7_737_625, 3_306_376],
  ["King Crab KGC-000", 10_202_000, 7_737_625],
  ["King Crab KGC-0000", 9_582_000, 10_202_000],
  ["King Crab KGC-001", 22_948_000, 9_582_000],
  ["Kingfisher A", 13_439_533, 22_948_000],
  ["Kingfisher B", 13_924_033, 13_439_533],
  ["Kingfisher C", 13_193_125, 13_924_033],
  ["Kingfisher D", 13_265_563, 13_193_125],
  ["Kingfisher PRIME", 13_017_970, 13_265_563],
  ["Kintaro KTO-18", 4_699_808, 13_017_970],
  ["Kintaro KTO-19", 4_749_408, 4_699_808],
  ["Kintaro KTO-20", 4_921_458, 4_749_408],
  ["Kodiak", 29_927_334, 4_921_458],
  ["Komodo KIM-2", 7_740_390, 29_927_334],
  ["Koshi A (Mist Lynx)", 4_796_355, 7_740_390],
  ["Koshi B (Mist Lynx)", 4_892_059, 4_796_355],
  ["Koshi C (Mist Lynx)", 5_199_480, 4_892_059],
  ["Koshi D (Mist Lynx)", 4_616_668, 5_199_480],
  ["Koshi PRIME (Mist Lynx)", 4_684_637, 4_616_668],
  ["Kraken (Bane)", 22_509_000, 4_684_637],
  ["Lancelot LNC25-01", 13_025_600, 22_509_000],
  ["Lancelot LNC25-02", 4_769_600, 13_025_600],
];

describe("the 42 'Mech cost cells Maximum Tech's 1999 printing and the Revised one print differently", () => {
  it("pins all 42, each figure of the 1999 book beside the Revised book's", () => {
    expect(COST_CELLS_1999_AGAINST_REVISED.length).toBe(42);
    expect(new Set(COST_CELLS_1999_AGAINST_REVISED.map(([mech]) => mech)).size).toBe(42);
    for (const [mech, maximumTech, revised] of COST_CELLS_1999_AGAINST_REVISED) {
      expect(maximumTech, mech).toBeGreaterThan(0);
      expect(maximumTech, mech).not.toBe(revised);
    }
  });

  it("keeps the five cells only the 1999 printing has, and the five only the Revised one has", () => {
    const maximumTech = new Set(COST_CELLS_1999_AGAINST_REVISED.map(([, cost]) => cost));
    const revised = new Set(COST_CELLS_1999_AGAINST_REVISED.map(([, , cost]) => cost));
    // The audit's five: 3,200,680; 4,769,600; 5,232,426; 5,514,576; 8,307,180 here, and 3,205,160; 5,248,926; 5,562,426; 8,423,460 and a second 8,110,001 there.
    for (const cell of [3_200_680, 4_769_600, 5_232_426, 5_514_576, 8_307_180]) expect(maximumTech.has(cell), String(cell)).toBe(true);
    for (const cell of [3_205_160, 5_248_926, 5_562_426, 8_423_460]) expect(maximumTech.has(cell), String(cell)).toBe(false);
    for (const cell of [3_205_160, 5_248_926, 5_562_426, 8_423_460]) expect(revised.has(cell), String(cell)).toBe(true);
    // The second 8,110,001 the audit notes is the Huron Warrior's repeat of the Hunchback IIC cost, a row outside these 42.
    expect(revised.has(8_110_001)).toBe(true);
  });
});
