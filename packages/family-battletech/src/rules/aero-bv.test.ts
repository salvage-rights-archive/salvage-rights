import { describe, expect, it } from "vitest";
import { AERO_BV_OVERLAYS, AERO_PRICE_OVERLAYS } from "../data/aero-bv";
import { MASTER_RULES_REVISED_COST, editionAmmoPrice } from "../data/cost-master-rules";
import { bvEntryOf } from "./bv";
import { craftHeat, newAeroRecord, vessel } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { loadCatalog } from "./catalog";
import { mjolnir } from "./aero-mjolnir-fixture";

const catalog = await loadCatalog();

type Mount = [arc: string, id: string, amount?: number, aft?: true];
const mountsOf = (list: Mount[]) => list.map(([arc, equipmentId, amount, aft], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, arc, ...(amount === undefined ? {} : { amount }), ...(aft ? { aft } : {}) }));
const times = (n: number, m: Mount): Mount[] => Array.from({ length: n }, () => m);

/** The TRB-D36 Thunderbird of the Battle Value v4.1 worked example (TechManual pp. 312-313): 224 armor, SI 10, 25 single sinks, Max Thrust 8. */
function thunderbird(): AeroRecord {
  const r = newAeroRecord({ id: "t", unitType: "aerospace-fighter", tons: 100, safeThrust: 5, year: 3025 }, "tw-tm-so");
  return {
    ...r,
    armor: { type: "standard", tons: 14, points: { NO: 70, LW: 56, RW: 56, AF: 42 } },
    heatSinks: { type: "single", count: 15 },
    fuelTons: 5,
    mounts: mountsOf([["NO", "large-laser-is"], ["LW", "large-laser-is"], ["RW", "large-laser-is"], ["LW", "lrm-20-is"], ["RW", "lrm-20-is"], ["NO", "medium-laser-is"], ["LW", "medium-laser-is"], ["RW", "medium-laser-is"], ...times(2, ["AF", "medium-laser-is"]), ["NO", "ammo-lrm-20-is", 4]]),
  };
}

/** The EST-R3 Eisensturm of AeroTech 2: Revised Edition (pp. 61-67, 79, 83): 95 t, XL 380, Max Thrust 9, 349 ferro-aluminum armor, 11 double sinks, 5 t fuel. */
function eisensturm(editionId: string): AeroRecord {
  const r = newAeroRecord({ id: "e", unitType: "aerospace-fighter", tons: 95, safeThrust: 6, year: 3025 }, editionId);
  return {
    ...r,
    engine: { type: "xl" },
    armor: { type: "ferro-aluminum", tons: 19.5, points: { NO: 109, LW: 90, RW: 90, AF: 60 } },
    heatSinks: { type: "double", count: 1 },
    fuelTons: 5,
    mounts: mountsOf([["NO", "gauss-rifle-is"], ["NO", "gauss-rifle-is"], ["LW", "large-laser-is"], ["RW", "large-laser-is"], ["LW", "medium-laser-is"], ["RW", "medium-laser-is"], ["NO", "ammo-gauss-rifle-is", 4]]),
  };
}

