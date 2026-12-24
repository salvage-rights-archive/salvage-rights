// RemLab's 'Mech export (.xml): the web designer of remlab.sourceforge.net, version 3. It names every item and the location it is in, but no slot, so the items are packed here
// in the file's order, and the parts it only names (endo steel, ferro-fibrous armor, Triple-Strength Myomer) go in the slots that stay free.
// Worked out from the export template and the item names of the program, whose own site no longer makes the file: no design a player saved has turned up yet.
import type { Catalog } from "../catalog";
import { emptySlots, fixed, tell } from "./mech";
import { LIMBS_AND_SIDES, packer } from "./pack";
import type { BuilderMech, Tech } from "./mech";
import { child, childrenOf, numberOf, ours, parseXml, rowFinder, slotCounter, words } from "./skunkworks";

const FILE = /^\s*(?:<\?xml[^>]*>\s*)?<(mech|vehicle|fighter|protomech|structure)>\s*<generator>\s*<program>\s*REMLAB/i;
/** What a RemLab file holds, by its first words; undefined for any other file. */
export const remlabKind = (head: string): string | undefined => FILE.exec(head)?.[1]?.toLowerCase();

const SIZED: [RegExp, string][] = [
  [/^ER Laser \((\w+)\)$/, "ER $1 Laser"],
  [/^(X-)?Pulse Laser \((\w+)\)$/, "$2 $1Pulse Laser"],
  [/^ER Pulse Laser \((\w+)\)$/, "ER Pulse Laser, $1"],
  [/^Heavy Laser \((\w+)\)$/, "Heavy $1 Laser"],
  [/^Flamer \(Vehicle\)$/, "Vehicle Flamer"],
  [/^Multi-Missile Launcher (\d)$/, "MML $1"],
  [/^ELRM (\d+)$/, "Extended LRM $1"],
  [/^Anti-Personn?el Gauss Rifle$/, "AP Gauss Rifle"],
  [/Personel/, "Personnel"],
  [/^Watchdog System$/, "Watchdog CEWS"],
  [/^Arrow IV System$/, "Arrow IV"],
  [/^Artemis IV FCS$/, "Artemis IV"],
  [/^C3 Computer$/, "C3 Master"],
  [/^C3i Slave$/, "C3i Computer"],
];
/** The short names it gives ammunition, "Ammo (uAC/5) 20". */
const LOADS: [RegExp, string][] = [
  [/^MG$/, "Machine Gun"],
  [/^HMG$/, "Heavy Machine Gun"],
  [/^LMG$/, "Light Machine Gun"],
  [/^AMS$/, "Anti-Missile System"],
  [/^Flamer$/, "Vehicle Flamer"],
  [/^H-Flamer$/, "Heavy Flamer"],
  [/^Nail Gun$/, "Nail/Rivet Gun"],
  [/^uAC\//, "Ultra AC/"],
  [/^rAC\//, "Rotary AC/"],
  [/^LAC\//, "Light AC/"],
  [/^LB (\d+)-X$/, "LB $1-X AC"],
  [/^Gauss$/, "Gauss Rifle"],
  [/^L-Gauss$/, "Light Gauss Rifle"],
  [/^H-Gauss$/, "Heavy Gauss Rifle"],
  [/^AP Gauss$/, "AP Gauss Rifle"],
  [/^HA Gauss (\d+)$/, "Hyper-Assault Gauss $1"],
  [/^SSRM (\d+)$/, "Streak SRM $1"],
  [/^SLRM (\d+)$/, "Streak LRM $1"],
  [/^ELRM (\d+)$/, "Extended LRM $1"],
  [/^T-Bolt (\d+)$/, "Thunderbolt $1"],
  [/-C$/, " Cannon"],
];
const swap = (name: string, table: [RegExp, string][]): string => table.reduce((text, [from, to]) => text.replace(from, to), name);

/** One of its items as ours: the names to try, for each item it stands for. */
export function remlabItem(name: string, tech: Tech): string[][] {
  const load = /^Ammo \((.+)\) (\d+)$/.exec(name);
  if (load) {
    const weapon = load[1] === "Plasma" ? (tech === "clan" ? "Plasma Cannon" : "Plasma Rifle") : ours(swap(load[1] ?? "", LOADS));
    // A hundred rounds are half a ton of a machine gun's or a light one's, and a whole ton of a heavy one's.
    const half = load[2] === "100" && /^L?MG$/.test(load[1] ?? "");
    return [[...(half ? [`${weapon} Ammo (Half Ton)`] : []), `${weapon} Ammo`]];
  }
  const charged = /^(.+) \[Capacitor\]$/.exec(name);
  if (charged) return [...remlabItem(charged[1] ?? "", tech), ["PPC Capacitor"]];
  return [[ours(swap(name, SIZED)), name]];
}

const ENGINES: Record<string, string> = { "Fusion XL": "XL", "Fusion XXL": "XXL", Light: "Light", Compact: "Compact", ICE: "ICE", "Fuel Cell": "Fuel Cell", Fission: "Fission" };
const GYROS: Record<string, string> = { Compact: "Compact", "Heavy-duty": "Heavy Duty", "Extra-Light": "XL" };
/** Its armors, with the slots each takes: the Inner Sphere's, then the Clans'. */
export const REMLAB_ARMORS: Record<string, [name: string, innerSphere: number, clan: number]> = {
  "Ferro-Fiberous": ["Ferro-Fibrous", 14, 7],
  Hardened: ["Hardened", 0, 0],
  "Laser-Reflective": ["Reflective", 10, 5],
  Reactive: ["Reactive", 14, 7],
  "Light Ferro-Fibrous": ["Light Ferro-Fibrous", 7, 7],
  "Heavy Ferro-Fibrous": ["Heavy Ferro-Fibrous", 21, 21],
  Stealth: ["Stealth", 12, 12],
};
/** Its one name for a design, "Test Walker TW-1" or "TW-1 Test Walker", as chassis and model. */
export function remlabName(text: string): { chassis: string; model: string } {
  const name = text.replace(/\s+/g, " ").trim();
  if (name === "" || name === "Untitled") return { chassis: "", model: "" };
  const code = String.raw`[A-Z0-9]{1,5}-\S*[A-Z0-9]\S*`;
  const last = new RegExp(`^(.+) (${code})$`).exec(name);
  if (last && /\d/.test(last[2] ?? "")) return { chassis: last[1] ?? name, model: last[2] ?? "" };
  const first = new RegExp(`^(${code}) (.+)$`).exec(name);
  return first && /\d/.test(first[1] ?? "") ? { chassis: first[2] ?? name, model: first[1] ?? "" } : { chassis: name, model: "" };
}

/** The file's own element. The page's own words for signs, which XML does not know, and its line breaks inside the write-up are put right first. */
export const remlabXml = (text: string, tag: string): Element => parseXml(text.replace(/&sup3;/g, "3").replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+);)/g, "&amp;").replace(/<br\s*\/?>/gi, " "), tag);

