// The custom weapons library that went around for Heavy Metal Pro ("Heavy Metal Custom Weapons", revision 2): items the program did not have, which a player loaded into it, and which a saved
// file then carries as items added by hand. Here is each library item with the tons and slots the library gives it and the item or items of ours it stands for. A designer's own item often has a
// name of the library's with another weight (a Heavy PPC of 6 tons), so an item counts as the library's only where its weight and slots are the library's too.
import { HEAVY_METAL_RECORDS } from "../../data/heavy-metal-gear-rows";
import type { Catalog, EquipmentRow } from "../catalog";
import type { CustomItem } from "./hmv";
import type { BuilderLocation, Tech } from "./mech";

interface LibraryItem {
  tons: number;
  slots: number;
  /** Our items in the order of the library item's slots, and how many each takes; one that takes all of them has no number. */
  parts: [name: string, slots?: number][];
  /** Its ammunition's name, where it is not the first item's name and "Ammo". */
  ammo?: string;
  /** Where the row of ours is the other tech base's. */
  tech?: Tech;
  /** An item whose weight goes by the 'Mech's: the library has one weight only, which the player changed to fit. */
  anyWeight?: true;
}
type Row = [name: string, tons: number, slots: number, ours: string, more?: Pick<LibraryItem, "ammo" | "tech" | "anyWeight">];

/** Lower case, letters, digits and the slash only. */
export const plain = (name: string): string => name.toLowerCase().replace("\u00b3", "3").replace(/[^a-z0-9/]/g, "");
const items = (rows: Row[]): [string, LibraryItem][] => rows.map(([name, tons, slots, ours, more]) => [plain(name), { tons, slots, parts: [[ours]], ...more }]);
/** A laser with its insulator, which takes the last slot and half a ton. */
const insulated = (rows: [name: string, tons: number, slots: number, laser: string][]): [string, LibraryItem][] =>
  rows.map(([name, tons, slots, laser]) => [plain(name), { tons, slots, parts: [[laser, slots - 1], ["Laser Insulator", 1]] }]);
const mml = (tubes: number, tons: number, slots: number): [string, LibraryItem][] =>
  ["SRM", "LRM"].map((kind) => [plain(`MML${String(tubes)} (${kind})`), { tons, slots, parts: [[`MML ${String(tubes)}`]], ammo: `MML ${String(tubes)} ${kind} Ammo` }]);
const apollo = (tubes: number, tons: number, slots: number): [string, LibraryItem] => [plain(`MRM ${String(tubes)} Apollo`), { tons, slots, parts: [[`MRM ${String(tubes)}`, slots - 1], ["MRM Apollo FCS", 1]] }];

