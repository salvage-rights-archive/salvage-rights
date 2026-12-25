// The files of Mech Designer (.dat), a DOS program of 1990 to 1993: one 'Mech to a file. First its designation, name, tons and speed, then eight tables of slots, where a number is a
// part's place in the list that follows, 54 bytes for each part: its name, kind, number, count and tons. The layout was worked out from the seven designs that came with the program;
// a part goes by its kind and number, since a player could change the names. The file does not say whose technology it uses: the parts' tons and slots do.
import { fixed, emptySlots, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";
import { feeding } from "./plain";

const PARTS_AT = 0x174;
const PART = 54;
const SLOTS_AT = 0xce;
const ORDER: readonly BuilderLocation[] = ["HD", "RA", "LA", "RL", "LL", "RT", "LT", "CT"];
const [WEAPON, LOAD, ENGINE, BODY, ARMOR, NOT_SOLD, GEAR] = [0, 1, 2, 3, 4, 5, 6] as const;
const [JET, GYRO, SINK, DOUBLE, FERRO, ENDO, MYOMER, CONVERSION] = [8, 9, 13, 14, 15, 16, 17, 18] as const;
/** The armor and structure records before the engine: eight fronts, eight of structure, three backs. */
const RECORDS = 19;

const each = (sizes: readonly number[], name: (size: string) => string): string[] => sizes.map((size) => name(String(size)));
const AC = [2, 5, 10, 20];
const LRM = [5, 10, 15, 20];
const SRM = [2, 4, 6];
/** A weapon with its tons for the Inner Sphere and for the Clans; no tons where a side has none. */
type Gun = readonly [name: string, innerSphere: number | undefined, clan: number | undefined];
const NO = undefined;
const GUNS: readonly Gun[] = [
  ["A-Pod", NO, 0.5], ["Flamer", 1, 0.5], ["Machine Gun", 0.5, 0.25], ["Small Laser", 0.5, NO], ["Medium Laser", 1, NO], ["Large Laser", 5, NO], ["Large Pulse Laser", 7, 6], ["Medium Pulse Laser", 2, 2], ["Small Pulse Laser", 1, 1],
  ["ER Large Laser", 5, 4], ["ER Medium Laser", NO, 1], ["ER Small Laser", NO, 0.5], ["PPC", 7, NO], ["ER PPC", 7, 6], ["Autocannon/2", 6, NO], ["Autocannon/5", 8, NO], ["Autocannon/10", 12, NO], ["Autocannon/20", 14, NO],
  ["LB 2-X AC", NO, 5], ["LB 5-X AC", NO, 7], ["LB 10-X AC", 11, 10], ["LB 20-X AC", NO, 12], ["Ultra AC/2", NO, 5], ["Ultra AC/5", 9, 7], ["Ultra AC/10", NO, 10], ["Ultra AC/20", NO, 12], ["Gauss Rifle", 15, 12],
  ["SRM 2", 1, 0.5], ["SRM 4", 2, 1], ["SRM 6", 3, 1.5], ["Streak SRM 2", 1.5, 1], ["Streak SRM 4", NO, 2], ["Streak SRM 6", NO, 3], ["SRM 2", 1, 0.5], ["LRM 5", 2, 1], ["LRM 10", 5, 2.5], ["LRM 15", 7, 3.5], ["LRM 20", 10, 5],
  ["Anti-Missile System", 0.5, 0.5], ["Arrow IV", 15, 12], ["Narc Missile Beacon", 3, 2], ["Handheld Weapon", NO, NO], ["Long Tom Artillery", 30, 30], ["Thumper Artillery", 15, 15], ["Sniper Artillery", 20, 20],
];
const LOADS: readonly string[] = [
  "Machine Gun", ...each(AC, (n) => `Autocannon/${n}`), ...each(SRM, (n) => `SRM ${n}`), ...each(LRM, (n) => `LRM ${n}`), "Inferno SRM 2", "Anti-Missile System", "Arrow IV", "Gauss Rifle", "Narc Missile Beacon", "Long Tom Artillery", "Thumper Artillery",
  "Sniper Artillery", "Arrow IV (Homing)", ...each(AC, (n) => `LB ${n}-X AC`), ...each(AC, (n) => `LB ${n}-X AC - Cluster`), ...each(AC, (n) => `Ultra AC/${n}`),
].map((name) => `${name} Ammo`);
const OTHERS: readonly (Gun | undefined)[] = [undefined, ["Artemis IV", 1, 1], ["Active Probe", 1.5, 1], ["CASE", 0.5, NO], ["C3 Master", 5, NO], ["C3 Slave", 1, NO], ["ECM Suite", 1.5, 1], ["MASC", NO, NO], ["TAG", 1, 1], ["Targeting Computer", NO, NO]];
/** The two that have another name on each side. */
const INNER_NAMES: Record<string, string> = { "Active Probe": "Beagle Active Probe", "ECM Suite": "Guardian ECM Suite" };
const BODY_PARTS: readonly string[] = ["Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator", "Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
const [SENSORS, LIFE, COCKPIT] = [10, 11, 12];

interface Part {
  name: string;
  kind: number;
  code: number;
  count: number;
  tons: number;
}
const view = (data: Uint8Array): DataView => new DataView(data.buffer, data.byteOffset, data.byteLength);
const textAt = (data: Uint8Array, at: number, length: number): string => {
  const field = data.subarray(at, at + length);
  const end = field.indexOf(0);
  return new TextDecoder("windows-1252").decode(end < 0 ? field : field.subarray(0, end)).replace(/\s+/g, " ").trim();
};
function partsOf(data: Uint8Array): Part[] {
  const at = view(data);
  return Array.from({ length: Math.floor((data.length - PARTS_AT) / PART) }, (_, i) => {
    const from = PARTS_AT + PART * i;
    return { name: textAt(data, from, 40), kind: at.getUint16(from + 40, true), code: at.getUint16(from + 42, true), count: at.getUint16(from + 44, true), tons: at.getFloat32(from + 46, true) };
  });
}

export function isMechDesigner(data: Uint8Array): boolean {
  if (data.length < PARTS_AT + PART * RECORDS || (data.length - PARTS_AT) % PART !== 0) return false;
  const [tons, records] = [view(data).getUint16(0x62, true), view(data).getUint16(0x66, true)];
  return tons >= 10 && tons <= 200 && records === RECORDS && partsOf(data).slice(0, RECORDS).every((part, i) => part.kind === ARMOR && part.code === i);
}

/** Whose the design is, by what differs: the slots an XL engine has in a side torso, and those of the light structure, the armor and the double heat sinks; then the weapons' tons. */
function sideOf(parts: readonly Part[], cells: Record<BuilderLocation, Part[]>, outside: number): Tech {
  const all = Object.values(cells).flat();
  const taken = (code: number): number => all.filter((part) => part.kind === BODY && part.code === code).length;
  const engine = cells.LT.filter((part) => part.kind === ENGINE).length;
  const votes: boolean[] = [];
  if (engine === 2 || engine === 3) votes.push(engine === 2);
  for (const code of [ENDO, FERRO]) if (taken(code) === 7 || taken(code) === 14) votes.push(taken(code) === 7);
  if (outside > 0 && taken(DOUBLE) > 0) votes.push(taken(DOUBLE) / outside < 2.5);
  if (votes.length === 0)
    for (const part of parts) {
      const row = part.kind === WEAPON ? GUNS[part.code] : part.kind === GEAR ? OTHERS[part.code] : undefined;
      if (row && row[1] !== row[2] && (part.tons === row[1] || part.tons === row[2])) votes.push(part.tons === row[2]);
    }
  return votes.filter(Boolean).length * 2 > votes.length ? "clan" : "inner-sphere";
}

export function readMechDesigner(data: Uint8Array): BuilderMech {
  const at = view(data);
  const u16 = (offset: number): number => at.getUint16(offset, true);
  const parts = partsOf(data);
  const cells = Object.fromEntries(
    ORDER.map((loc, i) => [loc, Array.from({ length: 12 }, (_, n) => data[SLOTS_AT + 12 * i + n] ?? 0).map((number): Part => (number === 0 ? { name: "", kind: -1, code: 0, count: 0, tons: 0 } : (parts[number - 1] ?? { name: `number ${String(number)}`, kind: -2, code: 0, count: 0, tons: 0 })))]),
  ) as Record<BuilderLocation, Part[]>;
  const all = Object.values(cells).flat();
  const has = (code: number): boolean => all.some((part) => part.kind === BODY && part.code === code);
  const record = (code: number): number => Math.round(parts[code]?.tons ?? 0);
  const [tons, walk, sinks] = [u16(0x62), u16(0x72), u16(0x78)];
  const tech = sideOf(parts, cells, sinks - Math.min(sinks, Math.floor((tons * walk) / 25)));
  // The four legs of a quad have the structure of legs.
  const quad = record(9) === record(11);
  const xl = cells.LT.some((part) => part.kind === ENGINE) || parts.some((part) => part.kind === ENGINE && /\bXL\b/.test(part.name));
  const mech: BuilderMech = {
    tool: "Mech Designer",
    chassis: textAt(data, 0x0c, 0x33),
    model: textAt(data, 0, 12),
    tons,
    walk,
    jump: u16(0x76),
    tech,
    quad,
    ...(parts.some((part) => (part.kind === BODY || part.kind === NOT_SOLD) && part.code === CONVERSION) ? { body: "LAM" as const, lam: "Standard" as const } : {}),
    omni: false,
    engine: xl ? "XL" : "Fusion",
    structure: has(ENDO) ? "Endo Steel" : "Standard",
    armor: has(FERRO) ? "Ferro-Fibrous" : "Standard",
    ...(has(MYOMER) ? { myomer: "Triple-Strength" } : {}),
    heatSinks: sinks,
    sinkKind: parts.some((part) => part.kind === BODY && part.code === DOUBLE) ? "Double" : "Single",
    points: { HD: record(0), RA: record(1), LA: record(2), RL: record(3), LL: record(4), RT: record(5), LT: record(6), CT: record(7) },
    rear: { RT: record(16), LT: record(17), CT: record(18) },
    slots: emptySlots(),
    notes: [],
  };
  // The gear by our names; the loads of an Ultra, LB-X or Streak are the plain gun's in the file.
  const known = parts.map((part): { name: string; side: Tech } | undefined => {
    if (part.kind === LOAD) return LOADS[part.code] === undefined ? undefined : { name: LOADS[part.code] ?? "", side: tech };
    const row = part.kind === WEAPON ? GUNS[part.code] : part.kind === GEAR ? OTHERS[part.code] : undefined;
    if (!row) return undefined;
    const [name, inner, clan] = row;
    const side: Tech = inner === undefined && clan !== undefined ? "clan" : clan === undefined && inner !== undefined ? "inner-sphere" : inner === clan ? tech : part.tons === clan ? "clan" : part.tons === inner ? "inner-sphere" : tech;
    // The program gave the Clans the plain guns too, at weights of its own.
    if (part.tons > 0 && part.tons !== inner && part.tons !== clan && inner !== undefined && clan === undefined) tell(mech, `The file has a Clan ${name} of ${String(part.tons)} tons, which only this program had. We read the Inner Sphere's; choose what fits in the editor.`);
    return { name: side === "inner-sphere" ? (INNER_NAMES[name] ?? name) : name, side };
  });
  const fed = feeding(known.map((one) => ({ name: one?.name ?? "", at: "" })));
  known.forEach((one, i) => {
    if (one) one.name = fed[i]?.name ?? one.name;
  });
  if (known.some((one) => one !== undefined && one.side !== tech)) mech.tech = "mixed";
  if (mech.tech === "mixed") mech.partTech = { engine: tech, structure: tech, armor: tech, sinks: tech };
  const cellOf = (part: Part): Cell | null => {
    if (part.kind === -1) return null;
    if (part.kind === ENGINE) return { kind: "engine" };
    if (part.kind === BODY) {
      const name = BODY_PARTS[part.code];
      if (name) return fixed(name);
      if (part.code === GYRO) return { kind: "gyro" };
      if (part.code === SENSORS) return fixed("Sensors");
      if (part.code === LIFE) return fixed("Life Support");
      if (part.code === COCKPIT) return fixed("Cockpit");
      if (part.code === JET) return { kind: "item", name: "Jump Jet", tech };
      if (part.code === SINK || part.code === DOUBLE) return { kind: "sink", tech };
      if (part.code === FERRO) return { kind: "armor" };
      if (part.code === ENDO) return { kind: "structure" };
      if (part.code === MYOMER) return { kind: "item", name: "Triple-Strength Myomer", tech };
    }
    const item = known[parts.indexOf(part)];
    if (item) return { kind: "item", name: item.name, tech: item.side };
    const name = part.name.replace(/ CASE$/, "");
    tell(mech, `The file has an item we have no gear for, ${name}. Its slots are marked with that name; choose the right item in the editor.`);
    return { kind: "item", name, tech };
  };
  for (const loc of ORDER) mech.slots[loc] = cells[loc].slice(0, loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12).map(cellOf);
  if (parts.some((part) => part.kind === WEAPON && part.code === 33)) tell(mech, "The file has an SRM 2 for inferno rounds. We read the usual launcher.");
  if (tech === "inner-sphere" && parts.some((part) => / CASE$/.test(part.name)) && !known.some((one) => one?.name === "CASE")) tell(mech, "The file marks parts as protected by CASE, but has no CASE in a slot. Add it in the editor.");
  tell(mech, `The file does not say whose technology it uses. By its parts it is ${tech === "clan" ? "Clan" : "Inner Sphere"}.`);
  if (quad) tell(mech, "By its structure this is a four-legged 'Mech. We have not seen such a file from this program, so check it.");
  return mech;
}
