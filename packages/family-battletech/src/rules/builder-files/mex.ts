// meX's 'Mech file (.mech), a Unix program of 1995: lines of "key=value" with the locations of each item but no slots, as in "weapon=lrm15(Holly LRM-15 Rack):lt;rt". It goes through the reader of
// typed sheets (text-sheet.ts), which finds the slots, so this file only writes such a sheet. The item codes are those of the program's own tables (lib_eq/*.d).
// A file does not say whose technology a design uses: the program tries what fits, and so does `readMex`, which its caller asks for both.
import { INTERNAL_STRUCTURE } from "../../data/chassis";
import type { Catalog } from "../catalog";
import type { BuilderMech, Tech } from "./mech";
import { readSheet, sheetLayouts } from "./text-sheet";

/** The program's codes and the names a sheet has for them. Launchers and autocannons are read by their pattern. */
const ITEMS: Record<string, string> = {
  erll: "ER Large Laser", erml: "ER Medium Laser", ersl: "ER Small Laser", ll: "Large Laser", ml: "Medium Laser", sl: "Small Laser", lpl: "Large Pulse Laser", mpl: "Medium Pulse Laser", spl: "Small Pulse Laser",
  ppc: "PPC", erppc: "ER PPC", flamer: "Flamer", flamerv: "Vehicle Flamer", mg: "Machine Gun", gr: "Gauss Rifle", sbg: "Silver Bullet Gauss Rifle", ams: "Anti-Missile System", lams: "Laser Anti-Missile System",
  arrowiv: "Arrow IV", longtom: "Long Tom Artillery", sniper: "Sniper Artillery", thumper: "Thumper Artillery", narc: "Narc Missile Beacon", tag: "TAG", hatchet: "Hatchet", sword: "Sword", claw: "Claws", mace: "Mace",
  ap: "Beagle Active Probe", blap: "Bloodhound Active Probe", ecm: "Guardian ECM Suite", angelecm: "Angel ECM", case: "CASE", c3master: "C3 Master", c3slave: "C3 Slave", masc: "MASC", tarcomp: "Targeting Computer", watchdog: "Watchdog System",
  apod: "A-Pod", comcon: "Cockpit Command Console", coolant: "Coolant System", cargospace: "Cargo", tsm: "Triple-Strength Myomer",
};
/** The Clan's word for what only the Inner Sphere calls so. */
const CLAN_ITEMS: Record<string, string> = { ap: "Active Probe", ecm: "ECM Suite" };
const PATTERNS: [RegExp, string][] = [
  [/^ac(\d+)u$/, "Ultra AC/$1"],
  [/^ac(\d+)$/, "Autocannon/$1"],
  [/^cac(\d+)$/, "Caseless AC/$1"],
  [/^hvac(\d+)$/, "Hyper-Velocity AC/$1"],
  [/^lb(\d+)xc?$/, "LB $1-X AC"],
  [/^elrm(\d+)$/, "Extended LRM $1"],
  // Dead-fire missiles go in the ordinary launcher here.
  [/^lrdfm(\d+)$/, "LRM $1"],
  [/^srdfm(\d+)$/, "SRM $1"],
  [/^srm(\d+)sk$/, "Streak SRM $1"],
  [/^(lrm|srm|lrt|srt)(\d+)$/, "$1 $2"],
  [/^tb(\d+)$/, "Thunderbolt $1"],
  [/^mortar(\d+)$/, "'Mech Mortar/$1"],
];
/** The letters behind a load: what a sheet writes before the launcher's name. */
const LOADS: Record<string, string> = { i: "Inferno ", sw: "Swarm ", th: "Thunder " };
/** These the program has for the Clans alone, and these for the Inner Sphere alone. */
const CLAN_ONLY = /^(?:erml|ersl|tarcomp|watchdog|apod)$/;
const SPHERE_ONLY = /^(?:ppc|ac\d+|cac\d+|hvac\d+|sbg|c3master|c3slave|angelecm|blap|lams|comcon|coolant|claw|mace|sword|tb\d+|mortar\d+|(?:lr|sr)dfm\d+|elrm\d+)a?$/;