const INNER_SPHERE = new Map<string, LibraryItem>([
  ...items([
    ["Heavy PPC", 10, 4, "Heavy PPC"],
    ["HPPC Capacitor", 1, 1, "PPC Capacitor"],
    ["Snub nose PPC", 6, 2, "Snub-Nose PPC"],
    ["SN PPC Capacitor", 1, 1, "PPC Capacitor"],
    ["Light PPC", 3, 2, "Light PPC"],
    ["Light PPC Capacitor", 1, 1, "PPC Capacitor"],
    ["V-S Laser Small", 2, 1, "Variable Speed Laser, Small"],
    ["V-S Laser Meduim", 4, 2, "Variable Speed Laser, Medium"],
    ["V-S Laser Large", 9, 4, "Variable Speed Laser, Large"],
    ["ER Flamer", 1, 1, "ER Flamer"],
    ["Binary Laser(Blazer)", 9, 4, "Binary Laser (Blazer) Cannon"],
    ["Bombast Laser", 7, 3, "Bombast Laser"],
    ["Plasma Rifle", 6, 2, "Plasma Rifle"],
    ["HV AC/2", 8, 2, "Hyper-Velocity AC/2"],
    ["HV AC/5", 12, 4, "Hyper-Velocity AC/5"],
    ["HV AC/10", 14, 6, "Hyper-Velocity AC/10"],
    ["I-Heavy Gauss Rifle", 20, 11, "Improved Heavy Gauss"],
    ["Magshot", 0.5, 2, "MagShot"],
    ["Nail/Rivet Gun", 0.5, 1, "Nail/Rivet Gun"],
    ["Light Rifle", 3, 1, "Light Rifle"],
    ["Medium Rifle", 5, 2, "Medium Rifle"],
    ["Heavy Rifle", 8, 3, "Heavy Rifle"],
    ["Taser", 4, 3, "Taser (BattleMech)"],
    ["ELRM-5", 6, 1, "Extended LRM 5"],
    ["ELRM-10", 8, 4, "Extended LRM 10"],
    ["ELRM-15", 12, 6, "Extended LRM 15"],
    ["ELRM-20", 18, 8, "Extended LRM 20"],
    ["Mech Mortar/1", 2, 1, "'Mech Mortar/1"],
    ["Mech Mortar/2", 5, 2, "'Mech Mortar/2"],
    ["Mech Mortar/4", 7, 3, "'Mech Mortar/4"],
    ["Mech Mortar/8", 10, 5, "'Mech Mortar/8"],
    ["Enhanced LRM 5", 3, 2, "Enhanced LRM 5"],
    ["Enhanced LRM 10", 6, 4, "Enhanced LRM 10"],
    ["Enhanced LRM 15", 9, 6, "Enhanced LRM 15"],
    ["Enhanced LRM 20", 12, 9, "Enhanced LRM 20"],
    ["Enhanced LRT 5", 3, 2, "Enhanced LRT 5"],
    ["Enhanced LRT 10", 6, 4, "Enhanced LRT 10"],
    ["Enhanced LRT 15", 9, 6, "Enhanced LRT 15"],
    ["Enhanced LRT 20", 12, 9, "Enhanced LRT 20"],
    ["C3 Rem Sen Launcher", 4, 3, "C3 Remote Sensor Launcher"],
    ["B-Pod", 1, 1, "B-Pods"],
    ["M-Pod", 1, 1, "M-Pod"],
    ["Chaff Pod", 1, 1, "Chaff Pod"],
    ["Vibroblade Small", 3, 1, "Vibroblade, Small"],
    ["Vibroblade Medium", 5, 2, "Vibroblade, Medium"],
    ["Vibroblade Large", 7, 4, "Vibroblade, Large"],
    ["C3 Boosted Slave", 3, 2, "C3 Boosted Slave"],
    ["C3 Boosted Master", 6, 6, "C3 Boosted Master"],
    ["C3 Emergency Master", 2, 2, "C3 Emergency Master"],
    ["Command Console", 3, 1, "Cockpit Command Console"],
    ["EW Equipment", 7.5, 4, "Electronic Warfare Equipment"],
    ["Collapsible Com Mod", 16, 12, "Collapsible Command Module"],
    ["Mobile HPG", 12, 12, "Ground-Mobile HPG"],
    ["HarJel System", 1, 1, "BattleMech HarJel"],
    ["Remote Sensor Disp", 0.5, 1, "Remote Sensor Dispenser"],
    ["Mine Dispenser 8", 0.5, 1, "Mine Dispenser (Vehicular)"],
    ["Recon Camera", 0.5, 1, "Recon Camera"],
    ["MASS", 1.5, 1, "MechWarrior Aquatic Survival System"],
    ["Chameleon LPS", 0, 1, "Chameleon Light Polarization Shield"],
    ["Void Sig System(1)", 0, 1, "Void-Signature System"],
    ["Void Sig System(6)", 0, 1, "Void-Signature System"],
    ["88888 Modular Armor", 1, 1, "Modular Armor"],
    ["Silver Bullet Gauss", 15, 7, "Silver Bullet Gauss"],
    ["Shield Small", 2, 3, "Shield, Small"],
    ["Shield Medium", 4, 5, "Shield, Medium"],
    ["Shield Large", 6, 7, "Shield, Large"],
    ["Spikes", 0.5, 1, "Spikes"],
    ["Chain Whip", 3, 2, "Chain Whip"],
    ["Actuator E S", 2, 3, "Actuator Enhancement System", { anyWeight: true }],
    ["Partial Wing", 3.5, 4, "Partial Wing", { anyWeight: true }],
    ["Light Machine Gun", 0.5, 1, "Light Machine Gun"],
    ["Heavy Machine Gun", 1, 1, "Heavy Machine Gun"],
    ["Nova CEWS (C)", 1.5, 1, "Nova CEWS", { tech: "clan" }],
    // The vehicle program's library has the plasma weapons' ammunition as items of its own.
    ["Plasma Rifle ammo 10", 1, 1, "Plasma Rifle Ammo"],
  ]),
  ...mml(3, 1.5, 2),
  ...mml(5, 3, 3),
  ...mml(7, 4.5, 4),
  ...mml(9, 6, 5),
  apollo(10, 4, 3),
  apollo(20, 8, 4),
  apollo(30, 11, 6),
  apollo(40, 13, 8),
  ...insulated([
    ["Ins ER Small Laser", 1, 2, "ER Small Laser"],
    ["Ins ER Medium Laser", 1.5, 2, "ER Medium Laser"],
    ["Ins ER Large Laser", 5.5, 3, "ER Large Laser"],
    ["Ins Medium Laser", 1.5, 2, "Medium Laser"],
    ["Ins Large Laser", 5.5, 3, "Large Laser"],
    ["Ins S Pulse Laser", 1.5, 2, "Small Pulse Laser"],
    ["Ins M Pulse Laser", 2.5, 2, "Medium Pulse Laser"],
    ["Ins L Pulse Laser", 7.5, 3, "Large Pulse Laser"],
    ["Ins S X-Pulse Laser", 1.5, 2, "X-Pulse Laser, Small"],
    ["Ins M X-Pulse Laser", 2.5, 2, "X-Pulse Laser, Medium"],
    ["Ins L X-Pulse Laser", 7.5, 3, "X-Pulse Laser, Large"],
    ["Ins V-S Small Laser", 2.5, 2, "Variable Speed Laser, Small"],
    ["Ins V-S Medium Laser", 4.5, 3, "Variable Speed Laser, Medium"],
    ["Ins V-S Large Laser", 9.5, 5, "Variable Speed Laser, Large"],
  ]),
]);

