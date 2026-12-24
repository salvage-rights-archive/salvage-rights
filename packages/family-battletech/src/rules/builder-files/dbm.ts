// The Drawing Board's 'Mech file (.dbm): names, a header of 16-bit numbers, what each part of the 'Mech weighs, the armor, then a record for every slot. The records start
// after a stretch whose length changes from file to file, so they are looked for: each names its own place, so a wrong start is not mistaken for the right one.
// The type numbers were settled over 2,361 saved files by those stated weights and by the slots each part takes: an engine of type 1 always weighs half a standard one.
import { DBM, DBM_UNMATCHED, DBM_WITH_CAPACITOR } from "./dbm-codes";
import { addWriteUp, readHst } from "./hst";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";

const LOCATIONS: BuilderLocation[] = ["LA", "LT", "LL", "RL", "RT", "RA", "CT", "HD"];
/** Slots a location: a two-legged 'Mech, a four-legged one, and the early files' ten-slot arms and torsos. */
const SIZES = [
  [12, 12, 6, 6, 12, 12, 12, 6],
  [6, 12, 6, 6, 12, 6, 12, 6],
  [10, 10, 6, 6, 10, 10, 12, 6],
];
const NONE = 65535;
const FIXED = new Set(["Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator", "Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator", "Sensors", "Life Support", "Cockpit"]);
/** The head's or torso's cockpit slot by the words the file gives it. */
const COCKPITS: Record<string, string> = { "Small Cockpit": "Small", "Command Console": "Command Console", "Torso-Mounted Cockpit": "Torso-Mounted" };
const LABELLED: Record<string, string> = {
  "Targeting Computer": "Targeting Computer",
  CASE: "CASE",
  "CASE II": "CASE II",
  Hatchet: "Hatchet",
  Sword: "Sword",
  Mace: "Mace",
  Claw: "Claws",
  "Artemis IV FCS": "Artemis IV",
  "Artemis V FCS": "Artemis V",
  "Variable-Range Targeting": "Variable-Range Targeting System",
  "Multi-Trac II": "Multi-Trac II Targeting System",
  "Turret Mechanism": "BattleMech Turret (Shoulder)",
};
const PARTS: Record<number, string> = { 1002: "MASC", 1003: "Triple-Strength Myomer", 1006: "Supercharger", 1008: "Null-Signature System", 1015: "Artemis IV", 1016: "Artemis IV", 1017: "Artemis V", 1018: "Artemis V" };
/** Engine types, and whose they are when the number says so; the others are the 'Mech's own tech base's. */
const ENGINES: Record<number, [type: string, tech?: Tech]> = { 0: ["Fusion"], 1: ["XL"], 2: ["XXL"], 4: ["XL", "inner-sphere"], 5: ["XXL", "inner-sphere"], 6: ["Compact", "inner-sphere"], 7: ["XL", "clan"], 8: ["XXL", "clan"], 13: ["Light", "inner-sphere"] };
const GYROS: Record<number, string> = { 0: "Standard", 1: "Compact", 2: "Heavy-Duty", 3: "XL" };
const ARMORS: Record<number, [type: string, tech?: Tech]> = { 0: ["Standard"], 1: ["Ferro-Fibrous"], 2: ["Light Ferro-Fibrous"], 3: ["Heavy Ferro-Fibrous"], 5: ["Reflective"], 6: ["Hardened"], 8: ["Ferro-Fibrous", "clan"], 9: ["Stealth"] };
const STRUCTURES: Record<number, [type: string, tech?: Tech]> = { 0: ["Standard"], 1: ["Endo Steel"], 2: ["Composite"], 3: ["Reinforced"], 4: ["Endo Steel", "clan"] };
/** Targeting systems that take no slot, in the order of the rules' own list (3 and 6 are proven by the slots they take). */
const TARGETING: Record<number, string> = { 1: "Long-Range", 2: "Short-Range", 4: "Anti-Aircraft", 5: "Multi-Trac" };

interface Slot {
  label: string;
  rear: boolean;
  /** An armored component. */
  armored: boolean;
  key: string;
  code: number;
}

function slotsAt(r: Bytes, start: number, sizes: readonly number[]): Slot[][] | undefined {
  r.at = start;
  const out: Slot[][] = [];
  for (const [place, size] of sizes.entries()) {
    const here: Slot[] = [];
    for (let slot = 0; slot < size; slot += 1) {
      if (r.at + 2 > r.length || r.peek(r.at) > 60 || r.at + 2 + r.peek(r.at) > r.length) return undefined;
      const label = r.text();
      if (r.at + 24 > r.length || r.u16() !== slot || r.u16() !== place) return undefined;
      const armored = r.peek(r.at + 8) !== 0;
      const rear = r.peek(r.at + 12) === NONE;
      r.skip(18);
      if (r.peek(r.at) > 12 || r.at + 4 + r.peek(r.at) > r.length) return undefined;
      const key = r.text();
      here.push({ label, rear, armored, key, code: r.u16() });
    }
    out.push(here);
  }
  return out;
}

