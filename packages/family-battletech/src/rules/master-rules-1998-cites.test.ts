// The cites sweep of a 'Mech and a vehicle under BattleTech Master Rules (1998): no figure, cost line, finding or Battle Value step names the Revised book or Maximum
// Tech, and every printed page it names is a page of the 1998 book (plan 1998, tasks 10 and 11, and rule 2 of the plan's tests).
import { beforeAll, describe, expect, it } from "vitest";
import { battleValue1 } from "./bv1";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { goshawk, vedette, wyvern } from "./master-rules-1998-fixtures";
import type { MechRecord } from "./mech";
import { vehicleBattleValue1 } from "./vehicle/bv1";
import { checkVehicle } from "./vehicle/checks";
import { vehicleCost } from "./vehicle/cost";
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

  it("cites the 1998 costs table and price list, and its own Battle Value pages", () => {
    const cost = unitCost(wyvern(), catalog);
    expect(cost.lines.every((line) => line.cite.book === "BattleTech Master Rules")).toBe(true);
    expect(cost.lines.map((line) => line.cite.page)).toEqual(expect.arrayContaining([136, 138]));
    const bv = battleValue1(goshawk(), catalog);
    // Note D's C3 line, note A's, and every step that names a page are the book's own (audit C 5.2).
    for (const addition of bv.additions ?? []) expect(pagesIn(addition.label).every((page) => page >= 139 && page <= 145), addition.label).toBe(true);
    expect(bv.cite?.book).toBe("BattleTech Master Rules");
  });
});