describe("aerospace Battle Value", () => {
  it("current rules: the Thunderbird of the v4.1 example comes to 1,932 (defensive 678, weapon rating 915)", () => {
    const bv = aeroBattleValue(thunderbird(), catalog);
    expect(bv?.defensive.rating).toBe(678);
    expect(bv?.offensive.weaponRating).toBe(915);
    expect(bv?.total).toBe(1932);
  });

  it("a Blue Shield adds 0.2 to the armor and Structural Integrity modifiers (TO:AUE pp. 192-193)", () => {
    const values = (r: AeroRecord) => aeroBattleValue(r, catalog)?.defensive.lines.slice(0, 2).map((l) => l.value) ?? [];
    const plain = thunderbird();
    const [armor = 0, si = 0] = values(plain);
    const shielded = values({ ...plain, mounts: [...plain.mounts, { ...mountsOf([["NO", "blue-shield-is"]])[0]!, id: "bs" }] });
    expect(shielded[0]).toBeCloseTo(armor * 1.2, 6);
    expect(shielded[1]).toBeCloseTo(si * 1.2, 6);
  });

  it("current rules: the Dragau II DropShip of the v4.1 example comes to 14,243, arc by arc", () => {
    const r = newAeroRecord({ id: "d", unitType: "dropship", shape: "aerodyne", use: "military", tons: 2000, safeThrust: 9, year: 3070 }, "tw-tm-so");
    const record: AeroRecord = {
      ...r,
      si: 15,
      armor: { type: "standard", tons: 100, points: { NO: 400, LW: 336, RW: 336, AF: 300 } },
      mounts: mountsOf([
        ...times(2, ["NO", "heavy-gauss-rifle-is"]), ...times(6, ["NO", "heavy-ppc-is"]), ["NO", "ammo-heavy-gauss-rifle-is", 8],
        ...(["LW", "RW"] as const).flatMap((w): Mount[] => [...times(2, [w, "lrm-15-is"]), ...times(2, [w, "artemis-iv-is"]), ...times(2, [w, "er-ppc-is"]), ...times(2, [w, "variable-speed-laser-large-is"]), [w, "ammo-lrm-15-is", 6], ...times(2, [w, "variable-speed-laser-large-is", undefined, true])]),
        ...times(2, ["AF", "variable-speed-laser-large-is"]), ...times(2, ["AF", "er-medium-laser-is"]),
        ...times(6, ["NO", "ams-is"]), ["NO", "ammo-ams-is", 10],
      ]),
    };
    // Heat sink capacity 244, as the example has it.
    record.heatSinks = { type: "single", count: 244 - (craftHeat(record)?.free ?? 0) };
    const bv = aeroBattleValue(record, catalog);
    expect(bv?.defensive.rating).toBe(3762);
    expect(bv?.offensive.weaponRating).toBeCloseTo(4852.1, 6);
    expect(bv?.total).toBe(14243);
  });

  it("AeroTech 2 Revised: the Eisensturm EST-R3 comes to 2,519, as its p. 83 example and its p. 124 table print", () => {
    const bv = aeroBattleValue(eisensturm("aerotech2-revised"), catalog);
    expect(bv?.defensive.rating).toBeCloseTo(751.8, 6);
    expect(bv?.offensive.rating).toBeCloseTo(1766.875, 3);
    expect(bv?.total).toBe(2519);
  });

  it("a capital ship: the Mjolnir's defensive rating in AeroTech 2 Revised (p. 83)", () => {
    const base = { unitType: "warship" as const, tons: 1350000, safeThrust: 4, year: 3067 };
    const at2r = { ...newAeroRecord({ id: "w", ...base }, "aerotech2-revised"), si: 140, fuelTons: 2376, armor: { type: "ferro-carbide", tons: 3500, points: { NO: 500, FL: 480, FR: 480, AL: 480, AR: 480, AF: 464 } } };
    expect(aeroBattleValue(at2r, catalog)?.defensive.rating).toBe(62156);
  });

  it("current rules, a WarShip: the opposite side counts half while the nose and first side stay within capacity, though its own heat tips it over (SO:AA p. 149 with TechManual p. 312 step 7)", () => {
    // Capacity 154 (the free sinks of 100,000 tons at Safe Thrust 1). Nose NL45 (heat 70), first side Fore-Right NL45 (70): 140, within it.
    // The opposite side, Fore-Left NL35 (52), would make 192: it still counts half, as the heat before it is within capacity.
    const r = newAeroRecord({ id: "w", unitType: "warship", tons: 100000, safeThrust: 1, year: 3067 }, "tw-tm-so");
    const record: AeroRecord = { ...r, heatSinks: { type: "single", count: 0 }, mounts: mountsOf([["NO", "nl-45-is"], ["FR", "nl-45-is"], ["FL", "nl-35-is"]]) };
    expect(vessel(record, catalog)?.heat?.capacity).toBe(154);
    const lines = aeroBattleValue(record, catalog)?.offensive.lines.map((l) => l.label);
    expect(lines).toEqual(expect.arrayContaining(["NO x 1", "FR x 1", "FL x 0.5"]));
  });

  it("AeroTech (1986) and BattleSpace print no Battle Value or cost: none is shown", () => {
    const at1 = newAeroRecord({ id: "a", unitType: "aerospace-fighter", tons: 50, safeThrust: 5 }, "aerotech-1986");
    expect(aeroBattleValue(at1, catalog)).toBeNull();
    expect(aeroCost(at1, catalog)).toBeNull();
  });

  it("no BattleTech Master Rules overlay row repeats the figure beneath it", () => {
    for (const group of AERO_BV_OVERLAYS) {
      for (const [id, [bv, ammo]] of Object.entries(group.rows)) {
        const entry = bvEntryOf(id);
        expect(bv === undefined || bv !== entry?.bv, id).toBe(true);
        expect(ammo === undefined || ammo !== entry?.ammoBv, id).toBe(true);
      }
    }
  });
});

