// Heavy Metal Aero's file (.hma, "V1.00"): fighters, small craft, DropShips, JumpShips, WarShips and stations. The bytes become a plain `HmaCraft`; its engine, armor and
// weapons go on as the text of a MegaMek unit file (.blk) through that importer (rules/aero-blk-read.ts), so equipment matching and heat sinks are worked out the same way,
// and what our record holds more exactly than such a file can (fuel tons, quarters, bays, ship systems) is then set from the file's own figures.
// The layout was worked out from 134 saved files and the stat blocks the old Solaris7 armory prints for 27 of them; no code of the program is used.
import type { AeroRecord } from "../aero";
import { fromAeroBlk } from "../aero-blk-read";
import type { AeroImport } from "../aero-blk-read";
import { equipmentBlocks, gravDeckKind, isCraft, isFighter } from "../aero-blk-shared";
import type { AeroType } from "../../data/aero";
import { ammoRowOf } from "../../data/aero-weapons";
import type { Catalog } from "../catalog";
import { tidy } from "../walk";
import { HMA_CUSTOM, HMA_MISSILES, hmaItem } from "./hma-codes";
import { describeOwn, fromAeroLibrary } from "./heavy-metal-library";
import { Bytes } from "./mech";
import type { Tech } from "./mech";

/** Heavy Metal Aero builds by AeroTech 2; the revised printing is the one whose figures its sheets add up under. */
export const HMA_EDITION = "aerotech2-revised";

const TYPES: Record<number, [type: AeroType, shape?: "aerodyne" | "spheroid"]> = {
  0: ["conventional-fighter"],
  1: ["aerospace-fighter"],
  2: ["small-craft", "aerodyne"],
  3: ["small-craft", "spheroid"],
  4: ["dropship", "aerodyne"],
  5: ["dropship", "spheroid"],
  6: ["jumpship"],
  7: ["warship"],
  8: ["space-station"],
  9: ["warship"],
};
const MONITOR = 9;
/** From here on a craft's weapons are grouped in bays, and a side's ammunition is each side's own instead of both sides' together. */
const FIRST_WITH_BAYS = 4;

/** An entry of the crew, deck and cargo lists. `tons` is the entry's total; `size` the doors of a bay or the width of a grav deck. */
interface Entry {
  count: number;
  size: number;
  each: number;
  tons: number;
  label: string;
}
interface HmaWeapon {
  count: number;
  code: number;
  /** 1 nose, 2 wings or front sides, 3 broadsides, 4 aft sides (a wing's aft on an aerodyne), 5 aft. A pair of sides has this many on each. */
  place: number;
  rounds: number;
}
export interface HmaCraft {
  kind: number;
  tech: Tech;
  mixed: boolean;
  /** Whether its armor, and its engine or heat sinks (the file does not say plainly which), are Clan made. */
  clanArmor: boolean;
  clanParts: boolean;
  tons: number;
  name: string;
  model: string;
  year: number;
  military: boolean;
  doubleSinks: boolean;
  heatSinks: number;
  fuelTons: number;
  /** 0 none, 1 standard, 2 compact. */
  drive: number;
  battery: boolean;
  si: number;
  foodTons: number;
  collars: number;
  towing: boolean;
  hpg: boolean;
  engine: number;
  thrust: number;
  armor: number;
  /** Nose, then one side's front, middle and aft, the craft's aft, and the other side's three. A craft with four facings uses only the front one of each side. */
  points: number[];
  omni: boolean;
  weapons: HmaWeapon[];
  /** First and last weapon of each bay, counted from 1. */
  bays: [first: number, last: number][];
  crew: Entry[];
  decks: Entry[];
  cargo: Entry[];
  case: boolean;
  targetingComputer: boolean;
  artemis: number;
  vstol: boolean;
  /** 0 none, 1 a jump sail, 2 one that comes off. */
  sail: number;
  customDrive?: { name: string; percent: number };
  customEngine?: { name: string; tons: number };
  bombs: boolean;
  /** The items the designer made up, in the order of their numbers. */
  custom: { name: string; tons: number; heat: string; damage: string; long: number }[];
  overview: string;
}

