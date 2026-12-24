// Heavy Metal Vehicle's file (.hmv, "V2.00"): a combat vehicle's header, armor, weapon list, bays, options and write-up. `readHmv` turns the bytes into a plain vehicle; `fromHmv` hands that to
// the reader of Mordel's vehicle answers (../vehicle/mordel.ts), which every vehicle import goes through, so its equipment, notes and rules level are the same. A .blk file in between would lose
// facts: it holds ammunition by the ton only, and this program also builds by fractional accounting. The order of the fields was first set down in the vehicle loader MegaMek once had (HmvFile.java);
// no code of it is used. The tonnage, the extra facings, the engine and armor numbers and the accounting flag, which that loader did not know, were worked out from saved files, the stat blocks
// the Solaris7 armory printed beside them, and the published vehicles.
import { atLevelThree, rulesetOf } from "../../data/rulesets";
import type { Catalog, EquipmentRow } from "../catalog";
import { levelAtLeast } from "../levels";
import { findMordelRow } from "../mordel";
import { fromMordelVehicle } from "../vehicle/mordel";
import type { VehicleMordelImport } from "../vehicle/mordel";
import { armorLocations, armorTonsFor, assignedArmor, isFractional, levelThreeOf, vehicleTally } from "../vehicle/vehicle";
import { HMV_ARMORS, HMV_CLAN, HMV_CUSTOM, HMV_ENGINES, HMV_IS, HMV_MIXED, HMV_MIXED_CLAN, HMV_MOTIVES } from "./hmv-codes";
import { describeOwn, fromLibrary } from "./heavy-metal-library";
import { Bytes, tell } from "./mech";
import type { Coded, Tech } from "./mech";

export type HmvPlace = "turret" | "front" | "left" | "right" | "rear" | "body" | "turret2" | "rearLeft" | "rearRight";
const PLACES: HmvPlace[] = ["turret", "front", "left", "right", "rear", "body", "turret2", "rearLeft", "rearRight"];

export interface CustomItem {
  name: string;
  tons: number;
  /** In a 'Mech. */
  slots: number;
  /** Heat and damage as the program's text has them, and the long range. */
  heat: string;
  damage: string;
  long: number;
}
export interface HmvVehicle {
  chassis: string;
  model: string;
  tons: number;
  year: number;
  motive: number;
  tech: Tech | "mixed";
  engineTech: Tech;
  computerTech: Tech;
  armorTech: Tech;
  rating: number;
  engine: number;
  cruise: number;
  jump: number;
  heatSinks: number;
  armorType: number;
  armor: Partial<Record<HmvPlace, number>>;
  superHeavy: boolean;
  omni: boolean;
  /** An OmniVehicle's fixed turret weights, where the file sets them. */
  turretTons: number[];
  weapons: { count: number; code: number; place: HmvPlace | undefined; rounds: number }[];
  bays: { tons: number; name: string }[];
  case: boolean;
  targetingComputer: boolean;
  /** 1 Artemis IV on the SRMs, 2 on the LRMs, 4 and 8 the same for Artemis V. */
  artemis: number;
  fractional: boolean;
  /** Tens: 1 main and tail rotors, 2 dual, 3 co-axial. Hundreds: what the rotor mast carries. */
  rotors: number;
  supercharger: boolean;
  /** 1 fully amphibious, 4 tractor, 5 trailer. */
  modification: number;
  /** The gear for engineers and medics. Ones: 3 heavy bridgelayer, 4 minesweeper, 5 bulldozer, 6 a trailer's hitch. Tens: 5 a MASH unit, 6 a hitch to tow with. Hundreds: 1 a mast mount. */
  special: number;
  /** The MASH unit's added theaters. */
  theaters: number;
  customItems: CustomItem[];
  fluff: string[];
}

const hundredths = (value: number) => Math.round(value * 100) / 100;

