// What a ProtoMech costs under Master Rules, Revised: the ProtoMech Cost Table (printed p. 150) and the Weapon and Equipment Prices (p. 151). Every formula of p. 150 equals TechManual's (audit C 1.3), so
// what changes is what is priced: an item at the book's price (the Light Active Probe is 150,000 here), and the ammunition carried, bought at the price list's price a ton by its weight (the list prices
// a weapon without its ammunition). All eight designs are the published ProtoMechs of Technical Readout: 3060 (FanPro 10987, built in master-rules-designs.ts), whose cost list (p. 195) prints a cost for
// each: the arithmetic here reproduces all eight to the C-bill. Maximum Tech, Revised (FanPro 35013) p. 99 prints the same costs for seven of them; for the Satyr it prints 662,688, which the book's own
// formulas do not give for the design the Readout prints (812,188), so the Readout is the figure tested against. Both print whole C-bills; we keep the cent.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { protoCost } from "./rating";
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
const harpy = (): ProtoRecord => published("Harpy");
const gorgon = (): ProtoRecord => published("Gorgon");

/* Roc (7 t, p. 201; 839,388). Structural: cockpit 500,000 + life support 75,000 + sensors 7 x 2,000 = 14,000 + musculature 14,000 + skeleton 7 x 400 = 2,800 + arms 2 x 7 x 180 = 2,520
 *  + legs 7 x 540 = 3,780 + engine 5,000 x 60 x 7 / 75 = 28,000 + jump jets 7 x 5 x 5 x 200 = 35,000 + heat sinks 5 x 2,000 = 10,000 + armor 31 x 625 = 19,375 = 704,475. ER Medium Laser 80,000. 784,475 x (1 + 7 / 100) = 839,388.25.
 * Harpy (2 t, p. 196; 614,559). Structural 597,408.33: 575,000 + 4,000 + 4,000 + 800 + 720 + 1,080 + engine 5,000 x 10 x 2 / 75 = 1,333.33 + jump jets 2 x 3 x 3 x 200 = 3,600 + armor 11 x 625 = 6,875. Machine Gun 5,000 and
 *  its 20 shots of 5 kg = 100 kg of ammunition at 1,000 a ton = 100. 602,508.33 x 1.02 = 614,558.5.
 * Gorgon (8 t, p. 202; 871,902). Structural 667,316.67: 607,000 + 3,200 + 2,880 + 4,320 + engine 5,000 x 50 x 8 / 75 = 26,666.67 + heat sink 2,000 + armor 34 x 625 = 21,250. ER Micro Laser 10,000, LRM 10 tubes 100,000 (10 x 10,000, as the
 *  standard LRM 10 is priced), ammunition 12 volleys x 10 missiles x 25 / 3 = 1,000 kg at 30,000 a ton = 30,000. 807,316.67 x 1.08 = 871,902.
 * Minotaur (9 t, p. 203; 946,556). Structural 708,400: 611,000 + 3,600 + 3,240 + 4,860 + engine 5,000 x 45 x 9 / 75 = 27,000 + jump jets 9 x 3 x 3 x 200 = 16,200 + heat sinks 20,000 + armor 36 x 625 = 22,500; two ER Medium Lasers 160,000.
 *  868,400 x 1.09 = 946,556.
 * Siren (3 t, p. 197; 635,974). Structural 607,400: 587,000 + 1,200 + 1,080 + 1,620 + engine 5,000 x 45 x 3 / 75 = 9,000 + armor 12 x 625 = 7,500. Two Light Machine Guns 10,000; 2 x 10 shots x 5 kg = 100 kg at 500 a ton = 50.
 *  617,450 x 1.03 = 635,973.5.
 * Satyr (4 t, p. 198; 812,188). Structural 619,700: 500,000 + 75,000 + sensors 8,000 + musculature 8,000 + skeleton 1,600 + arms 2 x 4 x 180 = 1,440 + legs 4 x 540 = 2,160 + engine 5,000 x 45 x 4 / 75 = 12,000 + heat sinks 2 x 2,000 = 4,000
 *  + armor 12 x 625 = 7,500. ER Small Laser 11,250 + Light Active Probe 150,000 (p. 151) = 161,250; no ammunition. 780,950 x 1.04 = 812,188.
 * Centaur (5 t, p. 199; 727,020). Structural 631,000: 500,000 + 75,000 + 10,000 + 10,000 + 2,000 + 1,800 + 2,700 + engine 5,000 x 45 x 5 / 75 = 15,000 + heat sink 2,000 + armor 20 x 625 = 12,500. ER Micro Laser 10,000; SRM 2 10,000 (a standard
 *  size, priced as the launcher is); LRM 3 tubes 3 x 10,000 = 30,000. Ammunition by the ton: SRM 10 volleys x 2 missiles x 10 kg = 200 kg = 0.2 t x 27,000 = 5,400; LRM 8 volleys x 3 missiles x 25 / 3 kg = 200 kg = 0.2 t x 30,000 = 6,000.
 *  692,400 x 1.05 = 727,020.
 * Hydra (6 t, p. 200; 757,927). Structural 641,325: 500,000 + 75,000 + 12,000 + 12,000 + 2,400 + 2,160 + 3,240 + engine 5,000 x 36 x 6 / 75 = 14,400 + heat sink 2,000 + armor 29 x 625 = 18,125. Micro Pulse Laser 12,500 (p. 151); Streak SRM 3 tubes
 *  3 x 15,000 = 45,000; ammunition 10 volleys x 3 missiles x 10 kg = 300 kg = 0.3 t x 54,000 = 16,200. 715,025 x 1.06 = 757,926.5, which the Readout prints rounded up to 757,927. */