/** A Visual Basic currency figure: a 64-bit count of ten-thousandths. */
function currency(r: Bytes): number {
  const [low, high] = [r.u16() + r.u16() * 65536, r.u16() + r.u16() * 65536];
  if (high >= 0x80000000) throw new RangeError("a negative figure");
  return (high * 2 ** 32 + low) / 10000;
}
const long = (r: Bytes): number => r.u16() + r.u16() * 65536;
/** A list's length less one, 65535 for an empty list. */
function listed<T>(r: Bytes, read: () => T): T[] {
  const last = r.u16();
  return last === 65535 ? [] : many(last + 1, read);
}
function many<T>(count: number, read: () => T): T[] {
  if (count > 1000) throw new RangeError("a list too long to be one");
  return Array.from({ length: count }, read);
}
function entry(r: Bytes): Entry {
  const count = r.u16();
  r.skip(2);
  const size = r.u16();
  const each = currency(r);
  currency(r); // what it costs
  const tons = currency(r);
  r.skip(4);
  return { count, size, each, tons, label: r.text() };
}
function double(r: Bytes): number {
  const at = r.at;
  r.chars(8);
  return new DataView(r.data.buffer, r.data.byteOffset + at, 8).getFloat64(0, true);
}

/** Reads a file to its last byte. Throws on one that is cut, damaged or laid out in another way. */
export function readHma(data: Uint8Array): HmaCraft {
  const r = new Bytes(data);
  if (r.chars(5) !== "V1.00") throw new RangeError("not this version");
  r.skip(2);
  const kind = r.u16();
  if (!TYPES[kind]) throw new RangeError("no such kind of craft");
  r.skip(8);
  const techCode = r.u16();
  const tons = currency(r);
  const [name, model] = [r.text(), r.text()];
  r.skip(2); // rules level
  const year = r.u16();
  r.skip(40); // cost and battle values
  r.text();
  r.skip(2);
  const military = r.u16() === 1;
  for (let i = 0; i < 4; i += 1) r.text(); // length, width, height, sail
  currency(r); // half the Safe Thrust
  const doubleSinks = r.u16() === 1;
  const heatSinks = r.u16();
  r.skip(2);
  const fuelTons = currency(r);
  const drive = r.u16();
  const battery = r.u16() === 1;
  const si = r.u16();
  const foodTons = currency(r);
  const collars = r.u16();
  const towing = r.u16() === 1;
  const hpg = r.u16() === 1;
  const partsTech = r.u16();
  const parts = partsTech === 2 ? many(4, () => r.u16()) : []; // whose parts a craft of mixed tech has
  if (r.u16() !== kind) throw new RangeError("the kind of craft is not repeated where it should be");
  r.skip(4); // the engine's rating
  const engine = r.u16();
  const thrust = r.u16();
  r.skip(4);
  const armor = r.u16();
  const points = many(8, () => long(r));
  const omni = r.u16() === 1;
  const weaponCount = r.u16();
  const weapons = many(weaponCount === 65535 ? 0 : weaponCount, (): HmaWeapon => {
    const [count, code] = [r.u16(), r.u16()];
    r.text(); // its maker
    const [place, rounds] = [r.u16(), r.u16()];
    r.skip(4);
    return { count, code, place, rounds };
  });
  const bays = kind >= FIRST_WITH_BAYS ? many(r.u16(), (): [number, number] => [r.u16(), r.u16()]) : [];
  const crew = listed(r, () => entry(r));
  const decks = listed(r, () => entry(r));
  const cargo = many(6, () => listed(r, () => entry(r))).flat();
  r.skip(12);
  const [caseWord, computer, artemis] = [r.u16(), r.u16(), r.u16()];
  r.skip(4);
  const vstol = r.u16() === 1;
  r.skip(2);
  if (long(r) !== points.reduce((sum, n) => sum + n, 0)) throw new RangeError("the armor does not add up");
  const overview = r.text();
  for (let i = 0; i < 6; i += 1) r.text(); // capabilities, history, deployment, variants, notes
  r.skip(6);
  const sail = r.u16();
  r.skip(18);
  let customDrive: HmaCraft["customDrive"];
  if (r.u16() === 1) {
    customDrive = { name: r.text(), percent: currency(r) };
    currency(r);
  }
  r.skip(2);
  let customEngine: HmaCraft["customEngine"];
  if (r.u16() === 1) {
    const called = r.text();
    currency(r);
    customEngine = { name: called, tons: currency(r) };
  }
  r.skip(6);
  let bombs = false;
  if (kind < FIRST_WITH_BAYS) {
    const loadouts = r.u16();
    bombs = loadouts > 0;
    many(Math.max(5, loadouts), () => {
      r.text();
      r.skip(16);
      r.text();
      r.skip(42);
    });
  }
  const custom = many(r.u16(), () => {
    r.skip(6);
    const called = r.text();
    r.text(); // its ammunition
    const heat = r.text();
    r.skip(8);
    const damage = r.text();
    r.skip(14);
    const far = r.u16();
    r.skip(2);
    const weight = double(r);
    r.skip(28);
    r.text();
    r.skip(2);
    r.text();
    r.skip(18);
    return { name: called, tons: weight, heat, damage, long: far };
  });
  for (let i = 0; i < 9; i += 1) r.text(); // makers and the picture's path
  if (r.at !== r.length) throw new RangeError("bytes left over");
  return {
    kind, tech: techCode === 1 ? "clan" : "inner-sphere", mixed: partsTech === 2, clanArmor: parts.length > 0 ? parts[2] === 1 : techCode === 1, clanParts: parts[1] === 1, tons, name, model, year, military, doubleSinks, heatSinks, fuelTons, drive, battery, si, foodTons, collars, towing, hpg, engine, thrust,
    armor, points, omni, weapons, bays, crew, decks, cargo, case: caseWord === 65535, targetingComputer: computer === 1, artemis, vstol, sail,
    ...(customDrive ? { customDrive } : {}), ...(customEngine ? { customEngine } : {}), bombs, custom, overview,
  };
}

