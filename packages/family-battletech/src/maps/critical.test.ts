import { describe, expect, it } from "vitest";
import {
  armModifier,
  binDamage,
  criticalChance,
  engineDestroyed,
  engineHits,
  fixedKind,
  gaussBoom,
  gyroState,
  heatExplosion,
  jumpLeft,
  legState,
  mountLost,
  shotDamage,
  sinksLost,
  type CritSlot,
} from "./critical";
import type { EquipmentRow } from "../rules/catalog";
import type { BoardUnit } from "./units";
import { seedForTotal, testMech as mech, withHits as hit } from "./test-mech";

const slot = (kind: CritSlot["kind"], label: string): CritSlot => ({ kind, label });

describe("what fills a slot", () => {
  it("reads the fixed slots of a record sheet by their label", () => {
    expect(fixedKind("XL Fusion Engine")).toBe("engine");
    expect(fixedKind("Heavy Duty Gyro")).toBe("gyro");
    expect(fixedKind("Lower Arm Actuator")).toBe("lowerArm");
    expect(fixedKind("Hip")).toBe("hip");
    expect(fixedKind("Foot Actuator")).toBe("foot");
    expect(fixedKind("Life Support")).toBe("lifeSupport");
  });

  it("knows the Gauss rifles that explode, and one shot's damage of a weapon (pp. 135-136)", () => {
    expect(gaussBoom("Gauss Rifle")).toBe(20);
    expect(gaussBoom("Light Gauss Rifle")).toBe(16);
    expect(gaussBoom("Heavy Gauss Rifle")).toBe(25);
    expect(gaussBoom("Medium Laser")).toBe(0);
    expect(shotDamage({ name: "LRM 20", damage: "1/Msl" })).toBe(20);
    expect(shotDamage({ name: "SRM 6", damage: "2/Msl" })).toBe(12);
    expect(shotDamage({ name: "AC/20", damage: "20" })).toBe(20);
  });

  it("makes a bin's explosion its shots times one shot's damage, and none for Gauss rounds (pp. 125, 135)", () => {
    const rows = new Map<string, EquipmentRow>([
      ["ac-20-is", { id: "ac-20-is", name: "Autocannon/20", kind: "weapon", damage: "20" } as EquipmentRow],
    ]);
    const byId = (id: string): EquipmentRow | undefined => rows.get(id);
    expect(binDamage({ id: "ammo-ac-20-is", name: "AC/20 Ammo", kind: "ammunition", shotsPerTon: 5 } as EquipmentRow, byId)).toEqual({ boom: 100, perShot: 20 });
    expect(binDamage({ id: "ammo-gauss-rifle-is", name: "Gauss Ammo", kind: "ammunition", shotsPerTon: 8 } as EquipmentRow, byId).boom).toBe(0);
  });
});

describe("the effects of slots hit (pp. 125-128)", () => {
  it("counts engine hits, the side torso's engine slots when it is destroyed, and three destroy the 'Mech", () => {
    const one = hit(mech(), "CT", 0);
    expect(engineHits(one)).toBe(1);
    expect(engineDestroyed(hit(mech(), "CT", 0, 1, 2))).toBe(true);
    const xl: BoardUnit = { ...mech(), slots: { ...mech().slots, LT: [slot("engine", "XL Fusion Engine"), slot("engine", "XL Fusion Engine"), slot("engine", "XL Fusion Engine")] } };
    expect(engineHits(xl)).toBe(0);
    const gone = { ...xl, locations: { ...xl.locations, LT: { armor: 0, rear: 0, structure: 0 } } };
    expect(engineHits(gone)).toBe(3);
    expect(engineDestroyed(gone)).toBe(true);
  });

  it("destroys a gyro with two hits, a heavy-duty one with three", () => {
    expect(gyroState(hit(mech(), "CT", 3))).toEqual({ hits: 1, heavy: false, destroyed: false });
    expect(gyroState(hit(mech(), "CT", 3, 4)).destroyed).toBe(true);
    const heavy = { ...mech(), slots: { ...mech().slots, CT: (mech().slots?.CT ?? []).map((one) => (one.kind === "gyro" ? { ...one, heavy: true as const } : one)) } };
    expect(gyroState(hit(heavy, "CT", 3, 4)).destroyed).toBe(false);
    expect(gyroState(hit(heavy, "CT", 3, 4, 5)).destroyed).toBe(true);
  });

  it("reads a leg's hip and actuators, and an arm's to-hit modifier (pp. 127-128)", () => {
    expect(legState(hit(mech(), "LL", 0, 3), "LL")).toEqual({ destroyed: false, hip: true, actuators: 1 });
    expect(armModifier(hit(mech(), "LA", 1, 2), "LA")).toBe(2);
    expect(armModifier(hit(mech(), "LA", 0, 1, 2), "LA")).toBe(4);
    expect(armModifier(hit(mech(), "LA", 3), "LA")).toBe(0);
    expect(armModifier(hit(mech(), "LA", 1), "CT")).toBe(0);
  });

  it("knocks out a weapon on one hit, a heat sink and a jump jet with theirs (pp. 127-128)", () => {
    const damaged = hit(mech(), "RT", 1, 2, 3);
    expect(mountLost(damaged, "w1")).toBe(true);
    expect(sinksLost(damaged)).toBe(2);
    expect(jumpLeft(mech())).toBe(1);
    expect(jumpLeft(damaged)).toBe(0);
  });

  it("sets off the bin that does the most damage a shot when heat explodes ammunition (p. 160)", () => {
    const blast = heatExplosion(mech());
    expect(blast?.phrase).toContain("AC/20 Ammo");
    expect(blast?.effects).toEqual([
      { type: "explosion", code: "LT", points: 100 },
      { type: "pilot", points: 2, label: "the ammunition explosion" },
    ]);
  });
});

