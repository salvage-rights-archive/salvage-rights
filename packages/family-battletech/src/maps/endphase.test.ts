import { describe, expect, it } from "vitest";
import { endPhase } from "./endphase";
import { testMech, withHits } from "./test-mech";

describe("the end of a side's turn (pp. 60, 159-160, 41-42)", () => {
  it("makes the other side's waiting rolls and clears the phase's damage", () => {
    const target = testMech({ side: 1, phaseDamage: 25 });
    const result = endPhase([target], 0, 9);
    expect(result.units[0]?.phaseDamage).toBeUndefined();
    expect(result.lines.join(" ")).toContain("20 or more points of damage this phase");
  });

  it("rolls to avoid a shutdown at 14 or more, and always shuts down at 30 (p. 160)", () => {
    const hot = testMech({ side: 0, heat: 4, heatBuilt: 20, sinks: 10, slots: undefined });
    let shut = 0;
    let stayed = 0;
    for (let seed = 1; seed < 40; seed += 1) {
      const result = endPhase([hot], 0, seed);
      expect(result.units[0]?.heat).toBe(14);
      expect(result.lines.join(" ")).toMatch(/at heat 14 (shuts down|stays running): rolled \d+ against 4/);
      if (result.units[0]?.shutdown === true) {
        shut += 1;
        expect(result.units[0]?.prone).toBe(true);
      } else stayed += 1;
    }
    expect(shut > 0 && stayed > 0).toBe(true);
    const melting = endPhase([testMech({ side: 0, heat: 30, sinks: 0, slots: undefined })], 0, 3);
    expect(melting.units[0]?.shutdown).toBe(true);
    expect(melting.lines.join(" ")).toContain("cannot be avoided at 30");
  });

  it("restarts a shut-down 'Mech by itself below 14 (p. 160)", () => {
    const cold = endPhase([testMech({ side: 0, heat: 15, sinks: 10, shutdown: true, prone: true })], 0, 3);
    expect(cold.units[0]?.heat).toBe(5);
    expect(cold.units[0]?.shutdown).toBe(false);
    expect(cold.lines.join(" ")).toContain("restarts by itself");
  });

  it("rolls for an ammunition explosion at 19 or more, the worst bin going up on a failure (p. 160)", () => {
    let blew = false;
    for (let seed = 1; seed < 80 && !blew; seed += 1) {
      const result = endPhase([testMech({ side: 0, heat: 29, sinks: 10 })], 0, seed);
      const text = result.lines.join(" ");
      expect(text).toMatch(/at heat 19 (avoids an ammunition explosion|rolled \d+ against 4)/);
      if (text.includes("AC/20 Ammo in the left torso explodes for 100 points")) blew = true;
    }
    expect(blew).toBe(true);
  });

  it("hurts the warrior through a hit life support at 15 heat or more (p. 127)", () => {
    const result = endPhase([withHits(testMech({ side: 0, heat: 25, sinks: 10 }), "HD", 0)], 0, 5);
    expect(result.units[0]?.pilotHits).toBeGreaterThanOrEqual(1);
    expect(result.lines.join(" ")).toContain("life support hit");
  });

  it("lets an unconscious warrior of the ending side try to wake (p. 42)", () => {
    const result = endPhase([testMech({ side: 0, pilotHits: 1, unconscious: true })], 0, 5);
    expect(result.lines.join(" ")).toContain("tries to wake: rolled");
  });
});