// ---- To a MegaMek unit file ----------------------------------------------------------------------------------------------------------

const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();
const plural = (n: number, one: string, more = `${one}s`): string => `${n.toLocaleString("en-US")} ${n === 1 ? one : more}`;
/** Artemis IV on the SRMs (1), the LRMs (2) or both (3). One file has 8, and its weight does not settle what that means. */
const ARTEMIS: [flag: number, launcher: RegExp][] = [[1, /^SRM \d+$/], [2, /^LRM \d+$/]];
const ARTEMIS_KNOWN = 3;
const ENGINES: Record<number, number> = { 1: 0, 2: 2 }; // standard fusion, XL
const CRAFT_ARMOR: Record<number, number> = { 0: 0, 1: 19 };
const CAPITAL_ARMOR: Record<number, number> = { 0: 0, 1: 13, 2: 11, 3: 12 };
const UNIT_WORDS: Partial<Record<AeroType, string>> = { "conventional-fighter": "ConvFighter", "aerospace-fighter": "AeroSpaceFighter", "small-craft": "SmallCraft", dropship: "Dropship", jumpship: "Jumpship", warship: "Warship", "space-station": "SpaceStation" };

/** The equipment blocks a place's items go in, each with the mark for a mount that faces aft. */
function blocksOf(craft: HmaCraft, place: number): [tag: string, mark: string][] | undefined {
  const [type] = TYPES[craft.kind] ?? ["aerospace-fighter"];
  if (place === 1) return [["Nose", ""]];
  if (place === 5) return [["Aft", ""]];
  if (isFighter(type)) return place === 2 || place === 4 ? [["Left Wing", place === 4 ? "(R) " : ""], ["Right Wing", place === 4 ? "(R) " : ""]] : undefined;
  if (isCraft(type)) return place === 2 || place === 4 ? [["Left Side", place === 4 ? "(R) " : ""], ["Right Side", place === 4 ? "(R) " : ""]] : undefined;
  if (place === 2) return [["Left Front Side", ""], ["Right Front Side", ""]];
  if (place === 4) return [["Aft Left Side", ""], ["Aft Right Side", ""]];
  return place === 3 && type === "warship" ? [["Left Broadsides", ""], ["Right Broadsides", ""]] : undefined;
}