const PLACES: Record<string, string> = { h: "HD", ct: "CT", lt: "LT", rt: "RT", la: "LA", ra: "RA", ll: "LL", rl: "RL", lfl: "FLL", rfl: "FRL", lrl: "RLL", rrl: "RRL" };
/** A vehicle's and a fighter's own. */
const CRAFT_PLACES = new Set(["f", "r", "ls", "rs", "t", "rot", "b", "n", "lw", "rw", "c", "fl", "e"]);
const known = (loc: string): boolean => PLACES[loc] !== undefined || CRAFT_PLACES.has(loc);
const LINE = /^([a-z][a-z_-]*)=(.*)$/;
export interface MexLine {
  key: string;
  value: string;
}
interface Part {
  code: string;
  amount: string;
  /** Each entry an item; one split over two locations has both. A location stands once for each slot the file gives there, "7rt", and "lt/rear" keeps its mark. */
  at: string[][];
  rear: boolean;
}

const linesIn = (text: string): string[] => text.split(/\r\n?|\n/).map((line) => line.trim());
const linesOf = (lines: readonly string[]): MexLine[] => lines.flatMap((line) => {
  const m = LINE.exec(line);
  return m ? [{ key: m[1] ?? "", value: m[2] ?? "" }] : [];
});
const placesIn = (text: string): string[] => {
  const m = /^(\d*)([a-z]+)(\/rear)?/.exec(text.trim());
  // "any" is the file's word for a location it leaves open, which says no more than none.
  return m && known(m[2] ?? "") ? Array<string>(Math.max(1, Number(m[1] || 1))).fill(`${m[2] ?? ""}${m[3] ?? ""}`) : [];
};
/** "ml/rear(Martell):lt;lt" as its parts. */
export function mexPart(value: string): Part {
  // The maker's name goes, brackets and all; the last closing one ends it, as some names hold brackets or a colon of their own.
  const bare = value.replace(/\(.*\)/, "");
  const m = /^([^[:]*?)(?:\[([\d.]+)\])?(\/[a-z]+)?(?:\[([\d.]+)\])?(?::(.*))?$/.exec(bare);
  const [code = "", mark = ""] = `${(m?.[1] ?? bare).trim()}${m?.[3] ?? ""}`.split(/\/(?=[a-z])/);
  return { code, amount: m?.[2] ?? m?.[4] ?? "", at: (m?.[5] ?? "").split(";").filter((one) => one.trim() !== "").map((one) => one.split(",").flatMap(placesIn)), rear: mark === "rear" };
}

/** A text that is one of meX's files, and what it holds. */
export function mexKind(text: string): "mech" | "vehicle" | "aero" | undefined {
  const lines = linesOf(linesIn(text));
  const value = (key: string) => lines.find((line) => line.key === key)?.value;
  if (!/^\d+(?:\.\d+)?$/.test(value("tonnage") ?? "") || value("engine") === undefined || !lines.some((line) => line.key === "weapon" || line.key === "armorpoints" || line.key === "type")) return undefined;
  if (value("movement") !== undefined) return "vehicle";
  if (value("start") !== undefined || /^equipment=fuel\b/m.test(text)) return "aero";
  // The locations tell the rest: those of the armor, or of the items where the file has none.
  const places = lines.flatMap((line) => (line.key === "armorpoints" ? Object.keys(mexArmor(line.value)) : /^(?:weapon|equipment|ammo)$/.test(line.key) ? mexPart(line.value).at.flat() : []));
  if (places.some((loc) => /^(?:n|lw|rw|fl)$/.test(loc))) return "aero";
  return places.length > 0 && places.every((loc) => /^(?:f|r|ls|rs|t|rot|b)$/.test(loc)) ? "vehicle" : "mech";
}

/** The design in two halves: what every configuration has, and each configuration's own lines under its name. */
export function mexHalves(text: string): { base: MexLine[]; own: { name: string; lines: MexLine[] }[] } {
  const lines = linesIn(text);
  const titles = lines.flatMap((line, i) => (/^\[[^\]]+\]$/.test(line) ? [i] : []));
  return { base: linesOf(lines.slice(0, titles[0])), own: titles.map((at, i) => ({ name: (lines[at] ?? "").slice(1, -1), lines: linesOf(lines.slice(at + 1, titles[i + 1])) })) };
}

/** Whose technology the file's own items show, where any does: both is mixed. */
export function mexTechs(text: string): Tech[] {
  const { base, own } = mexHalves(text);
  const codes = [...base, ...own.flatMap((one) => one.lines)].filter((line) => line.key === "weapon" || line.key === "equipment").map((line) => mexPart(line.value).code);
  return [...(codes.some((code) => SPHERE_ONLY.test(code)) ? (["inner-sphere"] as const) : []), ...(codes.some((code) => CLAN_ONLY.test(code)) ? (["clan"] as const) : [])];
}

