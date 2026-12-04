// What the current books print of the Master Rules, Revised edition-only items (plan 1998, task 3).
import { describe, expect, it } from "vitest";
import { CURRENT_EDITION_PRINTS } from "./apocryphal";
import { BOOKS } from "./editions";
import { MASTER_RULES_REVISED_UNITS } from "./master-rules-units";

describe("what the current books print of the Master Rules, Revised edition-only items", () => {
  it("every current print names a dated book", () => {
    for (const [key, by] of CURRENT_EDITION_PRINTS) {
      expect(BOOKS[by.book]?.printed, `${key}: ${by.book} has no printed date in BOOKS`).toMatch(/^\d{4}-\d{2}$/);
      expect(by.level).toBe("standard");
      expect(Number.isInteger(by.page) && by.page > 0, `${key}: page ${String(by.page)}`).toBe(true);
    }
  });

  it("Maximum Tech, Revised is dated by its credits page", () => {
    expect(BOOKS["Maximum Tech, Revised"]).toEqual({ printing: "FanPro 35013, PDF version 1.0", printed: "2005-05" });
  });

  it("names every suit and platoon of the Revised units", () => {
    const suits = MASTER_RULES_REVISED_UNITS.suits.entries.map((entry) => `suit:${entry.id}`);
    const platoons = [...MASTER_RULES_REVISED_UNITS.platoons.entries, ...(MASTER_RULES_REVISED_UNITS.levelThree?.platoons ?? [])].map((entry) => `platoon:${entry.id}`);
    expect([...suits, ...platoons].filter((key) => !CURRENT_EDITION_PRINTS.has(key))).toEqual([]);
    expect([...CURRENT_EDITION_PRINTS.keys()].filter((key) => /^(suit|platoon):/.test(key) && ![...suits, ...platoons].includes(key))).toEqual([]);
  });

  it("holds the four suits the 3058 Upgrade prints, so they are not apocryphal", () => {
    const pages = ["cavalier", "gray-death-light-scout", "infiltrator-stealth", "sloth"].map((id) => CURRENT_EDITION_PRINTS.get(`suit:${id}`)?.page);
    expect(pages).toEqual([19, 13, 15, 35]);
  });
});
