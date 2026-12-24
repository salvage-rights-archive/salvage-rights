// The .bmi (Inner Sphere) and .bmc (Clan) builder's file: names and makers, a short header, then one block of equipment and slots; an OmniMech has eight, the
// base and seven configurations. The header's flag bits: 1 double heat sinks, 2 endo steel, 4 XL engine, 8 OmniMech, 16 four legs, 32 ferro-fibrous, 128 Clan.
import { BMI } from "./codes";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";

const LOCATIONS: [BuilderLocation, slots: number][] = [
  ["HD", 6],
  ["CT", 12],
  ["RT", 12],
  ["LT", 12],
  ["RA", 12],
  ["LA", 12],
  ["RL", 6],
  ["LL", 6],
];
const FIXED: Record<number, string> = {
  1: "Cockpit",
  4: "Sensors",
  5: "Life Support",
  8: "Shoulder",
  9: "Upper Arm Actuator",
  10: "Lower Arm Actuator",
  11: "Hand Actuator",
  12: "Hip",
  13: "Upper Leg Actuator",
  14: "Lower Leg Actuator",
  15: "Foot Actuator",
};
const NONE = 65535;
/** Places 8 to 15 are the eight locations facing the rear; higher ones are a weapon split over an arm and its torso. */
const faces = (place: number): boolean => place >= 8 && place < 16;

interface Block {
  cased: number;
  records: { code: number; place: number; slots: number; tons: number }[];
  slots: { code: number; record: number }[];
}

/** A Turbo Pascal real: an exponent byte, then a 39-bit fraction and the sign. Weights are never negative. */
function real(r: Bytes): number {
  const exponent = r.u8();
  const bytes = [r.u8(), r.u8(), r.u8(), r.u8(), r.u8() & 127];
  return exponent === 0 ? 0 : 2 ** (exponent - 129) * (1 + bytes.reduce((sum, b, i) => sum + b * 256 ** i, 0) / 2 ** 39);
}

/** The next block, or undefined when what follows is not one (the text after the last block). */
function readBlock(r: Bytes): Block | undefined {
  const start = r.at;
  if (start + 3 > r.length) return undefined;
  r.skip(1);
  const cased = r.u8();
  const count = r.u8();
  if (r.at + 12 * count + 312 > r.length || r.peek(r.at + 12 * count) !== 5) {
    r.at = start;
    return undefined;
  }
  const records = Array.from({ length: count }, () => ({ code: r.u16(), place: r.u16(), slots: r.u16(), tons: Math.round(real(r) * 100) / 100 }));
  return { cased, records, slots: Array.from({ length: 78 }, () => ({ code: r.u16(), record: r.u16() })) };
}

/** The file's header and its blocks, with the reader left at the text after them; `filled` are an OmniMech's configurations that hold anything, by their blocks. */
function opened(data: Uint8Array) {
  const r = new Bytes(data);
  r.skip(2);
  const [name = ""] = Array.from({ length: 7 }, () => r.text());
  for (let list = 0; list < 2; list += 1) for (let left = r.u16(); left > 0; left -= 1) r.text();
  const flags = r.u8();
  r.skip(1);
  const [heatSinks, tons, walk, jump] = [r.u8(), r.u8(), r.u8(), r.u8()];
  r.skip(6); // the armor's weight
  const [head, center, centerRear, side, sideRear, arm, leg] = [r.u8(), r.u8(), r.u8(), r.u8(), r.u8(), r.u8(), r.u8()];
  const blocks: Block[] = [];
  for (let block = readBlock(r); block; block = readBlock(r)) blocks.push(block);
  const [base] = blocks;
  if (!base) throw new RangeError("no slots");
  const omni = (flags & 8) !== 0;
  const filled = omni ? blocks.flatMap((block, i) => (i > 0 && block.records.length > 0 ? [i] : [])) : [];
  return { r, name, flags, heatSinks, tons, walk, jump, head, center, centerRear, side, sideRear, arm, leg, blocks, base, omni, filled };
}

/** The configurations of an OmniMech's file that hold anything, by their blocks; none for any other file. */
export const bmiLoadouts = (data: Uint8Array): number[] => opened(data).filled;