export function mexName(raw: string, tech: Tech): string {
  const clan = raw.startsWith("c-");
  const code = raw.replace(/^c-/, "");
  const guided = /^(?:[ls]r[mt]|elrm|[ls]rdfm)\d+a$/.test(code);
  const shot = /^(?:[ls]r[mt])\d+(?:sk)?os$/.test(code);
  const plain = guided ? code.slice(0, -1) : shot ? code.slice(0, -2) : code;
  const found = (tech === "clan" || clan ? CLAN_ITEMS[plain] : undefined) ?? ITEMS[plain] ?? PATTERNS.flatMap(([from, to]) => (from.test(plain) ? [plain.replace(from, to).replace(/^[a-z]{3} /, (word) => word.toUpperCase())] : []))[0] ?? plain;
  return `${found}${shot ? " (OS)" : ""}${clan ? " (C)" : ""}${guided ? " w/Artemis IV" : ""}`;
}
/** A ton of ammunition, "1/2mg" or "srm6i", as a sheet writes it. */
export function mexLoad(raw: string, tech: Tech): string {
  const clan = raw.startsWith("c-");
  const half = /^1\/2/.test(raw.replace(/^c-/, ""));
  // "24lrm10" gives the rounds first.
  const code = raw.replace(/^c-/, "").replace(/^1\/2/, "").replace(/^\d+(?=[a-z])/, "");
  const m = /^((?:[ls]r[mt]|elrm|[ls]rdfm)\d+(?:sk)?)(a?)(i|n|sw|th|tc)?$/.exec(code);
  const cluster = /^lb\d+xc$/.test(code);
  const name = mexName(m?.[1] ?? code, tech);
  return `${half ? "1/2 ton " : ""}${m?.[3] ? (LOADS[m[3]] ?? "") : ""}${name}${cluster ? " - Cluster" : ""}${clan ? " (C)" : ""} Ammo`;
}

const counted = (at: readonly string[]): string => {
  const codes = at.flatMap((loc) => PLACES[loc] ?? []);
  return [...new Set(codes)].map((code) => `${String(codes.filter((one) => one === code).length)} ${code}`).join(", ");
};
/** An item's row: of more than two locations, the two with the most of it. */
function row(name: string, locs: readonly string[], rear: boolean, amount: string): string {
  const codes = locs.map((loc) => PLACES[loc.replace("/rear", "")] ?? "CT");
  const most = [...new Set(codes)].map((code) => [code, codes.filter((one) => one === code).length] as const).sort((a, b) => b[1] - a[1]);
  return `${name} ${most.slice(0, 2).map(([code]) => code).join("/")}${rear || locs.some((loc) => loc.endsWith("/rear")) ? " (R)" : ""} 1 ${amount === "" ? "1" : amount}`;
}
/** `free`: where to put an item the file gives no location, the emptiest first. */
function rows(lines: readonly MexLine[], tech: Tech, free: () => string, double: boolean): string[] {
  return lines.flatMap(({ key, value }) => {
    if (key === "heatsinks") return [...(/:(.*)$/.exec(value)?.[1] ?? "").split(/[;,]/)].flatMap(placesIn).map((loc) => `${double ? "Double " : ""}Heat Sink ${PLACES[loc] ?? "CT"} 1 1`);
    if (key !== "weapon" && key !== "equipment" && key !== "ammo") return [];
    const part = mexPart(value);
    if (part.code === "jumpjets") return key === "equipment" ? part.at.flat().map((loc) => `Jump Jet ${PLACES[loc] ?? "CT"} 1 0.5`) : [];
    const name = key === "ammo" ? mexLoad(part.code, tech) : mexName(part.code, tech);
    const at = part.at.length > 0 ? part.at : [[]];
    return at.map((locs) => (locs.length > 0 ? locs : [part.code === "comcon" ? "h" : free()])).map((locs) => row(name, locs, part.rear, part.amount));
  });
}

export const mexArmor = (value: string): Record<string, [front: string, rear?: string]> =>
  Object.fromEntries(value.split(";").flatMap((group) => {
    const [locs = "", figures = ""] = group.split(":");
    const [front = "0", rear] = figures.trim().split("/");
    return locs.split(",").filter((loc) => known(loc.trim())).map((loc) => [loc.trim(), rear === undefined ? [front] : [front, rear]] as [string, [string, string?]]);
  }));

