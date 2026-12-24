// Heavy Metal Battle Armor's file (.hmb, "HMBAV1.00"): a suit's frame, one or more configurations with their items, the armor and the write-up. The bytes become a plain
// `HmbSuit`, and each configuration a battle armor record of its own, as our records hold one suit each.
// The layout was worked out from 58 saved files, nearly all of published suits; the weight a file gives must be what its parts add up to, and that is checked on
// every import too. No code of the program is used. The numbers of items, armor and manipulators are in hmb-codes.ts.
import { WEIGHT_CLASSES } from "../../data/battlearmor";
import type { BaLocation } from "../../data/battlearmor";
import { RULES_LEVELS } from "../../data/chassis";
import type { RulesLevel } from "../../data/chassis";
import type { BaImport } from "../battlearmor/blk";
import { build, locationsOf } from "../battlearmor/construct";
import { newBaRecord } from "../battlearmor/record";
import type { BaMount, BaRecord } from "../battlearmor/record";
import type { Catalog, EquipmentRow } from "../catalog";
import { tidy } from "../walk";
import { HMB_ARMOR, HMB_EMPTY, HMB_INFANTRY, HMB_ITEMS, HMB_MANIPULATORS, HMB_OWN } from "./hmb-codes";
import { Bytes } from "./mech";
import type { Tech } from "./mech";

interface HmbMount {
  code: number;
  /** 0 left arm, 1 right arm, 2 body, 3 and 4 a weapon held in the left or right glove. */
  place: number;
  shots: number;
  /** How it is mounted: see `MOUNTED`. */
  kind: number;
}
/** An item the player added to the program: what the file says of it. */
interface HmbOwn {
  name: string;
  damage: number;
  range: number[];
  kg: number;
  slots: number;
}
interface HmbConfig {
  name: string;
  year: number;
  kg: number;
  booster: boolean;
  wing: boolean;
  /** Left and right. */
  manipulators: [number, number];
  items: HmbMount[];
  own: HmbOwn[];
}
export interface HmbSuit {
  name: string;
  tech: Tech;
  weightClass: number;
  quad: boolean;
  /** 0 none, 1 jump, 2 VTOL, 3 UMU. */
  motive: number;
  ground: number;
  motiveMp: number;
  configs: HmbConfig[];
  armor: number;
  points: number;
  parafoil: boolean;
  /** Left and right: a modular equipment adaptor for the manipulator. */
  adaptors: [boolean, boolean];
  lifterTons: number;
  turret?: { kind: "Modular" | "Standard"; slots: number };
  overview: string;
  comment: string;
}

function readOwn(r: Bytes): HmbOwn {
  const name = r.text().trim();
  r.text(); // the kind of weapon, a letter
  r.skip(10); // its place and four numbers of the role-playing game
  for (let i = 0; i < 3; i += 1) r.text(); // two remarks and the role-playing ranges
  r.skip(4);
  r.text(); // the longer name
  r.skip(4);
  const damage = tidy(new DataView(r.data.buffer, r.data.byteOffset).getFloat32(r.at, true));
  r.skip(4);
  r.text(); // damage in the role-playing game
  r.skip(4);
  const range = [r.u16(), r.u16(), r.u16()];
  const [kg, slots] = [r.u16(), r.u16()];
  r.skip(14); // shots, price, price of the ammunition and two flags
  r.text(); // the year
  r.skip(16);
  r.text();
  r.text();
  return { name, damage, range, kg, slots };
}

function readConfig(r: Bytes): HmbConfig {
  const name = r.text().trim();
  r.skip(2);
  const year = r.u16();
  r.skip(32); // price, Battle Value, average damage
  r.text(); // the summary line
  const kg = r.u16();
  r.skip(10); // a second weight, and the four special attacks
  const [booster, wing] = [r.u16() !== 0, r.u16() !== 0];
  const manipulators: [number, number] = [r.u16(), r.u16()];
  const items = Array.from({ length: r.u16() }, () => {
    const code = r.u16();
    r.skip(2);
    r.text(); // the maker
    const [place, shots] = [r.u16(), r.u16()];
    r.skip(2);
    const kind = r.u16();
    if (kind === SQUAD_SUPPORT) r.skip(2);
    return { code, place, shots, kind };
  });
  const own = Array.from({ length: r.u16() }, () => readOwn(r));
  return { name, year, kg, booster, wing, manipulators, items, own };
}

