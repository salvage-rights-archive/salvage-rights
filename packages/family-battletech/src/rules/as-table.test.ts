import { describe, expect, it } from "vitest";
import { newAsUnit } from "./as-unit";
import type { AsCard } from "./as-unit";
import { crippled } from "./as-play";
import type { PlayState } from "./as-play";
import { applyMotive, attackModifier, crippleChecks, critRow, endTurn, fitTable, motiveRow, newTable, setUnit, stageHit, tableInitiative, unstageHit, withInitiative, killValue, scoreTable, withScore, overkill, explosionDamage, withEngineExplosions, moraleExempt, moraleTarget, withMorale, setShaken } from "./as-table";

const card = (armor: number, structure: number) => ({ ...newAsUnit("x").card, armor, structure, ov: 1 });
const dice = () => 7; // a roll of 7 is no critical hit on any table

describe("the Alpha Strike table", () => {
  it("holds a staged hit until the End Phase, then takes armor before structure and starts the next turn", () => {
    const cards = [card(3, 4)];
    let table = stageHit(newTable("f", cards), 0, { damage: 5 });
    table = stageHit(table, 0, { damage: 1 });
    table = unstageHit(table, 0);
    expect(table.units[0]?.play).toMatchObject({ armor: 3, structure: 4, staged: [{ damage: 5 }] });
    const after = endTurn(table, cards, dice);
    expect(after.turn).toBe(2);
    expect(after.units[0]?.play).toMatchObject({ armor: 0, structure: 2, staged: [] });
  });

  it("a unit that did not attack sheds its heat, one that did keeps it with its Overheat", () => {
    const cards = [card(2, 2), card(2, 2)];
    let table = newTable("f", cards);
    table = setUnit(setUnit(table, 0, { attacked: true, overheat: 1 }), 1, { attacked: false, overheat: 0 });
    table = { ...table, units: table.units.map((u) => ({ ...u, play: { ...u.play, heat: 1 } })) };
    const after = endTurn(table, cards, dice);
    expect(after.units.map((u) => u.play.heat)).toEqual([2, 0]);
  });

  it("fits a saved table to a force that gained a member", () => {
    const table = fitTable(newTable("f", [card(1, 1)]), [card(1, 1), card(4, 5)]);
    expect(table.units).toHaveLength(2);
    expect(table.units[1]?.play).toMatchObject({ armor: 4, structure: 5 });
  });
});

describe("the table's numbers", () => {
  const walker = { ...newAsUnit("w").card, armor: 4, structure: 5, move: [{ mode: "", inches: 8 }], tmm: 2, damage: { s: { value: 2 }, m: { value: 2 }, l: { value: 1 } } };

  it("works the three crippling conditions out as numbers, and agrees with the rule", () => {
    const play = { ...newTable("f", [walker]).units[0]?.play, armor: 0, structure: 3 } as PlayState;
    const [structure, damage, move] = crippleChecks(play, walker);
    expect(structure).toMatchObject({ met: true, text: expect.stringContaining("structure 3: crippled at no armor and structure 3 or less") });
    expect(damage?.met).toBe(false);
    expect(move?.text).toContain("Move 8 of 8");
    expect(crippleChecks(play, walker).some((c) => c.met)).toBe(crippled(play, walker, "asce"));
    const slow = { ...play, armor: 2, structure: 5, moveHits: ["immobile" as const] };
    expect(crippleChecks(slow, walker).find((c) => c.id === "move")?.met).toBe(true);
    const spent = { ...play, armor: 4, structure: 5, crits: { engine: 0, fireControl: 0, weapon: 3 } };
    expect(crippleChecks(spent, walker).find((c) => c.id === "damage")?.met).toBe(true);
    // A condition that cannot apply is left out: no damage on the card, no Move on the card.
    const still = { ...walker, damage: { s: { value: 0 }, m: { value: 0 }, l: { value: 0 } }, move: [] };
    expect(crippleChecks(newTable("f", [still]).units[0]?.play as PlayState, still).map((c) => c.id)).toEqual(["structure"]);
  });

  it("takes outside heat on a unit that builds none as damage with no cap, and a vehicle rolls its motive damage", () => {
    const foot = { ...walker, type: "CI", armor: 2, structure: 6 };
    const after = endTurn(setUnit(newTable("f", [foot]), 0, { external: 3 }), [foot], () => 7);
    expect(after.units[0]?.play).toMatchObject({ armor: 0, structure: 5 });
    const tank = { ...walker, type: "CV", move: [{ mode: "t", inches: 6 }] };
    const hit = endTurn(setUnit(newTable("f", [tank]), 0, { external: 1 }), [tank], () => 7);
    expect(hit.last.some((l) => l.event.text.startsWith("Motive roll 7"))).toBe(true);
  });

  it("names the roll and the table row, and adds fire control and heat to the to-hit", () => {
    expect(critRow(walker, 10).text).toBe("Critical roll 10: Fire control hit (row 10 of the 'Mech table, p. 50)");
    expect(critRow({ ...walker, type: "BA" }, 3)).toMatchObject({ kind: "weapon" });
    expect(motiveRow({ ...walker, type: "CV", move: [{ mode: "h", inches: 10 }] }, 10).text).toContain("10 + 1 = 11");
    const play = { ...newTable("f", [walker]).units[0]?.play, heat: 2, crits: { engine: 0, fireControl: 1, weapon: 0 } } as PlayState;
    expect(attackModifier(play, walker)).toBe(4);
  });

  it("notes each roll at the End Phase, and takes outside heat and a chosen spike into the heat", () => {
    const hot = { ...walker, ov: 2 };
    let table = setUnit(stageHit(newTable("f", [hot]), 0, { damage: 6 }), 0, { attacked: true, external: 2, deliberate: true });
    table = endTurn(table, [hot], () => 10);
    expect(table.last.some((l) => l.event.text.startsWith("Critical roll 10: Fire control hit"))).toBe(true);
    expect(table.units[0]?.play.heat).toBe(3);
    expect(table.units[0]).toMatchObject({ external: 0, deliberate: false });
    expect(applyMotive(table.units[0]?.play as PlayState, "half").moveHits).toEqual(["motive-half"]);
  });

  it("sheds 1 heat for a unit that ends the turn in water 1 inch deep or more (ASCE p. 53)", () => {
    const cards = [card(2, 2), card(2, 2)];
    let table = setUnit(setUnit(newTable("f", cards), 0, { attacked: true, inWater: true }), 1, { attacked: true });
    table = { ...table, units: table.units.map((u) => ({ ...u, play: { ...u.play, heat: 2 } })) };
    expect(endTurn(table, cards, dice).units.map((u) => u.play.heat)).toEqual([1, 2]);
  });
});

