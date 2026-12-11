// Maximum Tech, Revised: hand-held weapons (pp. 79-80) and fractional accounting (p. 57) as Level Three options of Master Rules, Revised (plan 9, task 7). Figures are audit A's, read against the page images;
// the weapons' own BV and the price rule (2 x normal, p. 87) are the book's. Nothing here is offered under a current edition.
import { beforeAll, describe, expect, it } from "vitest";
import { listedLevel, MASTER_RULES_REVISED } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bv1Entry } from "../data/bv1";
import { battleValue1 } from "./bv1";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord, Mount } from "./mech";
import { engineTons, layout } from "./mech";
import { weightLine } from "./walk";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const three = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", mounts: [], ...patch });
const errors = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "level-three" && f.level === "error");

/** A hand-held weapon in the left arm: the host mount and what it holds, each held mount carrying `heldIn`. */
const held = (weapon: string, sinks: number, ammo?: string): Mount[] => [
  { ...mount("hh", "hand-held-weapon-is", "LA", 5), name: "Hand-Held Weapon" },
  { ...mount("w", weapon, null, null), name: "Held weapon", heldIn: "hh" },
  ...(ammo ? [{ ...mount("am", ammo, null, null), heldIn: "hh" }] : []),
  ...Array.from({ length: sinks }, (_, i) => ({ ...mount(`hs${String(i)}`, "heat-sink-is", null, null), heldIn: "hh" })),
];
const withHeld = (mounts: Mount[], patch: Partial<MechRecord> = {}) => three({ mounts, ...patch });

