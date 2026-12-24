// Two small programs that kept a 'Mech as text with a line for every critical slot: Lance Generator (.mec, 1999), "KEY=value" lines with the slots under "CRITICAL_LA=", and
// MechSheet (.MEK, 1995), sections such as "[CHT Left Arm]" with "loc05 = Medium Laser". Neither names its slots' items by number, so the names alone are read here.
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";
import { mepItem, mepName } from "./mep";

export const isLance = (head: string): boolean => /^\s*NAME=.*\r?\n/.test(head) && /^TONNAGE=\s*\d/m.test(head) && /^TECHNOLOGY=/m.test(head);
export const isMechSheet = (head: string): boolean => /^; ?\.MEK file for use with MechSheet/i.test(head) || /^\[Mech Data\]\s*$/im.test(head);

const PARTS: Record<string, string> = { "upper arm acturator": "Upper Arm Actuator", "lower arm acturator": "Lower Arm Actuator" };
const FIXED = ["Life Support", "Sensors", "Cockpit", "Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator", "Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
/** Their names that differ from the ones MechEngineer Professional has, which `mepItem` knows; slips of the two programs' own files among them. */
const NAMES: Record<string, string> = {
  "med. laser": "Medium Laser", "target acquisition gear": "TAG", "ap pod": "A-Pods", ams: "Anti-Missile System", "anti-missile system": "Anti-Missile System", pcc: "PPC", large: "Large Laser",
  "arrow iv system": "Arrow IV System", "narc beacon": "Narc Beacon", "beagle active probe": "Beagle Probe", "guardian ecm suite": "Guardian ECM",
};
const spelled = (name: string): string => {
  const plain = name.replace(/\s+/g, " ").trim();
  return NAMES[plain.toLowerCase()] ?? plain.replace(/^(?:Autocannon|AC)[ -/](\d+)$/i, "Autocannon/$1");
};

/** What stands in one slot. */
function cellOf(text: string, mech: BuilderMech, tech: Tech): Cell | null {
  const raw = text.trim();
  if (raw === "" || raw === "-") return null;
  const part = FIXED.find((name) => name.toLowerCase() === raw.toLowerCase()) ?? PARTS[raw.toLowerCase()];
  if (part) return fixed(part);
  if (/^(?:XL )?Engine$/i.test(raw)) return { kind: "engine" };
  if (/^Gyro$/i.test(raw)) return { kind: "gyro" };
  if (/^Endo Steel$/i.test(raw)) return { kind: "structure" };
  if (/^Ferro-Fibrous$/i.test(raw)) return { kind: "armor" };
  if (/^Hea[td] Sink$/i.test(raw)) return { kind: "sink" };
  const rear = / ?\((?:r|rear)\)$/i.test(raw);
  const shot = / ?\(OS\)$/i.test(raw);
  const bare = raw.replace(/ ?\((?:r|rear|os)\)$/i, "");
  // "Ammo (AC 20) 5", "Ammo AC/20" and "AC/5 Ammo".
  const load = /^Ammo \((.+)\) ?(\d*)$/i.exec(bare) ?? /^Ammo (.+?)()$/i.exec(bare) ?? /^(.+) Ammo()$/i.exec(bare);
  const rack = load ? spelled(load[1] ?? "") : "";
  const half = rack === "Machine Gun" && load?.[2] === "100";
  const name = load ? `${mepItem(rack, tech).name}${rack === "Arrow IV System" ? " (Non-Homing)" : ""} Ammo${half ? " (Half Ton)" : ""}` : `${mepItem(spelled(bare), tech).name}${shot ? " (OS)" : ""}`;
  const pod = mech.omni && !/^(?:Jump Jet|MASC)$/.test(name);
  return { kind: "item", name, tech, ...(rear ? { rear } : {}), ...(pod ? { pod } : {}) };
}

/** The kinds the slots alone tell. */
function kindsOf(mech: BuilderMech, xl: boolean): void {
  const cells = Object.values(mech.slots).flat();
  if (xl) mech.engine = "XL";
  if (cells.some((cell) => cell?.kind === "structure")) mech.structure = "Endo Steel";
  if (cells.some((cell) => cell?.kind === "armor")) mech.armor = "Ferro-Fibrous";
}

const LANCE: Record<string, BuilderLocation> = { HEAD: "HD", CT: "CT", LT: "LT", RT: "RT", LA: "LA", RA: "RA", LL: "LL", RL: "RL" };

/** Lance Generator's file. */
export function readLance(text: string): BuilderMech {
  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const value = (key: string): string => lines.find((line) => line.startsWith(`${key}=`))?.slice(key.length + 1).trim() ?? "";
  const number = (key: string): number => {
    const found = Number(value(key));
    if (value(key) === "" || !Number.isFinite(found)) throw new RangeError(`no number for ${key}`);
    return found;
  };
  const tech: Tech = /^Clan/i.test(value("TECHNOLOGY")) ? "clan" : "inner-sphere";
  // The Clans' OmniMechs go by a configuration, "Mad Cat A"; nothing else in the file tells them.
  const configured = tech === "clan" ? /^(.+) (Prime|[A-H])$/.exec(value("NAME")) : null;
  const mech: BuilderMech = {
    tool: "Lance Generator",
    ...mepName(configured ? `${configured[1] ?? ""}-${configured[2] === "Prime" ? "Primary" : (configured[2] ?? "")}` : value("NAME"), configured !== null),
    tons: number("TONNAGE"),
    walk: number("WALK"),
    jump: number("JUMP"),
    tech,
    quad: value("QUAD") === "YES",
    omni: configured !== null,
    engine: "Fusion",
    structure: "Standard",
    armor: "Standard",
    heatSinks: number("HEATSINKS"),
    sinkKind: value("DOUBLE") === "YES" ? "Double" : "Single",
    points: { HD: number("ARMOR_H"), CT: number("ARMOR_CT"), LT: number("ARMOR_LT"), RT: number("ARMOR_RT"), LA: number("ARMOR_LA"), RA: number("ARMOR_RA"), LL: number("ARMOR_LL"), RL: number("ARMOR_RL") },
    rear: { LT: number("ARMOR_LTR"), RT: number("ARMOR_RTR"), CT: number("ARMOR_CTR") },
    slots: emptySlots(),
    notes: [],
  };
  let at: BuilderLocation | undefined;
  for (const line of lines) {
    const header = /^CRITICAL_([A-Z]+)=/.exec(line);
    if (header) at = LANCE[header[1] ?? ""];
    else if (/^[A-Z_]+=/.test(line)) at = undefined;
    else if (at !== undefined && line !== "") mech.slots[at].push(cellOf(line, mech, tech));
  }
  if (Object.values(mech.slots).flat().length < 60) throw new RangeError("no slots");
  kindsOf(mech, lines.some((line) => /^XL Engine$/i.test(line)));
  const source = value("TECHNOLOGY").replace(/^(?:Clan|Inner Sphere) ?/, "");
  if (source !== "") mech.overview = `Source, by the file: ${source}.`;
  if (mech.omni) tell(mech, "The file does not say what is in a pod. Its weapons, ammunition and equipment are read as pods, its jump jets and heat sinks as part of the base; change what differs in the editor.");
  return mech;
}

/** MechSheet's slots leave out the parts every 'Mech has, but in the arms. */
const SHEET: Record<string, { at: BuilderLocation; first: number }> = {
  head: { at: "HD", first: 3 }, "center torso": { at: "CT", first: 10 }, "left torso": { at: "LT", first: 0 }, "right torso": { at: "RT", first: 0 },
  "left arm": { at: "LA", first: 0 }, "right arm": { at: "RA", first: 0 }, "left leg": { at: "LL", first: 4 }, "right leg": { at: "RL", first: 4 },
};
const LEG = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"].map(fixed);
const engine: Cell = { kind: "engine" };
const gyro: Cell = { kind: "gyro" };

/** MechSheet's file. */
export function readMechSheet(text: string): BuilderMech {
  const values = new Map<string, string>();
  const slots: { section: string; line: number; text: string }[] = [];
  let section = "";
  for (const line of text.split(/\r?\n/)) {
    const title = /^\s*\[(.+)\]/.exec(line);
    if (title) section = (title[1] ?? "").trim().toLowerCase();
    const entry = /^\s*([A-Za-z]+)(\d*)\s*=\s*(.*?)\s*$/.exec(line);
    if (line.trimStart().startsWith(";") || !entry) continue;
    if (section.startsWith("cht ")) slots.push({ section: section.slice(4), line: Number(entry[2]) - 1, text: entry[3] ?? "" });
    else if (section !== "weapons") values.set((entry[1] ?? "").toLowerCase(), entry[3] ?? "");
  }
  const number = (key: string): number => {
    const found = Number(values.get(key) ?? "");
    if (!Number.isFinite(found)) throw new RangeError(`no number for ${key}`);
    return found;
  };
  const quad = slots.some((slot) => slot.section === "left arm" && /^Hip$/i.test(slot.text));
  const mech: BuilderMech = {
    tool: "MechSheet",
    ...mepName(values.get("mechname") ?? "", false),
    tons: number("tons"),
    walk: number("walk"),
    jump: number("jumpjets"),
    tech: "inner-sphere",
    quad,
    omni: false,
    engine: "Fusion",
    structure: "Standard",
    armor: "Standard",
    heatSinks: number("heatsinks"),
    sinkKind: /^double/i.test(values.get("heatsinktype") ?? "") ? "Double" : "Single",
    points: { HD: number("head"), CT: number("centertorso"), LT: number("lefttorso"), RT: number("righttorso"), LA: number("leftarm"), RA: number("rightarm"), LL: number("leftleg"), RL: number("rightleg") },
    rear: { LT: number("lefttorsoback"), RT: number("righttorsoback"), CT: number("centertorsoback") },
    slots: { ...emptySlots(), HD: [fixed("Life Support"), fixed("Sensors"), fixed("Cockpit"), null, fixed("Sensors"), fixed("Life Support")], CT: [engine, engine, engine, gyro, gyro, gyro, gyro, engine, engine, engine], LL: [...LEG], RL: [...LEG] },
    notes: [],
  };
  for (const slot of slots) {
    const place = SHEET[slot.section];
    if (place && slot.line >= 0) mech.slots[place.at][place.first + slot.line] = cellOf(slot.text, mech, "inner-sphere");
  }
  for (const loc of Object.keys(mech.slots) as BuilderLocation[]) mech.slots[loc] = Array.from(mech.slots[loc], (cell) => cell ?? null);
  kindsOf(mech, slots.some((slot) => /^XL Engine$/i.test(slot.text)));
  tell(mech, "A MechSheet file is a record sheet: it says nothing of whose technology a design uses, nor of the kind of its engine, armor and structure where they take no slots. They are read as the Inner Sphere's standard ones; change them in the editor.");
  return mech;
}