const CLAN = new Map<string, LibraryItem>([
  ...items([
    ["Partial Wing", 2.13, 3, "Partial Wing", { anyWeight: true }],
    ["A-P Gauss", 0.5, 1, "AP Gauss Rifle"],
    ["Anti Personnel Gauss", 0.5, 1, "AP Gauss Rifle"],
    ["I-Heavy Small Laser", 0.5, 1, "Improved Heavy Laser, Small"],
    ["I-Heavy Medium Laser", 1, 2, "Improved Heavy Laser, Medium"],
    ["I-Heavy Large Laser", 4, 3, "Improved Heavy Laser, Large"],
    ["M-Pod", 1, 1, "M-Pod", { tech: "inner-sphere" }],
    ["Spikes", 0.5, 1, "Spikes", { tech: "inner-sphere" }],
    ["Rotary AC/2", 8, 4, "Rotary AC/2"],
    ["Rotary AC/5", 10, 8, "Rotary AC/5"],
    ["HAG20", 10, 6, "Hyper-Assault Gauss 20"],
    ["HAG30", 13, 8, "Hyper-Assault Gauss 30"],
    ["HAG40", 16, 10, "Hyper-Assault Gauss 40"],
    ["Plasma Cannon", 3, 1, "Plasma Cannon"],
    ["Watchdog CEWS", 1.5, 2, "Watchdog CEWS"],
    ["ProtoMech AC/2", 3.5, 2, "ProtoMech AC/2"],
    ["ProtoMech AC/4", 4.5, 3, "ProtoMech AC/4"],
    ["ProtoMech AC/8", 5.5, 4, "ProtoMech AC/8"],
    ["HarJel System", 1, 1, "BattleMech HarJel"],
    ["B-Pod", 1, 1, "B-Pods"],
    ["ER Flamer", 1, 1, "ER Flamer"],
    ["Heavy Flamer", 1.5, 1, "Heavy Flamer"],
    ["Chemical Laser Small", 0.5, 1, "Chemical Laser, Small"],
    ["Chemical Laser Med", 1, 1, "Chemical Laser, Medium"],
    ["Chemical Laser Large", 5, 2, "Chemical Laser, Large"],
    ["Laser AMS", 1, 1, "Laser Anti-Missile System"],
    ["Mech Mortar/1", 1, 1, "'Mech Mortar/1"],
    ["Mech Mortar/2", 2.5, 1, "'Mech Mortar/2"],
    ["Mech Mortar/4", 3.5, 2, "'Mech Mortar/4"],
    ["Mech Mortar/8", 5, 3, "'Mech Mortar/8"],
    ["MASS", 1.5, 1, "MechWarrior Aquatic Survival System"],
    ["Recon Camera", 0.5, 1, "Recon Camera"],
    ["Mine Dispenser 8", 0.5, 1, "Mine Dispenser (Vehicular)"],
    ["Command Console", 3, 1, "Cockpit Command Console"],
    ["Thumper Cannon", 10, 7, "Thumper Cannon"],
    ["Sniper Cannon", 15, 10, "Sniper Cannon"],
    ["Long Tom Cannon", 20, 15, "Long Tom Cannon"],
    ["Mobile HPG", 12, 12, "Ground-Mobile HPG"],
    ["Improved ATM 3", 1.5, 2, "Improved ATM 3"],
    ["Improved ATM 6", 3.5, 3, "Improved ATM 6"],
    ["Improved ATM 9", 5, 4, "Improved ATM 9"],
    ["Improved ATM 12", 7, 5, "Improved ATM 12"],
    ["Nova CEWS", 1.5, 1, "Nova CEWS"],
    ["Plasma Can Ammo 10", 1, 1, "Plasma Cannon Ammo"],
  ]),
  ...insulated([
    ["Ins ER Large Laser", 4.5, 2, "ER Large Laser"],
    ["Ins ER Medium Laser", 1.5, 2, "ER Medium Laser"],
    ["Ins ER Small Laser", 1, 2, "ER Small Laser"],
    ["Ins ER L Pulse Laser", 6.5, 4, "ER Pulse Laser, Large"],
    ["Ins ER M Pulse Laser", 2.5, 3, "ER Pulse Laser, Medium"],
    ["Ins ER S Pulse Laser", 2, 2, "ER Pulse Laser, Small"],
    ["Ins Hvy Large Laser", 4.5, 4, "Heavy Large Laser"],
    ["Ins Hvy Medium Laser", 1.5, 3, "Heavy Medium Laser"],
    ["Ins Hvy Small Laser", 1, 2, "Heavy Small Laser"],
    ["Ins L Pulse Laser", 6.5, 3, "Large Pulse Laser"],
    ["Ins M Pulse Laser", 2.5, 2, "Medium Pulse Laser"],
    ["Ins S Pulse Laser", 1.5, 2, "Small Pulse Laser"],
    ["Ins Imp-Hvy L Laser", 4.5, 4, "Improved Heavy Laser, Large"],
    ["Ins Imp-Hvy M Laser", 1.5, 3, "Improved Heavy Laser, Medium"],
    ["Ins Imp-Hvy S Laser", 1, 2, "Improved Heavy Laser, Small"],
    ["Ins Chemical Laser M", 1.5, 2, "Chemical Laser, Medium"],
    ["Ins Chemical Laser L", 5.5, 3, "Chemical Laser, Large"],
  ]),
]);
/** Both halves of the library, for the check against the catalog. */
export const LIBRARY: Record<Tech, ReadonlyMap<string, LibraryItem>> = { "inner-sphere": INNER_SPHERE, clan: CLAN };

