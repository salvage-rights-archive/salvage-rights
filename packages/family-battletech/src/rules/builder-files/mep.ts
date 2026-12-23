// MechEngineer Professional's file (.mep), Howling Moon SoftWorks, 1995: plain text, a line for each fact in a fixed order. First the name, five counts and the
// chassis; then a line of armor for each location ("LA12MAX12INT06"); then "M04", the number of equipment lines, and those lines; last a line for each slot:
// the number of the item, the location, the slot and what is there ("001LA02ER PPC"). An item's further slots repeat its number and say ''.
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";

const FIXED: Record<string, string> = {
  "Life Support": "Life Support",
  Sensors: "Sensors",
  CockPit: "Cockpit",
  Shoulder: "Shoulder",
  "Upper Arm": "Upper Arm Actuator",
  "Lower Arm": "Lower Arm Actuator",
  Hand: "Hand Actuator",
  Hip: "Hip",
  "Upper Leg": "Upper Leg Actuator",
  "Lower Leg": "Lower Leg Actuator",
  Foot: "Foot Actuator",
};

/** The program's names that are not ours with other punctuation. One name serves both tech bases unless there are two. */
const NAMES: Record<string, string | [innerSphere: string, clan: string]> = {
  "Jump Jet": "Jump Jet",
  "Pulse Large Laser": "Large Pulse Laser",
  "Pulse Med Laser": "Medium Pulse Laser",
  "Pulse Small Laser": "Small Pulse Laser",
  "Anti-Missile Laser": "Laser Anti-Missile System",
  "Anti-Missile System": "Anti-Missile System",
  "Anti-Missile Sys": "Anti-Missile System",
  "Ammo AMS": "Anti-Missile System Ammo",
  "Ammo MG - Full": "Machine Gun Ammo",
  "Ammo MG - Half": "Machine Gun Ammo (Half Ton)",
  "Ammo Gauss": "Gauss Rifle Ammo",
  "Narc Beacon": "Narc Missile Beacon",
  "Ammo Narc": "Narc Missile Beacon Ammo",
  "Arrow IV System": "Arrow IV",
  "Ammo Arrow": "Arrow IV (Non-Homing) Ammo",
  "Ammo Arrow (HO)": "Arrow IV (Homing) Ammo",
  "Artemis IV FCS": "Artemis IV",
  "TAG (Arrow IV)": "TAG",
  "Long Tom": "Long Tom Artillery",
  "Ammo Long Tom": "Long Tom Artillery Ammo",
  Sniper: "Sniper Artillery",
  "Ammo Sniper": "Sniper Artillery Ammo",
  Thumper: "Thumper Artillery",
  "Ammo Thumper": "Thumper Artillery Ammo",
  "Beagle Probe": "Beagle Active Probe",
  "Bloodhound Probe": "Bloodhound Active Probe",
  "C3 Computer": "C3 Computer (Master)",
  "C3 Slave": "C3 Computer (Slave)",
  "Guardian ECM": "Guardian ECM Suite",
  "Command Console": "Cockpit Command Console",
  "Anti-Personnel Pod": "A-Pods",
  TSM: "Triple-Strength Myomer",
  Claw: "Claws",
  Cargo: "Cargo, Standard",
  // A slip of the program's, which its own designs carry.
  "Ammo Sreak-6": "Streak SRM 6 Ammo",
};
/** Special missiles, by the letters the program gives them. The rest load as the launcher's usual ammunition, and the player is told. */
const LOADS: Record<string, string> = { IF: "Inferno SRM", AX: "Acid SRM", TC: "Tandem-Charge SRM", TH: "Thunder LRM", SW: "Swarm LRM" };
const BOTH: Record<string, string> = { HS: "Heat-Seeking", SM: "Smoke" };