/** The 32-bit fraction at the reader's place. */
function f32(r: Bytes): number {
  const view = new DataView(new ArrayBuffer(4));
  view.setUint16(0, r.u16(), true);
  view.setUint16(2, r.u16(), true);
  const value = view.getFloat32(0, true);
  if (!Number.isFinite(value)) throw new RangeError("not a number");
  return value;
}

/** The designer's own items, by name and weight. Each is a kind, the name, its ammunition's name and heat, three numbers, its damage, eight numbers, a weight, its slots, 12 bytes, a code, a number, a year and 6 bytes. Heavy Metal Pro's 'Mech files end with the same list. */
export function customItems(r: Bytes): CustomItem[] {
  const items: CustomItem[] = [];
  for (let left = r.u16(); left > 0; left -= 1) {
    r.skip(4);
    const name = r.text().trim();
    r.text();
    const heat = r.text().trim();
    r.skip(6);
    const damage = r.text().trim();
    r.skip(14);
    const long = r.u16();
    items.push({ name, tons: hundredths(f32(r)), slots: r.u16(), heat, damage, long });
    r.skip(12);
    r.text();
    r.skip(2);
    r.text();
    r.skip(6);
  }
  return items;
}

/** Throws on a damaged file. */
export function readHmv(data: Uint8Array): HmvVehicle {
  const r = new Bytes(data);
  const tech = (code: number): Tech => (code === 1 ? "clan" : "inner-sphere");
  r.skip(5 + 2);
  const motive = r.u16() & 1016;
  if (!(motive in HMV_MOTIVES)) throw new RangeError("no such motive type");
  r.skip(8);
  const tons = hundredths(f32(r));
  const chassis = r.text().trim();
  const model = r.text().trim();
  r.skip(2); // the rules level, with 10 added for fractional accounting
  const year = r.u16();
  r.skip(8 + 4 + 20); // cost, battle value and the figures behind it
  const omni = /omni/i.test(r.text());
  const techCode = r.u16();
  if (techCode > 2) throw new RangeError("no such tech base");
  // A mixed vehicle names the tech base of its chassis, engine, armor and targeting computer.
  const [, engineTech, armorTech, computerTech] = techCode === 2 ? [r.u16(), r.u16(), r.u16(), r.u16()] : [techCode, techCode, techCode, techCode];
  r.skip(4);
  const [rating, engine, cruise, jump, heatSinks, armorType] = [r.u16(), r.u16(), r.u16(), r.u16(), r.u16(), r.u16()];
  // Each facing is its structure and its armor: the turret, four sides, the second turret and the rear sides, which have structure on a super-heavy vehicle only.
  const facing = (): [structure: number, armor: number] => [r.u16(), r.u16()];
  const [turret, front, left, right, rear, turret2, rearLeft, rearRight] = [facing(), facing(), facing(), facing(), facing(), facing(), facing(), facing()];
  const superHeavy = rearLeft[0] > 0;
  const locked = r.u16();
  const turretTons = omni && locked === 2 ? [f32(r), f32(r), f32(r)].slice(0, 2) : [];
  const weapons: HmvVehicle["weapons"] = [];
  for (let left = r.u16(); left > 0; left -= 1) {
    const [count, code] = [r.u16(), r.u16()];
    if (count > 500) throw new RangeError("no vehicle mounts so many");
    r.text();
    const place = PLACES[r.u16()];
    weapons.push({ count, code, place, rounds: r.u16() });
    r.skip(4);
  }
  const bays: HmvVehicle["bays"] = [];
  for (let left = r.u16(); left > 0; left -= 1) bays.push({ tons: hundredths(f32(r)), name: r.text().trim() });
  r.skip(12);
  const [caseMark, computer, artemis, accounting] = [r.u16(), r.u16(), r.u16(), r.u16()];
  r.skip(2);
  const rotors = r.u16();
  r.skip(4);
  const fluff = Array.from({ length: 6 }, () => r.text().trim());
  r.text();
  const supercharger = r.u16() > 0;
  r.skip(2);
  const [modification, special] = [r.u16(), r.u16()];
  r.skip(8);
  const theaters = r.u16();
  r.skip(10);
  const custom = customItems(r);
  for (let i = 0; i < 7; i += 1) r.text(); // the makers of six parts, and the picture
  return {
    chassis,
    model,
    tons,
    year,
    motive,
    tech: techCode === 2 ? "mixed" : tech(techCode),
    engineTech: tech(engineTech ?? 0),
    computerTech: tech(computerTech ?? 0),
    armorTech: tech(armorTech ?? 0),
    rating,
    engine,
    cruise,
    jump,
    heatSinks,
    armorType,
    armor: { turret: turret[1], front: front[1], left: left[1], right: right[1], rear: rear[1], turret2: turret2[1], ...(superHeavy ? { rearLeft: rearLeft[1], rearRight: rearRight[1] } : {}) },
    superHeavy,
    omni,
    turretTons,
    weapons,
    bays,
    case: caseMark !== 0,
    targetingComputer: computer === 1,
    artemis,
    fractional: accounting === 2,
    rotors,
    supercharger,
    modification,
    special,
    theaters,
    customItems: custom,
    fluff,
  };
}

