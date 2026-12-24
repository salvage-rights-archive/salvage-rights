// The 'Mech files of Btech (.mec), a Windows program of 1994: a library of designs, each in 293 bytes. After the name come the tons, the speed, the marks for the kinds of parts and the
// armor, then a pair of numbers for each item: which it is and where. No slots are stored, so a design goes through the reader of typed sheets (text-sheet.ts), which finds them.
// The layout was worked out from the program's own five libraries; the numbers are those of its equipment tables.
import type { Catalog } from "../catalog";
import { tell } from "./mech";
import type { BuilderMech } from "./mech";
import { mepName } from "./mep";
import { readSheet } from "./text-sheet";

const SIZE = 293;
const ITEMS_AT = 0x4e;
const END = 0xffff;
const NAME_END = 0x40;

const each = (sizes: readonly number[], name: (size: string) => string): string[] => sizes.map((size) => name(String(size)));
const AC = [2, 5, 10, 20];
const LRM = [5, 10, 15, 20];
const SRM = [2, 4, 6];
/** Launchers with special missiles in the tubes are read as the plain one-shot ones. */
const SHOTS = [...["", "|Swarm", "|Thunder"].flatMap((kind) => each(LRM, (n) => `LRM ${n} (OS)${kind}`)), ...each(SRM, (n) => `SRM ${n} (OS)`)];
const LOADS = [...each(LRM, (n) => `LRM ${n} Ammo`), ...each(LRM, (n) => `LRM ${n} Ammo|Artemis-guided`), ...each(LRM, (n) => `Swarm LRM ${n} Ammo`), ...each(LRM, (n) => `Thunder LRM ${n} Ammo`)];
const special = (sizes: readonly number[], name: string, kind: string): string[] => each(sizes, (n) => `${name} ${n} Ammo|${kind}`);
const ARTILLERY = ["Arrow IV", "Long Tom Artillery", "Sniper Artillery", "Thumper Artillery"];
const ROUNDS = ["Arrow IV Ammo", "Arrow IV (Homing) Ammo", "Long Tom Artillery Ammo", "Sniper Artillery Ammo", "Thumper Artillery Ammo"];
/** Every item by its number, in the program's order. What stands after a bar is said to the player. */
const ITEMS: readonly string[] = [
  // The Inner Sphere's, 0 to 56.
  "ER Large Laser", "ER PPC", "Flamer", "Large Laser", "Medium Laser", "Small Laser", "PPC", "Large Pulse Laser", "Medium Pulse Laser", "Small Pulse Laser", "Anti-Missile System",
  ...each(AC, (n) => `Autocannon/${n}`), "Gauss Rifle", "LB 10-X AC", "Machine Gun", "Ultra AC/5", ...each(LRM, (n) => `LRM ${n}`), "Narc Missile Beacon", ...each(SRM, (n) => `SRM ${n}`), "Streak SRM 2",
  ...SHOTS, "Streak SRM 2 (OS)", ...ARTILLERY, "Artemis IV", "Beagle Active Probe", "CASE", "C3 Master", "C3 Slave", "Guardian ECM Suite", "Hatchet", "Jump Jet", "TAG",
  // The Clans', 57 to 116.
  "ER Large Laser", "ER Medium Laser", "ER Small Laser", "ER PPC", "Flamer", "Large Pulse Laser", "Medium Pulse Laser", "Small Pulse Laser", "Anti-Missile System", "Gauss Rifle", ...each(AC, (n) => `LB ${n}-X AC`), "Machine Gun",
  ...each(AC, (n) => `Ultra AC/${n}`), ...each(LRM, (n) => `LRM ${n}`), ...each(SRM, (n) => `SRM ${n}`), ...each(SRM, (n) => `Streak SRM ${n}`), ...SHOTS, ...each(SRM, (n) => `Streak SRM ${n} (OS)`),
  "Narc Missile Beacon", ...ARTILLERY, "Active Probe", "A-Pod", "Artemis IV", "ECM Suite", "Hatchet", "Jump Jet", "TAG", "Targeting Computer",
  // The Inner Sphere's ammunition, 117 to 153, and the Clans', 154 to 196; then half a ton for each side's machine gun.
  "Anti-Missile System Ammo", ...each(AC, (n) => `Autocannon/${n} Ammo`), "Gauss Rifle Ammo", "LB 10-X AC Ammo", "LB 10-X AC - Cluster Ammo", "Machine Gun Ammo", "Ultra AC/5 Ammo", ...LOADS, "Narc Missile Beacon Ammo",
  ...each(SRM, (n) => `SRM ${n} Ammo`), "Inferno SRM 2 Ammo", "Streak SRM 2 Ammo", ...ROUNDS,
  "Anti-Missile System Ammo", "Gauss Rifle Ammo", ...each(AC, (n) => `LB ${n}-X AC Ammo`), ...each(AC, (n) => `LB ${n}-X AC - Cluster Ammo`), "Machine Gun Ammo", ...each(AC, (n) => `Ultra AC/${n} Ammo`), ...LOADS,
  ...each(SRM, (n) => `SRM ${n} Ammo`), ...each(SRM, (n) => `Streak SRM ${n} Ammo`), "Narc Missile Beacon Ammo", ...ROUNDS, "1/2 ton Machine Gun Ammo", "1/2 ton Machine Gun Ammo",
  // The Tactical Handbook's, 199 to 304, as the program added them.
  "Laser Anti-Missile System", "Watchdog CEWS", ...each(AC, (n) => `Caseless AC/${n}`), ...each(AC, (n) => `Caseless AC/${n} Ammo`), ...each([2, 5, 10], (n) => `Hyper-Velocity AC/${n}`),
  "Hyper-Velocity AC/2 Ammo", "Hyper-Velocity AC/5 Ammo", "LB 2-X AC", "LB 5-X AC", "Hyper-Velocity AC/10 Ammo", "LB 20-X AC", "Ultra AC/2", "Ultra AC/10", "Ultra AC/20",
  ...["5", "2", "20"].flatMap((n) => [`LB ${n}-X AC Ammo`, `LB ${n}-X AC - Cluster Ammo`]), ...each([1, 2, 4, 8], (n) => `'Mech Mortar/${n}`), ...each([1, 2, 4, 8], (n) => `'Mech Mortar/${n} Ammo`),
  ...each([2, 10, 20], (n) => `Ultra AC/${n} Ammo`), "Angel ECM", "Bloodhound Active Probe", "Cockpit Command Console", "Coolant System", "Claws", "Mace", ...special(LRM, "LRM", "Magnetic Pulse"),
  "Streak SRM 4", "Streak SRM 6", "Streak SRM 4 Ammo", "Streak SRM 6 Ammo", "Streak SRM 4 (OS)", "Streak SRM 6 (OS)", ...["Magnetic Pulse", "Acid", "Anti-Personnel", "Smoke"].flatMap((kind) => special(SRM, "SRM", kind)),
  ...special(LRM, "LRM", "Smoke"), ...special(SRM, "SRM", "Tandem-Charge"), ...each(LRM, (n) => `Extended LRM ${n}`), ...each(LRM, (n) => `LRM ${n}|Dead-Fire`), ...each(SRM, (n) => `SRM ${n}|Dead-Fire`),
  ...each(LRM, (n) => `Thunderbolt ${n}`), ...special(LRM, "LRM", "Dead-Fire"), ...special(SRM, "SRM", "Dead-Fire"), ...each(LRM, (n) => `Thunderbolt ${n} Ammo`), ...each(LRM, (n) => `Extended LRM ${n} Ammo`),
  "Jump Booster", "Jump Booster",
];
/** Whose an item is; those of the Tactical Handbook go by the design. */
const sideOf = (code: number): "clan" | "inner-sphere" | undefined => (code === 198 || code === 200 ? "clan" : code === 197 ? "inner-sphere" : code >= 199 ? undefined : (code >= 57 && code <= 116) || code >= 154 ? "clan" : "inner-sphere");
const JETS = [55, 114];
const BOOSTERS = 303;

