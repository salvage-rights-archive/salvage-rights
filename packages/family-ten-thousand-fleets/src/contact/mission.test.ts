import { describe, expect, it } from "vitest";
import { isContactResult, parseContactResult } from "./contract";
import {
  COVER_WALLS,
  HOLD_SECONDS,
  MISSION_SECONDS,
  NO_INTENT,
  OBJECTIVE,
  blockedByCover,
  createMission,
  advance,
  fireAt,
  presentedArc,
  resultOf,
  seededRng,
  type MissionState,
} from "./mission";

const rng = (): (() => number) => seededRng(918273);

const run = (state: MissionState, seconds: number, intent = NO_INTENT): MissionState => {
  let next = state;
  for (let step = 0; step < seconds * 2; step += 1) {
    next = advance(next, intent, 0.5, seededRng(state.seed + step));
  }
  return next;
};

describe("the contact mission", () => {
  it("starts with two four-trooper stands and a marker between them", () => {
    const state = createMission(918273);
    expect(state.blue.troopers).toBe(4);
    expect(state.red.troopers).toBe(4);
    expect(state.blue.rounds).toBeGreaterThan(0);
    expect(state.over).toBe(false);
    expect(state.heldBy).toBe("none");
  });

  it("reads the arc a stand presents from the geometry", () => {
    const at = { x: 0, z: 0 };
    expect(presentedArc(0, at, { x: 0, z: 100 })).toBe("front");
    expect(presentedArc(0, at, { x: 100, z: 0 })).toBe("side");
    expect(presentedArc(0, at, { x: 0, z: -100 })).toBe("rear");
  });

  it("refuses a shot through a wall, with the reason stated", () => {
    const wall = COVER_WALLS[0];
    expect(wall).toBeDefined();
    const from = { x: 100, z: 200 };
    const to = { x: 200, z: 200 };
    expect(blockedByCover(from, to)).toBe(true);
    expect(blockedByCover({ x: 100, z: 100 }, { x: 120, z: 100 })).toBe(false);

    const state = createMission(1);
    const placed: MissionState = {
      ...state,
      blue: { ...state.blue, x: from.x, z: from.z, cooldown: 0 },
      red: { ...state.red, x: to.x, z: to.z, cooldown: 0 },
    };
    const shot = fireAt(placed, "blue", rng());
    expect(shot.fired).toBe(false);
    expect(shot.reason).toBe("The wall blocks the shot.");
    expect(shot.state.blue.rounds).toBe(state.blue.rounds);
  });

  it("spends rounds and sets the cooldown when a burst goes out", () => {
    const state = createMission(4);
    const placed: MissionState = {
      ...state,
      // North of the walls: the marker's own line is blocked, which is the point of the yard's cover.
      blue: { ...state.blue, x: OBJECTIVE.x - 60, z: 80, cooldown: 0 },
      red: { ...state.red, x: OBJECTIVE.x + 60, z: 80, cooldown: 0 },
    };
    const shot = fireAt(placed, "blue", seededRng(7));
    expect(shot.fired).toBe(true);
    expect(shot.state.blue.rounds).toBeLessThan(placed.blue.rounds);
    expect(shot.state.blue.cooldown).toBeGreaterThan(0);
    // A second pull before the cooldown expires is refused.
    expect(fireAt(shot.state, "blue", seededRng(8)).reason).toBe("The weapon is still cooling.");
  });

  it("walks the player's stand where the intent points", () => {
    const state = createMission(2);
    const before = { x: state.blue.x, z: state.blue.z };
    const moved = advance(state, { moveX: 1, moveZ: 0, fire: false }, 1, seededRng(3));
    expect(moved.blue.x).toBeGreaterThan(before.x);
    expect(Math.abs(moved.blue.z - before.z)).toBeLessThan(1);
  });

  it("is deterministic from its seed and intent", () => {
    const play = (): string => {
      let state = createMission(4242);
      for (let step = 0; step < 120; step += 1) {
        state = advance(state, { moveX: step < 60 ? 1 : -1, moveZ: 0.2, fire: step % 9 === 0 }, 0.25, seededRng(1000 + step));
      }
      return JSON.stringify(resultOf(state, { battleId: "b", hex: "D4" }));
    };
    expect(play()).toBe(play());
  });

  it("ends when blue holds the marker long enough", () => {
    const state: MissionState = {
      ...createMission(5),
      blue: { ...createMission(5).blue, x: OBJECTIVE.x, z: OBJECTIVE.z },
      red: { ...createMission(5).red, x: 380, z: 20, troopers: 0 },
    };
    const done = run(state, HOLD_SECONDS + 2);
    expect(done.over).toBe(true);
    expect(done.winner).toBe("blue");
  });

  it("ends when the last blue trooper is down", () => {
    const base = createMission(6);
    const state: MissionState = { ...base, blue: { ...base.blue, troopers: 0 } };
    const done = advance(state, NO_INTENT, 0.5, seededRng(6));
    expect(done.over).toBe(true);
    expect(done.winner).toBe("red");
  });

  it("ends at the clock, awarding the marker to whoever holds it", () => {
    const base = createMission(7);
    const state: MissionState = {
      ...base,
      seconds: MISSION_SECONDS - 0.5,
      blue: { ...base.blue, x: OBJECTIVE.x, z: OBJECTIVE.z, troopers: 4 },
      red: { ...base.red, troopers: 0 },
    };
    // Red is down, so the clock is not what ends this one; move red back to keep the field live.
    const live: MissionState = {
      ...state,
      red: { ...base.red, x: 20, z: 20, troopers: 4 },
    };
    const done = advance(live, NO_INTENT, 0.5, seededRng(7));
    expect(done.over).toBe(true);
    expect(done.winner).toBe("blue");
  });

  it("reports a result that validates against the hand-off schema", () => {
    const state = run(createMission(11), 12, { moveX: 0.4, moveZ: -0.2, fire: true });
    const result = resultOf(state, { battleId: "8d1c", hex: "D4", scenarioId: "contact-yard" });
    expect(isContactResult(result)).toBe(true);
    // It survives a round trip through JSON, which is how the hand-off actually travels.
    expect(parseContactResult(JSON.stringify(result))?.winner).toBe(result.winner);
    expect(result.casualties[0]?.troopersLeft).toBeLessThanOrEqual(4);
    expect(result.ammo[0]?.rounds).toBeGreaterThanOrEqual(0);
    expect(result.durationSeconds).toBeGreaterThan(0);
  });
});