/** The points of a design whose file does not place them: their number, or the tons they weigh ("armorpoints=[8.5]"). */
function armorTotal(base: readonly MexLine[], tech: Tech): number {
  const value = (key: string): string => base.find((line) => line.key === key)?.value ?? "";
  const tons = Number(/^\[([\d.]+)\]/.exec(value("armorpoints"))?.[1] ?? 0);
  const perTon = /^(?:c-)?ferro/.test(value("armor")) ? (tech === "clan" ? 19.2 : 17.92) : 16;
  return Number(value("override_armorvalue")) || Math.floor(tons * perTon);
}

/** The file as a typed sheet. */
export function mexSheet(text: string, tech: Tech): string {
  const { base, own } = mexHalves(text);
  const value = (key: string): string => base.find((line) => line.key === key)?.value ?? "";
  const tons = Number(value("tonnage"));
  const engine = /^(walk)?(\d+)(.*?)(?:\(|$)/.exec(value("engine"));
  const rating = Number(engine?.[2] ?? 0) * (engine?.[1] ? tons : 1);
  const placed = mexArmor(value("armorpoints"));
  const all = Object.keys(placed).length > 0 ? placed : spread(armorTotal(base, tech), tons);
  const quad = Object.keys(all).some((loc) => /^[lr][fr]l$/.test(loc));
  const front = (loc: string): string => all[loc]?.[0] ?? "0";
  const rear = (loc: string): string => all[loc]?.[1] ?? "0";
  const structure = mexPart(value("internalstructure"));
  const armor = mexPart(value("armor"));
  const sinks = /^(\d+)(x2|c-x2)?(?:\([^)]*\))?(?::(.*))?/.exec(value("heatsinks"));
  const jets = base.filter((line) => line.key === "equipment").map((line) => mexPart(line.value)).filter((part) => part.code === "jumpjets").flatMap((part) => part.at.flatMap((locs) => (locs.length > 0 ? locs : [""])));
  const spots = (part: Part): string[] => part.at.flat();
  const mixed = [...base, ...own.flatMap((one) => one.lines)].some((line) => /^(?:weapon|equipment|ammo)$/.test(line.key) && line.value.startsWith("c-"));
  const arms = Object.fromEntries(base.filter((line) => line.key === "arm").flatMap((line) => {
    const [at = "", less = "0"] = line.value.split(":");
    return at.split(",").map((loc) => [loc.trim(), Math.abs(Number(less))] as const);
  }));
  // The arms of an OmniMech are given with each configuration; the barest one counts.
  for (const line of own.flatMap((one) => one.lines).filter((one) => one.key === "arm")) {
    const [at = "", less = "0"] = line.value.split(":");
    for (const loc of at.split(",")) arms[loc.trim()] = Math.max(arms[loc.trim()] ?? 0, Math.abs(Number(less)));
  }
  // An arm the file says nothing of has all it has room for, which the sheet's reader sees to.
  const stated = (["la", "ra"] as const).filter((loc) => arms[loc] !== undefined).map((loc) => `${loc === "la" ? "L" : "R"}: ${["Sh+UA+LA+H", "Sh+UA+LA", "Sh+UA"][Math.min(2, arms[loc] ?? 0)] ?? ""}`);
  // What has no location goes to the torsos and arms in turn, the one with the fewest things first.
  const load: Record<string, number> = quad ? { rt: 0, lt: 0 } : { rt: 0, lt: 0, ra: 0, la: 0 };
  for (const line of [...base, ...own.flatMap((one) => one.lines)]) if (/^(?:weapon|equipment|ammo|armor|internalstructure|heatsinks)$/.test(line.key)) for (const loc of mexPart(line.value).at.flat()) if (load[loc] !== undefined) load[loc] += 1;
  const free = (): string => {
    const loc = Object.entries(load).sort((a, b) => a[1] - b[1])[0]?.[0] ?? "rt";
    load[loc] = (load[loc] ?? 0) + 2;
    return loc;
  };
  const table = "Weapons and Ammo Location Critical Tonnage";
  return [
    `Tech: ${tech === "clan" ? "Clan" : mixed ? "Mixed" : "Inner Sphere"}`,
    `Config: ${quad ? "Quad" : "Biped"} ${own.length > 0 ? "OmniMech" : "BattleMech"}`,
    `Mass: ${String(tons)} tons`,
    `Internal Structure: ${/^(?:c-)?endosteel/.test(structure.code) ? "Endo Steel" : /^reinforced/.test(structure.code) ? "Reinforced" : "Standard"}`,
    ...(spots(structure).length > 0 ? [`(Endo Steel Loc: ${counted(spots(structure))})`] : []),
    `Engine: ${String(rating)}${/xl/.test(engine?.[3] ?? "") ? " XL" : /lf/.test(engine?.[3] ?? "") ? " Light" : /ice/.test(engine?.[3] ?? "") ? " ICE" : ""}`,
    `Walking MP: ${String(tons > 0 ? Math.floor(rating / tons) : 0)}`,
    `Jumping MP: ${String(jets.length)}`,
    // No line of heat sinks in the file means the ten of the engine.
    `Heat Sinks: ${sinks?.[1] ?? "10"} ${sinks?.[2] ? "Double" : "Single"}`,
    ...(sinks?.[3] ? [`(Heat Sink Loc: ${counted(sinks[3].split(/[;,]/).flatMap(placesIn))})`] : []),
    ...(quad || stated.length === 0 ? [] : [`Actuators: ${stated.join(" ")}`]),
    `Armor Factor: ${Object.values(all).reduce((sum, [f, r]) => sum + Number(f) + Number(r ?? 0), 0).toString()} pts ${/^(?:c-)?ferro/.test(armor.code) ? "Ferro-Fibrous" : "Standard"}`,
    ...(spots(armor).length > 0 ? [`(Ferro-Fibrous Armor Loc: ${counted(spots(armor))})`] : []),
    `Head: 3 ${front("h")}`,
    `Center Torso: 2 ${front("ct")}`,
    `Center Torso (Rear): ${rear("ct")}`,
    `L/R Side Torso: 2 ${front("lt")}/${front("rt")}`,
    `L/R Side Torso (Rear): ${rear("lt")}/${rear("rt")}`,
    ...(quad ? [`L/R Front Leg: 5 ${front("lfl")}/${front("rfl")}`, `L/R Rear Leg: 5 ${front("lrl")}/${front("rrl")}`] : [`L/R Arm: 4 ${front("la")}/${front("ra")}`, `L/R Leg: 5 ${front("ll")}/${front("rl")}`]),
    table,
    ...(jets.some((loc) => loc !== "") ? [`(Jump Jet Loc: ${counted(jets)})`] : []),
    ...rows(base.filter((line) => line.key !== "heatsinks" && mexPart(line.value).code !== "jumpjets"), tech, free, false),
    ...(/^tsm/.test(value("muscles")) ? ["Triple-Strength Myomer"] : []),
    ...own.flatMap((one) => [`${/^prim/i.test(one.name) ? "Primary Configuration" : `Alternate Configuration ${one.name.replace(/\W/g, "").slice(0, 12).toUpperCase()}`}`, table, ...rows(one.lines, tech, free, sinks?.[2] !== undefined)]),
    "",
  ].join("\n");
}

