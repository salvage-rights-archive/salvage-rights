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
