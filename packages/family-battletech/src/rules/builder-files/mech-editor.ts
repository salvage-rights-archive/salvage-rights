// The 'Mech files of The Mech Editor (.mch), a DOS program of the early 1990s: a library of designs, each in 386 bytes. After the name come the tons, the marks for the kinds of
// parts, the speed and the armor, then 25 places for an item: its number, tons, slots, shots and location. No slots are named, so a design goes through the reader of typed
// sheets (plain.ts). The layout was worked out from the program's own libraries; the numbers are the rows of its weapon table.
import type { Catalog } from "../catalog";
import { named } from "./btech";
import { tell } from "./mech";
import type { BuilderLocation, BuilderMech } from "./mech";
import { MASC_NOTE, armOf, feeding, readPlain } from "./plain";
import type { PlainItem } from "./plain";

const SIZE = 386;
const ITEMS_AT = 0x3a;
const ITEM = 13;
const COUNT = 25;
const NONE = 100;
const PLACES: readonly BuilderLocation[] = ["HD", "CT", "RT", "LT", "RA", "LA", "RL", "LL"];

const each = (sizes: readonly number[], name: (size: string) => string): string[] => sizes.map((size) => name(String(size)));
const AC = [2, 5, 10, 20];
const LRM = [5, 10, 15, 20];
const SRM = [2, 4, 6];
/** The program's table: number 1 is the first name of a side's list. A player could add rows of their own after these. */
const INNER_SPHERE: readonly string[] = [
  "Jump Jet", "Small Laser", "Medium Laser", "Large Laser", "Small Pulse Laser", "Medium Pulse Laser", "Large Pulse Laser", "PPC", "ER Large Laser", "ER PPC", "Flamer", ...each(AC, (n) => `Autocannon/${n}`), "Ultra AC/5", "LB 10-X AC",
  "Gauss Rifle", "Machine Gun", ...each(LRM, (n) => `LRM ${n}`), ...each(SRM, (n) => `SRM ${n}`), "Streak SRM 2", "Narc Missile Beacon", "Anti-Missile System", "Artemis IV", "Beagle Active Probe", "CASE", "Guardian ECM Suite", "TAG",
  ...each(AC, (n) => `Autocannon/${n} Ammo`), "Gauss Rifle Ammo", "Machine Gun Ammo", ...each(LRM, (n) => `LRM ${n} Ammo`), ...each(SRM, (n) => `SRM ${n} Ammo`), "Narc Missile Beacon Ammo", "Anti-Missile System Ammo", "C3 Master", "C3 Slave",
  "Hatchet", "Hatchet", "SRM 2 (OS)", "Cargo pod",
];
const CLAN: readonly string[] = [
  "Jump Jet", "ER Large Laser", "ER Medium Laser", "ER Small Laser", "ER PPC", "Flamer", "Gauss Rifle", ...each(AC, (n) => `LB ${n}-X AC`), ...each(LRM, (n) => `LRM ${n}`), "Machine Gun", "Narc Missile Beacon", "Large Pulse Laser", "Medium Pulse Laser",
  "Small Pulse Laser", ...each(SRM, (n) => `SRM ${n}`), ...each(SRM, (n) => `Streak SRM ${n}`), "Anti-Missile System", ...each(AC, (n) => `Ultra AC/${n}`), "Active Probe", "A-Pod", "Artemis IV", "ECM Suite", "TAG", "Gauss Rifle Ammo",
  ...each(AC, (n) => `LB ${n}-X AC Ammo`), "Machine Gun Ammo", ...each(AC, (n) => `Ultra AC/${n} Ammo`), ...each(LRM, (n) => `LRM ${n} Ammo`), "Narc Missile Beacon Ammo", ...each(SRM, (n) => `SRM ${n} Ammo`), "Anti-Missile System Ammo",
];

const u16 = (data: Uint8Array, at: number): number => (data[at] ?? 0) + (data[at + 1] ?? 0) * 256;
/** A real of Turbo Pascal: six bytes, the power of two first and the sign in the last. */
function real(data: Uint8Array, at: number): number {
  const [power = 0, a = 0, b = 0, c = 0, d = 0, e = 0] = data.subarray(at, at + 6);
  if (power === 0) return 0;
  const part = ((((a / 256 + b) / 256 + c) / 256 + d) / 256 + (e & 127)) / 128;
  return (e & 128 ? -1 : 1) * (1 + part) * 2 ** (power - 129);
}
const nameAt = (data: Uint8Array, at: number): string => new TextDecoder("windows-1252").decode(data.subarray(at + 1, at + 1 + (data[at] ?? 0))).replace(/\s+/g, " ").trim();
/** A place in the library that was never filled. */
const blank = (data: Uint8Array, at: number): boolean => data[at] === 0;