/** The program's list of places: the eight, the backs of the torsos, the pairs an item may be split over, and the backs of the legs. */
const PLACES = ["HD", "RA", "LA", "RL", "LL", "RT", "CT", "LT", "RT (R)", "CT (R)", "LT (R)", "HD/RT", "HD/LT", "RT/CT", "LT/CT", "RT/RA", "LT/LA", "RL/RT", "LL/LT", "RL (R)", "LL (R)", "HD/CT", "RL/LL"];
const QUAD: Record<string, string> = { RA: "FRL", LA: "FLL", RL: "RRL", LL: "RLL" };

const u16 = (data: Uint8Array, at: number): number => (data[at] ?? 0) + (data[at + 1] ?? 0) * 256;
const nameAt = (data: Uint8Array, at: number): string => {
  const field = data.subarray(at + 1, at + NAME_END);
  const end = field.indexOf(0);
  return new TextDecoder("windows-1252").decode(field.subarray(0, end < 0 ? undefined : end)).replace(/\s+/g, " ").trim();
};
interface Item {
  code: number;
  place: number;
  /** How many slots of a split item are in the first of its two places. */
  first: number;
}
/** One design's items, or undefined where the bytes are none. */
function itemsAt(data: Uint8Array, at: number): Item[] | undefined {
  const items: Item[] = [];
  for (let i = at + ITEMS_AT; i + 2 <= at + SIZE; i += 4) {
    const code = u16(data, i);
    if (code === END) return items;
    const place = data[i + 2] ?? 0;
    if (code >= ITEMS.length || place >= PLACES.length) return undefined;
    items.push({ code, place, first: data[i + 3] ?? 0 });
  }
  return undefined;
}

