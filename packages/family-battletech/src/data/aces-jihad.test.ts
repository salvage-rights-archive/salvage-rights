import { describe, expect, it } from "vitest";
import { ACES_LETTERS } from "./aces-vocab";
import { AS_PACKS } from "./as-packs";
import { SS_SORTIES } from "./aces-scouring-sands";
import { BOOK_LABEL, JIHAD_SORTIES, bookSortie, bookSorties } from "./aces-jihad";

/** Every Alpha Strike card name the app holds, as `unitTitle` writes it. */
const CARD_NAMES = new Set(AS_PACKS.flatMap((pack) => pack.cards.map((card) => `${card.chassis} ${card.model}`.trim())));

describe("the Jihad campaign data", () => {
  it("has six sorties of our own design, numbered 1 to 6, with no invented pages", () => {
    expect(JIHAD_SORTIES.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const s of JIHAD_SORTIES) {
      const where = `sortie ${s.id}`;
      expect(s.checked, where).toBe("design");
      expect(s.pages, where).toBeUndefined();
      expect(s.player.pv, where).toBeGreaterThan(0);
      expect(ACES_LETTERS, where).toContain(s.command.start);
      expect(s.objectives.primary ?? 0, where).toBeGreaterThan(0);
      expect(s.turns, where).toBeGreaterThan(0);
      expect(s.opposing.units.length, where).toBeGreaterThan(0);
      expect(s.recon.options, where).toHaveLength(0);
      expect(s.waypoints, where).toHaveLength(0);
      for (const u of s.opposing.units) {
        expect(CARD_NAMES.has(u.name), `${where} ${u.name}`).toBe(true);
        expect(u.skill, `${where} ${u.name}`).toBeGreaterThanOrEqual(2);
        expect(u.skill, `${where} ${u.name}`).toBeLessThanOrEqual(4);
        expect(u.deck, `${where} ${u.name}`).toBeDefined();
      }
    }
  });

  it("chains sortie 1 to 6 and ends the campaign after 6", () => {
    for (const s of JIHAD_SORTIES.slice(0, 5)) {
      expect(s.next).toEqual([{ n: s.n + 1 }]);
      expect(s.epilogue).toBeUndefined();
    }
    const last = JIHAD_SORTIES[5]!;
    expect(last.next).toEqual([]);
    expect(last.epilogue).toBe(true);
    for (const s of JIHAD_SORTIES) expect(bookSortie("jihad", s.n)).toBe(s);
  });

  it("pays each fight fairly: the declared opposition is its cards, and the two sides are close in PV", () => {
    const pv = new Map(AS_PACKS.flatMap((pack) => pack.cards).map((card) => [`${card.chassis} ${card.model}`.trim(), card.pv]));
    for (const s of JIHAD_SORTIES) {
      const sum = s.opposing.units.reduce((n, u) => n + (pv.get(u.name) ?? NaN) * (u.count ?? 1), 0);
      expect(sum, s.id).toBe(s.opposing.pv);
      const ratio = s.player.pv / sum;
      expect(ratio, s.id).toBeGreaterThanOrEqual(0.9);
      expect(ratio, s.id).toBeLessThanOrEqual(1.15);
    }
  });

  it("keeps Scouring Sands as it was and labels both books", () => {
    expect(bookSorties("scouring-sands")).toBe(SS_SORTIES);
    expect(bookSorties("jihad")).toBe(JIHAD_SORTIES);
    expect(bookSortie("scouring-sands", 1)?.title).toBe("Meeting the Locals");
    expect(bookSortie("jihad", 1)?.title).toBe("The Word Strikes");
    expect(BOOK_LABEL).toEqual({ "scouring-sands": "Scouring Sands", jihad: "The Jihad", own: "Own campaign" });
  });
});