describe("hand-held weapons (pp. 79-80)", () => {
  it("are a Level Three item of the edition, listed on p. 79, and priced on the price list (p. 87) as twice the normal price (and 4 more checks, each labelled in the body)", () => {
    // are a Level Three item of the edition, listed on p. 79, and priced on the price list (p. 87) as twice the normal price
    expect(listedLevel("equipment", "hand-held-weapon-is", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 79 });
    expect(listedLevel("equipment", "hand-held-weapon-clan", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 79 });
    // weigh the weapon, its single heat sinks and its ammunition: a medium laser is 1 t + 3 sinks = 4 t, an SRM-6 3 t + 1 t of ammunition + 4 sinks = 8 t
    {
      const laser = withHeld(held("medium-laser-is", 3));
      expect(catalog.factsOf(laser.mounts[0] as Mount, laser)).toMatchObject({ tons: 4, slots: 0 });
      const srm = withHeld(held("srm-6-is", 4, "ammo-srm-6-is"));
      expect(catalog.factsOf(srm.mounts[0] as Mount, srm)).toMatchObject({ tons: 8, slots: 0 });
      // What it holds weighs once, in the hand-held weapon, and takes no slot of the 'Mech.
      expect(weightLine(laser, catalog, "Hand-Held Weapon")).toBe(4);
      expect(weightLine(laser, catalog, "Held weapon")).toBeNull();
      expect(layout(laser, catalog.factsOf).unplaced).toEqual([]);
    }
    // add the weight of the armor it mounts, a sixteenth of a ton a point, up to the half ton
    {
      const base = held("medium-laser-is", 3);
      const armored = withHeld([{ ...(base[0] as Mount), amount: 10 }, ...base.slice(1)]);
      // 10 points = 0.625 t, up to 1 t: 4 + 1.
      expect(catalog.factsOf(armored.mounts[0] as Mount, armored)?.tons).toBe(5);
    }
    // need a hand, and come one to a 'Mech
    {
      expect(errors(withHeld(held("medium-laser-is", 3)))).toEqual([]);
      const noHand = withHeld(held("medium-laser-is", 3), { arms: { LA: { lowerArm: true, hand: false } } });
      expect(errors(noHand).map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 79 }]);
      const two = withHeld([...held("medium-laser-is", 3), { ...mount("hh2", "hand-held-weapon-is", "RA", 5) }]);
      expect(errors(two).length).toBe(1);
    }
    // hold weapons, ammunition, single heat sinks, Artemis and TAG only, front arc only, and are not linked to a targeting computer
    {
      const ecm = withHeld([...held("medium-laser-is", 3), { ...mount("x", "guardian-ecm-suite-is", null, null), heldIn: "hh" }], { tons: 100 }); // a 100-ton Mech lifts 10 t: the held ECM is the one error (review 9 added the lifting limit)
      expect(errors(ecm).length).toBe(1);
      const tag = withHeld([...held("medium-laser-is", 3), { ...mount("x", "tag-is", null, null), heldIn: "hh" }]);
      expect(errors(tag)).toEqual([]);
      const rear = withHeld(held("medium-laser-is", 3).map((m) => (m.id === "w" ? { ...m, rear: true as const } : m)));
      expect(errors(rear).length).toBe(1);
      const tc = withHeld([...held("medium-laser-is", 3), { ...mount("tc", "targeting-computer-is", "RT", 0), linkedTo: "hh" }]);
      expect(errors(tc).length).toBe(1);
    }
  });
  it("cost twice what the weapon, its sinks and its ammunition cost on the price list (and 1 more checks, each labelled in the body)", () => {
    // cost twice what the weapon, its sinks and its ammunition cost on the price list
    {
      const plain = (mounts: Mount[]) => unitCost(three({ mounts }), catalog);
      const alone = plain([mount("w", "medium-laser-is", "LA", 5)]);
      const laser = alone.lines.find((l) => l.label === "w")?.cost ?? 0;
      // A medium laser is 40,000; three single heat sinks are 2,000 each (the 10 free ones are the 'Mech's, never the hand-held weapon's).
      expect(laser).toBe(40_000);
      const line = plain(held("medium-laser-is", 3)).lines.find((l) => l.label === "Hand-Held Weapon");
      expect(line?.cost).toBe(2 * (40_000 + 3 * 2_000));
      expect(line?.cite).toEqual({ book: MAXIMUM, page: 87 });
    }
    // add their weapons' and ammunition's BV and twice their armor to the final BV, and no more
    {
      const without = battleValue1(three(), catalog);
      const laser = battleValue1(withHeld(held("medium-laser-is", 3)), catalog);
      // A medium laser is 46 (p. 156); no ammunition.
      expect(laser.total - without.total).toBe(46);
      expect((laser.additions ?? []).map((a) => a.points)).toContain(46);
      const base = held("medium-laser-is", 3);
      const armored = battleValue1(withHeld([{ ...(base[0] as Mount), amount: 10 }, ...base.slice(1)]), catalog);
      // 10 armor points x 2 = 20 more.
      expect(armored.total - laser.total).toBe(20);
    }
  });
});