/** An item the file gives no location, or leaves open. */
const loosely = (value: string): boolean => {
  const { code, at } = mexPart(value);
  return code !== "" && code !== "jumpjets" && (at.length === 0 || at.some((locs) => locs.length === 0));
};
/** Points for a design whose file has only their total: the head's fill, and the rest over the body as its structure is, a quarter of each torso's behind. */
function spread(total: number, tons: number): Record<string, [front: string, rear?: string]> {
  const inside = INTERNAL_STRUCTURE.rows[tons];
  if (!inside || !(total > 0)) return {};
  const most: [string, number][] = [["ct", inside.ct * 2], ["lt", inside.side * 2], ["rt", inside.side * 2], ["la", inside.arm * 2], ["ra", inside.arm * 2], ["ll", inside.leg * 2], ["rl", inside.leg * 2]];
  const head = Math.min(9, total);
  const room = most.reduce((sum, [, max]) => sum + max, 0);
  let left = Math.min(room, total - head);
  const share = Math.min(1, left / room);
  const given = most.map(([loc, max]) => ({ loc, max, points: Math.floor(max * share) }));
  left -= given.reduce((sum, one) => sum + one.points, 0);
  for (const one of given) if (left > 0 && one.points < one.max) [one.points, left] = [one.points + 1, left - 1];
  const torso = (all: number): [string, string] => [String(all - Math.floor(all / 4)), String(Math.floor(all / 4))];
  return Object.fromEntries([["h", [String(head)]], ...given.map((one) => [one.loc, one.loc.endsWith("t") ? torso(one.points) : [String(one.points)]])]) as Record<string, [string, string?]>;
}

