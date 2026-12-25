// Leaving a 'Mech (Stardate Vol. 3 No. 2, pp. 72-76): the ejection and landing rolls with their mishaps, climbing out and back in, and the turns after.
import { describe, expect, it } from "vitest";
import { playBoard, type BoardOrder, type Play } from "./board-actions";
import { isOut, damageAt } from "./damage";
import { bailoutWords, climbProblem, cockpitTurn, ejectProblem, ejectionOrder, ejectionTerms, hexBeside, landingTerms, pivotProblem, returnProblem, structureLost, warriorPoints, type EjectionOrder } from "./ejection";
import { endPhase } from "./endphase";
import { emptyMap, neighbours, setHex } from "./format";
import { CLIMB_MISHAPS, EJECTION_ID, EJECTION_MISHAPS, LANDING_MISHAPS, landingGround, mishapAt, pilotingLevel, pointsText } from "./options/ejection";
import { NO_RULES, NO_SELECTION, withOption, withSetting } from "./play-options";
import { rulesFor } from "./play-options-registry";
import { slotsOf, testMech, withHits } from "./test-mech";
import { startTurn } from "./turn";
import { readBoard, type BoardUnit, type Facing } from "./units";

const map = emptyMap("Field", 9, 9);
const on = withOption(NO_SELECTION, EJECTION_ID, true);
const rules = rulesFor(on, "total-warfare");
const spot = { column: 5, row: 5 };
const mech = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ side: 0, ...spot, ...patch });
const play = (units: BoardUnit[], seed = 1, ground = map): Play => ({ map: ground, units, turn: { ...startTurn(), seed }, rules, names: ["Red", "Blue"] });
const EJECT: EjectionOrder = { kind: "eject", at: spot, pivot: 0 };
const CLIMB: EjectionOrder = { kind: "climb", at: spot };

/** The first result of an order, over many seeds, whose line matches. */
function firstLike(unit: BoardUnit, order: EjectionOrder, like: RegExp, others: BoardUnit[] = [], ground = map): { unit: BoardUnit; line: string } {
  for (let seed = 1; seed < 30000; seed += 1) {
    const result = ejectionOrder(play([unit, ...others], seed, ground), order, unit);
    if ("error" in result) throw new Error(result.error);
    const line = result.lines?.join(" ") ?? "";
    if (like.test(line)) return { unit: result.units?.[0] as BoardUnit, line };
  }
  throw new Error(`no seed gives ${String(like)}`);
}

describe("the tables", () => {
  it("are the magazine's (pp. 75-76)", () => {
    expect(EJECTION_MISHAPS.map((row) => [pointsText(row), row.landing, row.seat])).toEqual([
      ["1", 0, "clear"], ["3", 0, "clear"], ["5", 0, "clear"], ["1D6+2", 0, "clear"], ["2D6", -1, "clear"], ["2D6", -2, "clear"], ["3D6", -3, "clear"], ["4D6", -4, "clear"], ["4D6", 0, "stuck"], ["0", 0, "explodes"],
    ]);
    expect(LANDING_MISHAPS.map(pointsText)).toEqual(["1", "3", "5", "1D6", "1D6+2", "2D6", "3D6", "4D6", "5D6", "6D6", "8D6", "0"]);
    expect(CLIMB_MISHAPS.map((row) => [pointsText(row), row.trapped])).toEqual([
      ["1", undefined], ["3", undefined], ["5", undefined], ["1D6", 1], ["1D6+3", 2], ["2D6", 3], ["2D6+3", 5], ["3D6", "for good"], ["0", "for good"], ["0", undefined],
    ]);
    expect(mishapAt(EJECTION_MISHAPS, 25).seat).toBe("explodes");
    expect((["building", "woods", "pavement", "clear", "depth-2", "rubble", "sand"] as const).map((kind) => landingGround(kind).value)).toEqual([-4, -3, -2, -1, 0, -4, -1]);
  });

  it("read the Piloting number as MechWarrior's level: Green 1, Regular 3, Veteran 4, Elite 5", () => {
    expect([7, 5, 4, 3, 9].map(pilotingLevel)).toEqual([1, 3, 4, 5, 0]);
  });
});