describe("Initiative at the table (ASCE pp. 31-32)", () => {
  const three = newTable("f", [card(2, 2), card(2, 2), card(2, 2)]);

  it("the loser moves first; equal numbers alternate one at a time", () => {
    expect(tableInitiative(three, { ours: 9, theirs: 5, theirUnits: 3 })).toEqual({
      winner: "us",
      order: [
        { side: "them", count: 1 }, { side: "us", count: 1 },
        { side: "them", count: 1 }, { side: "us", count: 1 },
        { side: "them", count: 1 }, { side: "us", count: 1 },
      ],
    });
  });

  it("a side with twice as many units moves them in proportion, and a tie rolls again", () => {
    expect(tableInitiative(three, { ours: 4, theirs: 8, theirUnits: 6 }).order).toEqual([
      { side: "us", count: 1 }, { side: "them", count: 2 },
      { side: "us", count: 1 }, { side: "them", count: 2 },
      { side: "us", count: 1 }, { side: "them", count: 2 },
    ]);
    expect(tableInitiative(three, { ours: 7, theirs: 7, theirUnits: 3 })).toEqual({ winner: "tie", order: [] });
  });

  it("is kept for the turn and cleared when the turn ends", () => {
    const rolled = withInitiative(three, { ours: 9, theirs: 5, theirUnits: 3 });
    expect(rolled.initiative).toEqual({ ours: 9, theirs: 5, theirUnits: 3 });
    expect(endTurn(rolled, [card(2, 2), card(2, 2), card(2, 2)], dice).initiative).toBeUndefined();
  });
});

describe("kill scoring at the table (ASCE p. 127)", () => {
  it("basic kills score by type, PV kills by base PV, half (rounded normally) for a unit that destroyed itself", () => {
    expect(killValue("BM", 40, "basic")).toBe(5);
    expect(killValue("DS", 40, "basic")).toBe(10);
    expect(killValue("CI", 9, "basic", true)).toBe(1);
    expect(killValue("BM", 33, "pv")).toBe(33);
    expect(killValue("BM", 33, "pv", true)).toBe(17);
    expect(killValue("MS", 20, "basic")).toBe(0);
  });

  it("our destroyed units score for them, withdrawn ones do not; the kills we enter score for us", () => {
    const cards = [{ ...card(2, 2), type: "BM", pv: 30 }, { ...card(2, 2), type: "CV", pv: 20 }, { ...card(2, 2), type: "BA", pv: 18 }];
    let table = newTable("f", cards);
    table = { ...table, units: table.units.map((u, i) => ({ ...u, play: { ...u.play, destroyed: i < 2, escaped: i === 1 } })) };
    expect(scoreTable(table, cards)).toEqual({ ours: 0, theirs: 5, losses: [{ index: 0, vp: 5 }] });
    table = withScore(table, { method: "pv", kills: [{ type: "BM", pv: 41 }, { type: "CV", pv: 25, self: true }], selfDestroyed: [0] });
    expect(scoreTable(table, cards)).toEqual({ ours: 54, theirs: 15, losses: [{ index: 0, vp: 15 }] });
  });
});