describe("fractional accounting (p. 57)", () => {
  const fractional = (patch: Partial<MechRecord> = {}): MechRecord => three({ levelThree: { fractional: true }, ...patch });
  it("is a Level Three option of the edition, listed on p. 57 (and 4 more checks, each labelled in the body)", () => {
    // is a Level Three option of the edition, listed on p. 57
    expect(listedLevel("part", "option:fractional", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 57 });
    // keeps the engine's fraction: a 350 XL is 14.75 t, not 15
    {
      expect([engineTons("xl", 350), engineTons("xl", 350, true)]).toEqual([15, 14.75]);
      const record = fractional({ tons: 70, chassis: { ...three().chassis, engine: { type: "xl", rating: 350 } } });
      expect(weightLine(record, catalog, "Engine")).toBe(14.75);
    }
    // keeps the armor's fraction to two places: 131 Clan ferro-fibrous points are 6.82 t, 97 standard points 6.06 t
    {
      const withArmor = (points: number, type: string, patch: Partial<MechRecord> = {}) => fractional({ armor: { CT: { front: points } }, chassis: { ...three().chassis, armorType: type }, ...patch });
      // 131 / (16 x 1.2) = 6.8229; 97 / 16 = 6.0625.
      expect(weightLine(withArmor(131, "ferro-fibrous-clan"), catalog, "Armor")).toBe(6.82);
      expect(weightLine(withArmor(97, "standard"), catalog, "Armor")).toBe(6.06);
      expect(weightLine(three({ armor: { CT: { front: 97 } } }), catalog, "Armor")).toBe(6.5);
    }
    // keeps the structure's fraction, and the gyro still rounds
    {
      // 55 t endo steel: 5.5 x 0.5 = 2.75, where the half ton rounds to 3.
      const record = fractional({ tons: 55, chassis: { ...three().chassis, structure: "endo-steel", engine: { type: "standard", rating: 275 } } });
      expect(weightLine(record, catalog, "Structure")).toBe(2.75);
      expect(weightLine({ ...record, levelThree: undefined }, catalog, "Structure")).toBe(3);
      // The gyro of a 275 engine is 3 t whole.
      expect(weightLine(record, catalog, "Gyro")).toBe(3);
    }
    // counts ammunition by whole rounds: half a ton of SRM-4 is 12 rounds of 25 a ton, and each bin takes one slot
    {
      const bin = (rounds: number | undefined) => ({ ...mount("am", "ammo-srm-4-is", "LT", 0), ...(rounds === undefined ? {} : { amount: rounds }) });
      // 12 / 25 = 0.48 t.
      expect(catalog.factsOf(bin(12), fractional())).toMatchObject({ tons: 0.48, slots: 1 });
      expect(catalog.factsOf(bin(7), fractional())).toMatchObject({ tons: 0.28, slots: 1 });
      // Without the option, or with no round count, the bin is the row's ton.
      expect(catalog.factsOf(bin(12), three())?.tons).toBe(1);
      expect(catalog.factsOf(bin(undefined), fractional())?.tons).toBe(1);
    }
  });
});

describe("a hand-held weapon's limits (pp. 79-80, Master Rules p. 77, review 9 T7)", () => {
  it("is limited to what the 'Mech may lift, a tenth of its tonnage, citing the Master Rules book's page (and 1 more checks, each labelled in the body)", () => {
    // is limited to what the 'Mech may lift, a tenth of its tonnage, citing the Master Rules book's page
    {
      // A medium laser with its 3 sinks weighs 4 t: allowed in a 50-ton 'Mech (5 t), not in a 30-ton one (3 t).
      expect(errors(withHeld(held("medium-laser-is", 3), { tons: 50 })).filter((f) => /lift/.test(f.message))).toEqual([]);
      const heavy = errors(withHeld(held("medium-laser-is", 3), { tons: 30 })).filter((f) => /lift/.test(f.message));
      expect(heavy.map((f) => f.cite)).toEqual([{ book: "BattleTech Master Rules, Revised Edition", page: 77 }]);
    }
    // says a held weapon with no Battle Value figure is not valued, not that it adds nothing
    {
      const record = withHeld([
        { ...mount("hh", "hand-held-weapon-is", "LA", 5), name: "Hand-Held Weapon" },
        { ...mount("w", "machine-gun-is", null, null), name: "Held MG", heldIn: "hh" },
        { ...mount("x", catalog.all().find((r) => r.kind === "weapon" && r.techBase === "inner-sphere" && r.units?.includes("mech") === true && bv1Entry(r.id) === undefined)?.id ?? "", null, null), name: "Held unvalued", heldIn: "hh" },
      ], { tons: 100 });
      const result = battleValue1(record, catalog);
      expect(result.unvalued.map((u) => u.name)).toEqual(expect.arrayContaining(["Held unvalued"]));
      expect(result.complete).toBe(false);
    }
  });
});

describe("a Clan 'Mech's hand-held weapon (p. 79, review 9 T6)", () => {
  it("holds Clan single heat sinks and draws no tech base finding for them", () => {
    const clan = held("er-medium-laser-clan", 5).map((m) => ({ ...m, techBase: "clan" as const, equipmentId: m.equipmentId === "heat-sink-is" ? "heat-sink-clan" : m.equipmentId === "hand-held-weapon-is" ? "hand-held-weapon-clan" : m.equipmentId }));
    const record = withHeld(clan, { techBase: "clan", tons: 100 });
    expect(runChecks(record, catalog).filter((f) => f.level === "error" && /tech|Inner Sphere|Clan/i.test(f.message))).toEqual([]);
  });
});
