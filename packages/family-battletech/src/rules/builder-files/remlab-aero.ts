// RemLab's fighter export (.xml), for aerospace and conventional fighters and small craft: the same XML as its 'Mechs' (./remlab.ts) with a fighter's four places. It goes on as the text of
// a MegaMek unit file (.blk) through that importer (../aero-blk-read.ts), as ./hma.ts does, and what such a file cannot carry is then set from the export's own figures.
// Worked out from the program's own export template and lists; no fighter a player saved has turned up yet.
import { DEFAULT_AERO_EDITION } from "../../data/aero";
import type { AeroType } from "../../data/aero";
import type { AeroRecord } from "../aero";
import { fromAeroBlk } from "../aero-blk-read";
import type { AeroImport } from "../aero-blk-read";
import { equipmentBlocks, isFighter } from "../aero-blk-shared";
import type { Catalog } from "../catalog";
import { tidy } from "../walk";
import type { Tech } from "./mech";
import { remlabItem, remlabName, remlabWriteUp, remlabXml } from "./remlab";
import { child, childrenOf, numberOf, rowFinder, words } from "./skunkworks";

const CLASSES: Record<string, [type: AeroType, shape?: "aerodyne" | "spheroid"]> = {
  "Conventional Fighter": ["conventional-fighter"],
  "Aerodyne Small Craft": ["small-craft", "aerodyne"],
  "Spheroid Small Craft": ["small-craft", "spheroid"],
};
const UNIT_WORDS: Partial<Record<AeroType, string>> = { "conventional-fighter": "ConvFighter", "aerospace-fighter": "AeroSpaceFighter", "small-craft": "SmallCraft" };
/** MegaMek's codes of its engines and armors. It writes a turbine as an ICE. */
const ENGINES: Record<string, number> = { Fusion: 0, ICE: 1, "Fusion XL": 2, "Fusion XXL": 3, Light: 4, Compact: 5, "Fuel Cell": 6, Fission: 7 };
const ARMORS: Record<string, number> = { Standard: 0, Reactive: 2, "Laser-Reflective": 3, "Ferro-Aluminum": 19, "Heavy Ferro-Aluminum": 20, "Light Ferro-Aluminum": 21 };
/** What it weighs of a small craft that our sheet has no line for: tons for each of the crew and gunners, each passenger, the lifeboat, and the food and water. */
const TONS = { crew: 2, passenger: 5, lifeboat: 7, food: 1 };

const plural = (n: number, one: string, more = `${one}s`): string => `${String(n)} ${n === 1 ? one : more}`;
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