/** The craft's engine, armor and weapons as the text of a MegaMek unit file. What the file leaves open goes to `notes`. */
export function hmaBlk(craft: HmaCraft, catalog: Catalog, notes: string[]): string {
  const [type, shape] = TYPES[craft.kind] ?? ["aerospace-fighter"];
  const say = (text: string) => {
    if (!notes.includes(text)) notes.push(text);
  };
  const tag = (name: string, ...lines: (string | number)[]) => [`<${name}>`, ...lines.map(String), `</${name}>`, ""];
  const capital = !isFighter(type) && !isCraft(type);
  const blocks = new Map<string, string[]>(equipmentBlocks(type, shape === "spheroid").map((b) => [b.tag, []]));
  const put = (block: string, line: string) => blocks.get(`${block} Equipment`)?.push(line);
  const pod = craft.omni ? ":OMNI" : "";

  const linesOf = (weapon: HmaWeapon, sides: number): string[] => {
    const made = weapon.code >= HMA_CUSTOM ? craft.custom[weapon.code - HMA_CUSTOM] : undefined;
    const ours = made && fromAeroLibrary(made, craft.tech, catalog);
    if (made && !ours) {
      say(`${oneLine(made.name)} is an item its designer made up, of ${plural(made.tons, "ton")}${describeOwn({ ...made, slots: 0 })}. We do not have it, so its weight is not counted.`);
      // One that only shares its name with an item of ours says its weight, or the name would be read as ours.
      const plainName = oneLine(made.name).replaceAll(":", " ");
      const called = catalog.match(plainName, craft.tech) ? `${plainName}, ${plural(made.tons, "ton")}` : plainName;
      return Array.from({ length: weapon.count }, () => `${called}${pod}`);
    }
    const item = hmaItem(weapon.code, craft.tech, craft.mixed);
    const row = ours?.[0] ?? (item && (catalog.match(item.name, item.tech) ?? catalog.match(item.name, item.tech === "clan" ? "inner-sphere" : "clan")));
    if (!row) {
      say(`The file holds an item we could not identify, number ${String(weapon.code)} in Heavy Metal Aero. It is listed as "Unknown item ${String(weapon.code)}"; choose the right item in the editor.`);
      return Array.from({ length: weapon.count }, () => `Unknown item ${String(weapon.code)}${pod}`);
    }
    const named = (name: string, tech: string) => `${tech === "clan" ? "CL" : "IS"} ${name}`;
    if (HMA_MISSILES[weapon.code]) return [`${named(row.name, row.techBase)}:${String(weapon.count)}${pod}`];
    const lines = Array.from({ length: weapon.count }, () => `${named(row.name, row.techBase)}${pod}`);
    for (const part of ours?.slice(1) ?? []) lines.push(...Array.from({ length: weapon.count }, () => `${named(part.name, part.techBase)}${pod}`));
    if (ARTEMIS.some(([flag, launcher]) => (craft.artemis & flag) !== 0 && launcher.test(row.name))) lines.push(...Array.from({ length: weapon.count }, () => `${named("Artemis IV", row.techBase)}${pod}`));
    // A pair of wings shares its rounds on a fighter or small craft; a larger craft counts each side's own.
    const rounds = craft.kind < FIRST_WITH_BAYS ? weapon.rounds / sides : weapon.rounds;
    if (rounds > 0) {
      const ammo = ammoRowOf(catalog, row.id);
      if (!ammo) say(`The file counts ${plural(weapon.rounds, "round")} for the ${row.name}, which uses no ammunition here, so they are left out.`);
      else {
        lines.push(`${named(ammo.name, ammo.techBase)}:${String(Math.round(rounds))}${pod}`);
        if (row.name.startsWith("LB ")) say(`Check the ${ammo.name}: the file does not say whether it is slug or cluster ammunition.`);
      }
    }
    return lines;
  };

  // The weapons by bay. A small craft's file names no bays and a fighter has none, so there each entry stands alone.
  const inBay = new Set(craft.bays.flatMap(([first, last]) => Array.from({ length: Math.max(0, Math.min(last, craft.weapons.length) - first + 1) }, (_, i) => first + i)));
  const groups = [...craft.bays, ...craft.weapons.flatMap((_, i): [number, number][] => (inBay.has(i + 1) ? [] : [[i + 1, i + 1]]))].sort((a, b) => a[0] - b[0]);
  let placeless = 0;
  for (const [first, last] of groups) {
    const members = craft.weapons.slice(Math.max(0, first - 1), last);
    for (const place of new Set(members.map((w) => w.place))) {
      const found = blocksOf(craft, place);
      if (!found) placeless += 1;
      const sides = found ?? [["Nose", ""]];
      for (const [block, mark] of sides) {
        const lines = members.filter((w) => w.place === place).flatMap((w) => linesOf(w, sides.length));
        for (const [i, line] of lines.entries()) put(block, `${mark}${i === 0 && !isFighter(type) ? "(B) " : ""}${line}`);
      }
    }
  }
  if (placeless > 0) say(`The file puts ${plural(placeless, "group")} of weapons in a place this kind of craft does not have. They are in the nose; move them.`);
  const base = craft.tech === "clan" ? "CL" : "IS";
  const inside = isFighter(type) ? "Aft" : "Hull";
  if (craft.case) put(inside, `${base} CASE${pod}`);
  if (craft.targetingComputer) {
    // On a craft of mixed tech whose weapons are all Clan made, the computer weighs what a Clan one does.
    const clanWeapons = craft.mixed && craft.weapons.every((w) => hmaItem(w.code, craft.tech, true)?.tech === "clan");
    if (craft.mixed && craft.tech !== "clan" && !clanWeapons) say("The file does not say whether the targeting computer is Clan or Inner Sphere made. It is read as an Inner Sphere one; check it.");
    put(inside, `${clanWeapons ? "CL" : base} Targeting Computer${pod}`);
  }

  // Armor: twelve ships with weaker aft sides, one of them (the Faslane) also in MegaMek's own files, prove which figure is a front side's and which an aft side's.
  const at = (i: number) => craft.points[i] ?? 0;
  const points = capital ? [at(0), at(5), at(1), at(4), at(7), at(3)] : [at(0), at(1), at(5), at(4)];
  if (at(1) !== at(5) || (capital && at(3) !== at(7))) say("The two sides have different armor. Check them: nothing in the file proves which side is which, so we may have them the wrong way round.");
  // The one fighter with a second figure on its sides, the Banshee BSE-X2, has only the first in MegaMek's own file.
  const second = capital ? at(2) + at(6) : at(2) + at(3) + at(6) + at(7);
  if (second > 0) say(`The file also counts ${plural(second, "armor point")} in places this kind of craft does not have. They are left out.`);
  const armorCode = (capital ? CAPITAL_ARMOR : CRAFT_ARMOR)[craft.armor];
  if (armorCode === undefined) say(`We do not know the file's armor type (number ${String(craft.armor)}), so it is read as standard.`);
  const engineCode = craft.engine === 0 ? 0 : ENGINES[craft.engine];
  if (isFighter(type) && !craft.customEngine && (craft.engine === 0 || engineCode === undefined)) say(`We do not know the file's engine type (number ${String(craft.engine)}), so it is read as standard fusion.`);

  return [
    ...tag("UnitType", UNIT_WORDS[type] ?? "AeroSpaceFighter"),
    ...tag("Name", oneLine(craft.name) || "Unnamed"),
    ...tag("Model", oneLine(craft.model)),
    ...(craft.year > 0 ? tag("year", craft.year) : []),
    ...tag("type", craft.mixed ? `Mixed (${craft.tech === "clan" ? "Clan" : "IS"} Chassis)` : craft.tech === "clan" ? "Clan Level 2" : "IS Level 2"),
    ...tag("tonnage", craft.tons),
    ...(shape ? tag("motion_type", shape) : []),
    ...tag("SafeThrust", craft.thrust),
    ...tag("engine_type", engineCode ?? 0),
    ...(isFighter(type) ? [] : tag("structural_integrity", craft.si)),
    ...tag("armor_type", armorCode ?? 0),
    ...tag("armor_tech_level", craft.clanArmor ? 2 : 1),
    ...tag("armor", ...points),
    ...tag("heatsinks", craft.heatSinks),
    ...tag("sink_type", craft.doubleSinks ? 1 : 0),
    ...(craft.omni ? tag("omni", 1) : []),
    ...(isFighter(type) ? [] : tag("designtype", craft.military ? 1 : 0)),
    ...[...blocks].flatMap(([name, lines]) => tag(name, ...lines)),
  ].join("\n");
}