export function readHmb(data: Uint8Array): HmbSuit {
  const r = new Bytes(data);
  r.skip(9);
  const name = r.text().trim();
  r.skip(12);
  const [weightClass, motive, clan, quad, ground, motiveMp, single, more] = [r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16()];
  r.skip(2);
  const configs = [readConfig(r)];
  for (let left = single === 0 ? more : 0; left > 0; left -= 1) {
    if (r.u16() !== 1) throw new RangeError("no configuration where one should be");
    configs.push(readConfig(r));
  }
  const armor = r.u16();
  const [parafoil, left, right] = [r.u16() !== 0, r.u16() !== 0, r.u16() !== 0];
  const lifterTons = tidy(new DataView(data.buffer, data.byteOffset).getFloat32(r.at, true));
  r.skip(4);
  const points = r.u16();
  let turret: HmbSuit["turret"];
  if (quad !== 0) {
    const [modular, all] = [r.u16(), r.u16()];
    if (modular + all > 0) turret = modular > 0 ? { kind: "Modular", slots: modular } : { kind: "Standard", slots: all };
  }
  const texts = Array.from({ length: 6 }, () => r.text().trim());
  const comment = r.text().trim();
  return {
    name, tech: clan === 1 ? "clan" : "inner-sphere", weightClass, quad: quad !== 0, motive, ground, motiveMp, configs, armor, points, parafoil, adaptors: [left, right], lifterTons,
    ...(turret ? { turret } : {}), overview: texts.filter(Boolean).join("\n\n"), comment,
  };
}

// ---- Into our record ----------------------------------------------------------------------------------------------------------

const AP_MOUNT = 3;
const SQUAD_SUPPORT = 4;
/** In a quad's turret: 5 a fixed one, 6 a modular one. */
const TURRET = [5, 6];
const MODULAR: [string, number] = ["Modular weapon mount", 10];
const DETACHABLE: [string, number] = ["Detachable mount", 10];
/** What a way of mounting weighs by itself, in the program's reckoning. Our rules have no such item, so it is kept with its weight and takes no slot. */
const MOUNTED: Record<number, [name: string, kg: number][]> = { 0: [], 1: [MODULAR], 2: [MODULAR], [AP_MOUNT]: [], [SQUAD_SUPPORT]: [], 5: [], 6: [], 10: [DETACHABLE], 12: [MODULAR, DETACHABLE] };
const PLACES: Record<number, BaLocation> = { 0: "la", 1: "ra", 2: "body", 3: "la", 4: "ra" };
const HELD = 3;
const MOTIVES: Record<number, string> = { 0: "none", 1: "jump", 2: "vtol", 3: "umu" };
/** Two readings of one weight differ by this much at most: our ammunition weights are the book's rounded ones. */
const CLOSE_KG = 3;
/** The weight of a turret, which our construction does not count. */
const turretKg = (turret: HmbSuit["turret"]): number => (turret ? (turret.kind === "Modular" ? 50 + 10 * turret.slots : 5 * turret.slots) : 0);

const plainName = (row: EquipmentRow): string => row.name.replace(/ \(Battle Armor\)$/, "");
const list = (words: string[]): string => [...new Set(words)].join(", ");
const DAMAGED = "This looks like a Heavy Metal Battle Armor file (.hmb), but we could not read it to the end. It may be damaged. Nothing was imported.";

/** A Heavy Metal Battle Armor file as battle armor records, unsaved: the first configuration, and in `others` the rest. */
export function fromHmbFile(data: Uint8Array, catalog: Catalog, editionId: string, now: string, newId: () => string): BaImport {
  void now;
  try {
    const suit = readHmb(data);
    if (!WEIGHT_CLASSES[suit.weightClass] || suit.ground > 40 || suit.motiveMp > 40 || suit.points > 100) return { ok: false, message: DAMAGED };
    // The bare suit with its mounts empty is no unit where the file has the configurations made from it.
    const bare = (c: HmbConfig) => c.items.some((i) => i.code === HMB_EMPTY);
    const armed = suit.configs.filter((c) => !bare(c));
    const chosen = armed.length > 0 ? armed : suit.configs.slice(0, 1);
    const made = chosen.map((config) => fromHmb(suit, config, catalog, editionId, newId));
    const [first, ...others] = made;
    if (!first) return { ok: false, message: DAMAGED };
    const notes = ["We read this from a file of Heavy Metal Battle Armor."];
    if (others.length > 0) notes.push(`The file holds ${String(made.length)} configurations. Each is saved as a suit of its own: ${list(chosen.map((c) => c.name))}.${bare(suit.configs[0] ?? first.config) ? " The bare suit with empty mounts is left out." : ""}`);
    // A note that not every configuration has says whose it is.
    const said = new Map<string, string[]>();
    for (const { config, notes: own } of made) for (const note of new Set(own)) said.set(note, [...(said.get(note) ?? []), config.name]);
    for (const [note, of] of said) notes.push(of.length === made.length ? note : `${of.join(", ")}: ${note}`);
    return { ok: true, record: first.record, notes, ...(others.length > 0 ? { others: others.map((o) => o.record) } : {}) };
  } catch {
    return { ok: false, message: DAMAGED };
  }
}