describe("rolling critical hits (p. 124)", () => {
  it("gives no critical hit on 7 or less", () => {
    const roll = criticalChance(mech(), "CT", seedForTotal(7));
    expect(roll.lines[0]).toContain("no critical hit");
    expect(roll.unit.slots).toEqual(mech().slots);
  });

  it("marks one slot that can take it on 8, and two on 10", () => {
    const one = criticalChance(mech(), "CT", seedForTotal(8));
    const hits = (unit: BoardUnit): number => Object.values(unit.slots ?? {}).flatMap((list) => list ?? []).filter((s) => s.hit === true).length;
    expect(hits(one.unit)).toBe(1);
    expect(one.lines[0]).toContain("1 critical hit");
    expect(hits(criticalChance(mech(), "CT", seedForTotal(10)).unit)).toBe(2);
  });

  it("blows off a limb on 12, and puts three critical hits in a torso", () => {
    const arm = criticalChance(mech(), "LA", seedForTotal(12));
    expect(arm.unit.locations?.LA?.structure).toBe(0);
    expect(arm.lines[0]).toContain("blown off");
    const leg = criticalChance(mech(), "LL", seedForTotal(12));
    expect(leg.effects).toContainEqual({ type: "fall", label: "the left leg blown off", pilotModifier: 0 });
    const head = criticalChance(mech(), "HD", seedForTotal(12));
    expect(head.effects).toContainEqual({ type: "pilot", points: 6, label: "the head blown off" });
  });

  it("transfers a critical hit inward when no slot of the location can take it (p. 125)", () => {
    const full = hit(mech(), "RA", 0, 1);
    for (let seed = 1; seed < 400; seed += 1) {
      const roll = criticalChance(full, "RA", seed);
      if (roll.lines.length > 1) {
        expect(roll.lines[1]).toContain("transferred to the right torso");
        return;
      }
    }
    throw new Error("no seed gave a critical hit");
  });

  it("explodes ammunition it strikes, with 2 points to the warrior (p. 125)", () => {
    for (let seed = 1; seed < 2000; seed += 1) {
      const roll = criticalChance(mech(), "LT", seed);
      const blast = roll.effects.find((effect) => effect.type === "explosion");
      if (blast !== undefined) {
        expect(roll.effects).toContainEqual({ type: "pilot", points: 2, label: "the ammunition explosion" });
        expect(blast).toMatchObject({ code: "LT" });
        return;
      }
    }
    throw new Error("no seed struck the ammunition");
  });

  it("checks a destroyed location only for what can explode in it (p. 124)", () => {
    const gone: BoardUnit = { ...mech(), locations: { ...mech().locations, RA: { armor: 0, structure: 0 } } };
    expect(criticalChance(gone, "RA", seedForTotal(10)).lines).toEqual([]);
  });
});