/** A weapon's name as our tables spell it. */
const weapon = (name: string): string =>
  name
    .replace(/^OS (.+)$/, "$1 (OS)")
    .replace(/^Auto Cannon\/|^AC\//, "Autocannon/")
    .replace(/^LB (\d+)-X AC$|^(\d+)-X$/, (_, a?: string, b?: string) => `LB ${a ?? b ?? ""}-X AC`)
    .replace(/^HV AC\//, "Hyper-Velocity AC/")
    .replace(/^Mortar\//, "'Mech Mortar/")
    .replace(/^ELRM-/, "Extended LRM ")
    .replace(/^Streak-(\d)$/, "Streak SRM $1")
    .replace(/\b(LRM|SRM|LRT|SRT|Thunderbolt)-(\d+)/, "$1 $2");

/** Our name for one of the program's, and what the player should know of it. */
export function mepItem(name: string, tech: Tech): { name: string; note?: string } {
  const known = NAMES[name];
  if (known) return { name: typeof known === "string" ? known : known[tech === "clan" ? 1 : 0] };
  const ammo = /^Ammo (.+?)(?: \((CL|IF|AX|AP|HS|MP|SM|TC|TH|SW|SC|FL)\))?$/.exec(name);
  if (!ammo) return { name: weapon(name.replace(/ \((?:IF|AX|AP|HS|MP|SM|TC|TH|SW)\)$/, "")) };
  const [, rack = "", load] = ammo;
  if (!load) return { name: `${weapon(rack)} Ammo` };
  if (load === "CL") return { name: `${weapon(rack)} Cluster Ammo` };
  const missile = /^(LRM|SRM)-/.exec(rack)?.[1];
  const ours = missile ? (LOADS[load] ?? (BOTH[load] ? `${BOTH[load]} ${missile}` : undefined)) : undefined;
  if (ours?.endsWith(missile ?? "")) return { name: `${ours} Ammo` };
  return { name: `${weapon(rack)} Ammo`, note: `The file loads a ${weapon(rack)} with special ammunition (${load}). It is read as the usual kind; choose the right one in the editor.` };
}

/** "KTO-19 Kintaro" is a designation and a name; "Adder-Primary" and "AV1-0 Avatar-B" are configurations. A Clan name not yet in a Technical Readout stands in brackets. */
export function mepName(text: string, omni: boolean): { chassis: string; model: string } {
  const plain = text.replace(/[()]/g, "").replace(/\s+/g, " ").trim();
  // The name's field cuts a long one short: "Black Hawk-Ku-Prima".
  const of = omni ? /^(.+)-(P[rimary]*|[A-Z])$/.exec(plain) : null;
  const configuration = of ? (of[2] === "P" || (of[2]?.length ?? 0) > 1 ? "Prime" : (of[2] ?? "")) : "";
  const name = of?.[1] ?? plain;
  const designation = /^((?:[A-Z]{2,4} )?[A-Z0-9-]*\d[A-Z0-9-]*) (.+)$/.exec(name);
  return { chassis: designation?.[2] ?? name, model: [designation?.[1], configuration].filter((part) => part).join(" ") };
}

export const isMep = (head: string): boolean => /^MEP1\r?\nName:/.test(head);

export function readMep(text: string): BuilderMech {
  const lines = text.split(/\r?\n/);
  const word = (at: number): string => {
    const line = lines[at];
    if (line === undefined) throw new RangeError("the file ends early");
    return line.trim();
  };
  const whole = (at: number): number => {
    const value = Number(word(at));
    if (word(at) === "" || !Number.isFinite(value)) throw new RangeError(`no number in line ${String(at + 1)}`);
    return value;
  };
  const kind = word(10);
  const omni = kind === "OmniMech";
  const unitTech: Tech = word(8) === "Clan" ? "clan" : "inner-sphere";
  const armor = new Map<string, number>();
  let at = 23;
  for (; !/^M\d+$/.test(word(at)); at += 1) {
    const found = /^([A-Z]{2})(\d+)/.exec(word(at));
    if (found) armor.set(found[1] ?? "", Number(found[2]));
  }
  const points = (key: string): number => {
    const value = armor.get(key);
    if (value === undefined) throw new RangeError(`no armor for ${key}`);
    return value;
  };
  const count = Number(word(at).slice(1));
  /** The names in full, which a slot's line cuts at 17 letters. */
  const listed = lines.slice(at + 1, at + 1 + count).map((line) => line.slice(5, 27).trim());
  const full = (name: string): string => {
    if (listed.includes(name)) return name;
    const fits = [...new Set([...listed, ...Object.keys(NAMES)].filter((one) => name.length >= 10 && one.startsWith(name)))];
    return fits[0] ?? name;
  };

  const mech: BuilderMech = {
    tool: "MechEngineer Professional",
    ...mepName(word(1).replace(/^Name:/, ""), omni),
    tons: whole(11),
    walk: whole(16),
    jump: whole(17),
    tech: unitTech,
    quad: kind === "Quad",
    ...(kind === "LAM" ? { body: "LAM" as const, lam: "Standard" as const } : {}),
    omni,
    engine: word(12) === "XL" ? "XL" : "Fusion",
    structure: word(14) === "Endo Steel" ? "Endo Steel" : "Standard",
    armor: word(15) === "Ferro Fibre" ? "Ferro-Fibrous" : "Standard",
    heatSinks: whole(18),
    sinkKind: word(13) === "Double" ? "Double" : "Single",
    points: { HD: points("HD"), CT: points("CF"), LT: points("LF"), RT: points("RF"), LA: points("LA"), RA: points("RA"), LL: points("LL"), RL: points("RL") },
    rear: { LT: points("LB"), RT: points("RB"), CT: points("CB") },
    slots: emptySlots(),
    notes: [],
  };

  const cellOf = (raw: string): Cell | null => {
    if (raw === "" || /^-+$/.test(raw)) return null;
    const part = FIXED[raw];
    if (part) return fixed(part);
    if (raw === "Engine" || raw === "XL Engine") return { kind: "engine" };
    if (raw === "Gyro") return { kind: "gyro" };
    if (raw === "Endo Steel") return { kind: "structure" };
    if (raw === "Ferro Fibre") return { kind: "armor" };
    if (raw === "Heat Sink") return { kind: "sink" };
    const marks = /^((?:\([RCU]\) ?)*)(.+)$/.exec(raw);
    const rear = marks?.[1]?.includes("(R)") === true;
    // An item the player made up: its name is theirs, and no table has it.
    if (marks?.[1]?.includes("(U)")) {
      const own = listed.find((one) => one.startsWith(raw))?.replace(/^\(U\) ?/, "") ?? marks[2] ?? raw;
      return { kind: "item", name: own, tech: unitTech, ...(rear ? { rear } : {}) };
    }
    const name = full(marks?.[2] ?? raw);
    // It weighed nothing in the program, and today a mounted searchlight is a design quirk.
    if (name === "SpotLight") {
      mech.quirks = ["searchlight"];
      return null;
    }
    const { name: ours, note } = mepItem(name, unitTech);
    if (note) tell(mech, note);
    if (ours === "Triple-Strength Myomer") mech.myomer = "Triple-Strength";
    const pod = omni && !/^(?:Jump Jet|MASC|Triple-Strength Myomer)$/.test(ours);
    return { kind: "item", name: ours, tech: unitTech, ...(rear ? { rear } : {}), ...(pod ? { pod } : {}) };
  };
  const items = new Map<string, Cell | null>();
  let placed = 0;
  for (const line of lines.slice(at + 1 + count)) {
    const found = /^(\d{3})(HD|CT|LT|RT|LA|RA|LL|RL)(\d\d)(.*)$/.exec(line);
    if (!found) continue;
    const [, item = "", loc = "", slot = "", rest = ""] = found;
    const raw = rest.trim();
    const cell = raw === "''" ? (items.get(item) ?? null) : cellOf(raw);
    // A weapon split over two locations is named again in the second, with the same number.
    if (raw !== "''" && item !== "000") items.set(item, cell);
    mech.slots[loc as BuilderLocation][Number(slot)] = cell;
    placed += 1;
  }
  if (placed < 60) throw new RangeError("no slots");
  if (mech.quirks) tell(mech, "The file has a spotlight, which weighed nothing in that program. It is read as today's Searchlight design quirk.");
  if (omni) tell(mech, "The file does not say what is in a pod. Its weapons, ammunition and equipment are read as pods, its jump jets and heat sinks as part of the base; change what differs in the editor.");
  if (mech.lam) tell(mech, "The file does not name the slots of a Land-Air 'Mech's landing gear and avionics, which today's rules ask for.");
  return mech;
}
