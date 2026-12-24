// meX's combat vehicles (.vehicle) and fighters (.air), written the way its 'Mechs are (./mex.ts): "key=value" lines and no slots. The vehicles go to the reader of Mordel's vehicle answers
// (../vehicle/mordel.ts) and the fighters on as a MegaMek unit file (../aero-blk-read.ts), as RemLab's do, so equipment, notes and rules level come out the same.
import { DEFAULT_AERO_EDITION } from "../../data/aero";
import { fighterTally } from "../aero";
import { fromAeroBlk } from "../aero-blk-read";
import type { AeroImport } from "../aero-blk-read";
import { equipmentBlocks } from "../aero-blk-shared";
import type { Catalog, EquipmentRow } from "../catalog";
import { tidy } from "../walk";
import { fromMordelVehicle } from "../vehicle/mordel";
import type { VehicleMordelImport } from "../vehicle/mordel";
import { baseRating, vehicleTally } from "../vehicle/vehicle";
import type { MotiveId, VehicleRecord } from "../vehicle/vehicle";
import { mexArmor, mexFacts, mexHalves, mexLoad, mexName, mexPart, mexTechs, mexWeight } from "./mex";
import type { MexLine } from "./mex";
import type { Tech } from "./mech";
import type { SawImport } from "./saw";
import { rowFinder } from "./skunkworks";

const VEHICLE_PLACES: Record<string, string> = { f: "FR", ls: "LS", rs: "RS", r: "RR", t: "TU", rot: "RO", b: "BD" };
const MOTIVES: Record<string, [word: string, id: MotiveId]> = {
  tracked: ["Tracked", "tracked"], wheeled: ["Wheeled", "wheeled"], hover: ["Hover", "hover"], vtol: ["VTOL", "vtol"],
  displacementhull: ["Naval Displacement", "naval"], submarine: ["Naval Submarine", "submarine"], hydrofoil: ["Naval Hydrofoil", "hydrofoil"],
};
/** The room it sells by the ton, as ours. */
const ROOMS: Record<string, string> = { cargospace: "Cargo", infantry: "Infantry Compartment", commequip: "Communications Equipment" };
/** The same without a line of ours: what it was for, and its tons kept as cargo. */
const OTHER_ROOMS: Record<string, string> = { medicalbay: "a medical bay", hospequip: "hospital equipment", bombs: "bombs", tracksys: "a tracking system", tarsys: "a targeting system", coolantv: "coolant", reconcamera: "a recon camera", fuel: "fuel" };

const plural = (n: number, one: string): string => `${String(n)} ${one}${n === 1 ? "" : "s"}`;
const word = (tech: Tech): string => (tech === "clan" ? "Clan" : "Inner Sphere");

/** What a design's lines mount: each item with the names to try, its place and its tons where it is sold by weight. */
function itemsOf(lines: readonly MexLine[], tech: Tech): { names: string[]; at: string; tons?: number; tech: Tech }[] {
  return lines.flatMap(({ key, value }) => {
    if (key !== "weapon" && key !== "equipment" && key !== "ammo") return [];
    const part = mexPart(value);
    if (part.code === "" || (key === "equipment" && (part.code === "fuel" || OTHER_ROOMS[part.code] !== undefined))) return [];
    const from: Tech = part.code.startsWith("c-") ? "clan" : tech;
    const name = (key === "ammo" ? mexLoad : mexName)(part.code, tech).replace(" (C)", "");
    const [plain = "", artemis] = name.split(" w/Artemis IV");
    const room = key === "equipment" ? ROOMS[part.code] : undefined;
    const half = /^1\/2 ton /.test(plain);
    const bare = plain.replace(/^1\/2 ton /, "");
    const names = room !== undefined ? [room] : half ? [bare.replace(/ Ammo$/, " Ammo (Half Ton)"), bare] : [plain];
    const at = part.at.length > 0 ? part.at.map((locs) => locs[0] ?? "") : [""];
    return at.flatMap((loc) => [
      { names, at: loc.replace("/rear", ""), tech: from, ...(room !== undefined && Number(part.amount) > 0 ? { tons: Number(part.amount) } : {}) },
      ...(artemis === undefined || key === "ammo" ? [] : [{ names: ["Artemis IV"], at: loc.replace("/rear", ""), tech: from }]),
    ]);
  });
}
/** The rooms we have no line for. */
const otherRooms = (lines: readonly MexLine[], fuel: boolean): { what: string; tons: number }[] =>
  lines.filter((line) => line.key === "equipment").map((line) => mexPart(line.value)).flatMap((part) => {
    const what = OTHER_ROOMS[part.code];
    return what === undefined || (part.code === "fuel" && fuel) ? [] : [{ what, tons: Number(part.amount) || 0 }];
  });

