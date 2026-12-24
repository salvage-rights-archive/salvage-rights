// MechWorks's file (.mek), Keyser Software, 1994: everything at a fixed place. A slot holds the number of an item in the list that follows the slots, and the list
// gives each item's kind and its location, inverted when it faces the rear. An OmniMech's file has five more blocks of slots and items after the base's: the
// primary configuration and the alternates A to D.
import { MEK } from "./codes";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell } from "./mech";

const MEK_BYTES = 530;
const BLOCK_BYTES = 460;
const BLOCKS = 5;
export const isMek = (data: Uint8Array): boolean => data[0] === 0x42 && data[1] === 0x4d && (data.length === MEK_BYTES || data.length === MEK_BYTES + BLOCKS * BLOCK_BYTES);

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
const SLOTS = 78;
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
const HIP = 8;
const FOOT = 11;
const JET = 14;
/** What stands in the six slots a four-legged 'Mech's front leg does not have. */
const NO_SLOT = 75;
const SLOTS_AT = 0x4a;
const FLAGS_AT = 0x20e;
/** The jump jets, MASC and the ammunition and cargo have one number for both tech bases; from 253 up all are the Clans'. */
const shared = (code: number): boolean => (code >= JET && code <= 74) || code === 83;
/** Cargo of a quarter ton, a half, three quarters and one ton. */
const CARGO = 47;
const CLAN = 253;
/** The armors of 1994 with a number of their own, by the names they have since. */
const SPECIAL_ARMOR: Record<number, string> = { 81: "Reactive", 82: "Laser-Reflective" };
/** What takes more slots there than it does here: how many there, how many here. The slots past ours are left empty. */
const SLIMMER: Record<number, [there: number, here: number]> = { 81: [16, 14], 82: [17, 10], 88: [2, 1], 115: [11, 10], 120: [4, 2], 127: [3, 1] };
const ONLY_INNER_SPHERE = (code: number): boolean => code >= 77 && code < CLAN && !shared(code);

interface Slot {
  code: number;
  rear: boolean;
}
/** The 78 slots of a block, each with what its item is. */
function slotsAt(r: Bytes, at: number): Slot[] {
  const items = at + 2 * SLOTS;
  return Array.from({ length: SLOTS }, (_, i) => {
    const item = r.peek(at + 2 * i);
    if (item === 0) return { code: 0, rear: false };
    const entry = items + 4 * (item - 1);
    return { code: r.peek(entry), rear: r.peek(entry + 2) > 0x7fff };
  });
}
const blockAt = (which: number) => MEK_BYTES + which * BLOCK_BYTES;

/** The configurations of an OmniMech's file that hold more than arm actuators, by their blocks; none for any other file. */
export function mekLoadouts(data: Uint8Array): number[] {
  if (data.length === MEK_BYTES) return [];
  const r = new Bytes(data);
  return Array.from({ length: BLOCKS }, (_, i) => i).filter((i) => slotsAt(r, blockAt(i) + 4).some((slot) => slot.code > FOOT));
}

