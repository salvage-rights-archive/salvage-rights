// The Drawing Board's 'Mech file (.dbm): names, a header of 16-bit numbers, the armor, then a record for every slot. The records start after a stretch whose
// length changes from file to file, so they are looked for: each names its own place, so a wrong start is not mistaken for the right one.
import { DBM } from "./codes";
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
const COCKPITS: Record<string, string> = { "Small Cockpit": "Small Cockpit", "Command Console": "Command Console" };
const LABELLED: Record<string, string> = { "Targeting Computer": "Targeting Computer", CASE: "CASE", "CASE II": "CASE II", Hatchet: "Hatchet", Sword: "Sword", "Artemis IV FCS": "Artemis IV" };
const PARTS: Record<number, string> = { 1002: "MASC", 1003: "Triple-Strength Myomer", 1013: "Jump Jet", 1015: "Artemis IV", 1016: "Artemis IV" };
/** Parts read from the short name the file gives them, not from a weight. */
const NAMED: Record<string, string> = { cSC: "Supercharger", cNSS: "Null Signature System" };

interface Slot {
  label: string;
  rear: boolean;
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
      const rear = r.peek(r.at + 12) === NONE;
      r.skip(18);
      if (r.peek(r.at) > 12 || r.at + 4 + r.peek(r.at) > r.length) return undefined;
      const key = r.text();
      here.push({ label, rear, key, code: r.u16() });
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

export function readDbm(data: Uint8Array): BuilderMech {
  const r = new Bytes(data);
  r.skip(25);
  const version = r.u16();
  if (version === 2) r.skip(2);
  const [chassis = "", model = "", variant = ""] = [r.text(), r.text(), r.text()];
  if (version !== 2) r.text(); // where it was saved
  const tons = r.u16();
  r.skip(16); // used and free tons
  const header = r.at;
  const at = (index: number) => r.peek(header + 2 * index);
  const found = findSlots(r, header + 60);
  if (!found) throw new RangeError("no slot records");
  const armorAt = (index: number) => r.peek(found.start - 24 + 2 * index);
  const techCode = at(4);
  const tech = techCode === 0 ? "inner-sphere" : techCode === 1 ? "clan" : "mixed";
  const unitTech: Tech = tech === "clan" ? "clan" : "inner-sphere";
  const byPlace = new Map(LOCATIONS.map((loc, i) => [loc, found.slots[i] ?? []]));
  const count = (loc: BuilderLocation, code: number) => (byPlace.get(loc) ?? []).filter((s) => s.code === code).length;
  const [body, engine, gyro, armor, structure, sinks] = [at(6), at(7), at(8), at(10), at(11), at(12)];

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
    omni: body === 3,
    engine: "Fusion",
    structure: ({ 0: "Standard", 1: "Endo Steel", 2: "Composite" } as Record<number, string>)[structure] ?? "Standard",
    armor: ({ 0: "Standard", 1: "Ferro-Fibrous", 9: "Stealth" } as Record<number, string>)[armor] ?? "Standard",
    heatSinks: at(24),
    sinkKind: sinks === 0 ? "Single" : "Double",
    points: { LA: armorAt(0), LT: armorAt(1), LL: armorAt(2), RL: armorAt(3), RT: armorAt(4), RA: armorAt(5), CT: armorAt(6), HD: armorAt(7) },
    rear: { LT: armorAt(8), RT: armorAt(9), CT: armorAt(10) },
    slots: emptySlots(),
    notes: [],
  };
  const engines: Record<number, string> = { 0: "Fusion", 1: "XL", 2: "XXL", 13: "Light" };
  const known = engines[engine];
  if (known) mech.engine = known;
  else {
    // An engine number few files use: the slots it takes tell the kind.
    const side = count("LT", 1011);
    mech.engine = side === 0 ? (count("CT", 1011) === 3 ? "Compact" : "Fusion") : side === 2 ? (unitTech === "clan" ? "XL" : "Light") : side === 3 ? "XL" : "XXL";
    tell(mech, `We do not know the file's engine type (number ${String(engine)}). By its slots it is read as ${mech.engine}; check it.`);
  }
  if (gyro !== 0 && count("CT", 1012) === 4) tell(mech, `The file gives the gyro a type we do not know (number ${String(gyro)}). It is read as standard; check it.`);
  const armorKnown = [0, 1, 9].includes(armor);
  const structureKnown = [0, 1, 2].includes(structure);
  if (!armorKnown) tell(mech, `We do not know the file's armor type (number ${String(armor)}). It is read as standard and its slots are left empty; choose the armor in the editor.`);
  if (!structureKnown) tell(mech, `We do not know the file's structure type (number ${String(structure)}). It is read as standard and its slots are left empty; choose the structure in the editor.`);
  if (sinks > 1) tell(mech, `The file gives the heat sinks a type we do not know (number ${String(sinks)}). By their slots they are read as double; check them.`);
  if (body === 2) tell(mech, "The file seems to hold a Land-Air 'Mech: it keeps back the weight of conversion equipment. It is read as a plain two-legged 'Mech, so choose the Land-Air body in the editor.");
  if (byPlace.get("LA")?.length === 10) tell(mech, "The file gives each arm and side torso ten slots, not twelve. The last two are left empty.");

  const cellOf = (slot: Slot): Cell | null => {
    const { label, code, key } = slot;
    if (code === NONE) {
      const cockpit = COCKPITS[label];
      const item = LABELLED[label];
      if (label === "") return null;
      if (FIXED.has(label)) return fixed(label);
      if (cockpit) {
        mech.cockpit = cockpit;
        return fixed("Cockpit");
      }
      if (label === "Enhanced Imaging Cockpit") {
        tell(mech, "The file has an Enhanced Imaging cockpit. It is read as a standard cockpit; add the enhanced imaging in the editor.");
        return fixed("Cockpit");
      }
      return { kind: "item", name: item ?? label, tech: unitTech };
    }
    const part = PARTS[code];
    const named = NAMED[key];
    if (part) return { kind: "item", name: part, tech: unitTech };
    switch (code) {
      case 1000:
        return armorKnown ? { kind: "armor" } : null;
      case 1001:
        return structureKnown ? { kind: "structure" } : null;
      case 1004:
        return { kind: "sink", ...(sinks === 4 ? { tech: "clan" as const } : {}) };
      case 1011:
        return { kind: "engine" };
      case 1012:
        return { kind: "gyro" };
    }
    if (code >= 1000 && named) {
      tell(mech, `Check the ${named}: we read it from the short name the file gives it ("${key}").`);
      return { kind: "item", name: named, tech: unitTech };
    }
    return codedItem(mech, DBM, code, slot.rear ? { rear: true } : {});
  };
  for (const [loc, slots] of byPlace) mech.slots[loc] = slots.map(cellOf);
  if (LOCATIONS.reduce((sum, loc) => sum + count(loc, 1003), 0) > 0) mech.myomer = "Triple-Strength";
  return mech;
}