function findSlots(r: Bytes, from: number): { start: number; slots: Slot[][] } | undefined {
  for (let start = from; start < r.length - 300; start += 1) {
    if (r.peek(start) > 8) continue;
    for (const sizes of SIZES) {
      const slots = slotsAt(r, start, sizes);
      const first = slots?.[0]?.[0]?.label;
      if (slots && first !== undefined && ["Shoulder", "Hip", ""].includes(first) && r.peek(start - 24) < 200) return { start, slots };
    }
  }
  return undefined;
}

/** `writeUp`: the design's history file, when the player chose it too. */
export function readDbm(data: Uint8Array, writeUp?: Uint8Array): BuilderMech {
  const r = new Bytes(data);
  r.skip(25);
  const version = r.u16();
  if (version === 2) r.skip(2);
  const [chassis = "", model = "", variant = ""] = [r.text(), r.text(), r.text()];
  if (version !== 2) r.text(); // where it was saved
  const tons = r.u16();
  r.skip(16); // used and free tons
  const header = r.at;
  /** What the engine, the armor and the structure weigh: after thirty numbers and eight more, a row of weights. */
  const stated = [0, 4, 5].map((index) => r.real(header + 76 + 8 * index));
  const at = (index: number) => r.peek(header + 2 * index);
  const found = findSlots(r, header + 60);
  if (!found) throw new RangeError("no slot records");
  const armorAt = (index: number) => r.peek(found.start - 24 + 2 * index);
  const techCode = at(4);
  const tech = techCode === 0 ? "inner-sphere" : techCode === 1 ? "clan" : "mixed";
  const unitTech: Tech = tech === "clan" ? "clan" : "inner-sphere";
  const byPlace = new Map(LOCATIONS.map((loc, i) => [loc, found.slots[i] ?? []]));
  const count = (loc: BuilderLocation, code: number) => (byPlace.get(loc) ?? []).filter((s) => s.code === code).length;
  const [body, engine, cockpit, targeting, armor, structure, sinks, gyro, improvedJets] = [at(6), at(7), at(8), at(9), at(10), at(11), at(12), at(13), at(14)];
  const mixed = tech === "mixed";
  const whose = (named: Tech | undefined): Tech => named ?? unitTech;
  // Number 3 is the laser heat sink on a Clan 'Mech; on a mixed-tech one it is the Clan's single heat sink (one slot each) and 4 its double.
  const sinkKinds: Record<number, BuilderMech["sinkKind"]> = { 0: "Single", 1: "Double", 2: "Compact", 3: mixed ? "Single" : "Laser", 4: "Double" };

  const mech: BuilderMech = {
    tool: "The Drawing Board",
    chassis,
    // Some files keep the model in the variant's place.
    model: /\.hst$/i.test(variant) || variant === "" || variant === model ? model : `${model} ${variant}`.trim(),
    tons,
    walk: at(0),
    jump: at(3),
    tech,
    quad: (byPlace.get("LA")?.length ?? 12) === 6,
    // A Land-Air 'Mech's file keeps back the weight of its conversion equipment, a tenth of its tonnage.
    ...(body === 2 ? { body: "LAM" as const, lam: "Standard" as const } : {}),
    omni: body === 3,
    engine: "Fusion",
    structure: STRUCTURES[structure]?.[0] ?? "Standard",
    armor: ARMORS[armor]?.[0] ?? "Standard",
    ...(gyro !== 0 && GYROS[gyro] ? { gyro: GYROS[gyro] } : {}),
    heatSinks: at(24),
    sinkKind: sinkKinds[sinks] ?? "Double",
    points: { LA: armorAt(0), LT: armorAt(1), LL: armorAt(2), RL: armorAt(3), RT: armorAt(4), RA: armorAt(5), CT: armorAt(6), HD: armorAt(7) },
    rear: { LT: armorAt(8), RT: armorAt(9), CT: armorAt(10) },
    slots: emptySlots(),
    notes: [],
    ...(mixed ? { partTech: { engine: whose(ENGINES[engine]?.[1]), structure: whose(STRUCTURES[structure]?.[1]), armor: whose(ARMORS[armor]?.[1]), sinks: sinks === 3 || sinks === 4 ? "clan" : "inner-sphere" } } : {}),
  };
  const history = /([^\\/]+\.hst)$/i.exec(variant)?.[1];
  if (writeUp) addWriteUp(mech, readHst(writeUp));
  else if (history) tell(mech, `The design's write-up is in a file of its own, ${history}. To bring it in, choose both files together.`);
  const known = ENGINES[engine];
  if (known) mech.engine = known[0];
  else {
    // An engine number few files use: the slots it takes tell the kind.
    const side = count("LT", 1011);
    mech.engine = side === 0 ? (count("CT", 1011) === 3 ? "Compact" : "Fusion") : side === 2 ? (unitTech === "clan" ? "XL" : "Light") : side === 3 ? "XL" : "XXL";
    tell(mech, `We do not know the file's engine type (number ${String(engine)}). By its slots it is read as ${mech.engine}; check it.`);
  }
  if (!(gyro in GYROS)) tell(mech, `We do not know the file's gyro type (number ${String(gyro)}). Its slots tell what it is read as; check it.`);
  const armorKnown = armor in ARMORS;
  const structureKnown = structure in STRUCTURES;
  if (!armorKnown) tell(mech, `We do not know the file's armor type (number ${String(armor)}). It is read as standard and its slots are left empty; choose the armor in the editor.`);
  if (!structureKnown) tell(mech, `We do not know the file's structure type (number ${String(structure)}). It is read as standard and its slots are left empty; choose the structure in the editor.`);
  if (!(sinks in sinkKinds)) tell(mech, `The file gives the heat sinks a type we do not know (number ${String(sinks)}). They are read as double; check them.`);
  if (stated.some((weight) => weight > 0 && weight * 2 !== Math.round(weight * 2))) tell(mech, "The design counts weight in fractions of a half ton (fractional accounting). By the usual rules, which round each part up, it may come out a little too heavy.");
  if (sinks === 2) tell(mech, "The Drawing Board weighs a compact heat sink at 3 tons, ours at 1.5, so the design comes out lighter here.");
  const aim = TARGETING[targeting];
  if (aim) tell(mech, `The file gives the 'Mech the ${aim} Targeting System, which takes no slot. Add it in the editor.`);
  if (cockpit === 4) tell(mech, "The file has an Enhanced Imaging cockpit. It is read as a standard cockpit; add the enhanced imaging in the editor.");
  if (mech.lam) tell(mech, "The file does not name the slots of a Land-Air 'Mech's landing gear and avionics, which today's rules ask for.");
  if (byPlace.get("LA")?.length === 10) tell(mech, "The file gives each arm and side torso ten slots, not twelve. The last two are left empty.");

  /** `nth`: which slot of its item this is, from 0. */
  const cellOf = (slot: Slot, nth: number): Cell | null => {
    const { label, code } = slot;
    const rear = slot.rear ? { rear: true } : {};
    if (code === NONE) {
      if (label === "") return null;
      if (FIXED.has(label)) return fixed(label);
      if (label === "Enhanced Imaging Cockpit") return fixed("Cockpit");
      const pit = COCKPITS[label];
      if (pit) {
        mech.cockpit = pit;
        return fixed("Cockpit");
      }
      // A mixed-tech 'Mech's Clan targeting computer has a number of its own.
      return { kind: "item", name: LABELLED[label] ?? label, tech: mixed && targeting === 8 && label === "Targeting Computer" ? "clan" : unitTech };
    }
    switch (code) {
      case 1000:
        return armorKnown ? { kind: "armor" } : null;
      case 1001:
        return structureKnown ? { kind: "structure" } : null;
      case 1004:
        return { kind: "sink" };
      case 1011:
        return { kind: "engine" };
      case 1012:
        return { kind: "gyro" };
      case 1013:
        return { kind: "item", name: improvedJets === 1 ? "Improved Jump Jet" : "Jump Jet", tech: unitTech };
    }
    const part = PARTS[code];
    if (part) return { kind: "item", name: part, tech: unitTech };
    if (DBM_WITH_CAPACITOR.has(code) && nth % 4 === 3) return { kind: "item", name: "PPC Capacitor", tech: "inner-sphere", ...rear };
    const unmatched = DBM_UNMATCHED.get(code);
    if (unmatched) {
      tell(mech, `The file holds a "${unmatched}", which our equipment does not have. Its slots keep that name; choose an item in the editor.`);
      return { kind: "item", name: unmatched, tech: unitTech, ...rear };
    }
    return codedItem(mech, DBM, code, rear);
  };
  for (const [loc, slots] of byPlace) {
    // Every item has a number of its own in its slots' short name, the same in each slot it takes.
    let nth = 0;
    mech.slots[loc] = slots.map((slot, i) => {
      const before = slots[i - 1];
      nth = before && before.code === slot.code && before.key === slot.key ? nth + 1 : 0;
      const cell = cellOf(slot, nth);
      return cell && slot.armored && cell.kind !== "structure" && cell.kind !== "armor" && cell.kind !== "sink" ? { ...cell, armored: true } : cell;
    });
  }
  if (LOCATIONS.reduce((sum, loc) => sum + count(loc, 1003), 0) > 0) mech.myomer = "Triple-Strength";
  return mech;
}
