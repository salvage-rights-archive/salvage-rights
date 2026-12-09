// BattleTech, Third Edition (FASA 1604, 1992) prints no cost table, price or formula (audit s. 6): the only costs in the box are the one "Cost" total
// at the foot of each of its fourteen pre-printed sheets. The edition's prices are therefore the 1998 Master Rules' tables, borrowed and labelled as
// borrowed on the panel (owner ruling 21). It prints no balance figure of any kind either (audit s. 7): no Battle Value, no Combat Value, no tonnage
// limit, and no stand-in for one. Figures from `edition-3rd-1992-audit.md` sections 6 and 7; plan `third-edition-plan.md`, task 3.
import { beforeAll, describe, expect, it } from "vitest";
import { bvHint, bvLabel, bvSpelled } from "../data/editions";
import { rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { costRulesOf, unitCost } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord, Mount } from "./mech";

const EDITION = "third-edition";
/** The book whose tables price the edition, and the name every line's cite carries: FASA 1707, 1998 (the edition's own lineage book). */
const PRICED_BY = "BattleTech Master Rules";
const BORROWED = "BattleTech (Third Edition) prints no cost table; priced by the Master Rules (FASA 1707) tables.";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A legal shell of the edition: standard engine, gyro, cockpit, structure, armor and sinks, a 200 engine at 50 tons. */
const shell = (tons: number, mounts: Mount[] = []): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 } },
  mounts,
});
/** A shell carrying rows the book lists: a medium laser, an AC/10 and a ton of its rounds. */
const armed = (tons: number): MechRecord =>
  shell(tons, [mount("laser", "medium-laser-is", "LT", 0), mount("ac", "ac-10-is", "RT", 0), mount("ammo", "ammo-ac-10-is", "RT", 7)]);

describe("the Third Edition's cost", () => {
  it("prints no cost table, so it prices a unit by the borrowed Master Rules' tables and says so", () => {
    const rules = rulesetOf(EDITION).rules;
    // Cost is shown, its own tables are not: the book has neither a table nor a page to cite for one.
    expect(rulesetOf(EDITION).cost).toBe(true);
    expect(rules?.cost).toBeUndefined();
    expect(rules?.costBorrowed).toEqual({ edition: "master-rules-1998", note: BORROWED });
    // What prices a record is the 1998 book, its Costs Table and its price list (printed pp. 137-138).
    expect(costRulesOf(EDITION)?.book).toBe(PRICED_BY);
    expect(costRulesOf(EDITION)?.cost.pricePage).toBe(138);
    const cost = unitCost(armed(50), catalog);
    expect(cost.borrowed).toEqual({ book: PRICED_BY, note: BORROWED });
    expect(cost.lines.length).toBeGreaterThan(5);
    expect(cost.lines.every((line) => line.cite.book === PRICED_BY)).toBe(true);
    expect(cost.unpriced).toEqual([]);
    // The box's sheets each print one total; a record built here has no sheet, so no printed price and no gap.
    expect(cost.printed).toBeUndefined();
  });

  it("prices the same design exactly as the 1998 rules do, and only the borrowing tells them apart", () => {
    for (const tons of [10, 30, 50, 100]) {
      const record = armed(tons);
      const mine = unitCost(record, catalog);
      const theirs = unitCost({ ...record, editionId: "master-rules-1998" }, catalog);
      expect([tons, mine.total], String(tons)).toEqual([tons, theirs.total]);
      expect([tons, mine.unpriced.length], String(tons)).toEqual([tons, 0]);
      // The borrowing is the edition's alone: the 1998 record's prices are its own.
      expect([tons, mine.borrowed?.book], String(tons)).toEqual([tons, PRICED_BY]);
      expect([tons, theirs.borrowed], String(tons)).toEqual([tons, undefined]);
    }
  });
});

describe("the Third Edition's balance", () => {
  it("answers no Battle Value at all, and no list hint names one for it", () => {
    expect(bvLabel(EDITION)).toBeUndefined();
    expect(bvLabel(EDITION, "mech")).toBeUndefined();
    expect(bvSpelled(EDITION, "mech")).toBeUndefined();
    expect(bvHint([EDITION, EDITION], "mech")).toBe("");
    expect(bvHint([EDITION, "master-rules-1998"], "mech")).toBe("BV1 is Battle Value 1, the system of this edition's own book.");
  });

  it("keeps no balance method and no Combat Value: the book prints neither (audit s. 7)", () => {
    expect(rulesetOf(EDITION).rules?.balance).toBeUndefined();
    expect(rulesetOf(EDITION).rules?.cost).toBeUndefined();
  });
});