const titled = (text: string): string => text.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, before: string, letter: string) => before + letter.toUpperCase());
/** The weight a file means its design to have. */
export const mexWeight = (text: string): number => Number(/^override_weight=([\d.]+)/m.exec(text)?.[1] ?? /^tonnage=([\d.]+)/m.exec(text)?.[1] ?? 0);
/** What every kind of file says of its design: its name and tons, its makers, and what to tell the player of it. */
export function mexFacts(base: readonly MexLine[]): { tons: number; chassis: string; model: string; overview?: string; notes: string[] } {
  const value = (key: string): string => base.find((line) => line.key === key)?.value.trim() ?? "";
  // The line gives an address and then the name in brackets: the name alone.
  const author = /\(([^)@]+)\)/.exec(value("source-author"))?.[1]?.trim();
  const kept = [
    ...base.filter((line) => line.key === "producer").map((line) => `Manufacturer: ${line.value}.`),
    ...[["com-sys", "Communications system"], ["tt-sys", "Targeting and tracking system"]].flatMap(([key = "", label = ""]) => (value(key) ? [`${label}: ${value(key)}.`] : [])),
  ];
  return {
    tons: Number(value("tonnage")),
    chassis: titled(value("type") || value("name") || value("code") || "Unnamed"),
    model: [value("code").toUpperCase(), titled(value("version")), titled(value("subversion"))].filter(Boolean).join(" "),
    ...(kept.length > 0 ? { overview: kept.join(" ") } : {}),
    notes: [
      ...(base.some((line) => line.key === "ammo" && /^(?:c-)?(?:1\/2|\d+(?=[a-z]))?(?:[ls]r[mt]|elrm|[ls]rdfm)\d+a?(?:n|tc)(?:$|[^a-z])/.test(line.value)) ? ["The file has missiles made for a Narc beacon or with tandem charges. They are read as ordinary ones."] : []),
      ...(author ? [`The file names its author: ${author}.`] : ["The file does not name its designer."]),
    ],
  };
}
/** The configurations of an OmniMech's file, by name. */
export const mexLoadouts = (text: string): string[] => sheetLayouts(mexSheet(text, "clan"));

/** The 'Mech a file holds, built with one side's technology. `which`: a configuration by its place, or the base alone. */
export function readMex(text: string, catalog: Catalog, tech: Tech, which?: number | "base"): BuilderMech {
  const { base } = mexHalves(text);
  const value = (key: string): string => base.find((line) => line.key === key)?.value.trim() ?? "";
  const facts = mexFacts(base);
  const read = readSheet(mexSheet(text, tech), catalog, which);
  const configuration = typeof which === "number" ? read.model.split(" ").at(-1) : undefined;
  const mech: BuilderMech = {
    ...read,
    tool: "meX",
    chassis: facts.chassis,
    model: [facts.model, configuration].filter(Boolean).join(" "),
    opening: "We read this from a file of meX. It is not saved until you save it.",
    ...(facts.overview ? { overview: facts.overview } : {}),
    notes: read.notes.map((note) => note.replace(/\bthe sheet\b/g, "the file").replace(/\bThe sheet\b/g, "The file")),
  };
  const loose = [...new Set(base.filter((line) => /^(?:weapon|equipment|ammo)$/.test(line.key) && loosely(line.value)).map((line) => (line.key === "ammo" ? mexLoad : mexName)(mexPart(line.value).code, tech)))];
  if (loose.length > 0) mech.notes.push(`The file does not say where these are, so we chose: ${loose.join(", ")}. Move them as you like in the editor.`);
  if (base.some((line) => line.key === "ammo" && /^1\/2(?!mg)/.test(line.value))) mech.notes.push("The file has half a ton of some ammunition. It is read as a full ton; change it in the editor.");
  if (Object.keys(mexArmor(value("armorpoints"))).length === 0) mech.notes.push(armorTotal(base, tech) > 0 ? "The file has only the total of the armor, so we spread the points over the body. Move them as you like in the editor." : "The file says nothing of the armor, so the design has none. Add it in the editor.");
  mech.notes.push(...facts.notes);
  return mech;
}
