// Line of sight by levels for Alpha Strike and Aces (Commander's Edition pp. 68-70).
import { describe, expect, it } from "vitest";
import { defaults } from "./as-calc";
import { AS_CALCULATORS, calculatorsFor } from "./as-battlefield";
import { asSight, sightAskOf, sightCalc, sightFlags, sightLevel, type SightAsk } from "./as-sight";

const none = { kind: "none" as const, level: 0 };
const ask = (patch: Partial<SightAsk> = {}): SightAsk => ({
  attacker: { body: "mech", ground: 0, depth: 0 },
  target: { body: "mech", ground: 0, depth: 0 },
  adjacent: false,
  nearAttacker: none,
  nearTarget: none,
  between: none,
  woods: { amount: 0, ground: 0 },
  inches: false,
  ...patch,
});
const run = (answers: Record<string, string>): string => sightCalc.run({ ...defaults(sightCalc), ...answers }).join(" ");

describe("unit heights (p. 69)", () => {
  it("counts a 'Mech 2 levels, a superheavy 3, a vehicle 1, a VTOL its elevation + 1", () => {
    expect(sightLevel({ body: "mech", ground: 3, depth: 0 }).level).toBe(5);
    expect(sightLevel({ body: "superheavy", ground: 0, depth: 0 }).level).toBe(3);
    expect(sightLevel({ body: "low", ground: 1, depth: 0 }).level).toBe(2);
    expect(sightLevel({ body: "airborne", ground: 2, depth: 0, elevation: 3 }).level).toBe(6);
    expect(sightLevel({ body: "large4", ground: 0, depth: 0 }).level).toBe(4);
  });

  it("stands a 'Mech on the bottom of water, under it at Depth 2, and floats a hovercraft", () => {
    expect(sightLevel({ body: "mech", ground: 0, depth: 2 })).toEqual({ level: 0, under: true });
    expect(sightLevel({ body: "mech", ground: 0, depth: 1 })).toEqual({ level: 1, under: false });
    expect(sightLevel({ body: "surface", ground: 0, depth: 3 })).toEqual({ level: 1, under: false });
  });
});

describe("intervening terrain (p. 70)", () => {
  it("lets two 'Mechs on level ground see over a level-1 hill but not a level-2 one", () => {
    expect(asSight(ask({ between: { kind: "hill", level: 1 } })).blocked).toBeNull();
    expect(asSight(ask({ between: { kind: "hill", level: 2 } })).blocked).toMatch(/hill/);
  });

  it("blocks a vehicle behind a level-1 rise next to it", () => {
    expect(asSight(ask({ attacker: { body: "low", ground: 0, depth: 0 }, nearAttacker: { kind: "hill", level: 1 } })).blocked).toMatch(/hill/);
  });

  it("lets a 'Mech on a hill see over woods on low ground, which otherwise intervene", () => {
    expect(asSight(ask({ between: { kind: "woods", level: 0 } }))).toMatchObject({ blocked: null, woods: true });
    expect(asSight(ask({ attacker: { body: "mech", ground: 2, depth: 0 }, target: { body: "mech", ground: 1, depth: 0 }, between: { kind: "woods", level: 0 } }))).toMatchObject({ blocked: null, woods: false });
  });

  it("blocks at 3 hexes of woods on a hex map and at 6 inches on a table", () => {
    expect(asSight(ask({ woods: { amount: 3, ground: 0 } })).blocked).toMatch(/3 or more/);
    expect(asSight(ask({ inches: true, woods: { amount: 4, ground: 0 } })).blocked).toBeNull();
    expect(asSight(ask({ inches: true, woods: { amount: 4, ground: 0 }, nearTarget: { kind: "woods", level: 0 } })).blocked).toMatch(/6 or more/);
  });

  it("hides a unit under water from the surface, but not from another under water", () => {
    expect(asSight(ask({ target: { body: "mech", ground: 0, depth: 2 } })).blocked).toMatch(/under water/);
    expect(asSight(ask({ attacker: { body: "mech", ground: 0, depth: 2 }, target: { body: "mech", ground: 0, depth: 2 }, between: { kind: "water", level: 0 } })).blocked).toBeNull();
  });
});

describe("partial cover (p. 70)", () => {
  const rise = { kind: "hill" as const, level: 1 };

  it("covers a 'Mech beside a solid hex one level above its ground", () => {
    expect(asSight(ask({ nearTarget: rise })).cover).toBe("terrain");
    expect(asSight(ask({ nearTarget: { kind: "building", level: 1 } })).cover).toBe("terrain");
  });

  it("gives none against a shot from higher up, to a vehicle, or from woods", () => {
    expect(asSight(ask({ attacker: { body: "mech", ground: 1, depth: 0 }, nearTarget: rise })).cover).toBeNull();
    expect(asSight(ask({ target: { body: "low", ground: 0, depth: 0 }, nearTarget: rise })).blocked).toMatch(/hill/);
    expect(asSight(ask({ nearTarget: { kind: "woods", level: -1 } })).cover).toBeNull();
  });

  it("covers a 'Mech in Depth 1 water from any attacker", () => {
    expect(asSight(ask({ attacker: { body: "mech", ground: 4, depth: 0 }, target: { body: "mech", ground: 0, depth: 1 } })).cover).toBe("water");
  });

  it("turns the answer into the Aces attack form's boxes", () => {
    expect(sightFlags(asSight(ask({ nearTarget: rise, between: { kind: "woods", level: 0 } })))).toEqual(["woods", "partial-cover"]);
    expect(sightFlags(asSight(ask({ between: { kind: "hill", level: 3 } })))).toEqual([]);
  });
});

describe("the calculator", () => {
  it("is a standard Alpha Strike calculator, and reads its answers", () => {
    expect(AS_CALCULATORS).toContain(sightCalc);
    expect(calculatorsFor(false)).toContain(sightCalc);
    expect(run({})).toMatch(/clear/);
    expect(run({ midKind: "hill", midLevel: "2" })).toMatch(/No line of sight/);
    expect(run({ ntKind: "hill", ntLevel: "1" })).toMatch(/partial cover/);
    expect(sightAskOf({ ...defaults(sightCalc), scale: "inches" }).inches).toBe(true);
  });
});