function weaponOf(code: number, tech: HmvVehicle["tech"]): Coded | undefined {
  if (tech === "clan") return HMV_CLAN.get(code);
  if (tech === "inner-sphere") return HMV_IS.get(code);
  return HMV_MIXED.get(code) ?? HMV_IS.get(code) ?? HMV_CLAN.get(code - HMV_MIXED_CLAN);
}

const TOOL = "Heavy Metal Vehicle";
const SRM = /^SRM \d+$/;
const LRM = /^LRM \d+$/;
/** The control system of a drone carrier is two items here, the second once for each drone: 2 tons and half a ton for each, one item of ours. */
const DRONE_CONTROL = 297;
const DRONE_LINK = 298;
const TRACTOR = 4;
const TRAILER = 5;
const SPECIAL_ONES: Record<number, string> = { 3: "Bridgelayer (Heavy)", 4: "Minesweeper", 5: "Bulldozer", 6: "Trailer Hitch" };
const SPECIAL_TENS: Record<number, string> = { 5: "MASH (Core Unit)", 6: "Trailer Hitch" };
/** The free text of a bay that is one of our items by another name. */
const BAYS: [RegExp, string][] = [
  [/\bcargo bay|^cargo$/i, "Cargo, Standard"],
  [/\binfantry\b|\bjump troopers\b/i, "Infantry Compartment"],
  [/^mash\b/i, "MASH (Core Unit)"],
  [/^communications? (?:equipment|gear)/i, "Communications Equipment"],
];
/** Said in this reader's own words, or true of a Mordel answer only. */
const NOT_OURS = /^Mordel lists ammunition as bins| (?:is|are) not in our equipment table/;

/** The ammunition a weapon of the file is loaded with. */
function ammoOf(item: Coded, catalog: Catalog, editionId: string): EquipmentRow | undefined {
  return catalog.match(item.name === "Arrow IV" ? "Arrow IV (Homing) Ammo" : `${item.name} Ammo`, item.tech, editionId);
}

