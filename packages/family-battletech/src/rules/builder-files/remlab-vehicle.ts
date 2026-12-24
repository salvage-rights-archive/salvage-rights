// RemLab's combat vehicle export (.xml), the sister of its 'Mech export (./remlab.ts): the same XML, with the vehicle's facings in place of the 'Mech's locations. It goes to the reader
// of Mordel's vehicle answers (../vehicle/mordel.ts), as the .saw and .hmv readers' do, so the equipment, notes and rules level come out the same.
// Worked out from the program's own export template and lists; no vehicle a player saved has turned up yet.
import type { Catalog, EquipmentRow } from "../catalog";
import { fromMordelVehicle } from "../vehicle/mordel";
import type { VehicleMordelImport } from "../vehicle/mordel";
import type { Tech } from "./mech";
import { REMLAB_ARMORS, remlabItem, remlabName, remlabWriteUp, remlabXml } from "./remlab";
import { child, childrenOf, numberOf, rowFinder, words } from "./skunkworks";

const PLACES: Record<string, string> = { Front: "FR", Left: "LS", Right: "RS", Rear: "RR", Turret: "TU", Body: "BD" };
const ENGINES: Record<string, string> = { "Fusion XL": "XL", "Fusion XXL": "XXL", Light: "Light", Compact: "Compact", ICE: "Internal Combustion", "Fuel Cell": "Fuel Cell", Fission: "Fission" };
const MOTIVES: Record<string, string> = { "Displacement Hull": "Naval Displacement" };
/** The gear it names outside its list of items: our names to try, and the tons of an item sold by weight or how many of it there are. */
const SPECIAL: [RegExp, { names: string[]; tons?: number; count?: number }[]][] = [
  [/^Bulldozer/, [{ names: ["Bulldozer"] }]],
  [/^Minesweeper/, [{ names: ["Minesweeper"] }]],
  [/^Recon Camera/, [{ names: ["Recon Camera"] }]],
  [/^Bridge Layer \[7 CF\]/, [{ names: ["Bridgelayer (Light)"] }]],
  [/^Bridge Layer \[20 CF\]/, [{ names: ["Bridgelayer (Medium)"] }]],
  [/^Bridge Layer \[45 CF\]/, [{ names: ["Bridgelayer (Heavy)"] }]],
  [/^Mast-Mount/, [{ names: ["VTOL Mast Mount"] }]],
  [/^Jet Booster/, [{ names: ["VTOL Jet Booster"] }]],
  [/^MASH Unit \(small\)/, [{ names: ["MASH (Core Unit)"] }]],
  // The larger unit is the core's 3.5 tons and three theaters of a ton.
  [/^MASH Unit \(large\)/, [{ names: ["MASH (Core Unit)"] }, { names: ["MASH (Added Theater)"], count: 3 }]],
  [/^Coolant System/, [{ names: ["Coolant System"] }]],
  [/^Mobile HQ \(small\)/, [{ names: ["Mobile HQ"], tons: 3 }]],
  [/^Mobile HQ \(large\)/, [{ names: ["Mobile HQ"], tons: 7 }]],
];

/** Said in this reader's own words, or true of a Mordel answer only. */
const NOT_OURS = /^Mordel lists ammunition as bins/;