// ---- What the record holds of the rest ----------------------------------------------------------------------------------------------

/** Bays by the words the program names them with: our kind, and the tons it gives one place. */
const BAYS: [word: RegExp, kind: string, each: number][] = [
  [/^BattleMechs/i, "mech", 150],
  [/^Fighters/i, "fighter", 150],
  [/^Small Craft/i, "small-craft", 200],
  [/^Heavy Vehicles/i, "vehicle-heavy", 100],
  [/^Light Vehicles/i, "vehicle-light", 50],
  [/^Battle Armor/i, "battle-armor", 10],
  [/^Infantry \(foot\)/i, "infantry-foot", 5],
  [/^Infantry \(jump\)/i, "infantry-jump", 6],
  [/^Infantry \(motor\)/i, "infantry-motorized", 7],
];
/** The crew list's fixed entries, in order, and the quarters each sleeps in; the record's own crew are the first three. */
const QUARTERS: [word: RegExp, key: string, each: number, crew?: true][] = [
  [/^Officers/i, "officers", 10, true],
  [/^Crew/i, "crew", 7, true],
  [/^Gunners/i, "crew", 7, true],
  [/^1st Class/i, "first-class", 10],
  [/^2nd Class/i, "second-class", 7],
  [/^Steerage/i, "steerage", 5],
  [/^Marines/i, "steerage", 5],
  [/^Marine Battle/i, "second-class", 7],
];