describe("optional Engine Explosions at the table (ASCE pp. 161-162)", () => {
  const mech = { ...card(1, 2), type: "BM", size: 3, move: [{ inches: 10, mode: "" }] } as unknown as AsCard;

  it("the blast falls off with distance and grows with LG, VLG and SLG", () => {
    expect(explosionDamage(mech, 1)).toBe(3);
    expect(explosionDamage(mech, 3)).toBe(1);
    expect(explosionDamage(mech, 5)).toBe(0);
    expect(explosionDamage(mech, 7)).toBe(0);
    const big = ({ ...mech, size: 4, specials: [{ code: "VLG", values: [] }] } as unknown as AsCard);
    expect([explosionDamage(big, 2), explosionDamage(big, 4), explosionDamage(big, 6)]).toEqual([12, 6, 3]);
  });

  it("only a kill with 3 or more points to spare rolls, and only with the rule on; a 12 explodes", () => {
    let table = stageHit(newTable("f", [mech]), 0, { damage: 6 });
    expect(overkill(table.units[0]!.play)).toBe(3);
    expect(endTurn(table, [mech], () => 12).last.some((l) => l.event.id === "explosion")).toBe(false);
    table = withEngineExplosions(table, true);
    expect(endTurn(table, [mech], () => 12).last.some((l) => l.event.id === "explosion")).toBe(true);
    expect(endTurn(table, [mech], () => 7).last.find((l) => l.event.id === "explosion-roll")?.event.text).toMatch(/without a fireball/);
    const close = withEngineExplosions(stageHit(newTable("f", [mech]), 0, { damage: 5 }), true);
    expect(endTurn(close, [mech], () => 12).last.some((l) => l.event.id.startsWith("explosion"))).toBe(false);
  });
});

describe("optional Morale at the table (ASCE pp. 169-170)", () => {
  const mech = { ...card(4, 4), type: "BM", size: 2, move: [{ inches: 10, mode: "" }], damage: { s: { value: 2, minimal: false }, m: { value: 2, minimal: false }, l: { value: 1, minimal: false } } } as unknown as AsCard;

  it("the Target Number is Skill plus the table's terms; Large units, drones and units with no Move are exempt", () => {
    expect(moraleTarget(mech, 4, {})).toBe(2);
    expect(moraleTarget({ ...mech, type: "SV" }, 4, { routed: true, shaken: "cruise" })).toBe(12);
    expect(moraleTarget({ ...mech, type: "CI" }, 4, { ironWill: true, shaken: "inferno" })).toBe(5);
    const play = newTable("f", [mech]).units[0]!.play;
    expect(moraleExempt(mech, play)).toBe(false);
    expect(moraleExempt(({ ...mech, specials: [{ code: "LG", values: [] }] } as unknown as AsCard), play)).toBe(true);
    expect(moraleExempt({ ...mech, move: [] }, play)).toBe(true);
  });

  it("damage that cripples calls for a check; a miss routs, and a routed unit rolls each End Phase to recover", () => {
    // 7 damage leaves no armor and 1 of 4 structure: crippled.
    let table = withMorale(stageHit(newTable("f", [mech]), 0, { damage: 7 }), true);
    const seq = [7, 3];
    let after = endTurn(table, [mech], () => seq.shift() ?? 3, [], [6]);
    expect(after.last.find((l) => l.event.id === "morale-check")?.event.text).toMatch(/breaks/);
    expect(after.units[0]!.routed).toBe(true);
    after = endTurn(after, [mech], () => 12, [], [6]);
    expect(after.last.find((l) => l.event.id === "morale-recover")?.event.text).toMatch(/recovers/);
    expect(after.units[0]!.routed).toBeUndefined();
    // Without the rule: no check.
    table = stageHit(newTable("f", [mech]), 0, { damage: 7 });
    expect(endTurn(table, [mech], () => 1).last.some((l) => l.event.id.startsWith("morale"))).toBe(false);
  });

  it("a unit hit by a cruise missile checks even unhurt; turning the rule off clears the marks", () => {
    const table = setShaken(withMorale(newTable("f", [mech]), true), 0, "cruise");
    const after = endTurn(table, [mech], () => 3);
    expect(after.units[0]!.routed).toBe(true);
    expect(after.units[0]!.shaken).toBeUndefined();
    expect(withMorale(after, false).units[0]!.routed).toBeUndefined();
  });
});