/** A RemLab vehicle as a record, unsaved, with notes for the player. Throws on a damaged file. */
export function fromRemlabVehicle(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): VehicleMordelImport {
  const root = remlabXml(text, "vehicle");
  const [chassis, power, inside, special, armor] = ["chassis", "engine", "internal", "special", "armor"].map((name) => child(root, name));
  const tech: Tech = words(chassis, "technology") === "Clan" ? "clan" : "inner-sphere";
  const word = (t: Tech) => (t === "clan" ? "Clan" : "Inner Sphere");
  const year = numberOf(words(chassis, "era"));
  const motive = words(chassis, "class");
  const vtol = motive === "VTOL";
  const engine = words(power, "type");
  const row = rowFinder(catalog, year);
  const notes: string[] = [];

  const equipment: Record<string, unknown>[] = [];
  const add = (names: string[], location = "BD", tons?: number): EquipmentRow | undefined => {
    const found = row(names, tech);
    const from = found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : tech;
    const sized = tons !== undefined && found?.amount ? { stacks: { count: tons / found.amount.step } } : {};
    equipment.push({ name: found?.name ?? names[0] ?? "", location, technology: word(from), ...(found ? { row_id: found.id } : {}), ...sized });
    return found;
  };
  const items = childrenOf(child(root, "armament"), "item").map((item) => ({ name: words(item, "type"), at: words(item, "loc") }));
  for (const item of items) for (const names of remlabItem(item.name, tech)) add(names, PLACES[item.at] ?? "BD");
  for (const place of ["front", "top", "rear", "sides"]) {
    const name = words(special, place);
    // A template's own mark, where the program had nothing to say.
    if (name === "" || name === "None" || name.startsWith("{")) continue;
    const parts = SPECIAL.find(([is]) => is.test(name))?.[1];
    // An item outside the lists of the player's edition stays by its name, and the importer says so.
    if (!parts) notes.push(`The file gives the vehicle "${name}", which we do not have. Its weight is not counted.`);
    for (const part of parts ?? []) for (let i = 0; i < (part.count ?? 1); i += 1) add(part.names, "BD", part.tons);
  }
  const cargo = numberOf(words(inside, "cargo"));
  if (cargo > 0) add(["Cargo, Standard"], "BD", cargo);
  // It weighs a targeting computer but does not list it among the items.
  const aim = words(inside, "targerting").replace("Anit-", "Anti-");
  if (aim === "Targeting Computer") {
    if (!items.some((item) => item.name === aim)) add([aim]);
  } else if (!/^(?:|Standard|\{.*)$/.test(aim)) notes.push(`The design has a ${aim} targeting system, which we do not read. Add it in the editor.`);

  const points = (name: string) => numberOf(words(armor, name));
  const turret = !vtol && (points("tu") > 0 || items.some((item) => item.at === "Turret"));
  if ((turret || vtol) && points("tu") === 0) notes.push(`RemLab leaves the armor of a ${vtol ? "rotor" : "turret"} out of its files, so it is 0 here. Set it in the editor.`);
  const armorName = words(armor, "type");
  const writeUp = remlabWriteUp(root);
  const { chassis: name, model } = remlabName(words(chassis, "type"));
  const made = fromMordelVehicle(
    {
      status: "OK",
      unit: {
        unit_type_short: "cv",
        name_parts: { name: name || "Unnamed", model },
        tech_base: word(tech),
        year: year > 0 ? year : undefined,
        tons: numberOf(words(chassis, "tonnage")),
        configuration: MOTIVES[motive] ?? motive,
        turret_config: turret ? "Single" : "None",
        movement: { cruise: numberOf(words(power, "cruise")) },
        engine: { type: ENGINES[engine] ?? "Fusion", technology: word(tech) },
        armor: { type: REMLAB_ARMORS[armorName]?.[0] ?? "Standard", technology: word(tech) },
        // The export forgets the ten sinks that come with a compact engine.
        heat_sinks: { count: numberOf(words(child(root, "heatsinks"), "quantity")) + (engine === "Compact" ? 10 : 0) },
        locations: [
          { code: "FR", armor: points("fr") },
          { code: "LS", armor: points("ls") },
          { code: "RS", armor: points("rs") },
          { code: "RR", armor: points("rr") },
          ...(vtol ? [{ code: "RO", armor: points("tu") }] : []),
          ...(turret ? [{ code: "TU", armor: points("tu") }] : []),
        ],
        equipment,
        fluff: writeUp,
      },
    },
    catalog,
    editionId,
    now,
    newId,
  );
  if (!made.ok) return made;
  made.record.notes["source"] = "Imported from a RemLab file (.xml).";
  // The template names a mark the program never fills in for a vehicle.
  notes.push("RemLab does not write a vehicle's special movement into its files: amphibious, snowmobile or dune buggy gear, a supercharger, or a second rotor. Add it in the editor if the design had any.");
  const told = made.notes.filter((note) => !NOT_OURS.test(note)).map((note) => note.replace(/^Mordel's/, "The file's").replace(/^Mordel /, "The file "));
  return { ok: true, record: made.record, notes: [...notes, ...told] };
}