const engineOf = (value: string, tons: number): { rating: number; kind: string } => {
  const m = /^(walk)?(\d+)([a-z]*)/.exec(value);
  return { rating: Number(m?.[2] ?? 0) * (m?.[1] ? tons : 1), kind: m?.[3] ?? "" };
};
const sinksOf = (value: string): { count: number; double: boolean } | undefined => {
  const m = /^(\d+)(x2|c-x2)?/.exec(value);
  return m ? { count: Number(m[1]), double: m[2] !== undefined } : undefined;
};
/** Those a configuration adds to the base's. */
const moreSinks = (own: { lines: readonly MexLine[] } | undefined): number => (own?.lines ?? []).filter((line) => line.key === "heatsinks").reduce((sum, line) => sum + (sinksOf(line.value)?.count ?? 0), 0);

/** One design as a vehicle, with one side's technology. */
function vehicleWith(base: readonly MexLine[], own: { name: string; lines: readonly MexLine[] } | undefined, omni: boolean, tech: Tech, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  const facts = mexFacts(base);
  const lines = [...base, ...(own?.lines ?? [])];
  const value = (key: string): string => base.find((line) => line.key === key)?.value ?? "";
  const notes: string[] = [];
  const row = rowFinder(catalog, 0);
  // The program takes a vehicle for a wheeled one where the file does not say.
  const [motive, motiveId] = MOTIVES[value("movement").replace(/\(.*$/, "").trim()] ?? ["Wheeled", "wheeled" as const];
  const engine = engineOf(value("engine"), facts.tons);
  // The largest Cruising MP the engine drives; a hover's or a ship's suspension helps it along.
  let cruise = 0;
  while (cruise < 41 && (baseRating({ motive: motiveId, tons: facts.tons, cruise: cruise + 1 }) ?? Infinity) <= engine.rating) cruise += 1;

  const equipment: Record<string, unknown>[] = [];
  const add = (names: string[], from: Tech, location: string, tons?: number, fixed = true): EquipmentRow | undefined => {
    const found = row(names, from);
    const side = found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : from;
    equipment.push({ name: found?.name ?? names[0] ?? "", location, technology: word(side), ...(omni ? { fixed } : {}), ...(found ? { row_id: found.id } : {}), ...(tons !== undefined && found?.amount ? { stacks: { count: tidy(tons / found.amount.step) } } : {}) });
    return found;
  };
  const loose = new Set<string>();
  for (const [from, fixed] of [[base, true], [own?.lines ?? [], false]] as const) {
    for (const item of itemsOf(from, tech)) {
      const place = VEHICLE_PLACES[item.at];
      const found = add(item.names, item.tech, place ?? "BD", item.tons, fixed);
      if (place === undefined && found?.kind === "weapon") loose.add(item.names[0] ?? "");
    }
    for (const room of otherRooms(from, false)) {
      if (room.tons > 0) add(["Cargo"], tech, "BD", room.tons, fixed);
      notes.push(`The file gives it ${room.what} of ${plural(room.tons, "ton")}. It is here as cargo; choose the right item in the editor.`);
    }
  }
  if (loose.size > 0) notes.push(`The file does not say where these are, so they are in the body: ${[...loose].join(", ")}. Move them in the editor.`);

  const points = mexArmor(value("armorpoints"));
  const at = (loc: string): number => Number(points[loc]?.[0] ?? 0);
  if (Object.keys(points).length === 0) notes.push("The file does not say how the armor is spread, so the design has none. Add it in the editor.");
  const vtol = motiveId === "vtol";
  const turret = points["t"] !== undefined || lines.some((line) => mexPart(line.value).at.flat().includes("t"));
  if (vtol && turret) notes.push("The file gives this VTOL a turret, which our record of a VTOL has as an item. Look at it in the editor.");
  const sinks = sinksOf(value("heatsinks"));
  const free = /^(?:ice|turbine|tripple)$/.test(engine.kind) ? 0 : 10;
  const armor = mexPart(value("armor")).code;
  const made = fromMordelVehicle(
    {
      status: "OK",
      unit: {
        unit_type_short: "cv",
        name_parts: { name: facts.chassis, model: [facts.model, own?.name].filter(Boolean).join(" ") },
        tech_base: word(tech),
        tons: facts.tons,
        configuration: motive,
        turret_config: turret && !vtol ? "Single" : "None",
        movement: { cruise },
        engine: { type: engine.kind === "xl" ? "XL" : free === 0 ? "Internal Combustion" : "Fusion", technology: word(tech) },
        armor: { type: /^(?:c-)?ferro/.test(armor) ? "Ferro-Fibrous" : "Standard", technology: word(tech) },
        heat_sinks: { count: (sinks?.count ?? free) + moreSinks(own) },
        locations: [
          { code: "FR", armor: at("f") },
          { code: "LS", armor: at("ls") },
          { code: "RS", armor: at("rs") },
          { code: "RR", armor: at("r") },
          ...(vtol ? [{ code: "RO", armor: at("rot") }] : []),
          ...(turret && !vtol ? [{ code: "TU", armor: at("t") }] : []),
        ],
        equipment,
        ...(omni ? { omni: true } : {}),
        ...(facts.overview ? { fluff: { overview: facts.overview } } : {}),
      },
    },
    catalog,
    editionId,
    now,
    newId,
  );
  if (!made.ok) return made;
  made.record.notes["source"] = "Imported from a meX file (.vehicle).";
  const wanted = engine.rating > 0 ? baseRating({ motive: motiveId, tons: facts.tons, cruise }) : null;
  if (wanted !== null && wanted < engine.rating) notes.push(`The file's engine is a ${String(engine.rating)}; one of ${String(wanted)} drives the vehicle as fast, so it has that one here.`);
  if (sinks?.double) notes.push("The file gives it double heat sinks. A combat vehicle here has single ones.");
  if (engine.kind === "turbine" || engine.kind === "tripple") notes.push(`The file's engine is ${engine.kind === "turbine" ? "a turbine" : "of a kind we do not have"}, read as an internal combustion engine.`);
  const told = made.notes.filter((note) => !note.startsWith("Mordel lists ammunition as bins")).map((note) => note.replace(/^Mordel's/, "The file's").replace(/^Mordel /, "The file "));
  return { ...made, notes: [...notes, ...told] };
}

/** Of the design read as each side's, the one whose weight comes nearest the file's own; the side its items show comes first where they do. */
export function nearest<T>(text: string, read: (tech: Tech) => T, weigh: (made: T) => number | undefined): { made: T; tech: Tech; told: boolean } {
  const shown = mexTechs(text);
  const goal = mexWeight(text);
  const tries = (shown.length === 1 ? shown : (["inner-sphere", "clan"] as const)).map((tech) => {
    const made = read(tech);
    const weight = weigh(made);
    return { made, tech, off: weight === undefined ? Infinity : Math.abs(weight - goal) };
  });
  const best = tries.reduce((a, b) => (b.off < a.off ? b : a));
  return { made: best.made, tech: best.tech, told: shown.length === 1 };
}
export const mexSideNote = (tech: Tech): string => `The file does not say whose technology this is. We read it as ${word(tech)}, which comes nearest its weight; change it in the editor if it is not.`;

/** A meX vehicle as a record, unsaved, with notes for the player; `set` is the base and every configuration of an OmniVehicle. */
export function fromMexVehicle(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): SawImport & { omni?: boolean } {
  const { base, own } = mexHalves(text);
  const weigh = (record: VehicleRecord): number => vehicleTally(record, catalog).total;
  const one = (tech: Tech, configuration?: (typeof own)[number]) => vehicleWith(base, configuration, own.length > 0, tech, catalog, editionId, now, newId);
  const { made, tech, told } = nearest(text, (side) => one(side, own[0]), (result) => (result.ok ? weigh(result.record) : undefined));
  if (!made.ok) return made;
  const notes = ["We read this from a file of meX.", ...(told ? [] : [mexSideNote(tech)]), ...mexFacts(base).notes, ...made.notes];
  if (own.length === 0) return { ...made, notes };
  const bare = one(tech);
  const others = own.slice(1).map((configuration) => one(tech, configuration));
  const variants = [made, ...others].flatMap((result) => (result.ok ? [result.record] : []));
  if (!bare.ok || variants.length < own.length) return { ...made, notes, omni: true };
  const more = others.flatMap((result, i) => (result.ok ? result.notes.filter((note) => !made.notes.includes(note)).map((note) => `${own[i + 1]?.name ?? ""}: ${note}`) : []));
  return { ...made, notes: [...notes, ...more], omni: true, set: { base: bare.record, variants } };
}

const AERO_PLACES: Record<string, string> = { n: "Nose", lw: "Left Wing", rw: "Right Wing", r: "Aft" };
/** The points of a fighter's cockpit that weigh nothing in the old rules. */
const FREE_COCKPIT = 10;

function aeroWith(base: readonly MexLine[], own: { name: string; lines: readonly MexLine[] } | undefined, tech: Tech, catalog: Catalog, now: string, newId: () => string): AeroImport {
  const facts = mexFacts(base);
  const value = (key: string): string => base.find((line) => line.key === key)?.value ?? "";
  const engine = engineOf(value("engine"), facts.tons);
  const conventional = /^(?:turbine|ice)$/.test(engine.kind);
  const type = conventional ? "conventional-fighter" : "aerospace-fighter";
  const lines = [...base, ...(own?.lines ?? [])];
  const notes: string[] = [];
  const blocks = new Map<string, string[]>(equipmentBlocks(type, false).map((block) => [block.tag, []]));
  const row = rowFinder(catalog, 0);
  for (const [from, pod] of [[base, false], [own?.lines ?? [], own !== undefined]] as const)
    for (const item of itemsOf(from, tech)) {
      if (item.tons !== undefined) {
        notes.push(`The file also gives it ${plural(item.tons, "ton")} of ${(item.names[0] ?? "").toLowerCase()}, which is left out: a fighter's sheet has no line for it.`);
        continue;
      }
      const found = row(item.names, item.tech);
      blocks.get(`${AERO_PLACES[item.at] ?? "Fuselage"} Equipment`)?.push(`${found ? `${found.techBase === "clan" ? "CL" : "IS"} ${found.name}` : (item.names[0] ?? "").replaceAll(":", " ")}${pod ? ":OMNI" : ""}`);
    }
  for (const room of otherRooms(lines, true)) notes.push(`The file also gives it ${room.what} of ${plural(room.tons, "ton")}, which is left out: a fighter's sheet has no line for it.`);

  // The old sheet has a cockpit, a fuselage and an engine; ours has a nose, wings and an aft.
  const old = mexArmor(value("armorpoints"));
  const at = (loc: string): number => Number(old[loc]?.[0] ?? 0);
  const cockpit = conventional ? at("c") : Math.max(0, at("c") - FREE_COCKPIT);
  const half = Math.floor(at("fl") / 2);
  const armor = [at("n") + cockpit, at("rw") + half, at("lw") + half, at("e") + (at("fl") % 2)];
  if (Object.keys(old).length === 0) notes.push("The file does not say how the armor is spread, so the design has none. Add it in the editor.");
  else if (at("c") + at("fl") > 0) notes.push(`The file is of the old rules, with armor on the cockpit and the fuselage. The cockpit's is on the nose here${conventional ? "" : `, but for the ${String(FREE_COCKPIT)} points that came free`}, and the fuselage's on the wings. Move the points as you like in the editor.`);
  const thrust = Math.floor(engine.rating / facts.tons) + (conventional ? 0 : 2);
  const sinks = sinksOf(value("heatsinks"));
  const fuel = lines.filter((line) => line.key === "equipment").map((line) => mexPart(line.value)).filter((part) => part.code === "fuel").reduce((sum, part) => sum + Number(part.amount), 0);
  const tag = (label: string, ...rest: (string | number)[]) => [`<${label}>`, ...rest.map(String), `</${label}>`, ""];
  const result = fromAeroBlk(
    [
      ...tag("UnitType", conventional ? "ConvFighter" : "AeroSpaceFighter"),
      ...tag("Name", facts.chassis),
      ...tag("Model", [facts.model, own?.name].filter(Boolean).join(" ")),
      ...tag("type", tech === "clan" ? "Clan Level 2" : "IS Level 2"),
      ...tag("tonnage", facts.tons),
      ...tag("SafeThrust", thrust),
      ...tag("engine_type", conventional ? 1 : engine.kind === "xl" ? 2 : 0),
      ...tag("armor_type", /^(?:c-)?ferro/.test(mexPart(value("armor")).code) ? 19 : 0),
      ...tag("armor_tech_level", tech === "clan" ? 2 : 1),
      ...tag("armor", ...armor),
      ...tag("heatsinks", (sinks?.count ?? (conventional ? 0 : 10)) + moreSinks(own)),
      ...tag("sink_type", sinks?.double ? 1 : 0),
      ...(own ? tag("omni", 1) : []),
      ...[...blocks].flatMap(([label, inside]) => tag(label, ...inside)),
    ].join("\n"),
    catalog,
    DEFAULT_AERO_EDITION,
    now,
    newId,
  );
  if (!result.ok) return result;
  const { record } = result;
  record.fuelTons = fuel;
  const kept = record.megamek?.heatSinks;
  const omni = record.megamek?.omni;
  delete record.megamek;
  if (kept !== undefined || omni) record.megamek = { ...(kept !== undefined ? { heatSinks: kept } : {}), ...(omni ? { omni } : {}) };
  if (value("start") === "vtol") {
    if (conventional) record.vstol = true;
    else notes.push("The file marks the craft as able to take off and land vertically. Our rules for this kind of craft have no such equipment, so its weight is not counted.");
  }
  record.notes = { source: "Imported from a meX file (.air).", ...(facts.overview ? { overview: facts.overview } : {}) };
  return { ...result, notes: [...notes, ...result.notes] };
}

/** A meX fighter as a record, unsaved, with notes for the player. An OmniFighter comes in with its first configuration. */
export function fromMexAero(text: string, catalog: Catalog, now: string, newId: () => string): AeroImport {
  const { base, own } = mexHalves(text);
  const { made, tech, told } = nearest(text, (side) => aeroWith(base, own[0], side, catalog, now, newId), (result) => (result.ok ? fighterTally(result.record, catalog).total : undefined));
  if (!made.ok) return made;
  const others = own.slice(1).map((one) => one.name);
  return {
    ...made,
    notes: [
      "We read this from a file of meX.",
      ...(told ? [] : [mexSideNote(tech)]),
      ...(others.length > 0 ? [`The file holds more configurations (${others.join(", ")}). Only ${own[0]?.name ?? "the first"} is read; build the others in the editor.`] : []),
      ...mexFacts(base).notes,
      ...made.notes,
    ],
  };
}
