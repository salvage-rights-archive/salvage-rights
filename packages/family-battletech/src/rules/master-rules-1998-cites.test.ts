// The cites sweep of a 'Mech, a vehicle, a platoon and a suit under BattleTech Master Rules (1998): no figure, cost line, finding or Battle Value step names the
// Revised book or Maximum Tech, and every printed page it names is a page of the 1998 book (plan 1998, tasks 10-12, and rule 2 of the plan's tests).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { battleValue1 } from "./bv1";
import { checkBa } from "./battlearmor/checks";
import type { BaRecord } from "./battlearmor/record";
import { bipedRecord, mount } from "./fixtures";
import { checkInfantry } from "./infantry/checks";
import type { InfantryRecord } from "./infantry/platoon";
import { listedInfantryBv1, listedInfantryCost, listedSuitBv1, listedSuitCost, newListedBattleArmor, newListedInfantry } from "./listed-units";
import { MASTER_RULES_1998, goshawk, vedette, wyvern } from "./master-rules-1998-fixtures";
import type { MechRecord } from "./mech";
import { vehicleBattleValue1 } from "./vehicle/bv1";
import { checkVehicle } from "./vehicle/checks";
import { vehicleCost } from "./vehicle/cost";
import { listedUnits, rulesetOf } from "../data/rulesets";
import type { VehicleRecord } from "./vehicle/vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** Every "p. N" and "pp. N-M" in a text, as the numbers it prints. */
function pagesIn(text: string): number[] {
  const out: number[] = [];
  for (const match of text.matchAll(/\bp{1,2}\.\s*(\d+)(?:\s*-\s*(\d+))?/g)) {
    if (match[1] !== undefined) out.push(Number(match[1]));
    if (match[2] !== undefined) out.push(Number(match[2]));
  }
  return out;
}

/** A 'Mech's findings, cost and Battle Value as the text a reader sees, the books they cite and the pages: a cite's page and every "p. N" in a sentence. */
function citesOf(record: MechRecord): { text: string; books: string[]; pages: number[] } {
  const findings = runChecks(record, catalog);
  const cost = unitCost(record, catalog);
  const bv = battleValue1(record, catalog);
  const text = JSON.stringify({ findings, cost, bv });
  const cite = bv.cite;
  const books = [...findings.flatMap((finding) => (finding.cite === undefined ? [] : [finding.cite.book])), ...cost.lines.map((line) => line.cite.book), ...(cite === undefined ? [] : [cite.book])];
  const pages = [
    ...findings.flatMap((finding) => (finding.cite === undefined ? [] : [finding.cite.page])),
    ...cost.lines.map((line) => line.cite.page),
    ...(cite === undefined ? [] : [cite.firstPage, cite.lastPage]),
    ...pagesIn(text),
  ];
  return { text, books, pages };
}

/** A vehicle's findings, cost and Battle Value as a reader sees them, with the books and pages they name (the 'Mech sweep's shape). */
function vehicleCitesOf(record: VehicleRecord): { text: string; books: string[]; pages: number[] } {
  const findings = checkVehicle(record, catalog);
  const cost = vehicleCost(record, catalog);
  const bv = vehicleBattleValue1(record, catalog);
  const text = JSON.stringify({ findings, cost, bv });
  const books = [...findings.flatMap((finding) => (finding.cite === undefined ? [] : [finding.cite.book])), ...cost.lines.map((line) => line.cite.book)];
  const pages = [...findings.flatMap((finding) => (finding.cite === undefined ? [] : [finding.cite.page])), ...cost.lines.map((line) => line.cite.page), ...pagesIn(text)];
  return { text, books, pages };
}

/** A platoon's or a suit's findings, cost and Battle Value as a reader sees them, with the books and pages they name (the 'Mech sweep's shape). */
function listedCitesOf(record: InfantryRecord | BaRecord): { text: string; books: string[]; pages: number[] } {
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  if (units === undefined || ruleset.rules === undefined) throw new Error("the edition lists no entries");
  const platoon = "kind" in record;
  const findings = platoon ? checkInfantry(record, catalog) : checkBa(record, catalog);
  const cost = platoon ? listedInfantryCost(record, units, ruleset.rules.cost, catalog) : listedSuitCost(record, units, ruleset.rules.cost);
  const bv = platoon ? listedInfantryBv1(record, units) : listedSuitBv1(record, units);
  const text = JSON.stringify({ findings, cost, bv });
  const books = [cost.cite.book, ...(cost.optionCite === undefined ? [] : [cost.optionCite.book]), ...bv.cites.map((cite) => cite.book)];
  const pages = [
    cost.cite.page,
    ...(cost.optionCite === undefined ? [] : [cost.optionCite.page]),
    ...bv.cites.map((cite) => cite.page),
    ...pagesIn(text),
  ];
  return { text, books, pages };
}

