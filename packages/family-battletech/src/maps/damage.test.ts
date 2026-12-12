import { describe, expect, it } from "vitest";
import { armourLeft, damageLocation, groupings, inward, isOut, locationOf, locationsFrom, strike } from "./damage";
import type { BoardUnit, LocationState } from "./units";

const locations = (): Partial<Record<string, LocationState>> => ({
  HD: { armor: 9, structure: 3 },
  CT: { armor: 20, rear: 5, structure: 10 },
  LT: { armor: 10, rear: 4, structure: 8 },
  RT: { armor: 10, rear: 4, structure: 8 },
  LA: { armor: 6, structure: 5 },
  RA: { armor: 6, structure: 5 },
  LL: { armor: 8, structure: 8 },
  RL: { armor: 8, structure: 8 },
});

const mech = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
  id: "m",
  name: "Hunchback",
  tons: 50,
  side: 1,
  column: 1,
  row: 1,
  facing: 0,
  role: "mech",
  move: 4,
  spent: 0,
  locations: locations(),
  ...patch,
});

describe("hit locations (p. 119)", () => {
  it("names a biped's and a quad's location from the table's words", () => {
    expect(locationOf("Right Arm (Right Front Leg)", "biped")).toBe("RA");
    expect(locationOf("Right Arm (Right Front Leg)", "quad")).toBe("FRL");
    expect(locationOf("Left Leg (Left Rear Leg)", "quad")).toBe("RLL");
    expect(locationOf("Center Torso [critical]", undefined)).toBe("CT");
    expect(locationOf("Head", undefined)).toBe("HD");
  });
});

describe("damage on a location (pp. 121-123)", () => {
  it("takes armor first, then structure", () => {
    const hit = damageLocation(mech(), "LA", 8, false);
    expect(hit.unit.locations?.LA).toEqual({ armor: 0, structure: 3 });
    expect(hit.line).toContain("internal structure struck");
  });

  it("takes a torso's rear armor for a shot from behind", () => {
    expect(damageLocation(mech(), "CT", 3, true).unit.locations?.CT).toEqual({ armor: 20, rear: 2, structure: 10 });
  });

  it("passes what a destroyed limb cannot hold to the torso on its side, and on to the center torso", () => {
    expect(inward("LA")).toBe("LT");
    expect(inward("RL")).toBe("RT");
    expect(inward("LT")).toBe("CT");
    expect(inward("CT")).toBeNull();
    // 6 armor + 5 structure in the arm, 6 left over for the left torso's armor.
    const hit = damageLocation(mech(), "LA", 17, false);
    expect(hit.unit.locations?.LA).toEqual({ armor: 0, structure: 0 });
    expect(hit.unit.locations?.LT).toEqual({ armor: 4, rear: 4, structure: 8 });
    expect(hit.line).toContain("the left arm is destroyed");
  });

  it("blows off the arm when its side torso is destroyed (p. 121)", () => {
    const hit = damageLocation(mech(), "RT", 18, false);
    expect(hit.unit.locations?.RT).toEqual({ armor: 0, rear: 0, structure: 0 });
    expect(hit.unit.locations?.RA).toEqual({ armor: 0, structure: 0 });
    expect(hit.line).toContain("the right arm is blown off");
    // Damage to the arm that is gone now goes to the torso, gone too, and on to the center torso.
    const again = damageLocation(hit.unit, "RA", 5, false);
    expect(again.unit.locations?.CT).toEqual({ armor: 15, rear: 5, structure: 10 });
  });

  it("puts a 'Mech out of the fight when its head or center torso is destroyed, and passes nothing past them", () => {
    expect(isOut(mech())).toBe(false);
    const head = damageLocation(mech(), "HD", 30, false);
    expect(isOut(head.unit)).toBe(true);
    expect(head.unit.locations?.CT).toEqual(locations().CT);
    expect(isOut(damageLocation(mech(), "CT", 30, false).unit)).toBe(true);
  });

  it("counts a 'Mech's armour left over every location, front and rear", () => {
    expect(armourLeft(mech())).toBe(9 + 25 + 14 + 14 + 6 + 6 + 8 + 8);
  });
});

describe("groupings and strikes", () => {
  it("splits damage into groupings with a smaller remainder (p. 69)", () => {
    expect(groupings(36, 5)).toEqual([5, 5, 5, 5, 5, 5, 5, 1]);
    expect(groupings(8, 2)).toEqual([2, 2, 2, 2]);
    expect(groupings(20, 20)).toEqual([20]);
  });

  it("puts a leg hit of a 'Mech in partial cover on the cover (p. 107)", () => {
    // Seeds are tried until a grouping lands on a leg.
    for (let seed = 1; seed < 200; seed += 1) {
      const hit = strike(mech(), [5], "front", seed, true);
      if (/leg, which strikes the cover/.test(hit.places[0] ?? "")) {
        expect(armourLeft(hit.unit)).toBe(armourLeft(mech()));
        return;
      }
    }
    throw new Error("no seed hit a leg");
  });

  it("puts damage on the pool of a unit without locations", () => {
    const tank: BoardUnit = { ...mech({ role: "vehicle" }), locations: undefined, armour: 30, damage: 0 };
    expect(strike(tank, [5, 5], "left", 3, false).unit.damage).toBe(10);
  });
});

describe("locations from a record", () => {
  it("joins the record's armor to the structure of its tonnage, with rear armor on the torsos", () => {
    const read = locationsFrom({ HD: { front: 9 }, CT: { front: 20, rear: 6 }, LA: { front: 10 } }, { HD: 3, CT: 16, LA: 8 });
    expect(read).toEqual({ HD: { armor: 9, structure: 3 }, CT: { armor: 20, rear: 6, structure: 16 }, LA: { armor: 10, structure: 8 } });
    expect(locationsFrom(undefined, { HD: 3, CT: 16 })).toBeNull();
    expect(locationsFrom({}, {})).toBeNull();
  });
});
