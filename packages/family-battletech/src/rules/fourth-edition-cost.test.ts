// BattleTech, Fourth Edition (FASA 1604, 1996) prints no cost table and no C-bill figure in its rulebook (audit 6), but each box record sheet prints
// one total (S2-S29). The edition's prices are therefore the 1998 Master Rules' tables, borrowed and labelled as borrowed (owner ruling 21), with the
// sheet's printed price kept beside ours and the gap shown where they differ (ruling 28). The audit tested all 24 printed totals against that formula
// with the ammunition priced in: 18 equal it to the C-bill (fraction rounding only), 6 differ (audit 6 and 8.1, the formula column). Figures from
// `edition-4th-1996-audit.md`; plan `fourth-edition-plan.md`, task 4.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { unitCost } from "./cost";
import { fourthEditionReadyMechs } from "./fourth-edition-ready-made";
import type { MechRecord } from "./mech";

const EDITION = "fourth-edition";
/** The book whose tables price the edition, and the name every line's cite carries: FASA 1707, 1998 (the edition's own lineage book). */
const PRICED_BY = "BattleTech Master Rules";

/** [model, the price its sheet prints (S2-S14, S19-S29), the 1998 formula's result with ammunition priced in (audit 6, 8.1)]. */
const PRICES: readonly (readonly [string, number, number])[] = [
  ["COM-2D", 1_891_250, 1_891_250],
  ["SDR-5V", 2_984_540, 2_984_540],
  ["JR7-D", 3_198_376, 3_198_375],
  ["PNT-9R", 2_485_711, 2_485_710],
  ["ASN-21", 3_765_814, 3_765_813],
  ["CDA-2A", 3_705_218, 3_705_217],
  ["CLNT-2-3T", 3_572_380, 3_572_380],
  ["HER-2S", 3_165_680, 3_165_680],
  ["WTH-1", 2_912_934, 2_912_933],
  ["VND-1R", 3_181_083, 3_181_082],
  ["ENF-4R", 3_536_876, 3_536_875],
  ["HBK-4G", 3_467_876, 3_467_875],
  ["TBT-5N", 4_239_501, 4_293_500],
  ["DV-6M", 4_980_668, 4_989_967],
  ["DRG-1N", 4_293_501, 5_036_800],
  ["QKD-4G", 5_514_560, 5_514_560],
  ["CPLT-C1", 5_790_126, 5_790_125],
  ["JM6-S", 5_248_926, 5_232_425],
  ["GHR-5H", 6_024_574, 6_024_573],
  ["AWS-8Q", 6_598_170, 6_598_170],
  ["ZEU-6S", 7_617_901, 7_617_900],
  ["CP-10-Z", 9_375_360, 9_217_660],
  ["BNC-3E", 9_530_854, 9_530_852],
  ["AS7-D", 9_682_000, 9_626_000],
];
/** The six sheets whose printed total is not the formula's (audit 6): the formula reproduces the audit's column exactly, and the printed price is kept. */
const DIFFERS = ["TBT-5N", "DV-6M", "DRG-1N", "JM6-S", "CP-10-Z", "AS7-D"];

let catalog: Catalog;

beforeAll(async () => {
  catalog = await loadCatalog();
});
const mechOf = (model: string): MechRecord => {
  const found = fourthEditionReadyMechs(catalog).find((mech) => mech.name.model === model);
  if (found === undefined) throw new Error(`${model} is not one of the ready-made 'Mechs`);
  return found;
};
const totalOf = (model: string) => unitCost(mechOf(model), catalog).total;

describe("the Fourth Edition's borrowed cost tables", () => {
  it("prices every sheet by the 1998 formula with ammunition, as the audit's column does", () => {
    // Every sheet's total is the audit's formula column to within the C-bill of fraction rounding, and the six that differ reproduce that column to the
    // C-bill: the formula is the book's method, and the sheet's figures are what they are (ruling 28).
    for (const [model, , formula] of PRICES) {
      expect([model, Math.abs(totalOf(model) - formula) < 1], model).toEqual([model, true]);
    }
    for (const [model, , formula] of PRICES.filter(([model]) => DIFFERS.includes(model))) {
      expect([model, Math.round(totalOf(model))], model).toEqual([model, formula]);
    }
    // And the audit's own reading: the 18 sheets print the formula's figure to within the C-bill of fraction rounding (the Banshee prints 2 above it),
    // while the six print something else.
    for (const [model, printed, formula] of PRICES) {
      expect([model, Math.abs(printed - formula) <= 2], model).toEqual([model, !DIFFERS.includes(model)]);
    }
  });

  it("keeps each sheet's printed price and shows the gap between it and the total", () => {
    for (const [model, printed, formula] of PRICES) {
      const cost = unitCost(mechOf(model), catalog);
      expect([model, cost.printed?.cost, cost.printed?.gap], model).toEqual([model, printed, printed - formula]);
    }
    expect(DIFFERS.map((model) => unitCost(mechOf(model), catalog).printed?.gap)).toEqual([
      -53_999, -9_299, -743_299, 16_501, 157_700, 56_000,
    ]);
  });

  it("cites the Master Rules (FASA 1707) on every line and says this book prints no table", () => {
    const cost = unitCost(mechOf("AS7-D"), catalog);
    expect(cost.lines.length).toBeGreaterThan(5);
    expect(cost.lines.every((line) => line.cite.book === PRICED_BY)).toBe(true);
    expect(cost.borrowed).toEqual({
      book: PRICED_BY,
      note: "BattleTech (Fourth Edition) prints no cost table; priced by the Master Rules (FASA 1707) tables.",
    });
    // The rulebook prints no figure and no table (audit 6), so the edition's own rules carry none and the panel has a book to name.
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.costBorrowed?.edition).toBe("master-rules-1998");
    expect(rulesetOf("master-rules-1998").rules?.cost.pricePage).toBe(138);
  });

  it("still shows cost in the edition, priced the same as the same design under the 1998 rules, and a Design of the box shows no gap twice", () => {
    expect(rulesetOf(EDITION).cost).toBe(true);
    const atlas = unitCost(mechOf("AS7-D"), catalog);
    const copy: MechRecord = { ...mechOf("AS7-D"), editionId: "master-rules-1998", source: undefined };
    const theirs = unitCost(copy, catalog);
    expect(atlas.total).toBe(theirs.total);
    expect(theirs.borrowed).toBeUndefined();
    expect(atlas.borrowed).toBeDefined();
    // No printed price, no printed line: the borrowing is what the edition's own records show.
    expect(theirs.printed).toBeUndefined();
    // And a hand-built record of the edition, with no sheet behind it, is priced with no gap at all.
    const built: MechRecord = { ...mechOf("COM-2D"), source: undefined };
    expect(unitCost(built, catalog).printed).toBeUndefined();
    expect(unitCost(built, catalog).borrowed).toBeDefined();
  });
});