/** `which`: an OmniMech's configuration, by its block, or its base alone; the first configuration without it. */
export function readBmi(data: Uint8Array, which?: number | "base"): BuilderMech {
  const { r, name, flags, heatSinks, tons, walk, jump, head, center, centerRear, side, sideRear, arm, leg, blocks, base, omni, filled } = opened(data);
  // An OmniMech's later blocks hold the base's slots too, marked as no record of their own.
  const block = which === "base" ? 0 : (which ?? filled[0] ?? 0);
  const chosen = blocks[block] ?? base;
  const clan = (flags & 128) !== 0;
  const unitTech: Tech = clan ? "clan" : "inner-sphere";

  const description: string[] = [];
  if (r.at + 2 <= r.length) for (let left = r.u16(); left > 0 && r.at + 2 <= r.length; left -= 1) description.push(r.text());

  const mech: BuilderMech = {
    tool: "the .bmi/.bmc 'Mech builder",
    chassis: name,
    model: chosen === base ? "" : String.fromCharCode(64 + block),
    tons,
    walk,
    jump,
    tech: unitTech,
    quad: (flags & 16) !== 0,
    omni,
    engine: (flags & 4) !== 0 ? "XL" : "Fusion",
    structure: (flags & 2) !== 0 ? "Endo Steel" : "Standard",
    armor: (flags & 32) !== 0 ? "Ferro-Fibrous" : "Standard",
    heatSinks,
    sinkKind: (flags & 1) !== 0 ? "Double" : "Single",
    points: { HD: head, CT: center, LT: side, RT: side, LA: arm, RA: arm, LL: leg, RL: leg },
    rear: { LT: sideRear, RT: sideRear, CT: centerRear },
    slots: emptySlots(),
    ...(description.some((line) => line.trim() !== "") ? { overview: description.join(" ") } : {}),
    notes: [],
  };
  if (omni && chosen !== base) {
    // A configuration's own heat sinks and jump jets come on top of the base's; its sinks weigh a ton each, the engine's nothing.
    const podTons = (codes: number[]) => chosen.records.filter((x) => codes.includes(x.code)).reduce((sum, x) => sum + x.tons, 0);
    mech.heatSinks += Math.round(podTons([700, 701, 750, 751]));
    mech.jump = Math.max(jump, chosen.slots.filter((x) => x.code === 702 || x.code === 752).length);
  }

  const cellOf = ({ code, record }: { code: number; record: number }): Cell | null => {
    const part = FIXED[code];
    if (code === 0) return null;
    if (part) return fixed(part);
    if (code === 6) return { kind: "engine" };
    if (code === 7) return { kind: "gyro" };
    if (code === 18) return { kind: "item", name: "CASE", tech: "inner-sphere" };
    if (code === 700 || code === 701) return { kind: "sink", tech: "inner-sphere" };
    if (code === 750 || code === 751) return { kind: "sink", tech: "clan" };
    if (code === 705 || code === 754) return { kind: "structure" };
    if (code === 706 || code === 755) return { kind: "armor" };
    if (code === 704) mech.myomer = "Triple-Strength";
    const own = record === NONE ? undefined : chosen.records[record];
    const marks = { ...(own && faces(own.place) ? { rear: true } : {}), ...(omni && own && chosen !== base ? { pod: true } : {}) };
    const item = codedItem(mech, BMI, code, marks);
    // Only machine guns' ammunition is sold by the half ton.
    if (own && code >= 800 && own.tons % 1 !== 0 && item.kind === "item") {
      if ((code === 818 || code === 863) && own.tons * 2 === own.slots) return { ...item, name: `${item.name} (Half Ton)` };
      tell(mech, `The file has ${String(own.tons)} tons of ${item.name} in ${String(own.slots)} slot${own.slots === 1 ? "" : "s"}. It is read as whole tons; check it.`);
    }
    return item;
  };
  let at = 0;
  for (const [loc, size] of LOCATIONS) {
    mech.slots[loc] = chosen.slots.slice(at, at + size).map(cellOf);
    at += size;
  }
  // An Inner Sphere CASE has its slot in all but a few files, which only mark that there is one.
  const hasCase = Object.values(mech.slots).some((cells) => cells.some((cell) => cell?.kind === "item" && cell.name === "CASE"));
  if (!clan && !hasCase && (base.cased | chosen.cased) !== 0) tell(mech, "The file marks CASE but gives it no slot. Add it in the editor, in the torso that holds the ammunition.");
  return mech;
}