describe("the cost of a ProtoMech under the book", () => {
  it("reproduces the cost the Readout prints for all eight ProtoMechs (it prints whole C-bills; we keep the cent)", () => {
    const totals = PUBLISHED.map((p) => protoCost(p.build(), catalog).total);
    expect(totals).toEqual([614_558.5, 635_973.5, 812_188, 727_020, 757_926.5, 839_388.25, 871_902, 946_556]);
    expect(totals.map(Math.round)).toEqual(PUBLISHED.map((p) => p.cost));
    expect(PUBLISHED.map((p) => protoCost(p.build(), catalog).unpriced)).toEqual(PUBLISHED.map(() => []));
  });
  it("prices the ammunition of a launcher by the ton of its own kind: the SRM 27,000, the Streak SRM 54,000 and the LRM 30,000", () => {
    const ammo = (name: string) => protoCost(published(name), catalog).lines.filter((l) => l.label.endsWith("ammunition")).map((l) => l.cost);
    expect(ammo("Centaur")).toEqual([5_400, 6_000]);
    expect(ammo("Hydra")).toEqual([16_200]);
    expect(ammo("Gorgon")).toEqual([30_000]);
  });
  it("buys the ammunition carried at the price a ton by its weight, as a line of its own", () => {
    const cost = protoCost(gorgon(), catalog);
    expect(cost.lines.find((l) => l.label.endsWith("ammunition"))).toMatchObject({ cost: 30_000 });
    expect(cost.unpriced).toEqual([]);
    // 100 kg of machine gun ammunition is a tenth of the 1,000 a ton.
    expect(protoCost(harpy(), catalog).lines.find((l) => l.label.endsWith("ammunition"))?.cost).toBe(100);
  });
  it("prices a launcher by the tube unless it is a standard size, whose catalog price is the same here, and an item at the book's price: the Light Active Probe is 150,000", () => {
    const priced = (mounts: ProtoMount[]) => protoCost(make({ tons: 9, walk: 3, mainGun: true, mounts }), catalog).equipment;
    expect(priced([mount("m", "srm-2-clan", "mg", { tubes: 3 })])).toBe(30_000); // 3 x 10,000, a non-standard size
    expect(priced([mount("m", "srm-2-clan", "mg", { tubes: 4 })])).toBe(60_000); // SRM 4's own price, p. 151 (not 4 x 10,000)
    expect(priced([mount("m", "streak-srm-2-clan", "mg", { tubes: 3 })])).toBe(45_000); // 3 x 15,000
    expect(priced([mount("p", "light-active-probe-clan", "mg")])).toBe(150_000);
    expect(protoCost(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("p", "light-active-probe-clan", "mg")] }, "total-warfare"), catalog).equipment).not.toBe(150_000);
  });
  it("names the book's tables: the ProtoMech Cost Table on p. 150 and the price list on p. 151", () => {
    expect(protoCost(roc(), catalog).book).toEqual({ name: "BattleTech Master Rules, Revised Edition", tablePage: 150, pricePage: 151 });
    expect(protoCost(roc(), catalog).multiplier).toBe(1.07);
  });
});

describe("the Artemis IV in a ProtoMech's cost (p. 151)", () => {
  const torso = (artemis: boolean) => make({ tons: 9, walk: 3, mounts: [mount("l", "lrm-5-clan", "t", { tubes: 5, shots: 4 }), ...(artemis ? [mount("a", "artemis-iv-clan", "t", { name: "Artemis IV" })] : [])] });
  it("costs 100,000, and the ammunition of the launcher it serves costs twice the normal price (our reading of p. 151: the list prints 2 x normal for it, and p. 131 says it fires special missiles)", () => {
    // The launcher's 4 volleys x 5 missiles x 25 / 3 = 166.67, 167 kg = 0.167 t at 30,000 a ton: 5,010, and twice that, 10,020, with the Artemis IV.
    const plain = protoCost(torso(false), catalog);
    const served = protoCost(torso(true), catalog);
    expect(plain.lines.find((l) => l.label.endsWith("ammunition"))?.cost).toBeCloseTo(5_010, 6);
    expect(served.lines.find((l) => l.label.endsWith("ammunition"))?.cost).toBeCloseTo(10_020, 6);
    expect(served.lines.find((l) => l.label === "Artemis IV")?.cost).toBe(100_000);
    expect(served.unpriced).toEqual([]);
    expect(served.equipment - plain.equipment).toBeCloseTo(105_010, 6);
  });
});


describe("the current editions keep their cost", () => {
  it("still leaves the ammunition out of the cost, and has no book to name", () => {
    const record = harpy();
    const under = { ...record, editionId: "total-warfare" };
    // 602,408.33 (without the 100 of ammunition) x 1.02 = 614,456.5.
    expect(protoCost(under, catalog).total).toBe(614_456.5);
    expect(protoCost(under, catalog).book).toBeUndefined();
    expect(protoCost(under, catalog).lines.some((l) => l.label.endsWith("ammunition"))).toBe(false);
  });
});