/** Sets on the record what a unit file could not carry, and says what the record has no place for. */
function fill(record: AeroRecord, craft: HmaCraft, notes: string[]): void {
  const fighter = isFighter(record.unitType);
  record.fuelTons = craft.fuelTons;
  if (craft.vstol) {
    if (record.unitType === "conventional-fighter") record.vstol = true;
    else if (fighter) notes.push("The file marks the craft as able to take off and land vertically. Our rules for this kind of craft have no such equipment, so its weight is not counted.");
  }

  // Everything with a weight and no place of its own travels as cargo, in one last bay without doors, so the craft still adds up.
  const stowed: [label: string, tons: number][] = [];
  // On a small craft the program gives this equipment the weight a conventional fighter's has, a twentieth of the tonnage.
  if (craft.vstol && !fighter) stowed.push(["vertical takeoff equipment", tidy(craft.tons / 20)]);
  if (craft.foodTons > 0) stowed.push(["food and water", craft.foodTons]);
  const people: Record<string, number> = {};
  let crew = 0;
  let unhoused = 0;
  for (const e of craft.crew.filter((c) => c.count > 0)) {
    const found = QUARTERS.find(([word]) => word.test(e.label));
    if (found?.[3]) crew += e.count;
    if (e.tons === 0) unhoused += e.count;
    else if (found && Math.abs(e.tons - found[2] * e.count) < 0.01) people[found[1]] = (people[found[1]] ?? 0) + e.count;
    else stowed.push([`quarters for ${plural(e.count, "person", "people")} (${oneLine(e.label.replace(/\(.*\)/, ""))})`, e.tons]);
  }
  const systems: Record<string, number> = {};
  const add = (key: string, n: number) => (systems[key] = (systems[key] ?? 0) + n);
  const boats: string[] = [];
  for (const e of craft.decks.filter((d) => d.count > 0)) {
    if (/^Grav Deck/i.test(e.label)) add(gravDeckKind(e.size), e.count);
    else if (/^Energy Storage/i.test(e.label)) add("energy-storage-battery", e.count);
    else if (/^Life Boats/i.test(e.label) || /^Escape Pods/i.test(e.label)) boats.push(...Array.from({ length: Math.min(e.count, 10000) }, () => (/^Life/i.test(e.label) ? "lifeboat" : "escape-pod")));
    else if (e.tons > 0) stowed.push([/^Lot Spare Parts/i.test(e.label) ? "spare parts" : oneLine(e.label), e.tons]);
    else if (!/^Lot Spare Parts/i.test(e.label)) notes.push(`The file also lists ${oneLine(e.label)}, which has no weight and no place on our sheet.`);
  }
  const bays: NonNullable<AeroRecord["bays"]> = [];
  for (const e of craft.cargo.filter((c) => c.count > 0)) {
    const found = BAYS.find(([word]) => word.test(e.label));
    if (/^Cargo/i.test(e.label)) bays.push({ kind: "cargo", capacity: e.tons, doors: e.size });
    else if (found && Math.abs(e.tons - found[2] * e.count) < 0.01) bays.push({ kind: found[1], capacity: e.count, doors: e.size });
    else if (e.tons > 0 && e.size > 0) {
      bays.push({ kind: "cargo", capacity: e.tons, doors: e.size });
      notes.push(`One cargo bay, of ${plural(e.tons, "ton")}, stands for the bay the file calls ${oneLine(e.label)}.`);
    } else if (e.tons > 0) stowed.push([`${oneLine(e.label)}${e.count > 1 ? ` (${String(e.count)})` : ""}`, e.tons]);
    else notes.push(`The file also lists a bay for ${oneLine(e.label)}, which has no weight and no place on our sheet.`);
  }
  if (fighter) {
    const left = tidy([...craft.crew, ...craft.decks, ...craft.cargo].reduce((sum, e) => sum + (e.count > 0 ? e.tons : 0), craft.foodTons));
    if (left > 0) notes.push(`The file also gives it ${plural(left, "ton")} of cargo, quarters or supplies. They are left out: a fighter's sheet has no line for them.`);
    return;
  }
  const extra = tidy(stowed.reduce((sum, [, tons]) => sum + tons, 0));
  if (extra > 0) {
    bays.push({ kind: "cargo", capacity: extra, doors: 0 });
    notes.push(`The last cargo bay stands for what our sheet has no line for: ${stowed.map(([label, tons]) => `${label}, ${plural(tons, "ton")}`).join("; ")}.`);
  }

  if (crew > 0) record.crew = crew;
  if (Object.keys(people).length > 0) record.quarters = people;
  if (unhoused > 0) notes.push(`The file gives no quarters to ${plural(unhoused, "person", "people")} of the crew.`);
  if (bays.length > 0) record.bays = bays;
  for (const [i, kind] of boats.entries()) {
    const tech = record.techBase === "clan" ? "clan" : "is";
    record.mounts.push({ id: `${record.id}-${kind}-${String(i + 1)}`, equipmentId: `${kind}-aerospace-${tech}`, name: kind === "lifeboat" ? "Lifeboat (Aerospace)" : "Escape Pod (Aerospace)", arc: "FU" });
  }
  if (craft.collars > 0) add("docking-hardpoint", craft.collars);
  if (craft.battery) add("lithium-fusion-battery", 1);
  if (craft.hpg) add("hpg", 1);
  const station = record.unitType === "space-station";
  if (station && craft.sail > 0) add("jump-sail", 1);
  if (Object.keys(systems).length > 0) record.systems = systems;

  if (record.unitType !== "jumpship" && record.unitType !== "warship") return;
  // A ship kept as its designer made it (docs/house-rule-solaris7-ships.md): no drive, no sail, or a drive of the designer's own.
  const designed: NonNullable<AeroRecord["asDesigned"]> = {};
  const usual = record.unitType === "jumpship" ? 1 : 2;
  if (craft.customDrive) {
    designed.kfTons = tidy((craft.tons * craft.customDrive.percent) / 100);
    notes.push(`Its K-F drive is its designer's own (${oneLine(craft.customDrive.name)}), of ${plural(designed.kfTons, "ton")}.`);
  } else if (craft.drive === 0) {
    designed.kfTons = 0;
    notes.push(craft.kind === MONITOR ? "It is a monitor, a ship with no K-F drive. It cannot jump by itself." : "The file gives it no K-F drive. It cannot jump by itself.");
  } else if (craft.drive !== usual) {
    const drive = craft.drive === 1 ? "a standard" : craft.drive === 2 ? "a compact" : "an unknown";
    notes.push(`The file gives it ${drive} K-F drive (number ${String(craft.drive)}), which this kind of ship does not mount by our rules. It is read with its usual drive; check its weight.`);
  }
  if (craft.sail === 0) {
    designed.sail = false;
    if (designed.kfTons !== 0) notes.push("The file gives it no jump sail.");
  } else if (craft.sail === 2) notes.push("The file says its jump sail can be detached. We have no such sail, so it is read as a usual one.");
  if (Object.keys(designed).length > 0) record.asDesigned = designed;
}

