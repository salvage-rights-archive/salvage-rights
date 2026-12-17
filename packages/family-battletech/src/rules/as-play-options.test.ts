// The optional and rarer rules a unit's play state follows: conditions, interference, aerospace damage, coolant, HarJel, ejection and
// self-destruct (ASCE pp. 58-64, 83-90, 161-162, 180-188).
import { describe, expect, it } from "vitest";
import { conditionParts } from "./aces-resolve";
import { applyEndPhase, controlTarget, critOfRoll, currentDamage, currentMove, damageThreshold, isImmobile, newPlayState, stage } from "./as-play";
import type { EndPhaseInput, PlayState, RollKind } from "./as-play";
import { attackModifier, crewStays, earthquake, endTurn, hitNow, leaveUnit, newTable, resetTable, setSelfDestruct, setUnit, withEjection, withEnvironment, withMorale, withUnitGround } from "./as-table";
import { newAsUnit } from "./as-unit";
import type { AsCard } from "./as-unit";

const card = (over: Partial<AsCard> = {}): AsCard => ({ ...newAsUnit("x").card, type: "BM", armor: 4, structure: 3, move: [{ mode: "", inches: 8 }], tmm: 2, damage: { s: { value: 4 }, m: { value: 4 }, l: { value: 2 } }, specials: [], ...over });
const spec = (...codes: string[]) => codes.map((code) => ({ code, values: [], raw: code }));
/** Dice by kind; 7 (no critical) where nothing is given. */
const dice = (by: Partial<Record<RollKind, number>> = {}) => (kind?: RollKind) => by[kind ?? "crit"] ?? (kind === "d6" ? 4 : 7);
const end = (state: PlayState, c: AsCard, input: Partial<EndPhaseInput> = {}) => applyEndPhase(state, c, { roll: dice(), ...input });
const inches = (state: PlayState, c: AsCard) => currentMove(state, c)[0]?.inches;

describe("interference and shutdown from a hit", () => {
  it("jams the unit for the turn after, then clears", () => {
    const c = card();
    const jammed = end(stage(newPlayState(c), { damage: 0, jams: "move" }), c).state;
    expect(jammed.jammed).toBe("move");
    expect(inches(jammed, c)).toBe(6);
    expect(attackModifier(jammed, c)).toBe(1);
    expect(conditionParts({ card: c, play: jammed }, false)).toMatchObject([{ id: "jammed", value: 1 }]);
    expect(end(jammed, c).state.jammed).toBeUndefined();
  });

  it("shuts it down for the next turn and lets it restart", () => {
    const c = card();
    const stopped = end(stage(newPlayState(c), { damage: 0, stops: true }), c).state;
    expect(stopped.shutdown).toBe(true);
    expect(end(stopped, c).state.shutdown).toBe(false);
  });
});

describe("armor, coolant and repair specials", () => {
  it("moves critical rolls for CR and IRA", () => {
    expect(critOfRoll(card({ specials: spec("CR") }), "asce", 2)).toBe("none");
    expect(critOfRoll(card({ specials: spec("IRA") }), "asce", 12)).toBe("engine");
    expect(critOfRoll(card({ specials: spec("IRA") }), "asce", 2, false)).toBe(critOfRoll(card(), "asce", 2));
  });

  it("flushes coolant, and a 1 strikes the system off", () => {
    const c = card({ specials: spec("RHS") });
    const hot = { ...newPlayState(c), heat: 2 };
    expect(end(hot, c, { attacked: true, flush: true }).state.heat).toBe(1);
    const failed = end(hot, c, { attacked: true, flush: true, roll: dice({ d6: 1 }) }).state;
    expect(failed).toMatchObject({ heat: 2, flushSpent: true });
    expect(end(failed, c, { attacked: true, flush: true }).state.heat).toBe(2);
  });

  it("repairs armor with HarJel only while some is left", () => {
    const c = card({ specials: spec("BHJ3") });
    expect(end(stage(newPlayState(c), { damage: 3 }), c).state.armor).toBe(3);
    expect(end(stage(newPlayState(c), { damage: 4 }), c).state.armor).toBe(0);
  });

  it("vents an ammunition hit through prototype CASE on 3 or more", () => {
    const hit = stage(newPlayState(card()), { damage: 5 });
    const c = card({ specials: spec("CASEP") });
    const ammo = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].find((n) => critOfRoll(card(), "asce", n) === "ammo")!;
    expect(end(hit, c, { roll: dice({ crit: ammo, d6: 3 }) }).state.destroyed).toBe(false);
    expect(end(hit, c, { roll: dice({ crit: ammo, d6: 2 }) }).state.destroyed).toBe(true);
  });
});

describe("the ground and the air", () => {
  it("heats a 'Mech in fire and burns a vehicle, but not a fire-resistant one", () => {
    const mech = card();
    expect(end(newPlayState(mech), mech, { attacked: true, ground: "fire" }).state.heat).toBe(1);
    const tank = card({ type: "CV", move: [{ mode: "t", inches: 8 }] });
    expect(end(newPlayState(tank), tank, { ground: "fire" }).state.armor).toBe(3);
    const proof = { ...tank, specials: spec("FR") };
    expect(end(newPlayState(proof), proof, { ground: "fire" }).state.armor).toBe(4);
  });

  it("checks a damaged unit for a breach in vacuum: 8 or more, 10 in trace air", () => {
    const c = card();
    const hit = stage(newPlayState(c), { damage: 1 });
    const breach = (atmosphere: "vacuum" | "trace", n: number) => end({ ...hit, atmosphere }, c, { roll: dice({ breach: n }) }).events.some((e) => e.id === "vacuum-breach");
    expect([breach("vacuum", 8), breach("vacuum", 7), breach("trace", 9), breach("trace", 10)]).toEqual([true, false, false, true]);
  });
});

