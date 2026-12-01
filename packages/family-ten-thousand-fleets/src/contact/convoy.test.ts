import { describe, expect, it } from "vitest";
import { isContactResult } from "./contract";
import {
  ALTITUDE_M,
  NO_INTENT,
  PRONGHORN_MPS,
  RAID_SECONDS,
  ROAD_M,
  advanceConvoy,
  altitudeText,
  convoyResultOf,
  convoyRng,
  createConvoy,
  rangeTo,
  type ConvoyState,
} from "./convoy";

describe("the convoy", () => {
  it("starts three Pronghorns on the road and two Sakers on the ridge", () => {
    const state = createConvoy(5);

    expect(state.convoy).toHaveLength(4);
    expect(state.raiders).toHaveLength(2);
    expect(state.convoy[0]?.design.id).toBe("pronghorn");
    // Three APCs on the road and a Saker escort that the player can fly.
    expect(state.convoy.filter((entry) => entry.kind === "vehicle")).toHaveLength(3);
    expect(state.convoy.filter((entry) => entry.kind === "air")).toHaveLength(1);
    expect(state.raiders.every((raider) => raider.kind === "air")).toBe(true);
    expect(state.raiders[0]?.altitudeM).toBe(2 * ALTITUDE_M);
    expect(altitudeText(state.raiders[0]!)).toContain("band");
    expect(altitudeText(state.convoy[0]!)).toBe("ground");
  });

  it("drives at the table's speed when the throttle is open", () => {
    let state = createConvoy(5);
    const start = state.convoy[0]!.x;
    for (let tick = 0; tick < 50; tick += 1) {
      state = advanceConvoy(state, { ...NO_INTENT, throttle: 1 }, 0.1, convoyRng(5));
    }

    expect(state.convoy[0]!.x).toBeGreaterThan(start);
    expect(state.convoy[0]!.speed).toBeCloseTo(PRONGHORN_MPS, 5);
    // Five seconds at 7.2 m/s is 36 m, however many ticks it took.
    expect(state.convoy[0]!.x - start).toBeCloseTo(36, 0);
  });

  it("counts altitude as range, so a Saker is further away than it looks", () => {
    const state = createConvoy(5);
    const lead = state.convoy[0]!;
    const raider = state.raiders[0]!;
    const ground = Math.hypot(raider.x - lead.x, raider.z - lead.z) / 1000;

    expect(rangeTo(lead, raider)).toBeGreaterThan(ground);
  });
});

describe("the raid", () => {
  it("fires at the raiders and spends ammunition", () => {
    let state = createConvoy(7);
    const rng = convoyRng(7);
    for (let tick = 0; tick < 120; tick += 1) {
      state = advanceConvoy(state, { ...NO_INTENT, throttle: 1, fire: true }, 0.1, rng);
    }

    expect(state.convoy[0]!.rounds).toBeLessThan(state.convoy[0]!.startRounds);
    expect(state.log.some((line) => line.includes("Pronghorn"))).toBe(true);
  });

  it("lets the convoy through when the lead reaches the far end", () => {
    const base = createConvoy(3);
    const finish = (x: number): ConvoyState => ({
      ...base,
      convoy: base.convoy.map((entry, index) => (index === 0 ? { ...entry, x } : entry)),
    });
    const ended = advanceConvoy(
      finish(ROAD_M - 1),
      { ...NO_INTENT, throttle: 1 },
      1,
      convoyRng(3),
    );

    expect(ended.over).toBe(true);
    expect(ended.winner).toBe("blue");
  });

  it("ends on the clock when nobody has won", () => {
    const base = createConvoy(4);
    let state: ConvoyState = {
      ...base,
      seconds: RAID_SECONDS - 0.05,
      convoy: base.convoy.map((entry) => ({ ...entry, speed: 0 })),
      // Empty raider bins, so the clock is the only thing that can end this run.
      raiders: base.raiders.map((raider) => ({ ...raider, rounds: 0 })),
    };
    state = advanceConvoy(state, NO_INTENT, 0.1, convoyRng(4));

    expect(state.over).toBe(true);
    expect(state.winner).toBe("draw");
  });

  it("emits the hand-off object", () => {
    const state = createConvoy(6);
    const result = convoyResultOf(state, { battleId: "battle-4", hex: "B7" });

    expect(isContactResult(result)).toBe(true);
    expect(result.objectives[0]?.id).toBe("convoy");
    expect(result.casualties.length).toBe(6);
  });
});

describe("flying the Saker", () => {
  it("seats the escort and climbs it a band", () => {
    const state = createConvoy(8);
    const escort = state.convoy.find((entry) => entry.kind === "air");
    expect(escort).toBeDefined();

    let flown: ConvoyState = state;
    for (let tick = 0; tick < 20; tick += 1) {
      flown = advanceConvoy(
        flown,
        { ...NO_INTENT, seat: escort!.id, throttle: 1, climb: 1 },
        0.1,
        convoyRng(8),
      );
    }
    const seated = flown.convoy.find((entry) => entry.id === escort!.id);

    expect(flown.seat).toBe(escort!.id);
    expect(seated?.altitude).toBeGreaterThan(escort!.altitude);
    expect(seated?.altitudeM).toBeGreaterThan(escort!.altitudeM);
    expect(seated?.x).toBeGreaterThan(escort!.x);
  });

  it("keeps the convoy's win about the lead APC, not the flown seat", () => {
    const state = createConvoy(8);
    const escort = state.convoy.find((entry) => entry.kind === "air")!;
    const lead = state.convoy.find((entry) => entry.kind === "vehicle")!;
    const flown: ConvoyState = {
      ...state,
      seat: escort.id,
      convoy: state.convoy.map((entry) =>
        entry.id === lead.id ? { ...entry, x: ROAD_M + 5 } : entry,
      ),
    };

    expect(advanceConvoy(flown, NO_INTENT, 0.1, convoyRng(8)).winner).toBe("blue");
  });
});