describe("ejecting", () => {
  it("adds the modifiers of p. 74", () => {
    expect(ejectionTerms(mech())).toEqual([{ label: "Piloting level", value: 3 }]);
    const worn = withHits(mech({ pilotHits: 2, headHits: 2, struck: true, prone: true, pending: [{ label: "x", modifier: 0, fall: true }] }), "CT", 3);
    expect(ejectionTerms(worn).map((term) => term.value)).toEqual([3, -2, -1, -2, -2, -3, -5]);
    expect(ejectionTerms(mech({ phaseDamage: 5 })).map((term) => term.value)).toEqual([3, -1]);
  });

  it("adds the ground, the drop, the unit there and the wounds to the landing (p. 75)", () => {
    const there = { column: 5, row: 4 };
    const values = (units: BoardUnit[], unit = mech(), ground = map, seat = 0): number[] => landingTerms(ground, units, unit, there, seat).map((term) => term.value);
    expect(values([])).toEqual([-1]);
    expect(values([testMech({ side: 1, ...there })])).toEqual([-1, -4, -2]);
    expect(values([testMech({ side: 0, ...there })])).toEqual([-1, -4]);
    expect(values([testMech({ side: 1, ...there, pilotHits: 6 })])).toEqual([-1, -4]);
    expect(values([{ ...testMech({ side: 1, ...there }), role: "vehicle" }])).toEqual([-1, -3, -2]);
    const foot: BoardUnit = { id: "f", name: "Foot", tons: 0, side: 1, ...there, facing: 0, role: "infantry", move: 1, spent: 0 };
    expect(values([foot])).toEqual([-1, -2]);
    expect(values([{ ...foot, side: 0 }])).toEqual([-1]);
    // One hit is 10 points, so 13 points are two fives.
    expect(values([], mech({ pilotHits: 1, bailout: { points: 3 } }), setHex(setHex(map, 5, 5, { elevation: 3 }), 5, 4, { terrain: "woods", elevation: 1 }), -2)).toEqual([-3, -2, -2, -2]);
    expect(landingTerms(map, [], mech(), { column: 5, row: -1 })).toEqual([{ label: "open ground", value: -1 }]);
  });

  it("finds the next hex on every side as the board draws it", () => {
    for (const at of [{ column: 4, row: 4 }, { column: 5, row: 5 }]) {
      const beside = ([0, 1, 2, 3, 4, 5] as Facing[]).map((side) => hexBeside(at, side));
      const key = (hex: { column: number; row: number }): string => `${String(hex.column)},${String(hex.row)}`;
      expect(beside.map(key).sort()).toEqual(neighbours(map, at.column, at.row).map(key).sort());
    }
    expect(hexBeside({ column: 5, row: 5 }, 1)).toEqual({ column: 6, row: 5 });
    expect(hexBeside({ column: 4, row: 4 }, 1)).toEqual({ column: 5, row: 3 });
  });

  it("lands the warrior one or two hexes ahead and leaves the 'Mech empty", () => {
    const near = firstLike(mech(), EJECT, /a clean ejection.*1 hex north, at column 5, row 4.*a safe landing/);
    expect(near.unit.bailout).toEqual({ seat: true, at: { column: 5, row: 4 } });
    expect(isOut(near.unit)).toBe(true);
    expect(bailoutWords(near.unit)).toBe("Its warrior ejected and came down at column 5, row 4: 0 of 60 points taken.");
    expect(returnProblem(near.unit, rules)).toMatch(/not beside it/);
    expect(firstLike(mech({ facing: 3, twist: 1 }), EJECT, /2 hexes south-west/).unit.bailout?.at).toEqual({ column: 3, row: 6 });
    expect(firstLike(mech({ row: 1 }), { ...EJECT, at: { column: 5, row: 1 } }, /off the map/).unit.bailout?.at?.row).toBeLessThan(1);
  });

  it("turns the torso first on a Piloting Skill Roll, and ejects either way", () => {
    expect(firstLike(mech(), { ...EJECT, pivot: 1 }, /and turns it north-east\..*1 hex north-east/).unit.bailout?.at).toEqual({ column: 6, row: 5 });
    expect(firstLike(mech(), { ...EJECT, pivot: 1 }, /and it does not turn\..*1 hex north,/).unit.bailout?.at).toEqual({ column: 5, row: 4 });
    expect(pivotProblem(mech({ body: "quad" }))).toMatch(/no torso/);
    expect(pivotProblem(mech({ prone: true }))).toMatch(/prone/);
    expect(pivotProblem(mech())).toBeNull();
  });

  it("hurts, burns or kills the warrior on a mishap, ten points to a hit", () => {
    const bad = mech({ prone: true, headHits: 3 });
    expect(firstLike(bad, EJECT, /against 6, short by 3\. 5 points to the warrior from the ejection, 5 of 60 in all\..*a safe landing/).unit).toMatchObject({ bailout: { points: 5 } });
    const spun = firstLike(bad, EJECT, /short by 7\. .*the seat's spin/);
    expect(spun.line).toContain("- 3 (the seat's spin)");
    expect(warriorPoints(spun.unit)).toBeGreaterThanOrEqual(3);
    const stuck = firstLike(bad, EJECT, /short by 9\. .*does not leave the cockpit.*the cockpit is on fire/).unit;
    expect(stuck.bailout).toMatchObject({ seat: true, fire: true });
    expect(stuck.bailout?.at).toBeUndefined();
    expect(ejectProblem(map, { ...stuck, unconscious: false }, rules)).toMatch(/spent/);
    const dead = firstLike(mech({ prone: true, headHits: 5 }), EJECT, /seat explodes/).unit;
    expect(dead.pilotHits).toBe(6);
    expect(isOut(dead)).toBe(true);
  });

  it("breaks limbs and kills on a bad landing", () => {
    const woods = setHex(setHex(map, 5, 4, { terrain: "rubble" }), 5, 3, { terrain: "rubble" });
    const enemies = [testMech({ id: "a", name: "Foe", side: 1, column: 5, row: 4 }), testMech({ id: "b", name: "Foe", side: 1, column: 5, row: 3 })];
    const hurt = firstLike(mech(), EJECT, /lands on one side: .*[1-4] broken limbs?\./, enemies, woods);
    expect(hurt.unit.bailout?.broken).toBeGreaterThanOrEqual(1);
    expect(firstLike(mech(), EJECT, /hits an obstacle and is killed/, enemies, woods).unit.pilotHits).toBe(6);
  });

  it("is refused to a warrior who cannot, and under a roof", () => {
    expect(ejectProblem(map, mech(), NO_RULES)).toMatch(/not switched on/);
    expect(ejectProblem(map, mech({ pilotHits: 6 }), rules)).toMatch(/is dead/);
    expect(ejectProblem(map, mech({ unconscious: true }), rules)).toMatch(/unconscious/);
    expect(ejectProblem(map, mech({ bailout: { wait: 2 } }), rules)).toMatch(/trapped for 2 turns more/);
    expect(ejectProblem(map, mech({ bailout: { stuck: true } }), rules)).toMatch(/for good/);
    expect(ejectProblem(setHex(map, 5, 5, { terrain: "cave" }), mech(), rules)).toMatch(/roof/);
    const slots = slotsOf();
    const torso = mech({ slots: { ...slots, HD: (slots.HD ?? []).filter((slot) => slot.kind !== "cockpit"), CT: [...(slots.CT ?? []).slice(0, 10), { kind: "cockpit", label: "Cockpit" }, { kind: "none", label: "" }] } });
    expect(ejectProblem(map, torso, rules)).toMatch(/torso-mounted cockpit/);
    // A 'Mech with its engine gone still has a warrior to save.
    expect(ejectProblem(map, withHits(mech(), "CT", 0, 1, 2), rules)).toBeNull();
  });
});

describe("climbing out by hand", () => {
  it("counts the warrior's wounds and the structure lost, and takes the whole turn", () => {
    const locations = { ...mech().locations, LA: { armor: 0, structure: 0 }, CT: { armor: 0, rear: 0, structure: 14 } };
    expect(structureLost(mech())).toBe(0);
    expect(structureLost(mech({ locations }))).toBe(10);
    expect(firstLike(mech({ pilotHits: 1, locations }), CLIMB, /./).line).toMatch(/\+ 2 \(10 points taken\) \+ 10 \(internal structure lost\).*against Piloting level 3/);
    expect(climbProblem(mech({ spent: 1 }), rules)).toMatch(/whole turn/);
    expect(climbProblem(mech(), rulesFor(withSetting(on, EJECTION_ID, "climb", 0), "total-warfare"))).toMatch(/not switched on/);
  });

  it("puts the warrior beside the 'Mech, who may climb back in and fight from the next turn", () => {
    const out = firstLike(mech(), CLIMB, /and is out unhurt/).unit;
    expect(out.bailout).toEqual({ at: spot, hatch: true });
    expect(isOut(out)).toBe(true);
    expect(returnProblem(out, rules)).toMatch(/climbed out this turn/);
    const later: BoardUnit = { ...(cockpitTurn([out], 0, 1).units[0] as BoardUnit), fired: false };
    delete later.arms;
    expect(later.bailout).toEqual({ at: spot });
    const board = { map: "Field", mapFile: map, units: [later], edition: "total-warfare", options: on, turn: startTurn(1), log: [] };
    const order = (now: typeof board, what: BoardOrder): ReturnType<typeof playBoard> => playBoard(now as never, 0, what, 3);
    expect(order(board, { kind: "turn", at: spot, sides: 1 })).toEqual({ error: "There is no one in the cockpit of Hunchback." });
    const back = order(board, { kind: "return", at: spot });
    if ("error" in back) throw new Error(back.error);
    const aboard = back.board.units[0] as BoardUnit;
    expect(isOut(aboard)).toBe(false);
    expect(order({ ...board, units: [aboard] }, { kind: "move", from: spot, to: { column: 5, row: 4 }, jump: false })).toEqual({ error: "The warrior of Hunchback has climbed out or in, and it does nothing more this turn." });
    expect(returnProblem({ ...later, salvage: [] }, rules)).toMatch(/wreck/);
  });

  it("traps the warrior for some turns, then lets them out with no second roll", () => {
    const trapped = firstLike(mech(), CLIMB, /over by 5\. .*trapped for 2 turns\.$/).unit;
    expect(isOut(trapped)).toBe(false);
    const first = cockpitTurn([trapped], 0, 1);
    expect(first.units[0]?.bailout?.wait).toBe(1);
    const second = cockpitTurn(first.units, 0, 1);
    expect(second.lines).toEqual(["The warrior of Hunchback is no longer trapped, and may climb out."]);
    const free: BoardUnit = { ...(second.units[0] as BoardUnit), fired: false, unconscious: false };
    delete free.arms;
    const out = ejectionOrder(play([free]), CLIMB, free);
    if ("error" in out) throw new Error(out.error);
    expect(out.turn).toBeUndefined();
    expect(out.units?.[0]?.bailout?.at).toEqual(spot);
    expect(firstLike(mech(), CLIMB, /over by 9\. The warrior is trapped in the cockpit for good, and the cockpit is on fire\./).unit.bailout).toMatchObject({ stuck: true, fire: true });
  });
});

describe("the turns after", () => {
  it("burns the warrior until 8 or more puts the fire out", () => {
    const burning = mech({ bailout: { fire: true } });
    const results = Array.from({ length: 60 }, (_, index) => cockpitTurn([burning], 0, index + 1));
    const put = results.find((one) => /the fire is out/.test(one.lines[0] ?? ""));
    const on = results.find((one) => /burns on/.test(one.lines[0] ?? ""));
    expect(put?.units[0]?.bailout).toBeUndefined();
    expect(on?.units[0]?.bailout).toMatchObject({ fire: true, points: expect.any(Number) as number });
    // The other side's turn leaves it alone.
    expect(cockpitTurn([burning], 1, 1).units[0]).toBe(burning);
  });

  it("wakes a warrior outside, and notes damage since the 'Mech's last turn", () => {
    const cold = mech({ pilotHits: 1, unconscious: true, bailout: { at: { column: 5, row: 4 }, seat: true } });
    expect(Array.from({ length: 30 }, (_, index) => endPhase([cold], 0, index + 1, map, rules).units[0]?.unconscious)).toContain(undefined);
    const hit = damageAt(mech(), "HD", 2, false, 1).unit;
    expect(hit.headHits).toBe(1);
    const theirs = endPhase([hit], 1, 1, map, rules).units[0] as BoardUnit;
    expect(theirs.struck).toBe(true);
    expect(endPhase([theirs], 0, 1, map, rules).units[0]?.struck).toBeUndefined();
    expect(endPhase([hit], 1, 1, map).units[0]?.struck).toBeUndefined();
  });

  it("is kept on a saved board", () => {
    const unit = mech({ headHits: 2, struck: true, bailout: { at: { column: 5, row: -1 }, seat: true, points: 4, broken: 2 } });
    expect(readBoard(map, JSON.parse(JSON.stringify({ units: [unit] }))).units[0]).toMatchObject({ headHits: 2, struck: true, bailout: unit.bailout });
    const inside = mech({ bailout: { wait: 0, stuck: true, fire: true, hatch: true } });
    expect(readBoard(map, JSON.parse(JSON.stringify({ units: [inside] }))).units[0]?.bailout).toEqual(inside.bailout);
  });
});