function sound(data: Uint8Array, at: number): boolean {
  const [tons, walk] = [real(data, at + 0x15), u16(data, at + 0x1f)];
  if ((data[at] ?? 99) > 20 || !Number.isInteger(tons) || tons < 10 || tons > 100 || walk < 1 || walk > 40 || !/^[\x20-\x7e]*$/.test(nameAt(data, at))) return false;
  if ([0x1b, 0x1c, 0x1e, 0x21, 0x22, 0x25, 0x38, 0x39].some((mark) => (data[at + mark] ?? 9) > 1)) return false;
  return Array.from({ length: COUNT }, (_, i) => at + ITEMS_AT + ITEM * i).every((item) => {
    const code = u16(data, item);
    return code === NONE || (code >= 1 && code < NONE && (data[item + 12] ?? 9) < PLACES.length);
  });
}
const starts = (data: Uint8Array): number[] => Array.from({ length: Math.floor(data.length / SIZE) }, (_, i) => i * SIZE).filter((at) => !blank(data, at));

export function isMechEditor(data: Uint8Array): boolean {
  if (data.length === 0 || data.length % SIZE !== 0) return false;
  const designs = starts(data);
  return designs.length > 0 && designs.every((at) => sound(data, at));
}
/** How many designs a library holds, without its blank places. */
export const mechEditorCount = (data: Uint8Array): number => starts(data).length;

/** The design at a place in the library. */
export function readMechEditor(data: Uint8Array, catalog: Catalog, which = 0): BuilderMech {
  const at = starts(data)[which];
  if (at === undefined) throw new RangeError("no design");
  const mark = (offset: number): boolean => data[at + offset] === 1;
  const clan = mark(0x1e);
  const name = nameAt(data, at);
  const items: PlainItem[] = [];
  const unknown: string[] = [];
  let odd = false;
  for (let i = 0; i < COUNT; i += 1) {
    const from = at + ITEMS_AT + ITEM * i;
    const code = u16(data, from);
    const place = PLACES[data[from + 12] ?? 0] ?? "CT";
    if (code === NONE) continue;
    const item = (clan ? CLAN : INNER_SPHERE)[code - 1];
    if (item === undefined || item === "Cargo pod") {
      unknown.push(item ?? `number ${String(code)}`);
      continue;
    }
    const tons = real(data, from + 2);
    // Ammunition is one item for all its tons.
    const bins = item.endsWith(" Ammo") ? Math.floor(tons) : 1;
    for (let n = 0; n < bins; n += 1) items.push({ name: item, at: place });
    if (item.endsWith(" Ammo") && tons % 1 !== 0) {
      if (item === "Machine Gun Ammo") items.push({ name: `1/2 ton ${item}`, at: place });
      else odd = true;
    }
  }
  const [head, center, centerRear, side, sideRear, arm, , leg] = Array.from({ length: 8 }, (_, i) => u16(data, at + 0x26 + 2 * i)) as [number, number, number, number, number, number, number, number];
  const arms = armOf(mark(0x180), mark(0x17f));
  const mech = readPlain(
    {
      tool: "The Mech Editor",
      ...named(name, clan),
      tons: real(data, at + 0x15),
      walk: u16(data, at + 0x1f),
      clan,
      body: mark(0x1b) ? "LAM" : "Biped",
      endo: mark(0x39),
      xl: mark(0x21),
      ferro: mark(0x38),
      sinks: u16(data, at + 0x23),
      double: mark(0x25),
      masc: mark(0x22),
      // One mark for two things: the menu offers the Clans the computer and the Inner Sphere the myomer.
      myomer: mark(0x1c) && !clan,
      computer: mark(0x1c) && clan,
      arms: { L: arms, R: arms },
      armor: { HD: head, CT: center, CTR: centerRear, LT: side, RT: side, LTR: sideRear, RTR: sideRear, LA: arm, RA: arm, LL: leg, RL: leg },
      items: feeding(items),
    },
    catalog,
  );
  if (mark(0x22)) tell(mech, MASC_NOTE);
  if (unknown.length > 0) tell(mech, `The file has ${unknown.length === 1 ? "an item" : "items"} we have no gear for (${unknown.join(", ")}), left out here. Its program let players add their own.`);
  if (odd) tell(mech, "The file has part of a ton of ammunition, which we left out.");
  return mech;
}