describe("the 1998 cites", () => {
  for (const [name, record] of [
    ["the Wyvern", wyvern()],
    ["the Goshawk", goshawk()],
  ] as const) {
    it(`names the 1998 book alone for ${name}, and only pages it prints`, () => {
      const { text, books, pages } = citesOf(record);
      expect(text).not.toContain("Revised");
      expect(text).not.toContain("Maximum Tech");
      expect(text).toContain("BattleTech Master Rules");
      for (const book of books) expect(book, `a cite of ${name}`).toBe("BattleTech Master Rules");
      expect(pages.length).toBeGreaterThan(0);
      for (const page of pages) expect(page, `page ${String(page)} of ${name}`).toBeGreaterThanOrEqual(6);
      for (const page of pages) expect(page, `page ${String(page)} of ${name}`).toBeLessThanOrEqual(148);
    });
  }

  it("names the 1998 book alone for the Vedette, and only pages it prints", () => {
    const { text, books, pages } = vehicleCitesOf(vedette());
    expect(text).not.toContain("Revised");
    expect(text).not.toContain("Maximum Tech");
    expect(text).toContain("BattleTech Master Rules");
    for (const book of books) expect(book, "a cite of the Vedette").toBe("BattleTech Master Rules");
    expect(pages.length).toBeGreaterThan(0);
    for (const page of pages) expect(page, `page ${String(page)} of the Vedette`).toBeGreaterThanOrEqual(6);
    for (const page of pages) expect(page, `page ${String(page)} of the Vedette`).toBeLessThanOrEqual(148);
  });

  it("names the 1998 book alone for a foot rifle platoon and an Elemental Point, and only pages it prints", () => {
    const units = listedUnits(rulesetOf(MASTER_RULES_1998));
    if (units === undefined) throw new Error("the 1998 edition lists no entries");
    const foot = units.platoons.entries.find((entry) => entry.id === "foot-rifle");
    const elemental = units.suits!.entries.find((entry) => entry.id === "elemental");
    if (foot === undefined || elemental === undefined) throw new Error("the book has no foot rifle platoon or Elemental");
    for (const [name, record] of [
      ["a foot rifle platoon", newListedInfantry(MASTER_RULES_1998, foot, "inner-sphere", false)],
      ["an Elemental Point", newListedBattleArmor(MASTER_RULES_1998, elemental, elemental.options.find((o) => o.id === "small-laser"))],
    ] as const) {
      const { text, books, pages } = listedCitesOf(record);
      expect(text).not.toContain("Revised");
      expect(text).not.toContain("Maximum Tech");
      expect(text).toContain("BattleTech Master Rules");
      for (const book of books) expect(book, `a cite of ${name}`).toBe("BattleTech Master Rules");
      expect(pages.length).toBeGreaterThan(0);
      for (const page of pages) expect(page, `page ${String(page)} of ${name}`).toBeGreaterThanOrEqual(6);
      for (const page of pages) expect(page, `page ${String(page)} of ${name}`).toBeLessThanOrEqual(148);
    }
  });

  it("cites the 1998 costs table and price list, and its own Battle Value pages", () => {
    const cost = unitCost(wyvern(), catalog);
    expect(cost.lines.every((line) => line.cite.book === "BattleTech Master Rules")).toBe(true);
    expect(cost.lines.map((line) => line.cite.page)).toEqual(expect.arrayContaining([136, 138]));
    const bv = battleValue1(goshawk(), catalog);
    // Note D's C3 line, note A's, and every step that names a page are the book's own (audit C 5.2).
    for (const addition of bv.additions ?? []) expect(pagesIn(addition.label).every((page) => page >= 139 && page <= 145), addition.label).toBe(true);
    expect(bv.cite?.book).toBe("BattleTech Master Rules");
  });

  it("allows Maximum Tech's own 1999 pages for a Level Three unit, and never a cite of either Revised book", () => {
    // The Inner Sphere targeting computer the 1999 printing adds as Level Three (p. 84 rule, p. 85 table, no price on p. 87).
    const record: MechRecord = {
      ...bipedRecord({ editionId: MASTER_RULES_1998, techBase: "inner-sphere", year: null, rulesLevel: "experimental", tons: 50, mounts: [] }),
      mounts: [mount("ml", "medium-laser-is", "LA", 0), mount("tc", "targeting-computer-is", "RT", 1)],
    };
    const { text, books, pages } = citesOf(record);
    expect(text).not.toContain("Revised");
    expect(books).toContain("BattleTech Master Rules");
    // The computer is unpriced on the 1999 price list, and the cost says so on its page (Maximum Tech, p. 87).
    expect(text).toContain("Maximum Tech");
    expect(pages).toContain(87);
    // The 1999 book prints 118 pages: every page named is one of the two books' (its own run 6-118).
    for (const page of pages) expect(page).toBeGreaterThanOrEqual(6);
    for (const page of pages) expect(page).toBeLessThanOrEqual(148);
  });
});
