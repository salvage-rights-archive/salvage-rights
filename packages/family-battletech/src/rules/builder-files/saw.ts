// Solaris Armor Werks' combat vehicle (.saw), the sister of Skunk Werks' .ssw: the same XML, with the vehicle's facings in place of the slots. It goes to the reader of Mordel's vehicle answers
// (../vehicle/mordel.ts), as the .hmv reader's does, so the equipment, notes and rules level come out the same. An OmniVehicle's file holds the base and every configuration.
// Worked out from the 952 record sheet files of the program's own data set, whose Battle Values and tonnages it was checked against.
import type { Catalog, EquipmentRow } from "../catalog";
import { fromMordelVehicle } from "../vehicle/mordel";
import type { VehicleMordelImport } from "../vehicle/mordel";
import { armorLocations } from "../vehicle/vehicle";
import type { VehicleRecord } from "../vehicle/vehicle";
import { child, childrenOf, numberOf, parseXml, plainText, quirksOf, rowFinder, said, spelled, techOf, words } from "./skunkworks";
import type { Spelled } from "./skunkworks";
import type { Tech } from "./mech";

/** The file's places and Mordel's codes for them. The turret of a pair is the front one. */
const PLACES: Record<string, string> = { Front: "FR", Left: "LS", Right: "RS", Rear: "RR", Body: "BD", Turret: "TU", "Rear Turret": "TU2", "Left Sponson Turret": "LS", "Right Sponson Turret": "RS" };
const MODS: [mark: string, name: string][] = [
  ["flotation", "Flotation Hull"],
  ["limitedamph", "Limited Amphibious"],
  ["fullamph", "Fully Amphibious"],
  ["dunebuggy", "Dune Buggy"],
  ["enviroseal", "Environmental (Vacuum) Sealing"],
];
/** The program's names for vehicle gear that are not ours. */
const GEAR: [RegExp, string][] = [
  [/^(Cargo, \w+), Vehicular$/, "$1"],
  [/^Infantry Bay$/, "Infantry Compartment"],
  [/^Hitch$/, "Trailer Hitch"],
  [/^MASH$/, "MASH (Core Unit)"],
  [/^Remote Sensors? Ammo$/, "Remote Sensor Dispenser Ammo"],
];
const gear = (s: Spelled): string[] => s.names.map((name) => GEAR.reduce((text, [from, to]) => text.replace(from, to), name));
const GUIDED: [mark: string, launcher: RegExp, name: string][] = [
  ["fcsa4", /^(?:LRM|SRM|MML|LRT|SRT) \d+$/, "Artemis IV"],
  ["fcsa5", /^(?:LRM|SRM|LRT|SRT) \d+$/, "Artemis V FCS"],
  ["fcsapollo", /^MRM \d+$/, "MRM Apollo FCS"],
];

/** Said in this reader's own words, or true of a Mordel answer only. */
const NOT_OURS = /^Mordel lists ammunition as bins/;

export type SawImport = Exclude<VehicleMordelImport, { ok: true }> | (Extract<VehicleMordelImport, { ok: true }> & { set?: { base: VehicleRecord; variants: VehicleRecord[] } });

/** A .saw file as a vehicle record, unsaved, with notes for the player; an OmniVehicle's also as its base and its configurations. Throws on a damaged file. */
export function fromSaw(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): SawImport {
  const root = parseXml(text, "combatvehicle");
  const loadouts = said(root, "omni") ? childrenOf(root, "loadout") : [];
  const one = (chosen?: Element) => vehicleOf(root, chosen, catalog, editionId, now, newId);
  if (loadouts.length === 0) return one();
  const base = one();
  const made = loadouts.map(one);
  const failed = [base, ...made].find((m) => !m.ok);
  const good = made.flatMap((m) => (m.ok ? [m] : []));
  const first = good[0];
  if (failed || !base.ok || !first) return failed ?? base;
  // A note that not every configuration has says whose it is.
  const told = new Map<string, string[]>();
  for (const m of good) for (const note of new Set(m.notes)) told.set(note, [...(told.get(note) ?? []), m.record.name.model]);
  const notes = [...told].map(([note, of]) => (of.length === good.length ? note : `${of.join(", ")}: ${note}`));
  return { ...first, notes, set: { base: base.record, variants: good.map((m) => m.record) } };
}

