// Salvage from a wrecked 'Mech (Stardate Vol. 3 No. 4, pp. 220-222): the points left on a sheet, the die for each part, and who may search.
import { describe, expect, it } from "vitest";
import type { Play } from "./board-actions";
import { emptyMap } from "./format";
import { SALVAGE_ID, salvageOf } from "./options/mech-salvage";
import { NO_RULES, NO_SELECTION, withOption, withSetting } from "./play-options";
import { rulesFor } from "./play-options-registry";
import { partsLeft, salvageOrder, salvageProblem, salvageWords } from "./salvage";
import { testMech, withHits } from "./test-mech";
import { startTurn } from "./turn";
import { readBoard, type BoardUnit } from "./units";

const map = emptyMap("Field", 8, 8);
const on = withOption(NO_SELECTION, SALVAGE_ID, true);
const rules = rulesFor(on, "total-warfare");
const victor = testMech({ id: "v", name: "Victor", side: 0, column: 5, row: 5 });
/** The wreck: its warrior is dead, its left arm gone, and its engine, gyro and AC/20 hit once each. */
const wreck = (): BoardUnit => {
  const mech = testMech({ name: "Hunchback", side: 1, column: 4, row: 4, sinks: 12, pilotHits: 6 });
  return withHits(withHits({ ...mech, locations: { ...mech.locations, LA: { armor: 0, structure: 0 } } }, "CT", 0, 3), "RT", 0);
};
const play = (units: BoardUnit[], seed = 1): Play => ({ map, units, turn: { ...startTurn(), seed }, rules, names: ["Red", "Blue"] });
const points = (unit: BoardUnit): Record<string, number> => Object.fromEntries(partsLeft(unit).map((one) => [one.part, one.points]));

describe("'Mech salvage", () => {
  it("rounds the shares as the magazine's example and chart do (pp. 221-222)", () => {
    // Its Thunderbolt: 42 armor at half, 37 structure at a quarter, 2 hips at three quarters, 1 actuator at half.
    expect([salvageOf(42, 3), salvageOf(37, 2), salvageOf(2, 4), salvageOf(1, 3), salvageOf(11, 5), salvageOf(11, 6), salvageOf(11, 1)]).toEqual([21, 9, 1, 0, 11, 11, 0]);
    expect(Array.from({ length: 14 }, (_, index) => [2, 3, 4].map((die) => salvageOf(index + 1, die)))).toEqual([
      [0, 0, 0], [0, 1, 1], [0, 1, 2], [1, 2, 3], [1, 2, 3], [1, 3, 4], [1, 3, 5], [2, 4, 6], [2, 4, 6], [2, 5, 7], [2, 5, 8], [3, 6, 9], [3, 6, 9], [3, 7, 10],
    ]);
  });

  it("counts what the sheet has left: nothing from a lost location or a hit weapon, and the hits an engine and gyro could still take", () => {
    const left = points(wreck());
    expect(left).toMatchObject({ armor: 84, "internal structure": 75, "heat sinks": 12, engine: 2, gyro: 1, "life support": 2, sensors: 2, cockpit: 1, "AC/20 Ammo": 1, hips: 2, shoulders: 1, "Jump Jet": 1 });
    // The AC/20 is hit in one slot of two, and the Medium Laser and the hand went with the left arm.
    expect(Object.keys(left).filter((part) => ["AC/20", "Medium Laser", "hand actuators", "lower arm actuators"].includes(part))).toEqual([]);
    // A weapon counts its slots, as the magazine counts a launcher of three.
    expect(points(testMech())["AC/20"]).toBeGreaterThan(1);
    // A destroyed head gives none of its systems.
    const headless = wreck();
    expect(points({ ...headless, locations: { ...headless.locations, HD: { armor: 0, structure: 0 } } })).not.toHaveProperty("cockpit");
  });

  it("is for a wreck, once, and for the side that holds the field unless the table switches that off", () => {
    expect(salvageProblem([victor, wreck()], wreck(), 0, NO_RULES)).toMatch(/not switched on/);
    expect(salvageProblem([victor, wreck()], victor, 0, rules)).toMatch(/still in the fight\.$/);
    expect(salvageProblem([victor, wreck()], wreck(), 0, rules)).toBeNull();
    expect(salvageProblem([victor, wreck()], wreck(), 1, rules)).toMatch(/Victor is still in the fight, and only the side that holds the field/);
    expect(salvageProblem([victor, wreck()], wreck(), 1, rulesFor(withSetting(on, SALVAGE_ID, "field", 0), "total-warfare"))).toBeNull();
    expect(salvageProblem([victor], { ...wreck(), salvage: [] }, 0, rules)).toMatch(/searched already/);
  });

  it("rolls for each part, keeps the list on the wreck and tells it", () => {
    const result = salvageOrder(play([victor, wreck()]), { kind: "salvage", at: { column: 4, row: 4 } }, wreck(), 0);
    if ("error" in result) throw new Error(result.error);
    const list = result.units?.[1]?.salvage ?? [];
    expect(list.map((one) => [one.part, one.left])).toEqual(partsLeft(wreck()).map((one) => [one.part, one.points]));
    for (const one of list) expect([0, 1, 2, 3, 4].map((quarters) => Math.floor((one.left * quarters) / 4))).toContain(one.got);
    expect(result.turn?.seed).not.toBe(1);
    expect(result.lines?.[0]).toMatch(/^Red searches the wreck of Hunchback, [1-6] hours? of work \(Stardate Vol\. 3 No\. 4, pp\. 221-222\)\. /);
    expect(result.lines?.[0]).toContain(salvageWords(list));
    // A saved board keeps the list.
    expect(readBoard(map, JSON.parse(JSON.stringify({ units: result.units }))).units[1]?.salvage).toEqual(list);
  });

  it("puts the list in words", () => {
    expect(salvageWords([{ part: "armor", left: 42, got: 21 }, { part: "gyro", left: 1, got: 1 }, { part: "sensors", left: 2, got: 0 }])).toBe(
      "Salvage: armor 21 of 42, gyro 1 of 1. 22 points, an hour's work for one technician each; junk: sensors.",
    );
    expect(salvageWords([{ part: "armor", left: 1, got: 0 }])).toBe("Nothing on it is of use; junk: armor.");
  });
});