/** A .hmv file as a vehicle record, unsaved, with notes for the player. `omni` marks an OmniVehicle, whose file does not say which items are pods. */
export function fromHmv(file: HmvVehicle, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport & { omni?: boolean } {
  const notes: string[] = [];
  const say = (text: string) => {
    tell({ notes }, text);
  };
  const base: Tech = file.tech === "clan" ? "clan" : "inner-sphere";
  const vtol = HMV_MOTIVES[file.motive] === "VTOL";
  const word = (tech: string) => (tech === "clan" ? "Clan" : "Inner Sphere");
  const { superHeavy } = file;
  const codeOf: Record<HmvPlace, string> = { turret: "TU", front: "FR", left: superHeavy ? "FRLS" : "LS", right: superHeavy ? "FRRS" : "RS", rear: "RR", body: "BD", turret2: vtol ? "TU" : "TU2", rearLeft: "RRLS", rearRight: "RRRS" };
  const used = (place: HmvPlace) => (file.armor[place] ?? 0) > 0 || file.weapons.some((w) => w.place === place);
  const second = used("turret2");

  const equipment: Record<string, unknown>[] = [];
  const tonsText = (tons: number) => `${String(Math.abs(tons))} ton${Math.abs(tons) === 1 ? "" : "s"}`;
  const add = (name: string, tech: Tech, location: string, amount?: number) => {
    const row = catalog.match(name, tech, editionId) ?? catalog.match(name, tech === "clan" ? "inner-sphere" : "clan", editionId);
    const steps = amount !== undefined && row?.amount ? { stacks: { count: amount / row.amount.step } } : {};
    equipment.push({ name: row?.name ?? name, location, technology: word(row?.techBase ?? tech), ...(row ? { row_id: row.id } : {}), ...steps });
  };

  const links = file.weapons.filter((w) => w.code === DRONE_LINK).reduce((sum, w) => sum + w.count, 0);
  const carrier = links > 0 && file.weapons.some((w) => w.code === DRONE_CONTROL) && file.tech === "inner-sphere";
  if (carrier) add("Drone Carrier Control System", base, "BD", links);
  for (const w of file.weapons) {
    if (carrier && (w.code === DRONE_CONTROL || w.code === DRONE_LINK)) continue;
    const custom = w.code >= HMV_CUSTOM ? file.customItems[w.code - HMV_CUSTOM] : undefined;
    const library = custom && fromLibrary(custom, base);
    const item: Coded | undefined = custom === undefined ? weaponOf(w.code, file.tech) : { name: library?.names[0] ?? custom.name, tech: library?.tech ?? base };
    const name = item?.name ?? `Unknown item ${String(w.code)}`;
    const tech = item?.tech ?? base;
    const place = codeOf[w.place ?? "body"];
    if (w.place === undefined) say(`The file puts ${name} in a place we do not know, so it is in the body. Check where it goes.`);
    if (!item) say(`The file holds an item we could not identify, number ${String(w.code)} in ${TOOL}. It is listed as "${name}"; choose the right item in the editor.`);
    if (custom !== undefined && !library) say(`${custom.name} (${tonsText(custom.tons)}${describeOwn(custom)}) is an item the designer added to ${TOOL} by hand. Choose the item it stands for in the editor.`);
    if (item && custom === undefined && !catalog.match(name, tech, editionId)) say(`The file lists ${name}, which is not one of our items. Choose the nearest item in the editor.`);
    for (let i = 0; i < w.count; i += 1) {
      add(name, tech, place);
      for (const more of library?.names.slice(1) ?? []) add(more, tech, place);
      const [four, five] = SRM.test(name) ? [1, 4] : LRM.test(name) ? [2, 8] : [0, 0];
      if (file.artemis & four) add("Artemis IV", tech, place);
      else if (file.artemis & five) add("Artemis V", tech, place);
    }
    if (w.rounds === 0) continue;
    const row = library ? catalog.match(library.ammo, library.tech, editionId) : item && ammoOf(item, catalog, editionId);
    const perTon = row?.shotsPerTon ?? row?.shots;
    if (!row || !perTon) say(`The file gives ${name} ${String(w.rounds)} rounds of ammunition, which we could not match to an item. Add the ammunition in the editor.`);
    else {
      if (name.startsWith("LB ")) say(`Check the ${row.name}: the file does not say whether it is slug or cluster ammunition.`);
      if (name === "Arrow IV") say(`Check the ${row.name}: the file does not say whether the missiles are homing.`);
      equipment.push({ name: row.name, row_id: row.id, location: "BD", technology: word(row.techBase), tons: Math.round((w.rounds / perTon) * 1000) / 1000 });
    }
  }
  if (file.case) add("CASE", base, "BD");
  if (file.targetingComputer) add("Targeting Computer", file.computerTech, "BD");
  if (file.supercharger) add("Supercharger", base, "BD");
  // The rotor mast carries a probe (hundreds of the rotor number). The loader's two other mast items, a Bloodhound or light probe and a C3 slave, were in no file.
  const mast = Math.floor(file.rotors / 100);
  if (mast === 1) {
    add("VTOL Mast Mount", base, "RO");
    add(base === "clan" ? "Active Probe" : "Beagle Active Probe", base, "RO");
  } else if (mast > 0) say(`The rotor mast carries an item we could not identify (number ${String(mast)} in ${TOOL}). Add it in the editor.`);
  if (file.modification === 1) add("Fully Amphibious", base, "BD");
  else if (![0, TRACTOR, TRAILER].includes(file.modification)) say(`The file gives the chassis a modification we could not identify (number ${String(file.modification)} in ${TOOL}). Its weight is not counted; add it in the editor.`);
  const [ones, tens] = [file.special % 10, Math.floor(file.special / 10) % 10];
  const [front, body] = [SPECIAL_ONES[ones], SPECIAL_TENS[tens]];
  if (front !== undefined) add(front, base, "FR");
  if (body !== undefined) add(body, base, tens === 6 ? "RR" : "BD");
  if (tens === 5) for (let i = 0; i < Math.min(file.theaters, 100); i += 1) add("MASH (Added Theater)", base, "BD");
  // Hundreds are the mast mount, which the probe on it brings already.
  const strange = (ones > 0 && front === undefined ? ones : 0) + (tens > 0 && body === undefined ? tens * 10 : 0) + (file.special >= 200 || (file.special >= 100 && mast !== 1) ? Math.floor(file.special / 100) * 100 : 0);
  if (strange > 0) say(`The file lists special equipment we could not identify (number ${String(strange)} in ${TOOL}). Its weight is not counted; add it in the editor.`);
  if (file.jump > 0) add(catalog.match("Vehicle Jump Jets", base, editionId) ? "Vehicle Jump Jets" : "Vehicular Jump Jets", base, "BD", file.jump);
  for (const bay of file.bays) {
    const known = BAYS.find(([pattern]) => pattern.test(bay.name))?.[1];
    const row = known === undefined && bay.name ? findMordelRow(bay.name, base, catalog).row : undefined;
    if (bay.tons === 0) say(`The file lists "${bay.name}" with no weight; it is left out.`);
    else if (bay.tons < 0) say(`The designer took ${tonsText(bay.tons)} off the vehicle's weight ("${bay.name}"). Our rules have no such item, so it is left out.`);
    else if (/^power amplifiers?$/i.test(bay.name)) say(`The file lists ${tonsText(bay.tons)} of power amplifiers. We work out their weight from the weapons, so they are left out of the list.`);
    else if (known !== undefined) add(known, base, "BD", bay.tons);
    else if (row) {
      // An item of ours under the designer's own words for it.
      if (!row.amount) say(`The designer typed in "${bay.name}" at ${tonsText(bay.tons)}, and we read it as ${row.name}. Check that it is, and its weight.`);
      if (row.kind === "ammunition") equipment.push({ name: row.name, row_id: row.id, location: "BD", technology: word(row.techBase), tons: bay.tons });
      else add(row.name, base, "BD", bay.tons);
    } else {
      say(`The designer typed in "${bay.name}" at ${tonsText(bay.tons)}. It is not one of our items, so it has no weight here; choose the item it stands for in the editor.`);
      add(bay.name || "Unnamed bay", base, "BD");
    }
  }

  const locations = (Object.entries(file.armor) as [HmvPlace, number][]).flatMap(([place, armor]) => {
    if (place === "turret" && vtol) return [{ code: "RO", armor }];
    if ((place === "turret" && !used("turret") && !second) || (place === "turret2" && !second)) return [];
    return [{ code: codeOf[place], armor }];
  });
  if (!(file.engine in HMV_ENGINES)) say(`We do not know the file's engine type (number ${String(file.engine)}), so it is read as standard fusion.`);
  if (!(file.armorType in HMV_ARMORS)) say(`We do not know the file's armor type (number ${String(file.armorType)}), so it is read as standard.`);
  const towed = file.rating === 0;
  if (towed && file.cruise > 0) say(`The file gives no engine, so this is read as a trailer with 0 Cruising MP, not the file's ${String(file.cruise)}.`);
  const [overview, capabilities, history, variants, notables, deployment] = file.fluff;
  const unit = {
    unit_type_short: "cv",
    name_parts: { name: file.chassis || "Unnamed", model: file.model },
    tech_base: file.tech === "mixed" ? "Mixed" : word(base),
    year: file.year > 0 ? file.year : undefined,
    tons: file.tons,
    configuration: HMV_MOTIVES[file.motive],
    turret_config: vtol ? (second ? "Chin" : "None") : second ? "Dual" : used("turret") ? "Single" : "None",
    omni: file.omni,
    movement: { cruise: towed ? 0 : file.cruise },
    engine: towed ? { type: "None" } : { type: HMV_ENGINES[file.engine] ?? "Fusion", technology: word(file.engineTech), rating: file.rating },
    armor: { type: HMV_ARMORS[file.armorType] ?? "Standard", technology: word(file.armorTech) },
    heat_sinks: { count: file.heatSinks },
    locations,
    equipment,
    fluff: { overview, capabilities: [capabilities, history].filter(Boolean).join("\n\n"), deployment, variants, notables },
  };
  const made = fromMordelVehicle({ status: "OK", unit }, catalog, editionId, now, newId);
  if (!made.ok) return made;
  const { record } = made;
  record.notes["source"] = "Imported from a Heavy Metal Vehicle file (.hmv).";
  if (file.omni && record.turret) {
    const [first = 0, other = 0] = file.turretTons;
    if (first > 0) record.turretTons = first;
    if (other > 0 && armorLocations(record).includes("t2")) record.turret2Tons = other;
  }
  // Maximum Tech's choices, which only the edition with that book has: weights to the hundredth, and rotors other than the main and tail ones.
  const coaxial = file.rotors % 100 === 30;
  if (vtol && ![0, 10, 30].includes(file.rotors % 100)) say(`We do not know the file's rotor arrangement (number ${String(file.rotors % 100)}), so it is read as main and tail rotors.`);
  if (file.fractional || coaxial) {
    const rules = rulesetOf(editionId);
    if (levelThreeOf(record) === undefined) {
      if (file.fractional) say("The design was built by fractional accounting, which this edition does not have. Its weights are rounded up here, so it may not come out at its tonnage. The Master Rules, Revised edition keeps them.");
      if (coaxial) say("The file gives the VTOL co-axial rotors, which this edition does not have; it is read with main and tail rotors.");
    } else {
      record.levelThree = { ...record.levelThree, ...(file.fractional ? { fractional: true } : {}), ...(coaxial ? { rotors: "co-axial" } : {}) };
      record.rulesLevel = rules.levels.find((level) => levelAtLeast(level, record.rulesLevel ?? "standard") && atLevelThree(rules, level)) ?? record.rulesLevel;
      record.armor.tons = armorTonsFor(record.armor.type, assignedArmor(record), editionId, isFractional(record)) ?? record.armor.tons;
    }
  }
  // The program rounded a ferro-fibrous armor's points up, as the 'Mech builders of its day did.
  const lessArmor = armorTonsFor(record.armor.type, assignedArmor(record) - 1, editionId, isFractional(record));
  const total = vehicleTally(record, catalog).total;
  if (total > record.tons && lessArmor !== null && total - record.armor.tons + lessArmor <= record.tons)
    say("The design has one armor point more than the armor's weight buys, as its builder rounded up. By our rules that is half a ton too heavy; take one point off.");
  const told = made.notes.filter((note) => !NOT_OURS.test(note)).map((note) => note.replace(/^Mordel's/, "The file's").replace(/^Mordel /, "The file "));
  return { ...made, notes: [...notes, ...told], ...(file.omni ? { omni: true } : {}) };
}
