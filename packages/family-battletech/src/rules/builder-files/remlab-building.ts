// RemLab's building export (.xml), the same XML as its 'Mechs (./remlab.ts) with a building's hexes and levels. The program builds by Maximum Tech, whose sizes and armor are those of
// the current rules and not of the three older books we keep (../building/legacy.ts), so a building comes in under the current ones.
// Worked out from the program's own export template and lists; no building a player saved has turned up yet.
import { buildingClassOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { DEFAULT_EDITION } from "../../data/editions";
import type { BuildingImport } from "../building/blk";
import type { BuildingFacing, BuildingMount } from "../building/building";
import { isLegacyBuildingEdition } from "../building/legacy";
import { newBuilding, shapeFor, typesOfClass } from "../building/make";
import type { Catalog } from "../catalog";
import type { Tech } from "./mech";
import { remlabItem, remlabName, remlabWriteUp, remlabXml } from "./remlab";
import { child, childrenOf, numberOf, rowFinder, words } from "./skunkworks";

const CLASSES: Record<string, BuildingClassId> = { Building: "standard", Hangar: "hangar", Bridge: "bridge", Wall: "wall" };
/** Its three arcs as hexsides, a third of the way around from each other. */
const ARCS: Record<string, BuildingFacing> = { North: "F", East: "RR", West: "RL" };
/** The form offers no more than these; a file beyond them is damaged. */
const MOST = { cf: 999, size: 15, sinks: 999 };

const plural = (n: number, one: string): string => `${String(n)} ${n === 1 ? one : `${one}s`}`;

/** The type whose CF band holds the CF; the nearest one, and false, where the class has none that does. */
function typeOf(classification: BuildingClassId, cf: number): [type: BuildingTypeId | null, fits: boolean] {
  const bands = typesOfClass(classification).map((type) => [type, buildingClassOf(classification)?.types[type]?.cf ?? [0, 0]] as const);
  const found = bands.find(([, [low, high]]) => cf >= low && cf <= high);
  if (found) return [found[0], true];
  return [(cf < (bands[0]?.[1][0] ?? 0) ? bands[0] : bands.at(-1))?.[0] ?? null, false];
}

/** A RemLab building as a record, unsaved, with notes for the player. Throws on a damaged file. */
export function fromRemlabBuilding(text: string, catalog: Catalog, editionId: string, newId: () => string): BuildingImport {
  const root = remlabXml(text, "structure");
  const [chassis, features] = ["structure", "features"].map((name) => child(root, name));
  const tech: Tech = words(chassis, "technology") === "Clan" ? "clan" : "inner-sphere";
  const year = numberOf(words(chassis, "era"));
  const cf = numberOf(words(chassis, "cf"));
  const levels = numberOf(words(features, "levels"));
  const hexes = numberOf(words(features, "hexes"));
  const sinks = numberOf(words(child(root, "heatsinks"), "quantity"));
  const whole = (n: number, most: number, least = 1) => Number.isInteger(n) && n >= least && n <= most;
  if (!whole(cf, MOST.cf) || !whole(levels, MOST.size) || !whole(hexes, MOST.size) || !whole(sinks, MOST.sinks, 0)) throw new Error("not a building RemLab can make");

  // Its one class for whatever carries guns is the fortress; the smallest are what our rules call a gun emplacement.
  const kind = words(chassis, "class");
  const classification = CLASSES[kind] ?? (hexes === 1 && levels === 1 ? "gun-emplacement" : "fortress");
  const [type, fits] = typeOf(classification, cf);
  const notes: string[] = [];
  const { chassis: name, model } = remlabName(words(chassis, "type"));
  const legacy = isLegacyBuildingEdition(editionId);
  const record = newBuilding({ id: newId(), editionId: legacy ? DEFAULT_EDITION : editionId, chassis: name || "Unnamed", model, techBase: tech, classification, type, year: year > 0 ? year : null });
  const structure = record.structure;
  if (structure === undefined) throw new Error("no structure");
  // The file's own size, whatever our table says of it; the rules check speaks of the difference.
  Object.assign(structure, { cf, levels, armor: numberOf(words(child(root, "armor"), "sa")), hexes: shapeFor(classification, hexes) });
  if (legacy) notes.push("RemLab builds by the later Maximum Tech rules, so this building is imported under the current rules and not under the older book you chose.");
  if (!fits) notes.push(`Our rules have no ${buildingClassOf(classification)?.label.toLowerCase() ?? "building"} with a CF of ${String(cf)}. The file's CF is kept, and the rules check will say so.`);

  const ground = structure.hexes[0] ?? "";
  const add = (mount: Partial<BuildingMount> & { name: string }) => record.mounts.push({ id: newId(), equipmentId: null, location: ground, level: 0, ...mount });
  const row = rowFinder(catalog, year);
  const unknown = new Set<string>();
  let fixed = false;
  for (const item of childrenOf(child(root, "armament"), "item")) {
    const at = words(item, "loc");
    for (const names of remlabItem(words(item, "type"), tech)) {
      const found = row(names, tech);
      if (!found) unknown.add(names[0] ?? "");
      const placed = found?.kind === "ammunition" ? {} : at === "Turret" ? { turret: true } : ARCS[at] ? { facing: ARCS[at] } : {};
      fixed ||= "facing" in placed;
      add({ equipmentId: found?.id ?? null, name: found?.name ?? names[0] ?? "", ...placed });
    }
  }
  const sink = catalog.match("Heat Sink", tech);
  if (sink) for (let i = 0; i < sinks; i += 1) add({ equipmentId: sink.id, name: sink.name });
  if (unknown.size > 0) notes.push(`Not in our equipment table: ${[...unknown].join(", ")}.`);
  if (record.mounts.length > 0 && hexes * levels > 1) notes.push("The file does not say which hex or level an item is in, so all of them are on the ground floor of the first hex. Move them in the editor.");
  if (fixed) notes.push("The file's north, east and west arcs are read as front, rear right and rear left.");
  if (record.mounts.length > 0) notes.push("The file does not name the building's power generator. Add one in the editor if its weapons need power.");

  const doors = /^(\d+) doors? (\d+) levels? high/.exec(words(features, "doors"));
  if (doors) {
    const height = Math.min(levels, Number(doors[2]));
    structure.doors = Array.from({ length: Math.min(6, Number(doors[1])) }, (_, side) => ({ id: newId(), hex: ground, side, height }));
    notes.push("The file does not say where the doors are, so they are on the first hex. Move them in the editor.");
  }
  const basement = /^(\d+) levels? deep/.exec(words(features, "basement"));
  if (basement) notes.push(`The file gives it a basement of ${plural(Number(basement[1]), "level")}, which is left out: our current rules build one as a building of its own, underground.`);

  const said = Object.values(remlabWriteUp(root)).filter((part) => part !== "");
  if (said.length > 0) record.fluff = [{ tag: "overview", lines: [said.join(" ")] }];
  record.notes = { source: "Imported from a RemLab file (.xml)." };
  return { ok: true, record, notes: ["We read this from a file of RemLab. The file does not name its designer.", ...notes] };
}