/** The parts of the write-up that say something. */
export function remlabWriteUp(root: Element): { overview: string; capabilities: string; deployment: string; variants: string; notables: string } {
  const history = child(root, "history");
  const said = (...names: string[]) =>
    names
      .map((name) => words(history, name).replace(/\s+/g, " "))
      .filter((part) => part !== "" && !/^(?:none|-)$/i.test(part))
      .join(" ");
  return { overview: said("overview"), capabilities: said("capabilities"), deployment: said("deployment"), variants: said("varients"), notables: said("battle", "warriors") };
}

export function readRemlab(text: string, catalog: Catalog): BuilderMech {
  const root = remlabXml(text, "mech");
  const [chassis, limbs, power, heat, inside, armor] = ["chassis", "limbs", "engine", "heatsinks", "internal", "armor"].map((name) => child(root, name));
  const tons = numberOf(words(chassis, "tonnage"));
  const walk = numberOf(words(power, "walking"));
  const unitTech: Tech = words(chassis, "technology") === "Clan" ? "clan" : "inner-sphere";
  const kind = words(chassis, "class");
  const omni = kind === "OmniMech";
  const quad = words(limbs, "legs") === "4";
  const engine = ENGINES[words(power, "type")] ?? "Fusion";
  const gyro = GYROS[words(inside, "gyro")];
  const cockpit = words(inside, "cockpit");
  const [armorName, ...armorSlots] = REMLAB_ARMORS[words(armor, "type")] ?? ["Standard", 0, 0];
  const structure = words(inside, "is") || "Standard";
  const points = (name: string) => numberOf(words(armor, name));
  const items = childrenOf(child(root, "armament"), "item").map((item) => ({ name: words(item, "type"), at: words(item, "loc") }));
  const sink = /^(?:(Double|Compact|Laser) )?Heat Sink$/;
  const sinkKind = (items.map((item) => sink.exec(item.name)?.[1]).find((found) => found) ?? words(heat, "type")) || "Single";
  const { overview, ...fluff } = remlabWriteUp(root);
  const year = /^\s*(\d{4})\s*$/.exec(words(chassis, "era"))?.[1];

  const mech: BuilderMech = {
    tool: "RemLab",
    ...remlabName(words(chassis, "type")),
    tons,
    walk,
    jump: numberOf(words(child(root, "jumpjets"), "quantity")),
    ...(year ? { year: Number(year) } : {}),
    tech: unitTech,
    quad,
    ...(kind === "Land-Air Mech" ? { body: "LAM" as const, lam: "Standard" as const } : {}),
    omni,
    engine,
    ...(gyro ? { gyro } : {}),
    structure,
    armor: armorName,
    ...(words(power, "advanced") === "Triple Strength" ? { myomer: "Triple-Strength" } : {}),
    ...(cockpit === "Small Cockpit" ? { cockpit: "Small" } : cockpit === "Torso Mounted" ? { cockpit: "Torso-Mounted" } : cockpit === "Command Console" ? { cockpit } : {}),
    // The export forgets the ten sinks that come with a compact engine.
    heatSinks: numberOf(words(heat, "quantity")) + (engine === "Compact" ? 10 : 0),
    sinkKind: sinkKind as BuilderMech["sinkKind"],
    points: { HD: points("hd"), CT: points("ct"), LT: points("lt"), RT: points("rt"), LA: points("la"), RA: points("ra"), LL: points("ll"), RL: points("rl") },
    rear: { LT: points("ltr"), RT: points("rtr"), CT: points("ctr") },
    slots: emptySlots(),
    overview,
    fluff,
    notes: [],
  };
  const { put, place, spread } = packer(mech, "file");
  const row = rowFinder(catalog, mech.year ?? 0);
  const counter = slotCounter(catalog, { tech: unitTech, tons, quad, engine, rating: tons * walk });
  const wanted: { names: string[]; at: string }[] = items.filter((item) => !sink.test(item.name)).flatMap((item) => remlabItem(item.name, unitTech).map((names) => ({ names, at: item.at })));
  if (!quad)
    for (const [loc, name] of [["LA", "leftarm"], ["RA", "rightarm"]] as const) {
      const arm = words(limbs, name);
      const parts = ["Shoulder", "Upper Arm Actuator", ...(arm === "No Lower Arm" ? [] : ["Lower Arm Actuator"]), ...(/^(?:No Lower Arm|No Hand|Claw)$/.test(arm) ? [] : ["Hand Actuator"])];
      for (const part of parts) put(loc, fixed(part));
      if (/^(?:Hatchet|Sword|Mace|Claw|Retractable Blade)$/.test(arm)) wanted.unshift({ names: [arm], at: loc });
    }
  const found = wanted.map((item) => ({ ...item, row: row(item.names, unitTech) }));
  for (const item of found) if (item.row) counter.arm(item.row, unitTech);

  for (const { names, at, row: ourRow } of found) {
    const name = ourRow?.name ?? names[0] ?? "";
    const tech = ourRow?.techBase === "clan" || ourRow?.techBase === "inner-sphere" ? ourRow.techBase : unitTech;
    const pod = omni && !/^(?:(?:Improved )?Jump Jet|MASC|Supercharger)$/.test(name);
    place(name, at, { kind: "item", name, tech, ...(pod ? { pod } : {}) }, ourRow ? counter.slotsOf(ourRow, tech) : 1);
  }
  const sinkSlots = mech.sinkKind === "Double" ? (unitTech === "clan" ? 2 : 3) : mech.sinkKind === "Laser" ? 2 : 1;
  for (const item of items) if (sink.test(item.name)) place("heat sink", item.at, { kind: "sink", tech: unitTech }, sinkSlots);

  // What the file names without a place.
  const of = unitTech === "clan" ? 1 : 0;
  if (armorName === "Stealth") spread("Stealth armor", { kind: "armor" }, armorSlots[of] ?? 0, LIMBS_AND_SIDES, 2);
  if (words(inside, "targerting") === "Null-Signature") spread("Null-Signature System", { kind: "item", name: "Null-Signature System", tech: "inner-sphere" }, 7, [...LIMBS_AND_SIDES, "CT"], 1);
  if (mech.myomer) spread("Triple-Strength Myomer", { kind: "item", name: "Triple-Strength Myomer", tech: unitTech }, 6);
  if (structure === "Endo Steel") spread("endo steel", { kind: "structure" }, unitTech === "clan" ? 7 : 14);
  if (armorName !== "Stealth" && (armorSlots[of] ?? 0) > 0) spread(`${armorName} armor`, { kind: "armor" }, armorSlots[of] ?? 0);

  tell(mech, "The file gives each item its location but not its slot, so the slots are our choice; move them as you like in the editor.");
  if (tons * walk > 400) tell(mech, "RemLab wrote every engine with a rating over 400 as plain fusion. If this one was an XL or XXL, choose it in the editor.");
  if (cockpit === "Enhanced Imaging") tell(mech, "The design has an Enhanced Imaging cockpit. It is read as a standard one; add the EI Interface in the editor.");
  if (kind === "IndustrialMech") tell(mech, "The file calls the design an IndustrialMech but does not name an industrial structure or cockpit. Set them in the editor if it had them.");
  const aim = words(inside, "targerting");
  if (!/^(?:|Standard|Targeting Computer|Null-Signature)$/.test(aim)) tell(mech, `The design has a ${aim.replace("Anit-", "Anti-")} targeting system, which we do not read. Add it in the editor.`);
  if (omni) tell(mech, "The file does not say what is in a pod. Its weapons, ammunition and equipment are read as pods, its jump jets and heat sinks as part of the base; change what differs in the editor.");
  if (mech.lam) tell(mech, "The file does not name the slots of a Land-Air 'Mech's landing gear and avionics, which today's rules ask for.");
  return mech;
}
