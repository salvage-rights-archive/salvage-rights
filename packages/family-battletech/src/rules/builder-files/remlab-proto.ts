// RemLab's ProtoMech export (.xml), the same XML as its 'Mechs' (./remlab.ts) with a ProtoMech's places. It goes on as the text of a MegaMek ProtoMech file (.blk) through that importer
// (../protomech/blk.ts), as ./hml.ts does. The program looks a ProtoMech's weapons up in its list for 'Mechs when it writes the file, so the ammunition, and a launcher with a number of
// tubes no 'Mech launcher has, are missing from it; and it adds the ten heat sinks of a 'Mech's engine, which a ProtoMech does not have.
// Worked out from the program's own export template and lists; no ProtoMech a player saved has turned up yet.
import type { Catalog } from "../catalog";
import { fromProtoBlk } from "../protomech/blk";
import type { ProtoImport } from "../protomech/blk";
import { remlabItem, remlabName, remlabWriteUp, remlabXml } from "./remlab";
import { child, childrenOf, numberOf, rowFinder, words } from "./skunkworks";

const PLACES: Record<string, string> = { MG: "Main Gun", LA: "Left Arm", RA: "Right Arm", T: "Torso" };
const ENGINE_SINKS = 10;

/** A RemLab ProtoMech as a record, unsaved, with notes for the player. Throws on a damaged file. */
export function fromRemlabProto(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): ProtoImport {
  const root = remlabXml(text, "protomech");
  const [chassis, power, armor] = ["chassis", "engine", "armor"].map((name) => child(root, name));
  const year = numberOf(words(chassis, "era"));
  const row = rowFinder(catalog, year);
  const lines = new Map<string, string[]>();
  for (const item of childrenOf(child(root, "armament"), "item")) {
    const place = PLACES[words(item, "loc")] ?? "Torso";
    for (const names of remlabItem(words(item, "type"), "clan")) {
      const launcher = names.map((name) => /^(Streak )?(SRM|LRM) (\d+)$/.exec(name)).find((found) => found);
      const line = launcher ? `CL${launcher[1] ? "Streak" : ""}${launcher[2] ?? ""}${launcher[3] ?? ""}` : `CL ${row(names, "clan")?.name ?? names[0] ?? ""}`;
      lines.set(place, [...(lines.get(place) ?? []), line]);
    }
  }
  const points = (name: string) => numberOf(words(armor, name));
  const gun = lines.has("Main Gun") || points("mg") > 0;
  const { chassis: name, model } = remlabName(words(chassis, "type"));
  const block = (tag: string, ...values: (string | number)[]) => `<${tag}>\n${values.map(String).join("\n")}\n</${tag}>\n`;
  const result = fromProtoBlk(
    [
      block("UnitType", "ProtoMek"),
      block("Name", name || "Unnamed"),
      block("Model", model),
      ...(year > 0 ? [block("year", year)] : []),
      block("type", "Clan Level 2"),
      block("motion_type", "Biped"),
      block("cruiseMP", numberOf(words(power, "cruise"))),
      block("jumpingMP", numberOf(words(child(root, "jumpjets"), "quantity"))),
      block("tonnage", numberOf(words(chassis, "tonnage"))),
      block("armor", ...["h", "t", "ra", "la", "l", ...(gun ? ["mg"] : [])].map(points)),
      ...[...lines].map(([place, items]) => block(`${place} Equipment`, ...items)),
    ].join("\n"),
    catalog,
    editionId,
    now,
    newId,
  );
  if (!result.ok) return result;
  const { record } = result;
  const notes = [
    "RemLab leaves a ProtoMech's ammunition out of its files, and any launcher of a size no 'Mech has, such as an LRM 3. Add them in the editor if the design had them.",
  ];
  const sinks = Math.max(0, numberOf(words(child(root, "heatsinks"), "quantity")) - ENGINE_SINKS);
  if (sinks !== record.heatSinks) notes.push(`The file gives ${String(sinks)} heat sinks; the energy weapons need ${String(record.heatSinks)}. The file's number is kept.`);
  record.heatSinks = sinks;
  const said = Object.values(remlabWriteUp(root)).filter((part) => part !== "").join("\n\n");
  record.notes = { source: "Imported from a RemLab file (.xml).", ...(said ? { overview: said } : {}) };
  return { ok: true, record, notes: ["We read this from a file of RemLab. The file does not name its designer.", ...notes, ...result.notes] };
}
