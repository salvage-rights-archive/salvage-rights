// The air and rotor flight in both games: the canon pressure rules and the team's thin-air floor and tandem rotor
// (docs/house-rule-thin-atmosphere.md), read the same way by the Classic board and by Alpha Strike play.
import { describe, expect, it } from "vitest";
import { asAtmosphereInches, asAtmosphereProblem, classicAtmosphere, TANDEM_ROTOR_CODE } from "./atmosphere";
import { atmosphereProblem, currentMove, isImmobile, newPlayState } from "./as-play";
import type { AsCard } from "./as-unit";
import { crippleChecks, newTable, withAtmosphere } from "./as-table";
import { DEFAULT_RULES, newAcesGame } from "./aces-game";

const card = (inches: number, mode: string, specials: string[] = []): AsCard => ({
  type: "CV", size: 2, tmm: 2, move: [{ inches, mode }], role: "Scout", pv: 20,
  damage: { s: { value: 2 }, m: { value: 2 }, l: null }, ov: 0, armor: 4, structure: 2,
  specials: specials.map((code) => ({ code, values: [], raw: code })),
});

describe("the Classic numbers", () => {
  it("slows a VTOL, WiGE or hovercraft in thin air by 2 Cruising MP, a tandem-rotor VTOL by 1, and adds 1 in high pressure", () => {
    expect(classicAtmosphere("vtol", 8, false, "thin")).toEqual({ cruise: 6, flankRoundsDown: true, grounded: null });
    expect(classicAtmosphere("vtol", 6, true, "thin")).toEqual({ cruise: 5, flankRoundsDown: true, grounded: null });
    expect(classicAtmosphere("hover", 8, false, "thin").cruise).toBe(6);
    expect(classicAtmosphere("wige", 6, false, "high").cruise).toBe(7);
    expect(classicAtmosphere("tracked", 4, false, "vacuum")).toEqual({ cruise: 4, flankRoundsDown: false, grounded: null });
  });

  it("grounds a VTOL left under 3 Cruising MP by thin air, and every rotor, WiGE and hovercraft in vacuum or trace air", () => {
    expect(classicAtmosphere("vtol", 4, false, "thin").grounded).toMatch(/fewer than 3/);
    expect(classicAtmosphere("vtol", 4, true, "thin").grounded).toBeNull();
    expect(classicAtmosphere("vtol", 5, false, "thin").grounded).toBeNull();
    for (const motive of ["vtol", "wige", "hover"]) {
      expect(classicAtmosphere(motive, 10, true, "vacuum").grounded).toMatch(/cannot operate in vacuum/);
      expect(classicAtmosphere(motive, 10, true, "trace").grounded).toMatch(/trace atmosphere/);
    }
  });
});

describe("Alpha Strike play", () => {
  it("takes 4 inches off a VTOL, WiGE or hover in thin air (2 for a tandem rotor), grounds a VTOL left under 6 inches, and adds 2 in high pressure", () => {
    expect(asAtmosphereInches("v", 12, false, "thin")).toEqual({ inches: 8, grounded: null });
    expect(asAtmosphereInches("v", 12, true, "thin")).toEqual({ inches: 10, grounded: null });
    expect(asAtmosphereInches("v", 8, false, "thin").grounded).toMatch(/cannot take off/);
    expect(asAtmosphereInches("v", 8, true, "thin").grounded).toBeNull();
    expect(asAtmosphereInches("h", 10, false, "high").inches).toBe(12);
    expect(asAtmosphereInches("t", 8, false, "vacuum")).toEqual({ inches: 8, grounded: null });
    expect(asAtmosphereProblem(card(16, "g"), "trace")).toMatch(/A WiGE cannot operate/);
  });

  it("reads the air off the play state, so Move, Immobile and the reason follow it; the air never cripples a unit", () => {
    const vtol = card(8, "v");
    const play = { ...newPlayState(vtol), atmosphere: "thin" as const };
    expect(currentMove(play, vtol)[0]?.inches).toBe(0);
    expect(isImmobile(play, vtol)).toBe(true);
    expect(atmosphereProblem(play, vtol)).toMatch(/cannot take off/);
    expect(crippleChecks(play, vtol).find((check) => check.id === "move")?.met ?? false).toBe(false);
    const tandem = card(8, "v", [TANDEM_ROTOR_CODE]);
    expect(currentMove({ ...newPlayState(tandem), atmosphere: "thin" }, tandem)[0]?.inches).toBe(6);
  });

  it("copies the table's air onto every unit, and the Aces game's air onto every unit at setup", () => {
    const table = withAtmosphere(newTable("f1", [card(8, "v"), card(10, "t")]), "vacuum");
    expect(table.atmosphere).toBe("vacuum");
    expect(table.units.map((u) => u.play.atmosphere)).toEqual(["vacuum", "vacuum"]);
    const back = withAtmosphere(table, "standard");
    expect(back.atmosphere).toBeUndefined();
    expect(back.units.every((u) => u.play.atmosphere === undefined)).toBe(true);
    const game = newAcesGame({
      id: "g", name: "Thin air", seed: 1, at: "2026-01-01T00:00:00Z",
      player: { units: [{ unitId: "u1", name: "VTOL", card: card(12, "v"), skill: 4 }] },
      automated: { units: [{ unitId: "u2", name: "Tank", card: card(8, "t"), skill: 4 }] },
      cards: [], commandCards: [], rules: { ...DEFAULT_RULES, atmosphere: "thin" },
    });
    expect(game.sides.player.units[0]?.play.atmosphere).toBe("thin");
    expect(currentMove(game.sides.player.units[0]!.play, game.sides.player.units[0]!.card, "aces")[0]?.inches).toBe(8);
  });
});