describe("aerospace cost", () => {
  it("per edition: the Eisensturm costs 17,640,435 in AeroTech 2 Revised (p. 79, ammunition bought) and 17,522,435 by TechManual pp. 283, 285 (none bought)", () => {
    expect(aeroCost(eisensturm("aerotech2-revised"), catalog)?.total).toBe(17640435);
    expect(aeroCost(eisensturm("tw-tm-so"), catalog)?.total).toBe(17522435);
  });
});

describe("the AeroTech 2 Revised price overlay (Master Rules, Revised p. 151)", () => {
  // Pinned before the table was built from the Master Rules cost data: every key and figure the overlay gave, so any change to what the aero cost reads fails here.
  const WEAPONS = { "light-active-probe": 150_000 };
  const AMMO_PER_TON = {
    "ammo-ac-2": 1_000, "ammo-ac-5": 4_500, "ammo-ac-10": 6_000, "ammo-ac-20": 10_000, "ammo-vehicle-flamer": 1_000,
    "ammo-heavy-gauss-rifle": 20_000, "ammo-gauss-rifle": 20_000, "ammo-light-gauss-rifle": 20_000,
    "ammo-lb-2-x": 2_000, "ammo-lb-2-x-cluster": 3_300, "ammo-lb-5-x": 9_000, "ammo-lb-5-x-cluster": 15_000,
    "ammo-lb-10-x": 12_000, "ammo-lb-10-x-cluster": 20_000, "ammo-lb-20-x": 20_000, "ammo-lb-20-x-cluster": 34_000,
    "ammo-heavy-machine-gun": 1_000, "ammo-machine-gun": 1_000, "ammo-light-machine-gun": 500,
    "ammo-rotary-ac-2": 3_000, "ammo-rotary-ac-5": 12_000, "ammo-ultra-ac-2": 1_000, "ammo-ultra-ac-5": 9_000, "ammo-ultra-ac-10": 12_000, "ammo-ultra-ac-20": 20_000,
    "ammo-atm-3": 75_000, "ammo-atm-6": 75_000, "ammo-atm-9": 75_000, "ammo-atm-12": 75_000,
    "ammo-lrm-5": 30_000, "ammo-lrm-10": 30_000, "ammo-lrm-15": 30_000, "ammo-lrm-20": 30_000,
    "ammo-mrm-10": 5_000, "ammo-mrm-20": 5_000, "ammo-mrm-30": 5_000, "ammo-mrm-40": 5_000,
    "ammo-srm-2": 27_000, "ammo-srm-4": 27_000, "ammo-srm-6": 27_000, "ammo-streak-srm-2": 54_000, "ammo-streak-srm-4": 54_000, "ammo-streak-srm-6": 54_000,
    "ammo-arrow-iv": 10_000, "ammo-sniper-artillery": 6_000, "ammo-thumper-artillery": 4_500,
    "ammo-ams": 2_000, "ammo-improved-narc-launcher": 7_500, "ammo-narc-missile-beacon": 6_000,
  };
  const group = AERO_PRICE_OVERLAYS.find((g) => g.editions.includes("aerotech2-revised"));
  it("gives exactly these weapon and ammunition prices, cited to the Master Rules page", () => {
    expect(group?.weapons).toEqual(WEAPONS);
    expect(group?.ammoPerTon).toEqual(AMMO_PER_TON);
    expect(group?.cite).toEqual({ "aerotech2-revised": "BattleTech Master Rules, Revised Edition p. 151" });
    expect([group?.editions, group?.checked]).toEqual([["aerotech2-revised"], "page"]);
  });
  it("holds no price the Master Rules cost table prints differently, nor repeats a figure that table holds under another value", () => {
    for (const [key, price] of Object.entries(group?.ammoPerTon ?? {})) {
      const book = editionAmmoPrice(MASTER_RULES_REVISED_COST, key);
      expect([key, book]).toEqual([key, { perTon: price }]);
    }
    for (const [key, price] of Object.entries(group?.weapons ?? {})) expect([key, (MASTER_RULES_REVISED_COST.prices as Record<string, unknown>)[key]]).toEqual([key, price]);
  });
});

