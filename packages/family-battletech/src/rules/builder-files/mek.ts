// The .mek builder's file: 530 bytes, everything at a fixed place. A slot holds the number of an item in the list that follows the slots.
import { MEK } from "./codes";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell } from "./mech";

export const MEK_BYTES = 530;
const LOCATIONS: [BuilderLocation, slots: number][] = [
  ["HD", 6],
  ["LA", 12],
  ["LT", 12],
  ["CT", 12],
  ["RT", 12],
  ["RA", 12],
  ["LL", 6],
  ["RL", 6],
];
const FIXED: Record<number, string> = {
  1: "Life Support",
  2: "Sensors",
  3: "Cockpit",
  4: "Shoulder",
  5: "Upper Arm Actuator",
  6: "Lower Arm Actuator",
  7: "Hand Actuator",
  8: "Hip",
  9: "Upper Leg Actuator",
  10: "Lower Leg Actuator",
  11: "Foot Actuator",
};
const ITEMS_AT = 0xe6;
const FLAGS_AT = 0x20e;

export function readMek(data: Uint8Array): BuilderMech {
  const r = new Bytes(data);
  const textAt = (at: number, size: number) => {
    r.at = at;
    return (r.chars(size).split("\0")[0] ?? "").trim();
  };
  const chassis = textAt(2, 26);
  const model = textAt(0x1c, 16);
  const [tons, walk, jump, heatSinks] = [r.u16(), r.u16(), r.u16(), r.u16()];
  const armor = Array.from({ length: 11 }, () => r.u16());
  const points = (at: number) => armor[at] ?? 0;
  const flags = data[FLAGS_AT] ?? 0;
  const codes = LOCATIONS.map(([loc, size]) => ({
    loc,
    codes: Array.from({ length: size }, () => {
      const item = r.u16();
      return item === 0 ? 0 : r.peek(ITEMS_AT + 4 * (item - 1));
    }),
  }));
  const used = new Set(codes.flatMap((c) => c.codes));
  const clan = [253, 254, 255, 281].some((code) => used.has(code));

  const mech: BuilderMech = {
    tool: "the .mek 'Mech builder",
    chassis,
    model,
    tons,
    walk,
    jump,
    tech: clan ? "clan" : "inner-sphere",
    quad: false,
    omni: false,
    engine: (flags & 0x40) !== 0 ? "XL" : "Fusion",
    structure: (flags & 0x08) !== 0 ? "Endo Steel" : "Standard",
    armor: (flags & 0x10) !== 0 ? "Ferro-Fibrous" : "Standard",
    ...(used.has(84) ? { myomer: "Triple-Strength" } : {}),
    heatSinks,
    sinkKind: (flags & 0x04) !== 0 ? "Double" : "Single",
    points: { HD: points(0), LA: points(1), LT: points(2), CT: points(3), RT: points(4), RA: points(5), LL: points(6), RL: points(7) },
    rear: { LT: points(8), CT: points(9), RT: points(10) },
    slots: emptySlots(),
    notes: [],
  };
  const cellOf = (code: number): Cell | null => {
    const part = FIXED[code];
    if (code === 0) return null;
    if (part) return fixed(part);
    if (code === 12) return { kind: "gyro" };
    if (code === 13 || code === 78 || code === 253) return { kind: "engine" };
    if (code === 76 || code === 77) return { kind: "sink" };
    if (code === 79 || code === 254) return { kind: "structure" };
    if (code === 80 || code === 255) return { kind: "armor" };
    const item = codedItem(mech, MEK, code);
    // A Clan design's jump jets, MASC and CASE have the numbers of the Inner Sphere's.
    return clan && (code === 14 || code === 83) && item.kind === "item" ? { ...item, tech: "clan" } : item;
  };
  for (const { loc, codes: here } of codes) mech.slots[loc] = here.map(cellOf);
  if (clan) tell(mech, "The file does not say its tech base. It has Clan parts, so it is read as a Clan 'Mech.");
  return mech;
}
