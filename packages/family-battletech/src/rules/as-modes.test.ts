// Mode change at the Alpha Strike table (docs/fan-tro-transformables.md section 10.1): a full turn standing still with the old
// card, then the new card with the damage, heat and critical hits carried over; a critical hit during the change fails it.
import { describe, expect, it } from "vitest";
import { modeChoices } from "./as-modes";
import { cancelModeChange, cardInPlay, carryDamage, cardsInPlay, endTurn, newTable, stageHit, startModeChange } from "./as-table";
import { newPlayState } from "./as-play";
import { newAsUnit } from "./as-unit";
import type { AsCard, AsUnit } from "./as-unit";
import { TEAM_SAMPLE_CARDS } from "./team-sample-cards";

const sample = (id: string): AsCard => {
  const entry = TEAM_SAMPLE_CARDS.find((e) => e.id === id);
  if (!entry) throw new Error(id);
  return entry.card;
};
const asUnit = (id: string, chassis: string, model: string, mode: string, card: AsCard): AsUnit => ({ ...newAsUnit(id), name: { chassis, model }, mode, card });

const vtol = sample("team-ravelin-rvl-1-vtol");
const mech = sample("team-ravelin-rvl-1-mech");
const ravelinVtol = asUnit("u1", "Ravelin", "RVL-1", "VTOL mode", vtol);
const noRoll = () => 7;

describe("mode change at the Alpha Strike table", () => {
  it("offers a CONV unit its other mode from the roster or the team samples, and nothing to any other unit", () => {
    const fromSamples = modeChoices(ravelinVtol, []);
    expect(fromSamples.map((m) => m.name)).toEqual(["VTOL mode", "'Mech mode"]);
    expect(fromSamples[0]?.own).toBe(true);
    const saved = asUnit("u2", "Ravelin", "RVL-1", "'Mech mode", mech);
    expect(modeChoices(ravelinVtol, [ravelinVtol, saved])[1]?.card).toBe(saved.card);
    const plain = asUnit("u3", "Locust", "LCT-1V", "", { ...vtol, specials: [] });
    expect(modeChoices(plain, [])).toEqual([]);
  });

  it("takes the whole turn standing still with the old card, then swaps the card at the End Phase", () => {
    const to = modeChoices(ravelinVtol, [])[1]!;
    let table = startModeChange(newTable("f", [vtol]), 0, to, vtol);
    expect(table.units[0]?.play.moved?.mode).toBe("standstill");
    expect(cardInPlay(table, 0, vtol)).toBe(vtol);
    table = endTurn(table, [vtol], noRoll);
    expect(cardInPlay(table, 0, vtol)).toBe(mech);
    expect(table.units[0]?.changing).toBeUndefined();
    expect(table.last.some((l) => l.event.id === "mode-changed")).toBe(true);
    // And back to its own card, which clears the stored mode.
    table = endTurn(startModeChange(table, 0, modeChoices(ravelinVtol, [])[0]!, vtol), [vtol], noRoll);
    expect(table.units[0]?.mode).toBeUndefined();
    expect(cardsInPlay(table, [vtol])).toEqual([vtol]);
  });

  it("can be called off before the End Phase", () => {
    const table = cancelModeChange(startModeChange(newTable("f", [vtol]), 0, modeChoices(ravelinVtol, [])[1]!, vtol), 0);
    expect(cardInPlay(endTurn(table, [vtol], noRoll), 0, vtol)).toBe(vtol);
  });

  it("carries the armor and structure marked off, armor first with any excess on the structure", () => {
    const from = { ...vtol, armor: 3, structure: 2 };
    const to = { ...mech, armor: 2, structure: 3 };
    expect(carryDamage({ ...newPlayState(from), armor: 1, structure: 2 }, from, to)).toMatchObject({ armor: 0, structure: 3 });
    expect(carryDamage({ ...newPlayState(from), armor: 0, structure: 1 }, from, to)).toMatchObject({ armor: 0, structure: 1 });
    expect(carryDamage({ ...newPlayState(from), armor: 0, structure: 0 }, from, { ...to, structure: 1 })).toMatchObject({ structure: 0, destroyed: true });
  });

  it("fails when a critical hit lands during the change, and the unit keeps its old card", () => {
    let table = startModeChange(newTable("f", [vtol]), 0, modeChoices(ravelinVtol, [])[1]!, vtol);
    table = stageHit(table, 0, { damage: 1, critCheck: true });
    // A roll of 12 on the critical table always gives a result, so the change fails.
    table = endTurn(table, [vtol], () => 12);
    expect(cardInPlay(table, 0, vtol)).toBe(vtol);
    expect(table.last.some((l) => l.event.id === "mode-failed")).toBe(true);
  });
});