/** A RemLab fighter or small craft as a record, unsaved, with notes for the player. Throws on a damaged file. */
export function fromRemlabAero(text: string, catalog: Catalog, now: string, newId: () => string): AeroImport {
  const root = remlabXml(text, "fighter");
  const [chassis, power, heat, inside, armor] = ["chassis", "engine", "heatsinks", "internal", "armor"].map((name) => child(root, name));
  const tech: Tech = words(chassis, "technology") === "Clan" ? "clan" : "inner-sphere";
  const [type, shape] = CLASSES[words(chassis, "class")] ?? ["aerospace-fighter"];
  const fighter = isFighter(type);
  const year = numberOf(words(chassis, "era"));
  const notes: string[] = [];

  const places: Record<string, string> = { Nose: "Nose", Left: fighter ? "Left Wing" : "Left Side", Right: fighter ? "Right Wing" : "Right Side", Aft: "Aft" };
  const inner = fighter ? "Fuselage" : "Hull";
  const blocks = new Map<string, string[]>(equipmentBlocks(type, shape === "spheroid").map((block) => [block.tag, []]));
  const row = rowFinder(catalog, year);
  const put = (names: string[], place = inner) => {
    const found = row(names, tech);
    // On a small craft each weapon stands alone, as the export names no bays.
    const mark = !fighter && found?.kind === "weapon" ? "(B) " : "";
    blocks.get(`${place} Equipment`)?.push(`${mark}${found ? `${found.techBase === "clan" ? "CL" : "IS"} ${found.name}` : oneLine(names[0] ?? "").replaceAll(":", " ")}`);
  };
  const items = childrenOf(child(root, "armament"), "item").map((item) => ({ name: words(item, "type"), at: words(item, "loc") }));
  for (const item of items) for (const names of remlabItem(item.name, tech)) put(names, places[item.at]);
  // It weighs a targeting computer but does not list it among the items.
  const aim = words(inside, "targerting").replace("Anit-", "Anti-");
  if (aim === "Targeting Computer") {
    if (!items.some((item) => item.name === aim)) put([aim]);
  } else if (!/^(?:|Standard|\{.*)$/.test(aim)) notes.push(`The design has a ${aim} targeting system, which we do not read. Add it in the editor.`);

  const engine = words(power, "type");
  const armorName = words(armor, "type");
  if (ARMORS[armorName] === undefined) notes.push(`We do not know the file's armor (${armorName || "no name"}), so it is read as standard.`);
  const sinks = words(heat, "type");
  if (sinks === "Compact" || sinks === "Laser") notes.push(`The file gives it ${sinks.toLowerCase()} heat sinks, which our aerospace rules do not have. They are read as ${sinks === "Laser" ? "double" : "single"} ones.`);
  const points = (name: string) => numberOf(words(armor, name));
  const { chassis: name, model } = remlabName(words(chassis, "type"));
  const tag = (label: string, ...lines: (string | number)[]) => [`<${label}>`, ...lines.map(String), `</${label}>`, ""];
  const result = fromAeroBlk(
    [
      ...tag("UnitType", UNIT_WORDS[type] ?? "AeroSpaceFighter"),
      ...tag("Name", name || "Unnamed"),
      ...tag("Model", model),
      ...(year > 0 ? tag("year", year) : []),
      ...tag("type", tech === "clan" ? "Clan Level 2" : "IS Level 2"),
      ...tag("tonnage", numberOf(words(chassis, "tonnage"))),
      ...(shape ? tag("motion_type", shape) : []),
      ...tag("SafeThrust", numberOf(words(power, "thrust"))),
      ...tag("engine_type", ENGINES[engine] ?? 0),
      ...(fighter ? [] : tag("structural_integrity", numberOf(words(inside, "si")))),
      ...tag("armor_type", ARMORS[armorName] ?? 0),
      ...tag("armor_tech_level", tech === "clan" ? 2 : 1),
      ...tag("armor", points("no"), points("rw"), points("lw"), points("af")),
      // The export forgets the ten sinks that come with a compact engine.
      ...tag("heatsinks", numberOf(words(heat, "quantity")) + (engine === "Compact" ? 10 : 0)),
      ...tag("sink_type", sinks === "Double" || sinks === "Laser" ? 1 : 0),
      ...[...blocks].flatMap(([label, lines]) => tag(label, ...lines)),
    ].join("\n"),
    catalog,
    DEFAULT_AERO_EDITION,
    now,
    newId,
  );
  if (!result.ok) return result;
  const { record } = result;
  record.fuelTons = numberOf(words(power, "fuel"));
  // MegaMek's codes were only the way here.
  const kept = record.megamek?.heatSinks;
  delete record.megamek;
  if (kept !== undefined) record.megamek = { heatSinks: kept };

  const vstol = words(power, "advanced") === "VSTOL Capable";
  if (vstol && type === "conventional-fighter") record.vstol = true;
  else if (vstol && fighter) notes.push("The file marks the craft as able to take off and land vertically. Our rules for this kind of craft have no such equipment, so its weight is not counted.");
  const cargo = numberOf(words(inside, "cargo"));
  if (fighter) {
    if (cargo > 0) notes.push(`The file also gives it ${plural(cargo, "ton")} of cargo, which is left out: a fighter's sheet has no line for it.`);
  } else aboard(record, inside, cargo, vstol, notes);

  const bombs = [...(child(root, "hardpoints")?.children ?? [])].filter((point) => !/^(?:\{.*)?$/.test((point.textContent ?? "").trim()));
  if (bombs.length > 0) notes.push("The file also lists bomb loads. Bombs are loaded for a battle, not built in, so they are not on the sheet.");
  const said = Object.values(remlabWriteUp(root)).filter((part) => part !== "").join("\n\n");
  record.notes = { source: "Imported from a RemLab file (.xml).", ...(said ? { overview: said } : {}) };
  return { ...result, notes: ["We read this from a file of RemLab. The file does not name its designer.", ...notes, ...result.notes] };
}

/** A small craft's people and stores. What has a weight and no line on our sheet travels as cargo in a last bay without doors, so the craft still adds up. */
function aboard(record: AeroRecord, inside: Element | undefined, cargo: number, vstol: boolean, notes: string[]): void {
  const crew = numberOf(words(inside, "crew")) + numberOf(words(inside, "gunners"));
  const passengers = numberOf(words(inside, "passengers"));
  const boat = words(inside, "lifeboat") === "Lifeboat";
  const stowed: [label: string, tons: number][] = [
    ...(crew > 0 ? [[`places for a crew of ${String(crew)}`, crew * TONS.crew] as [string, number]] : []),
    ...(passengers > 0 ? [[`quarters for ${plural(passengers, "passenger")}`, passengers * TONS.passenger] as [string, number]] : []),
    ["food and water", TONS.food],
    ...(vstol ? [["vertical takeoff equipment", tidy(Math.round(record.tons / 10) / 2)] as [string, number]] : []),
  ];
  if (crew > 0) record.crew = crew;
  if (boat) {
    const side = record.techBase === "clan" ? "clan" : "is";
    record.mounts.push({ id: `${record.id}-lifeboat`, equipmentId: `lifeboat-aerospace-${side}`, name: "Lifeboat (Aerospace)", arc: "FU" });
  }
  record.bays = [...(cargo > 0 ? [{ kind: "cargo", capacity: cargo, doors: 1 }] : []), { kind: "cargo", capacity: tidy(stowed.reduce((sum, [, tons]) => sum + tons, 0)), doors: 0 }];
  if (cargo > 0) notes.push("The file does not say how many doors its cargo bay has; it is read with one.");
  notes.push(`The last cargo bay stands for what our sheet has no line for: ${stowed.map(([label, tons]) => `${label}, ${plural(tons, "ton")}`).join("; ")}.`);
}