/** What the aerospace program's half of the library calls otherwise, with its tons. */
const AERO: Record<string, [tons: number, ...names: string[]]> = Object.fromEntries(
  (
    [
      ["Light SCC-DS", 200, "Light SCC"],
      ["Medium SCC-DS", 500, "Medium SCC"],
      ["Heavy SCC-DS", 700, "Heavy SCC"],
      ["SCL/1-DS", 140, "SCL/1"],
      ["SCL/2-DS", 190, "SCL/2"],
      ["SCL/3-DS", 240, "SCL/3"],
      ["V-S Laser Medium", 4, "Variable Speed Laser, Medium"],
      ["ER PPC + Capacitor", 8, "ER PPC", "PPC Capacitor"],
      ["PPC + Capacitor", 8, "PPC", "PPC Capacitor"],
      ["H PPC + Capacitor", 11, "Heavy PPC", "PPC Capacitor"],
      ["L PPC + Capacitor", 4, "Light PPC", "PPC Capacitor"],
      ["SN PPC + Capacitor", 7, "Snub-Nose PPC", "PPC Capacitor"],
    ] satisfies [string, number, ...string[]][]
  ).map(([name, ...rest]) => [plain(name), rest]),
);

/** Our items for one a Heavy Metal Aero file has as its designer's own: the library's, or one of ours by its name. An aerospace item has no slots there, so its name and its tons must both be right. */
export function fromAeroLibrary(own: { name: string; tons: number }, base: Tech, catalog: Catalog): EquipmentRow[] | undefined {
  const close = (tons: unknown) => typeof tons === "number" && Math.abs(tons - own.tons) < 0.01;
  const key = plain(own.name);
  for (const tech of base === "clan" ? (["clan", "inner-sphere"] as const) : (["inner-sphere", "clan"] as const)) {
    const [tons, ...names] = AERO[key] ?? [];
    const item = LIBRARY[tech].get(key);
    const called = close(tons) ? names : item && !item.anyWeight && close(item.tons) ? item.parts.map(([name]) => name) : undefined;
    const rows = called?.map((name) => catalog.match(name, item?.tech ?? tech));
    if (rows?.every((row) => row !== undefined)) return rows;
    const row = catalog.match(own.name, tech);
    if (row && close(row.tons)) return [row];
  }
  return undefined;
}