/** `block`: an OmniMech's configuration, by its block; the base alone without it. */
export function readMek(data: Uint8Array, block?: number): BuilderMech {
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
  const flags = r.peek(FLAGS_AT) + r.peek(FLAGS_AT + 2) * 65536;
  const omni = data.length > MEK_BYTES;
  const base = slotsAt(r, SLOTS_AT);
  const pods = block === undefined ? undefined : slotsAt(r, blockAt(block) + 4);
  // The whole file tells whose the design is, so that an OmniMech's base and configurations agree.
  const used = new Set([...base, ...mekLoadouts(data).flatMap((i) => slotsAt(r, blockAt(i) + 4))].map((slot) => slot.code));
  const clan = [...used].some((code) => code >= CLAN);
  const mixed = clan && [...used].some(ONLY_INNER_SPHERE);
  const quad = base[6]?.code === HIP;

  const mech: BuilderMech = {
    tool: "MechWorks",
    chassis,
    model: block === undefined ? (omni ? "" : model) : block === 0 ? "Prime" : String.fromCharCode(64 + block),
    tons,
    walk,
    // The configuration's own jump jets and heat sinks come on top of the base's.
    jump: jump + (pods?.filter((slot) => slot.code === JET).length ?? 0),
    tech: mixed ? "mixed" : clan ? "clan" : "inner-sphere",
    quad,
    omni,
    engine: (flags & 0x40) !== 0 ? "XL" : "Fusion",
    structure: (flags & 0x08) !== 0 ? "Endo Steel" : "Standard",
    armor: SPECIAL_ARMOR[[...used].find((code) => code in SPECIAL_ARMOR) ?? 0] ?? ((flags & 0x10) !== 0 ? "Ferro-Fibrous" : "Standard"),
    ...(used.has(84) ? { myomer: "Triple-Strength" } : {}),
    heatSinks: heatSinks + (block === undefined ? 0 : r.peek(blockAt(block) + 2)),
    sinkKind: (flags & 0x10000) !== 0 ? "Double" : "Single",
    points: { HD: points(0), LA: points(1), LT: points(2), CT: points(3), RT: points(4), RA: points(5), LL: points(6), RL: points(7) },
    rear: { LT: points(8), CT: points(9), RT: points(10) },
    slots: emptySlots(),
    notes: [],
  };
  // On a mixed-tech 'Mech, ammunition is the Clans' when only a Clan weapon there fires it.
  const weapons = [...used].flatMap((code) => MEK.get(code) ?? []);
  const feedsClan = (ammo: string): boolean => {
    const guns = weapons.filter((w) => `${w.name} Ammo` === ammo);
    return guns.length > 0 && guns.every((w) => w.tech === "clan");
  };
  const seen = new Map<number, number>();
  const cellOf = ({ code, rear }: Slot, pod: boolean): Cell | null => {
    const slim = SLIMMER[code];
    if (slim) {
      const nth = seen.get(code) ?? 0;
      seen.set(code, nth + 1);
      if (nth % slim[0] >= slim[1]) return null;
    }
    const part = FIXED[code];
    if (code === 0 || code === NO_SLOT) return null;
    if (part) return fixed(part);
    if (code === 12) return { kind: "gyro" };
    if (code === 13 || code === 78 || code === 253) return { kind: "engine" };
    if (code === 76 || code === 77) return { kind: "sink", ...(mixed ? { tech: "inner-sphere" as const } : {}), ...(pod ? { pod } : {}) };
    if (code === 258) return { kind: "sink", tech: "clan", ...(pod ? { pod } : {}) };
    if (code === 79 || code === 254) return { kind: "structure" };
    if (code === 80 || code === 255 || code in SPECIAL_ARMOR) return { kind: "armor" };
    const own = codedItem(mech, MEK, code, { ...(rear ? { rear } : {}), ...(pod ? { pod } : {}) });
    const item = own.kind === "item" && code >= CARGO && code < CARGO + 4 ? { ...own, size: (code - CARGO + 1) / 4 } : own;
    return item.kind === "item" && shared(code) && (mixed ? feedsClan(item.name) : clan) ? { ...item, tech: "clan" } : item;
  };
  let at = 0;
  for (const [loc, size] of LOCATIONS) {
    mech.slots[loc] = Array.from({ length: size }, (_, i) => {
      const own = base[at + i];
      const pod = pods?.[at + i];
      return own && own.code !== 0 ? cellOf(own, false) : pod ? cellOf(pod, true) : null;
    });
    at += size;
  }
  if (clan) tell(mech, mixed ? "The file does not say its tech base. It has parts of both, so it is read as a mixed-tech 'Mech." : "The file does not say its tech base. It has Clan parts, so it is read as a Clan 'Mech.");
  return mech;
}