function vehicleOf(root: Element, chosen: Element | undefined, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  const base = child(root, "baseloadout");
  const techWords = (words(chosen, "techbase") || words(root, "techbase")).toLowerCase();
  const tech: Tech = techWords === "clan" || (techWords === "mixed" && /^clan/i.test(words(root, "techbase"))) ? "clan" : "inner-sphere";
  const word = (t: string) => (t === "clan" ? "Clan" : "Inner Sphere");
  const year = numberOf(words(chosen, "loadout_year")) || numberOf(words(root, "year"));
  const row = rowFinder(catalog, year);
  const motive = child(root, "motive");
  const kind = motive?.getAttribute("type") ?? "";
  const vtol = kind === "VTOL";
  const turret = motive?.getAttribute("turret") ?? "";
  const engine = child(root, "engine");
  const engineName = (engine?.textContent ?? "").trim();
  const engineKind = /^no\b/i.test(engineName) ? "None" : /\bXXL\b/.test(engineName) ? "XXL" : /\bXL\b/.test(engineName) ? "XL" : /^light/i.test(engineName) ? "Light" : /I\.?C\.?E/i.test(engineName) ? "Internal Combustion" : /fuel/i.test(engineName) ? "Fuel Cell" : /fission/i.test(engineName) ? "Fission" : "Fusion";
  const armor = child(root, "armor");
  const armorName = words(armor, "type").replace(/\s*Armor$/i, "").replace(/^Vehicle Stealth$/i, "Vehicular Stealth") || "Standard";

  const notes: string[] = [];
  const equipment: Record<string, unknown>[] = [];
  const add = (name: string, found: EquipmentRow | undefined, t: Tech, location: string, sponson = false, tons?: number) => {
    // The file gives an item sold by size its whole weight: a drone carrier control system is 2 tons and half a ton a drone.
    const size = tons === undefined || !found?.amount ? undefined : found.id.startsWith("drone-carrier-control-system") ? (tons - 2) / 0.5 : tons;
    const sized = size !== undefined && found?.amount ? { stacks: { count: size / found.amount.step } } : {};
    const from = found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : t;
    equipment.push({ name: found?.name ?? name, location, technology: word(from), ...(found ? { row_id: found.id } : {}), ...(sponson ? { sponson_turret: true } : {}), ...sized });
  };
  const named = (name: string, location = "BD") => {
    add(name, row([name], tech), tech, location);
  };
  const structure = child(root, "structure");
  const mods = child(structure, "mods");
  for (const [mark, name] of MODS) if (said(mods, mark)) named(name);
  /** The tech base of the weapons, for the ammunition where the file does not say it. */
  const weaponTech = new Map<string, Tech>();
  const loads = [base, chosen];
  for (const from of loads)
    for (const e of childrenOf(from, "equipment")) {
      const s = spelled(words(e, "name"));
      if (!s.ammo && s.tech) weaponTech.set((s.names[0] ?? "").replace(/ Rifle$/, ""), s.tech);
    }
  for (const from of loads) {
    const guidance = GUIDED.filter(([mark]) => said(from, mark));
    for (const e of childrenOf(from, "equipment")) {
      const [main = "", extra] = words(e, "name").split(" + ");
      const s = spelled(main);
      const names = gear(s);
      const t = s.tech ?? (s.ammo ? weaponTech.get((names.at(-1) ?? "").replace(/ Ammo$/, "").replace(/ Rifle$/, "")) : undefined) ?? tech;
      const found = row(names, t);
      const where = words(e, "location");
      const place = PLACES[where] ?? "BD";
      const sponson = /sponson/i.test(where);
      add(names[0] ?? main, found, t, place, sponson, numberOf(words(e, "tons")) || undefined);
      // A MASH is its core unit, 3.5 tons, and a ton for each theater added to it.
      if (found?.id.startsWith("mash-core-unit")) for (let more = numberOf(words(e, "tons")) - 3.5; more >= 1; more -= 1) add("MASH (Added Theater)", row(["MASH (Added Theater)"], t), t, place);
      if (extra) add(extra, row([extra], t), t, place, sponson);
      if (s.insulated) add("Laser Insulator", row(["Laser Insulator"], t), t, place, sponson);
      for (const [, launcher, system] of guidance) if (launcher.test(found?.name ?? "")) add(system, row([system], t), t, place, sponson);
    }
    if (words(from, "clancase").toLowerCase() === "true" && tech !== "clan") add("CASE", row(["CASE"], "clan"), "clan", "BD");
  }

  const points = (name: string) => numberOf(words(armor, name));
  const double = /dual/i.test(turret);
  const locations = [
    { code: "FR", armor: points("front") },
    { code: "LS", armor: points("left") },
    { code: "RS", armor: points("right") },
    { code: "RR", armor: points("rear") },
    ...(vtol ? [{ code: "RO", armor: points("rotor") }] : []),
    ...(/^no\b/i.test(turret) || turret === "" ? [] : [{ code: "TU", armor: points("primaryturret") }]),
    ...(double ? [{ code: "TU2", armor: points("secondaryturret") }] : []),
  ];
  const sinks = child(chosen, "heatsinks") ?? child(base, "heatsinks");
  const fluff = child(root, "fluff");
  const part = (...parts: string[]) => parts.map((name) => plainText(words(fluff, name))).filter((t) => t !== "").join(" ");
  const source = words(chosen, "source") || words(base, "source");
  const made = fromMordelVehicle(
    {
      status: "OK",
      unit: {
        unit_type_short: "cv",
        // An OmniVehicle's model number is part of the chassis's name: each configuration has a name of its own.
        name_parts: said(root, "omni") ? { name: [root.getAttribute("name") || "Unnamed", root.getAttribute("model") ?? ""].join(" ").trim(), model: chosen?.getAttribute("name") ?? "" } : { name: root.getAttribute("name") || "Unnamed", model: root.getAttribute("model") ?? "" },
        tech_base: /mixed/.test(techWords) ? "Mixed" : word(tech),
        year: year > 0 ? year : undefined,
        tons: numberOf(root.getAttribute("tons")),
        configuration: kind,
        turret_config: double ? "Dual" : /^single/i.test(turret) ? (vtol ? "Chin" : "Single") : "None",
        omni: said(root, "omni"),
        movement: { cruise: engineKind === "None" ? 0 : numberOf(motive?.getAttribute("cruise")) },
        engine: engineKind === "None" ? { type: "None" } : { type: engineKind, technology: word(techOf(engine) ?? "inner-sphere") },
        armor: { type: armorName, technology: word(techOf(armor) ?? tech) },
        heat_sinks: { count: numberOf(sinks?.getAttribute("number")) },
        locations,
        equipment,
        fluff: { overview: part("overview"), capabilities: part("capabilities", "battlehistory"), deployment: part("deployment"), variants: part("variants"), notables: [part("notables", "additional"), source ? `Source, as the file gives it: ${source}.` : ""].filter((t) => t !== "").join(" ") },
      },
    },
    catalog,
    editionId,
    now,
    newId,
  );
  if (!made.ok) return made;
  const { record } = made;
  record.notes["source"] = "Imported from a Solaris Armor Werks file (.saw).";
  const quirks = [...new Set(childrenOf(child(fluff, "quirks"), "quirk").flatMap((q) => quirksOf(words(q, "name"), tech === "clan")))];
  if (quirks.length > 0) record.quirks = quirks.map((id) => ({ id }));
  // An OmniVehicle's turret is built for a weight of its own.
  const limit = numberOf(base?.getAttribute("turretlimit"));
  if (said(root, "omni") && limit > 0 && record.turret) {
    record.turretTons = limit;
    if (armorLocations(record).includes("t2")) notes.push("The file gives one weight limit for the turrets; it is read as the first turret's.");
  }
  const told = made.notes.filter((note) => !NOT_OURS.test(note)).map((note) => note.replace(/^Mordel's/, "The file's").replace(/^Mordel /, "The file "));
  return { ok: true, record, notes: [...notes, ...told] };
}