export interface LibraryMatch {
  tech: Tech;
  /** Our item in each of its slots, in order. */
  cells: string[];
  /** Our items, once each. */
  names: string[];
  ammo: string;
}

/** What the file says of an item we do not have, for the note on it: its heat, damage and range, where it has them. */
export function describeOwn(own: CustomItem): string {
  const some = (text: string) => text !== "" && text !== "0" && text !== "-";
  return [some(own.heat) ? `, heat ${own.heat}` : "", some(own.damage) ? `, damage ${own.damage}` : "", own.long > 0 ? `, range ${String(own.long)}` : ""].join("");
}

/** What a hand-added item of a file is, if it is one of the inventions we have (data/heavy-metal-gear.ts) or the library's: the chassis' own tech base first, then the other. `loc` settles an item that goes by the limb it is in. */
export function fromLibrary(own: CustomItem, base: Tech, loc?: BuilderLocation): LibraryMatch | undefined {
  const invented = HEAVY_METAL_RECORDS.get([plain(own.name), String(own.tons), String(own.slots), own.heat, own.damage, String(own.long)].join("|"));
  if (invented) return { tech: invented[1], cells: Array.from({ length: Math.max(1, own.slots) }, () => invented[0]), names: [invented[0]], ammo: `${invented[0]} Ammo` };
  for (const tech of base === "clan" ? (["clan", "inner-sphere"] as const) : (["inner-sphere", "clan"] as const)) {
    const item = LIBRARY[tech].get(plain(own.name));
    if (!item || item.slots !== own.slots || (!item.anyWeight && Math.abs(item.tons - own.tons) > 0.01)) continue;
    const parts = item.parts.map(([name, slots]) => [name === "Actuator Enhancement System" ? `${name} (${loc === "LL" || loc === "RL" ? "Leg" : "Arm"})` : name, slots ?? item.slots] as const);
    return { tech: item.tech ?? tech, cells: parts.flatMap(([name, slots]) => Array.from({ length: slots }, () => name)), names: parts.map(([name]) => name), ammo: item.ammo ?? `${parts[0]?.[0] ?? own.name} Ammo` };
  }
  return undefined;
}
