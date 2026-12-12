/**
 * A small 'Mech with a Critical Hit Table, for the board's tests: a Hunchback-like 50-tonner with an AC/20, its ammunition
 * and a jump jet. Not used by the page.
 */
import { rollValue } from "@salvage-rights/shared";
import type { CritSlot } from "./critical";
import type { BoardUnit } from "./units";

const empty = (): CritSlot => ({ kind: "none", label: "" });
const slot = (kind: CritSlot["kind"], label: string, extra: Partial<CritSlot> = {}): CritSlot => ({ kind, label, ...extra });

/** The test 'Mech's table, small enough to read. */
export function slotsOf(): Partial<Record<string, CritSlot[]>> {
  const engine = (): CritSlot => slot("engine", "Fusion Engine");
  const gyro = (): CritSlot => slot("gyro", "Gyro");
  return {
    HD: [slot("lifeSupport", "Life Support"), slot("sensors", "Sensors"), slot("cockpit", "Cockpit"), empty(), slot("sensors", "Sensors"), slot("lifeSupport", "Life Support")],
    CT: [engine(), engine(), engine(), gyro(), gyro(), gyro(), gyro(), engine(), engine(), engine(), empty(), empty()],
    LT: [slot("ammo", "AC/20 Ammo", { mount: "a1", boom: 100, perShot: 20 }), slot("ammo", "SRM 6 Ammo", { mount: "a2", boom: 180, perShot: 12 }), ...Array.from({ length: 10 }, empty)],
    RT: [slot("weapon", "AC/20", { mount: "w1" }), slot("weapon", "AC/20", { mount: "w1" }), slot("heatSink", "Double Heat Sink", { mount: "h1", sinks: 2 }), slot("jumpJet", "Jump Jet", { mount: "j1" }), ...Array.from({ length: 8 }, empty)],
    LA: [slot("shoulder", "Shoulder"), slot("upperArm", "Upper Arm Actuator"), slot("lowerArm", "Lower Arm Actuator"), slot("hand", "Hand Actuator"), slot("weapon", "Medium Laser", { mount: "w2" }), ...Array.from({ length: 7 }, empty)],
    RA: [slot("shoulder", "Shoulder"), slot("upperArm", "Upper Arm Actuator"), ...Array.from({ length: 10 }, empty)],
    LL: [slot("hip", "Hip"), slot("upperLeg", "Upper Leg Actuator"), slot("lowerLeg", "Lower Leg Actuator"), slot("foot", "Foot Actuator"), empty(), empty()],
    RL: [slot("hip", "Hip"), slot("upperLeg", "Upper Leg Actuator"), slot("lowerLeg", "Lower Leg Actuator"), slot("foot", "Foot Actuator"), empty(), empty()],
  };
}

/** The test 'Mech, with whatever the test changes. */
export const testMech = (patch: Partial<BoardUnit> = {}): BoardUnit => ({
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
  jump: 1,
  locations: {
    HD: { armor: 9, structure: 3 },
    CT: { armor: 20, rear: 5, structure: 16 },
    LT: { armor: 10, rear: 4, structure: 12 },
    RT: { armor: 10, rear: 4, structure: 12 },
    LA: { armor: 6, structure: 8 },
    RA: { armor: 6, structure: 8 },
    LL: { armor: 8, structure: 12 },
    RL: { armor: 8, structure: 12 },
  },
  slots: slotsOf(),
  ...patch,
});

/** The unit with the named slots marked hit. */
export function withHits(unit: BoardUnit, code: string, ...indexes: number[]): BoardUnit {
  const slots = { ...(unit.slots ?? {}) };
  slots[code] = (slots[code] ?? []).map((one, at) => (indexes.includes(at) ? { ...one, hit: true as const } : one));
  return { ...unit, slots };
}

/** The first seed whose two dice make `total`, as `rollDice` and the critical roll read them. */
export function seedForTotal(total: number): number {
  for (let seed = 1; seed < 20000; seed += 1) {
    const one = rollValue(seed, 6);
    const two = rollValue(one.seed, 6);
    if (one.value + two.value + 2 === total) return seed;
  }
  throw new Error("no seed");
}
