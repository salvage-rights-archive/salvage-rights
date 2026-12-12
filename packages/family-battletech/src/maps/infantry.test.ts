import { describe, expect, it } from "vitest";
import { isOut } from "./damage";
import { hitPlatoon } from "./infantry";
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";

const platoon = (patch: Partial<NonNullable<BoardUnit["troopers"]>> = {}): BoardUnit => ({
  id: "p",
  name: "Rifle platoon",
  tons: 0,
  side: 1,
  column: 2,
  row: 2,
  facing: 0,
  role: "infantry",
  move: 1,
  spent: 0,
  troopers: { left: 28, full: 28, divisor: 1, mechanized: false, ...patch },
});

const laser: BoardWeapon = { name: "Large Laser", short: 5, medium: 10, long: 15, damage: 8, type: "DE" };
const ac20: BoardWeapon = { name: "AC/20", short: 3, medium: 6, long: 9, damage: 20, type: "DB" };
const lrm: BoardWeapon = { name: "LRM 20", short: 7, medium: 14, long: 21, damage: 1, missiles: 20, type: "M, C, S" };

describe("damage to conventional infantry (pp. 215-217)", () => {
  it("turns a direct-fire weapon's damage into a tenth of it in troopers, rounding up", () => {
    const hit = hitPlatoon(platoon(), laser, 1, false);
    expect(hit.unit.troopers?.left).toBe(27);
    expect(hit.line).toContain("8 damage on the Non-Infantry Weapon Damage Against Infantry Table: 1 (p. 216)");
  });

  it("uses a cluster missile launcher's whole damage at a fifth", () => {
    expect(hitPlatoon(platoon(), lrm, 1, false).unit.troopers?.left).toBe(24);
  });

  it("doubles it in clear terrain and again for a mechanized platoon (p. 216)", () => {
    const hit = hitPlatoon(platoon({ mechanized: true }), ac20, 1, true);
    expect(hit.unit.troopers?.left).toBe(28 - 8);
    expect(hit.line).toContain("doubled in clear terrain: 4");
    expect(hit.line).toContain("doubled for a mechanized platoon: 8");
  });

  it("divides by the armor kit's damage divisor, rounding up (TO:AUE p. 129)", () => {
    const hit = hitPlatoon(platoon({ divisor: 2 }), ac20, 1, false);
    expect(hit.unit.troopers?.left).toBe(27);
    expect(hit.line).toContain("divided by its armor's 2");
  });

  it("rolls dice for a burst-fire weapon (p. 217), and the platoon is out with no trooper left", () => {
    for (let seed = 1; seed < 30; seed += 1) {
      const hit = hitPlatoon(platoon(), { name: "Machine Gun", short: 1, medium: 2, long: 3, damage: 2, type: "DB, AI" }, seed, false);
      const killed = 28 - (hit.unit.troopers?.left ?? 0);
      expect(killed).toBeGreaterThanOrEqual(2);
      expect(killed).toBeLessThanOrEqual(12);
      expect(hit.line).toContain("burst fire, 2D6");
    }
    expect(isOut(hitPlatoon(platoon({ left: 1 }), ac20, 1, false).unit)).toBe(true);
  });
});