const DAMAGED = "That file looks like a Heavy Metal Aero file (.hma), but we could not read it to the end. It may be damaged.";
const OLD = "This Heavy Metal Aero file was saved by an early version of that program, whose files we cannot read. Opened and saved again in version 1.00, it can be imported. Nothing was imported.";
/** What the reader we pass through says of items our own notes already name. */
const PASSING = /^Not in our equipment table: /;

/** A Heavy Metal Aero file as an aerospace record, unsaved, with notes for the player. */
export function fromHmaFile(data: Uint8Array, catalog: Catalog, now: string, newId: () => string): AeroImport {
  if (/^V0\.\d\d/.test(new TextDecoder("windows-1252").decode(data.subarray(0, 5)))) return { ok: false, message: OLD };
  let craft: HmaCraft;
  try {
    craft = readHma(data);
  } catch {
    return { ok: false, message: DAMAGED };
  }
  const total = craft.weapons.reduce((sum, w) => sum + w.count, 0);
  if (!(craft.tons > 0) || craft.tons > 10_000_000 || craft.thrust > 40 || total > 5000) return { ok: false, message: DAMAGED };
  const notes: string[] = [];
  const result = fromAeroBlk(hmaBlk(craft, catalog, notes), catalog, HMA_EDITION, now, newId);
  if (!result.ok) return { ok: false, message: `We read the file but could not build the craft from it. ${result.message}` };
  const { record } = result;
  // A unit file leaves a launcher's Artemis IV outside its bay; here it belongs to the bay of the launchers just before it.
  for (const [i, mount] of record.mounts.entries()) {
    const before = record.mounts[i - 1];
    if (mount.name === "Artemis IV" && mount.bay === undefined && before?.bay !== undefined && before.arc === mount.arc) mount.bay = before.bay;
  }
  fill(record, craft, notes);
  record.notes = { source: "Imported from a Heavy Metal Aero file (.hma)." };
  if (oneLine(craft.overview)) record.notes.overview = craft.overview.trim();
  // MegaMek's codes were only the way here; what is left of them for a file of its own is what marks an OmniFighter.
  if (record.megamek) {
    const { omni, heatSinks } = record.megamek;
    if (omni || heatSinks !== undefined) record.megamek = { ...(omni ? { omni } : {}), ...(heatSinks === undefined ? {} : { heatSinks }) };
    else delete record.megamek;
  }
  if (craft.kind === 3) notes.push("Check its shape and arcs: we read it as a spheroid small craft, the one kind of this program's craft we had no file of to learn from.");
  if (craft.customEngine) notes.push(`Its engine is its designer's own (${oneLine(craft.customEngine.name)}, ${plural(craft.customEngine.tons, "ton")}). We do not have it, so it is read as a standard fusion engine.`);
  if (craft.omni) notes.push("The file marks an OmniFighter but not which items are fixed and which are pods, so all its weapons and equipment are read as pods. Move the fixed ones to the base.");
  if (craft.artemis > ARTEMIS_KNOWN) notes.push("The file marks some missile launchers as linked to a fire control system, but not in a way we know. If they should have Artemis IV, add it.");
  if (craft.clanParts) notes.push("The file marks its engine or its heat sinks as Clan made, and we cannot tell which. They are read as Inner Sphere ones; check them.");
  if (craft.towing) notes.push("The file has a setting we do not know, which may be towing equipment. If the craft has weight left over, some of it may belong to that.");
  if (craft.bombs) notes.push("The file also lists bomb loads. Bombs are loaded for a battle, not built in, so they are not on the sheet.");
  const intro = `We read this from a file of Heavy Metal Aero, a program for AeroTech 2, so it opens under AeroTech 2: Revised Edition, whose figures it was built by. The file does not name its designer.`;
  return { ...result, notes: [intro, ...notes, ...result.notes.filter((note) => !PASSING.test(note))] };
}
