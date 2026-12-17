// Mode change in Aces (docs/fan-tro-transformables.md section 10.1): a player's transformable unit spends its move changing, makes
// no attack that turn, and plays its new card from the End Phase with its damage carried over.
import { describe, expect, it } from "vitest";
import { applyEnd, attackBlock } from "./aces-combat";
import { newAcesGame, unitFromRoster } from "./aces-game";
import type { AcesGame } from "./aces-game";
import { sampleUnits } from "./aces-samples";
import { otherModes, startModeChange } from "./aces-turn";

const AT = "2026-12-16T00:00:00.000Z";
const ravelin = sampleUnits().find((u) => u.id === "sample-team-ravelin-rvl-1-vtol");
const locustLike = sampleUnits().find((u) => !u.card.specials.some((s) => s.code === "CONV"));

function game(): AcesGame {
  if (!ravelin || !locustLike) throw new Error("samples");
  return newAcesGame({ id: "g", name: "Mode test", seed: 3, at: AT, player: { units: [unitFromRoster(ravelin, 4), unitFromRoster(locustLike, 4)] }, automated: { units: [] }, cards: [], commandCards: [] });
}

describe("mode change in Aces", () => {
  it("keeps a transformable unit's modes from setup, and gives other units none", () => {
    const g = game();
    const [p1, p2] = g.sides.player.units;
    expect(p1?.modes?.map((m) => m.name)).toEqual(["VTOL mode", "'Mech mode"]);
    expect(otherModes(p1!).map((m) => m.name)).toEqual(["'Mech mode"]);
    expect(p2?.modes).toBeUndefined();
    expect(otherModes(p2!)).toEqual([]);
  });

  it("stands the unit still with no attack, then plays the new card from the End Phase with damage carried over", () => {
    let g = game();
    const p1 = g.sides.player.units[0]!;
    g = startModeChange(g, p1.id, otherModes(p1)[0]!);
    const changing = g.sides.player.units[0]!;
    expect(changing.play.moved?.mode).toBe("standstill");
    expect(attackBlock(changing)).toBe("it is changing mode");
    expect(otherModes(changing)).toEqual([]);
    // One point of armor marked off before the change.
    g = { ...g, sides: { ...g.sides, player: { ...g.sides.player, units: g.sides.player.units.map((u, i) => (i === 0 ? { ...u, play: { ...u.play, armor: u.play.armor - 1 } } : u)) } } };
    g = applyEnd(g);
    const after = g.sides.player.units[0]!;
    expect(after.name).toBe("Ravelin RVL-1 ('Mech mode)");
    expect(after.mode).toBe("'Mech mode");
    expect(after.card.type).toBe("BM");
    expect(after.play.armor).toBe(after.card.armor - 1);
    expect(after.changing).toBeUndefined();
    expect(g.log.some((l) => /changes mode/.test(l.text))).toBe(true);
    // And it may change back to its own card later.
    expect(otherModes(after).map((m) => m.name)).toEqual(["VTOL mode"]);
  });
});