export function isBtech(data: Uint8Array): boolean {
  if (data.length === 0 || data.length % SIZE !== 0) return false;
  for (let at = 0; at < data.length; at += SIZE) {
    const [tons = 0, tech = 9, walk = 0] = data.subarray(at + 0x41, at + 0x44);
    if (tons < 10 || tons > 200 || tech > 5 || walk === 0 || walk > 40 || !/^[\x20-\x7e\xa0-\xff]*$/.test(nameAt(data, at)) || !itemsAt(data, at)) return false;
  }
  return true;
}
/** How many designs a library holds. */
export const btechCount = (data: Uint8Array): number => data.length / SIZE;

/** Three marks for an arm: the upper arm, the lower arm and the hand. */
const arm = (bits: number): string => (bits & 4 ? "Sh+UA+LA+H" : bits & 2 ? "Sh+UA+LA" : "Sh+UA");

const CODE = String.raw`(?:[A-Z]{2,4} \d+-[A-Z0-9]+|[A-Z]{2,4}-[A-Z0-9-]+|(?=\S*\d)[A-Z][A-Za-z0-9]*-[A-Za-z0-9-]+)`;
const [CODE_FIRST, CODE_LAST] = [new RegExp(`^(${CODE}) (.+)$`), new RegExp(`^(.+) (${CODE})$`)];
/** "King Crab KGC-000" and "THR-1L Thunder" are a name and a designation; "Mad Cat - D" and the Clans' "Naga A" are configurations. */
export function named(name: string, clan: boolean): { chassis: string; model: string } {
  const configured = /^(.+?) ?- (Primary|[A-Z])$/.exec(name) ?? (clan ? /^(.+) ([A-H])$/.exec(name) : null);
  if (configured) return { chassis: configured[1] ?? name, model: configured[2] === "Primary" ? "Prime" : (configured[2] ?? "") };
  const [first, last] = [CODE_FIRST.exec(name), CODE_LAST.exec(name)];
  return first ? { chassis: first[2] ?? name, model: first[1] ?? "" } : last ? { chassis: last[1] ?? name, model: last[2] ?? "" } : mepName(name, false);
}

/** A big gun split over an arm and the torso beside it, which the sheet's reader keeps in the torso as far as it goes: the arm gets the slots the file gives it. */
function splitArms(mech: BuilderMech, items: readonly Item[]): void {
  for (const [place, armAt, torsoAt] of [[15, "RA", "RT"], [16, "LA", "LT"]] as const) for (const item of items.filter((one) => one.place === place)) {
    const name = ITEMS[item.code];
    const [arm, torso] = [mech.slots[armAt], mech.slots[torsoAt]];
    const gun = torso.flatMap((cell, i) => (cell?.kind === "item" && cell.name === name ? [i] : []));
    if (gun.length <= item.first || arm.some((cell) => cell?.kind === "item" && cell.name === name)) continue;
    // Free slots, and those of endo steel or armor, which can go anywhere.
    const loose = (at: number): boolean => at < arm.length && [undefined, "structure", "armor"].includes(arm[at]?.kind);
    const start = arm.findIndex((_, i) => Array.from({ length: item.first }, (__, n) => loose(i + n)).every(Boolean));
    if (start < 0) continue;
    gun.slice(-item.first).forEach((from, n) => {
      [arm[start + n], torso[from]] = [torso[from] ?? null, arm[start + n] ?? null];
    });
  }
}

