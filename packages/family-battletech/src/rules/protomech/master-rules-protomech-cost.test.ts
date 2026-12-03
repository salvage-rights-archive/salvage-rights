// What a ProtoMech costs under Master Rules, Revised: the ProtoMech Cost Table (printed p. 150) and the Weapon and Equipment Prices (p. 151). Every formula of p. 150 equals TechManual's (audit C 1.3), so
// what changes is what is priced: an item at the book's price (the Light Active Probe is 150,000 here), and the ammunition carried, bought at the price list's price a ton by its weight (the list's
// weapon prices are "unloaded"). Five of the designs are the published ProtoMechs of Maximum Tech, Revised (p. 99), whose costs it prints to the C-bill: the arithmetic here reproduces them.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { protoCost } from "./rating";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

const MR = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MR): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });

/** Roc (7 t, Maximum Tech, Revised: 839,388). Structural: cockpit 500,000 + life support 75,000 + sensors 7 x 2,000 = 14,000 + musculature 14,000 + skeleton 7 x 400 = 2,800 + arms 2 x 7 x 180 = 2,520
 *  + legs 7 x 540 = 3,780 + engine 5,000 x 60 x 7 / 75 = 28,000 + jump jets 7 x 5 x 5 x 200 = 35,000 + heat sinks 5 x 2,000 = 10,000 + armor 31 x 625 = 19,375 = 704,475. ER Medium Laser 80,000. 784,475 x (1 + 7 / 100) = 839,388.25. */
const roc = (): ProtoRecord => make({ tons: 7, walk: 5, jump: 5, heatSinks: 5, mainGun: true, armor: { hd: 3, t: 10, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("l", "er-medium-laser-clan", "mg")] });
/** Harpy (2 t, 614,559). Structural 597,408.33: 575,000 + 4,000 + 4,000 + 800 + 720 + 1,080 + engine 5,000 x 10 x 2 / 75 = 1,333.33 + jump jets 2 x 3 x 3 x 200 = 3,600 + armor 11 x 625 = 6,875. Machine Gun 5,000 and
 *  its 20 shots of 5 kg = 100 kg of ammunition at 1,000 a ton = 100. 602,508.33 x 1.02 = 614,558.5. */
const harpy = (): ProtoRecord => make({ tons: 2, walk: 3, jump: 3, armor: { hd: 2, t: 4, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("g", "machine-gun-clan", "t", { shots: 20 })] });
/** Gorgon (8 t, 871,902). Structural 667,316.67: 607,000 + 3,200 + 2,880 + 4,320 + engine 5,000 x 50 x 8 / 75 = 26,666.67 + heat sink 2,000 + armor 34 x 625 = 21,250. ER Micro Laser 10,000, LRM 10 tubes 100,000 (10 x 10,000, as the
 *  standard LRM 10 is priced), ammunition 12 volleys x 10 missiles x 25 / 3 = 1,000 kg at 30,000 a ton = 30,000. 807,316.67 x 1.08 = 871,902. */
const gorgon = (): ProtoRecord =>
  make({ tons: 8, walk: 4, heatSinks: 1, mainGun: true, armor: { hd: 4, t: 12, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("e", "er-micro-laser-clan", "t"), mount("m", "lrm-5-clan", "mg", { tubes: 10, shots: 12 })] });
/** Minotaur (9 t, 946,556). Structural 708,400: 611,000 + 3,600 + 3,240 + 4,860 + engine 5,000 x 45 x 9 / 75 = 27,000 + jump jets 9 x 3 x 3 x 200 = 16,200 + heat sinks 20,000 + armor 36 x 625 = 22,500; two ER Medium Lasers 160,000.
 *  868,400 x 1.09 = 946,556. */
const minotaur = (): ProtoRecord =>
  make({ tons: 9, walk: 3, jump: 3, heatSinks: 10, armor: { hd: 5, t: 15, la: 3, ra: 3, lg: 10, mg: 0 }, mounts: [mount("a", "er-medium-laser-clan", "t"), mount("b", "er-medium-laser-clan", "t")] });
/** Siren (3 t, 635,974). Structural 607,400: 587,000 + 1,200 + 1,080 + 1,620 + engine 5,000 x 45 x 3 / 75 = 9,000 + armor 12 x 625 = 7,500. Two Light Machine Guns 10,000; 2 x 10 shots x 5 kg = 100 kg at 500 a ton = 50.
 *  617,450 x 1.03 = 635,973.5. */
const siren = (): ProtoRecord =>
  make({ tons: 3, walk: 10, armor: { hd: 2, t: 5, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("l", "light-machine-gun-clan", "la", { shots: 10 }), mount("r", "light-machine-gun-clan", "ra", { shots: 10 })] });

describe("the cost of a ProtoMech under the book", () => {
  it("reproduces the costs Maximum Tech, Revised prints for five ProtoMechs (it prints whole C-bills; we keep the cent)", () => {
    const totals = [roc(), harpy(), gorgon(), minotaur(), siren()].map((r) => protoCost(r, catalog).total);
    expect(totals).toEqual([839_388.25, 614_558.5, 871_902, 946_556, 635_973.5]);
    expect(totals.map(Math.round)).toEqual([839_388, 614_559, 871_902, 946_556, 635_974]);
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

describe("the current editions keep their cost", () => {
  it("still leaves the ammunition out of the cost, and has no book to name", () => {
    const record = harpy();
    const under = { ...record, editionId: "total-warfare" };
    // 602,408.33 (without the 100 of ammunition) x 1.02 = 614,456.5, as Mordel prices the Harpy.
    expect(protoCost(under, catalog).total).toBe(614_456.5);
    expect(protoCost(under, catalog).book).toBeUndefined();
    expect(protoCost(under, catalog).lines.some((l) => l.label.endsWith("ammunition"))).toBe(false);
  });
});