describe("the Mjolnir under AeroTech 2: Revised Edition, whole (pp. 83-84)", () => {
  it("comes to the Base Weapon Battle Rating 387,048, Modified 178,444.6664, Offensive 157,031.3064 and total 179,781 of the book", () => {
    const bv = aeroBattleValue(mjolnir(catalog, "aerotech2-revised", "bv"), catalog);
    expect(bv?.unvalued).toEqual([]);
    expect(bv?.defensive.rating).toBe(62156);
    expect(bv?.offensive.lines.find((l) => l.label === "Base weapon rating")?.value).toBe(387_048);
    expect(bv?.offensive.weaponRating).toBeCloseTo(178_444.6664, 3);
    expect(bv?.offensive.rating).toBeCloseTo(157_031.3064, 3);
    expect(bv?.total).toBe(179_781);
  });
});

describe("AeroTech 2 (FASA) takes its standard weapons from the Master Rules of 1998 (AeroTech 2 pp. 51-54; Master Rules 1998 pp. 138, 143-144)", () => {
  const ship = (mounts: Mount[]) => ({ ...newAeroRecord({ id: "s", unitType: "dropship", tons: 3000, safeThrust: 5, year: 3067, use: "military" }, "aerotech2"), mounts: mountsOf(mounts) });
  it("values an Inner Sphere and a Clan weapon at the 1998 table figures, and says plainly what that table does not print", () => {
    const names = (mounts: Mount[]) => aeroBattleValue(ship(mounts), catalog)?.unvalued.map((u) => u.name);
    expect([names([["NO", "er-large-laser-is"]]), names([["NO", "heavy-large-laser-clan"]]), names([["NO", "ultra-ac-20-clan"]])]).toEqual([[], [], []]);
    expect(aeroBattleValue(ship([["NO", "er-large-laser-is"], ["NO", "ultra-ac-20-clan"]]), catalog)?.offensive.weapons.map((w) => w.bv)).toEqual([163, 337]);
    expect(aeroBattleValue(ship([["NO", "atm-6-clan"]]), catalog)?.unvalued[0]?.why).toContain("Master Rules (1998)");
  });
  it("prices a weapon and its ammunition from the 1998 list, and leaves the unprinted ATM unpriced", () => {
    const cost = aeroCost(ship([["NO", "er-large-laser-is"], ["NO", "lrm-20-is"], ["NO", "ammo-lrm-20-is", 2], ["NO", "atm-6-clan"]]), catalog);
    const of = (name: string) => cost?.lines.find((l) => l.label === name)?.cost;
    expect([of("ER Large Laser"), of("LRM 20"), of("LRM 20 Ammo")]).toEqual([200_000, 250_000, 60_000]);
    expect(cost?.unpriced.map((u) => u.id)).toEqual(["atm-6-clan"]);
  });
  it("prices capital ammunition from p. 54: cannon rounds a ton, missiles each", () => {
    const cost = aeroCost(ship([["NO", "nac-30-is"], ["NO", "ammo-nac-30-is", 2], ["NO", "killer-whale-is"], ["NO", "ammo-killer-whale-is", 100]]), catalog);
    expect(cost?.lines.filter((l) => /Ammo/.test(l.label)).map((l) => l.cost)).toEqual([180_000, 40_000]);
    expect(cost?.unpriced).toEqual([]);
  });
});