describe("aerospace units", () => {
  const fighter = card({ type: "AF", armor: 9, structure: 3, move: [{ mode: "a", inches: 6 }], tmm: null });
  it("rolls a critical for one hit over the threshold, armor or not", () => {
    expect(damageThreshold(fighter)).toBe(3);
    const ids = (damage: number) => end(stage(newPlayState(fighter), { damage }), fighter).events.map((e) => e.id);
    expect(ids(4)).toContain("threshold");
    expect(ids(3)).not.toContain("threshold");
  });

  it("falls one altitude on a failed Control Roll and crashes from Low", () => {
    const at = (altitude: 1 | 3) => stage({ ...newPlayState(fighter), altitude }, { damage: 1 });
    expect(controlTarget(newPlayState(fighter), 4)).toBe(6);
    expect(end(at(3), fighter, { roll: dice({ control: 5 }) }).state.altitude).toBe(2);
    expect(end(at(3), fighter, { roll: dice({ control: 6 }) }).state.altitude).toBe(3);
    expect(end(at(1), fighter, { roll: dice({ control: 2 }) }).state).toMatchObject({ altitude: 0, destroyed: true });
  });

  it("loses a quarter of its damage to a DropShip's Weapon Hit", () => {
    const ship = card({ type: "DS", damage: { s: { value: 8 }, m: { value: 4 }, l: { value: 1 } } });
    const state = newPlayState(ship);
    const d = currentDamage({ ...state, crits: { ...state.crits, weapon: 1 } }, ship);
    expect([d.s?.value, d.m?.value, d.l?.value]).toEqual([6, 3, 0]);
  });
});

describe("the table's conditions and options", () => {
  const tank = card({ type: "CV", move: [{ mode: "t", inches: 8 }] });
  it("copies conditions to every unit, counts them, and keeps them and the options through a reset", () => {
    const table = withMorale(withEjection(withEnvironment(newTable("f", [tank]), { light: "night", gravity: 2 }), true), true);
    const play = table.units[0]!.play;
    expect(inches(play, tank)).toBe(4);
    expect(attackModifier(play, tank)).toBe(2);
    const again = resetTable({ ...table, turn: 5 }, [tank]);
    expect(again).toMatchObject({ turn: 1, morale: true, ejection: true, environment: { light: "night", gravity: 2 } });
    expect(again.units[0]?.play.environment).toEqual({ light: "night", gravity: 2 });
    expect(withEnvironment(table, undefined).units[0]?.play.environment).toBeUndefined();
  });

  it("shakes ground units from strength 8 and is over with the turn", () => {
    const quake = earthquake(newTable("f", [tank]), [tank], 9, dice());
    expect(quake.units[0]?.play.armor).toBe(3);
    expect(quake.last[0]).toMatchObject({ index: -1 });
    expect(attackModifier(quake.units[0]!.play, tank)).toBe(4);
    expect(earthquake(newTable("f", [tank]), [tank], 7, dice()).units[0]?.play.armor).toBe(4);
    expect(endTurn(quake, [tank], dice()).environment).toBeUndefined();
  });

  it("applies damage at once and clears the ground at the end of the turn", () => {
    const hit = hitNow(newTable("f", [tank]), 0, tank, 2, dice({ motive: 2 }));
    expect(hit.units[0]?.play).toMatchObject({ armor: 2, staged: [] });
    const burning = withUnitGround(hit, 0, "fire");
    expect(endTurn(burning, [tank], dice({ motive: 2 })).units[0]).toMatchObject({ play: { armor: 1 } });
    expect(endTurn(burning, [tank], dice({ motive: 2 })).units[0]?.ground).toBeUndefined();
  });

  it("hurts a 'Mech that overreaches in low gravity for a third turn", () => {
    const c = card();
    let table = withEnvironment(newTable("f", [c]), { gravity: 0.5 });
    for (let i = 0; i < 3; i += 1) table = endTurn(setUnit(table, 0, { overMoved: true }), [c], dice());
    expect(table.units[0]?.play.moveHits).toHaveLength(1);
  });

  it("leaves an abandoned unit standing, and never underwater", () => {
    const c = card();
    const left = leaveUnit(withEjection(newTable("f", [c]), true), 0, c, 4, dice());
    const play = left.units[0]!.play;
    expect(play.abandoned).toBe(true);
    expect(isImmobile(play, c)).toBe(true);
    expect(inches(play, c)).toBe(0);
    expect(crewStays({ ...newPlayState(c), submerged: "full" }, c)).toMatch(/underwater/);
  });

  it("blows a unit up in the End Phase after the one that armed it, unless the crew's roll fails", () => {
    const c = card();
    const armed = endTurn(setSelfDestruct(withEjection(newTable("f", [c]), true), 0, true), [c], dice());
    expect(armed.units[0]).toMatchObject({ selfDestruct: "armed", play: { destroyed: false } });
    const gone = endTurn(armed, [c], dice());
    expect(gone.units[0]?.play.destroyed).toBe(true);
    expect(gone.last.some((l) => l.event.id === "self-destruct")).toBe(true);
    const failed = leaveUnit(armed, 0, c, 8, () => 7);
    expect(failed.units[0]?.play.dead).toBe(true);
    const later = endTurn(failed, [c], dice()).units[0]?.play;
    expect(later).toMatchObject({ destroyed: false, shutdown: true });
  });
});