/** The file does not say where the armor's slots are. All of them in the body is what our record takes for granted, so where that is too many they go wherever there is room. */
function placeArmor(record: BaRecord, catalog: Catalog): void {
  const { slots, armorSlotsNeeded } = build(record, catalog);
  const room = (loc: BaLocation) => {
    const use = slots[loc];
    return use ? Math.max(0, use.capacity - use.items - use.ammo) : 0;
  };
  if (armorSlotsNeeded <= room("body")) return;
  const plan: Partial<Record<BaLocation, number>> = {};
  let left = armorSlotsNeeded;
  for (const loc of [...locationsOf(record.body)].reverse()) {
    const here = Math.min(left, room(loc));
    if (here > 0) plan[loc] = here;
    left -= here;
  }
  if (left === 0) record.armor.slots = plan;
}

function fromHmb(suit: HmbSuit, config: HmbConfig, catalog: Catalog, editionId: string, newId: () => string): { record: BaRecord; notes: string[]; config: HmbConfig } {
  const notes: string[] = [];
  const record = newBaRecord(
    { id: newId(), chassis: suit.name.replace(/\s+/g, " "), model: config.name, techBase: suit.tech, year: config.year || null, rulesLevel: "standard", weightClass: WEIGHT_CLASSES[suit.weightClass]?.id ?? "medium", body: suit.quad ? "quad" : "humanoid" },
    editionId,
  );
  record.ground = suit.ground;
  record.motive = { kind: MOTIVES[suit.motive] ?? `number ${String(suit.motive)}`, mp: suit.motive === 0 ? 0 : suit.motiveMp };
  record.armor = { type: HMB_ARMOR[suit.armor] ?? `number ${String(suit.armor)}`, points: suit.points };
  if (!HMB_ARMOR[suit.armor]) notes.push(`The file's armor type, number ${String(suit.armor)}, is one we do not know. Choose the right one in the editor.`);
  if (suit.turret) {
    record.turret = suit.turret;
    notes.push("The suit's turret is kept, but its slots and weight are not counted here.");
  }
  const [la, ra] = suit.quad ? ["none", "none"] : config.manipulators.map((code) => HMB_MANIPULATORS[code] ?? `number ${String(code)}`);
  const strange = suit.quad ? [] : config.manipulators.filter((code) => !HMB_MANIPULATORS[code]);
  if (strange.length > 0) notes.push(`The file has a manipulator we do not know, number ${list(strange.map(String))}. Choose the right one in the editor.`);
  record.manipulators = {
    la: la ?? "none",
    ra: ra ?? "none",
    ...(la === "cargo-lifter" ? { laSize: suit.lifterTons } : {}),
    ...(ra === "cargo-lifter" ? { raSize: suit.lifterTons } : {}),
    ...(suit.adaptors[0] ? { laAdaptor: true as const } : {}),
    ...(suit.adaptors[1] ? { raAdaptor: true as const } : {}),
  };

  const other: Record<Tech, Tech> = { "inner-sphere": "clan", clan: "inner-sphere" };
  const rowOf = (stem: string, tech: Tech): EquipmentRow | undefined => {
    const find = (base: Tech) => catalog.rowFor(`${stem}-${base === "clan" ? "clan" : "is"}`, editionId);
    return find(tech) ?? find(other[tech]);
  };
  const rows: EquipmentRow[] = [];
  const put = (row: EquipmentRow, location: string, more: Partial<BaMount> = {}) => {
    rows.push(row);
    const mount: BaMount = { id: newId(), equipmentId: row.id, name: plainName(row), location, ...more };
    record.mounts.push(mount);
  };
  const keep = (name: string, location: string, asDesigned?: BaMount["asDesigned"]) => record.mounts.push({ id: newId(), equipmentId: null, name, location, ...(asDesigned ? { asDesigned } : {}) });
  const part = (stem: string, location: string) => {
    const row = rowOf(stem, suit.tech);
    if (row) put(row, location);
  };
  if (config.booster) part("ba-jump-booster", "body");
  if (config.wing) part("ba-partial-wing", "body");
  if (suit.parafoil) part("ba-parafoil", "body");

  const own = [...config.own];
  const guesses: string[] = [];
  const unnamed: string[] = [];
  const hands: string[] = [];
  const extraShots: string[] = [];
  const nameless: string[] = [];
  for (const { code, place, shots, kind } of config.items) {
    const turreted = TURRET.includes(kind);
    const location = turreted ? "tu" : (PLACES[place] ?? "body");
    for (const [name, kg] of MOUNTED[kind] ?? []) keep(name, location, { kg, slots: 0 });
    if (!MOUNTED[kind]) notes.push(`An item is mounted in a way we do not know, number ${String(kind)}. It is placed as a fixed one.`);
    if (code === HMB_EMPTY) continue;
    const item = HMB_ITEMS.get(code);
    // An infantry weapon: in an anti-personnel mount, or held in a glove.
    if (place >= HELD || (kind === AP_MOUNT && item?.stem !== "ba-ap-mount") || (turreted && !item) || (!item && code < HMB_OWN && code > 177 && code < 255)) {
      if (place < HELD) part("ba-ap-mount", location);
      const row = HMB_INFANTRY[code] === undefined ? undefined : catalog.rowFor(HMB_INFANTRY[code], editionId);
      if (row) put(row, location, { apm: true });
      else hands.push(String(code));
      continue;
    }
    if (code >= HMB_OWN) {
      const made = own.shift();
      if (!made) {
        nameless.push(location);
        continue;
      }
      const known = catalog.all().find((row) => row.id.startsWith("ba-") && plainName(row).toLowerCase() === made.name.toLowerCase() && typeof row.tons === "number" && tidy(row.tons * 1000) === made.kg);
      if (known) {
        put(known, location);
        continue;
      }
      keep(made.name, location, { kg: made.kg, slots: made.slots });
      const facts = [`${String(made.kg)} kg`, `${String(made.slots)} ${made.slots === 1 ? "slot" : "slots"}`, ...(made.damage > 0 ? [`${String(made.damage)} damage`] : []), ...(made.range.some((n) => n > 0) ? [`range ${made.range.join("/")}`] : [])];
      notes.push(`${made.name} is an item the designer added. It is kept with the file's figures: ${facts.join(", ")}.`);
      continue;
    }
    const row = item ? rowOf(item.stem, item.tech ?? suit.tech) : undefined;
    if (!item || !row) {
      const name = item ? item.stem.replace(/^ba-/, "").replace(/-/g, " ") : `Unknown item ${String(code)}`;
      keep(name, location);
      unnamed.push(item ? name : `number ${String(code)}`);
      continue;
    }
    if (item.guessed) guesses.push(plainName(row));
    if (item.shots !== undefined && shots > item.shots) extraShots.push(plainName(row));
    put(row, location, {
      ...(row.ammoKgPerShot !== undefined && shots > 0 ? { shots } : {}),
      ...(kind === SQUAD_SUPPORT ? { squadSupport: true as const } : {}),
      ...(item.stem === "ba-mission-equipment" ? { size: 0 } : {}),
    });
  }
  if (unnamed.length > 0) notes.push(`The file holds an item we could not identify, ${list(unnamed)} in Heavy Metal Battle Armor. Choose the right item in the editor.`);
  if (guesses.length > 0) notes.push(`No file we have seen before had the number of ${list(guesses)}; we know it from its place in the program's list. Check it.`);
  if (hands.length > 0) notes.push(`The suit carries an infantry weapon that the file gives only by a number (${list(hands)}), which we cannot name. Choose it in the editor.`);

  // The weight the file gives checks what we read, and tells what the parts we have no weight for come to.
  const left = tidy(config.kg - build(record, catalog).totalKg - turretKg(suit.turret));
  if (nameless.length > 0) {
    const each = left > CLOSE_KG ? Math.floor(left / nameless.length) : 0;
    for (const location of nameless) keep("Item of the designer's own", location, { kg: each, slots: 0 });
    notes.push(`The suit has an item the designer added, and the file does not hold its record. ${each > 0 ? `By the suit's weight it has ${String(each)} kg.` : "Its weight is not known."}`);
  } else if (left > CLOSE_KG && extraShots.length > 0) {
    keep("Extra ammunition", "body", { kg: left, slots: 0 });
    notes.push(`The file gives more shots than usual to ${list(extraShots)}. The rules here do not count them, so their ${String(left)} kg are kept as an item.`);
  } else if (Math.abs(left) > CLOSE_KG) notes.push(`What we read comes to ${String(tidy(config.kg - left))} kg; the file says ${String(config.kg)}. Compare the items with your sheet.`);

  placeArmor(record, catalog);

  const levels = rows.flatMap((row) => (row.rulesLevel ? [row.rulesLevel as RulesLevel] : []));
  const at = (level: RulesLevel) => RULES_LEVELS.findIndex((row) => row.id === level);
  record.rulesLevel = levels.reduce<RulesLevel>((most, level) => (at(level) > at(most) ? level : most), "standard");
  record.notes = { source: ["Imported from a Heavy Metal Battle Armor file (.hmb).", suit.comment].filter(Boolean).join("\n"), ...(suit.overview ? { overview: suit.overview } : {}) };
  return { record, notes, config };
}