/** The design at a place in the library. */
export function readBtech(data: Uint8Array, catalog: Catalog, which = 0): BuilderMech {
  const at = which * SIZE;
  const byte = (offset: number): number => data[at + offset] ?? 0;
  const items = itemsAt(data, at);
  if (!items) throw new RangeError("no items");
  const [tons, kind, walk, sinks, marks, more] = [byte(0x41), byte(0x42), byte(0x43), byte(0x44), byte(0x45), byte(0x46)];
  const clan = kind % 2 === 1;
  const quad = kind >= 4;
  const loads = new Set<string>();
  const jets = new Map<string, number>();
  let mixed = false;
  const rows = items.flatMap(({ code, place }) => {
    const loc = (PLACES[place] ?? "CT").replace(/[RL][AL]/g, (one) => (quad ? (QUAD[one] ?? one) : one));
    if (JETS.includes(code)) {
      jets.set(loc, (jets.get(loc) ?? 0) + 1);
      return [];
    }
    const [name = "", kindOf] = (ITEMS[code] ?? "").split("|");
    if (kindOf) loads.add(`${kindOf} ${name}`);
    const side = sideOf(code);
    const other = side !== undefined && (side === "clan") !== clan ? (clan ? " (IS)" : " (C)") : "";
    if (other) mixed = true;
    return [`${name.replace(/( Ammo)?$/, `${other}$1`)} ${loc} 1 1`];
  });
  const [head, side, legs, arms, sideRear, center, centerRear] = [byte(0x47), byte(0x48), byte(0x49), byte(0x4a), byte(0x4b), byte(0x4c), byte(0x4d)];
  const pair = (points: number): string => `${String(points)}/${String(points)}`;
  const sheet = [
    `Tech: ${mixed ? "Mixed" : clan ? "Clan" : "Inner Sphere"}`,
    `Config: ${quad ? "Quad" : kind >= 2 ? "LAM" : "Biped"} BattleMech`,
    `Mass: ${String(tons)} tons`,
    `Internal Structure: ${marks & 0x20 ? "Endo Steel" : "Standard"}`,
    `Engine: ${String(tons * walk)}${marks & 0x40 ? " XL" : ""}`,
    `Walking MP: ${String(walk)}${marks & 2 ? ` [${String(walk * 2)}]` : ""}`,
    `Jumping MP: ${String([...jets.values()].reduce((sum, n) => sum + n, 0))}`,
    `Heat Sinks: ${String(sinks)} ${marks & 1 ? "Double" : "Single"}`,
    ...(quad ? [] : [`Actuators: L: ${arm((marks >> 2) & 7)} R: ${arm((more >> 1) & 7)}`]),
    `Armor Factor: ${String(head + center + centerRear + 2 * (arms + side + sideRear + legs))} pts ${marks & 0x80 ? "Ferro-Fibrous" : "Standard"}`,
    `Head: 3 ${String(head)}`,
    `Center Torso: 2 ${String(center)}`,
    `Center Torso (Rear): ${String(centerRear)}`,
    `L/R Side Torso: 2 ${pair(side)}`,
    `L/R Side Torso (Rear): ${pair(sideRear)}`,
    ...(quad ? [`L/R Front Leg: 5 ${pair(arms)}`, `L/R Rear Leg: 5 ${pair(legs)}`] : [`L/R Arm: 4 ${pair(arms)}`, `L/R Leg: 5 ${pair(legs)}`]),
    "Weapons and Ammo Location Critical Tonnage",
    ...(jets.size > 0 ? [`(Jump Jet Loc: ${[...jets].map(([loc, n]) => `${String(n)} ${loc}`).join(", ")})`] : []),
    ...rows,
    ...(more & 1 ? ["Triple-Strength Myomer"] : []),
    "",
  ].join("\n");
  const read = readSheet(sheet, catalog);
  const name = nameAt(data, at);
  const mech: BuilderMech = {
    ...read,
    tool: "Btech",
    opening: "We read this from a file of Btech. It is not saved until you save it. The file does not name its designer.",
    ...named(name, clan),
    notes: read.notes.filter((note) => !note.startsWith("The sheet's walking speed doubles")).map((note) => note.replace(/^(The sheet does not say where) \d+ of the heat sinks (?:is|are),/, "$1 the heat sinks outside the engine are,").replace(/\bthe sheet\b/g, "the file").replace(/\bThe sheet\b/g, "The file")),
  };
  splitArms(mech, items);
  if (marks & 2) tell(mech, "The file does not say where the MASC is, so we chose. Move it as you like in the editor.");
  if (more & 1) tell(mech, "The file has a mark we take for Triple-Strength Myomer. Check it against the design's sheet.");
  if (more & 0xf0) tell(mech, "The file has a mark we take for an armor of the Tactical Handbook, Blazer or Glazed. The design has the usual armor; choose the right kind in the editor.");
  if (loads.size > 0) tell(mech, `The file has ${[...loads].join(", ")}. We read the usual kind; choose the special one in the editor.`);
  if (items.some((one) => one.code >= BOOSTERS)) tell(mech, "The file has jump boosters, whose class we do not carry over. Set them in the editor.");
  return mech;
}
