// OmniMech Lab's design file (.json), also known as BT Unit Designer: one design, or the list its database exports. The file names the equipment by the program's own
// ids, each with its location and first slot. The program fills in no engine slots in the side torsos and does not place what it only counts (jump jets, heat sinks),
// so the fixed parts are laid out here and an item they push away goes to the next free slots.
import type { Catalog, EquipmentRow } from "../catalog";
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";
import { quirksOf, slotCounter } from "./skunkworks";

interface Placed {
  equipmentId?: unknown;
  location?: unknown;
  slotIndex?: unknown;
  isOmniPod?: unknown;
}
export type OmniLabMech = Record<string, unknown> & { inventory: Placed[]; armorPoints: Record<string, unknown> };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const words = (value: unknown): string => (typeof value === "string" ? value.trim() : "");
const count = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);
const isDesign = (value: unknown): value is OmniLabMech =>
  isObject(value) && typeof value["unitType"] === "string" && typeof value["engineRating"] === "number" && isObject(value["armorPoints"]) && isObject(value["criticalLocations"]) && Array.isArray(value["inventory"]);

/** The program's designs in a parsed file, or undefined for another program's file. */
export function omniLabUnits(parsed: unknown): OmniLabMech[] | undefined {
  if (isDesign(parsed)) return [parsed];
  const designs = Array.isArray(parsed) ? parsed.filter(isDesign) : [];
  return designs.length > 0 ? designs : undefined;
}
export const isOmniLabMech = (save: OmniLabMech): boolean => save["unitType"] === "BATTLEMECH" || save["unitType"] === "INDUSTRIALMECH";

const ENGINES: Record<string, string> = { FUSION: "Fusion", XL: "XL", LIGHT: "Light", COMPACT: "Compact", XXL: "XXL", ICE: "ICE", FUEL_CELL: "Fuel Cell", COMPACT_XL: "XL", COMPACT_XXL: "XXL" };
const STRUCTURES: Record<string, string> = { STANDARD: "Standard", ENDO_STEEL: "Endo Steel", COMPOSITE: "Composite", REINFORCED: "Reinforced", ENDO_COMPOSITE: "Endo-Composite" };
const GYROS: Record<string, string> = { STANDARD: "Standard", COMPACT: "Compact", HEAVY_DUTY: "Heavy Duty", XL: "XL" };
const COCKPITS: Record<string, string> = { STANDARD: "Standard", SMALL: "Small", COMMAND_CONSOLE: "Command Console", TORSO_MOUNTED: "Torso-Mounted", INTERFACE_COCKPIT: "Interface" };
const ARMORS: Record<string, [name: string, tech?: Tech]> = {
  STANDARD: ["Standard"],
  FERRO_FIBROUS_IS: ["Ferro-Fibrous", "inner-sphere"],
  FERRO_FIBROUS_CLAN: ["Ferro-Fibrous", "clan"],
  LIGHT_FERRO: ["Light Ferro-Fibrous", "inner-sphere"],
  HEAVY_FERRO: ["Heavy Ferro-Fibrous", "inner-sphere"],
  STEALTH: ["Stealth", "inner-sphere"],
  HARDENED: ["Hardened"],
  REACTIVE: ["Reactive"],
  REFLECTIVE: ["Laser-Reflective"],
};
const SINKS: Record<string, [kind: BuilderMech["sinkKind"], tech?: Tech]> = {
  SINGLE: ["Single"],
  DOUBLE_IS: ["Double", "inner-sphere"],
  DOUBLE_CLAN: ["Double", "clan"],
  COMPACT_DOUBLE: ["Double", "clan"],
  COMPACT: ["Compact", "inner-sphere"],
  LASER: ["Laser", "clan"],
};

/** The program's ids without the tech base in front, by our names. Its ammunition has no tech base: it takes that of the launcher it feeds. */
const ITEMS: Record<string, string> = {
  "small-laser": "Small Laser",
  "medium-laser": "Medium Laser",
  "large-laser": "Large Laser",
  "er-small-laser": "ER Small Laser",
  "er-medium-laser": "ER Medium Laser",
  "er-large-laser": "ER Large Laser",
  ppc: "PPC",
  "er-ppc": "ER PPC",
  "medium-pulse-laser": "Medium Pulse Laser",
  "large-pulse-laser": "Large Pulse Laser",
  flamer: "Flamer",
  ac2: "Autocannon/2",
  ac5: "Autocannon/5",
  ac10: "Autocannon/10",
  ac20: "Autocannon/20",
  "ultra-ac5": "Ultra AC/5",
  "ultra-ac20": "Ultra AC/20",
  "lbx-ac10": "LB 10-X AC",
  "gauss-rifle": "Gauss Rifle",
  "machine-gun": "Machine Gun",
  "lrm-5": "LRM 5",
  "lrm-10": "LRM 10",
  "lrm-15": "LRM 15",
  "lrm-20": "LRM 20",
  "srm-2": "SRM 2",
  "srm-4": "SRM 4",
  "srm-6": "SRM 6",
  "streak-srm-2": "Streak SRM 2",
  ams: "Anti-Missile System",
  "guardian-ecm": "Guardian ECM Suite",
  "beagle-probe": "Beagle Active Probe",
  case: "CASE",
  "case-ii": "CASE II",
  "jump-jet": "Jump Jet",
  "improved-jump-jet": "Improved Jump Jet",
  masc: "MASC",
  tsm: "Triple-Strength Myomer",
  supercharger: "Supercharger",
  "partial-wing": "Partial Wing",
};
/** Each kind of ammunition with the launchers here that fire it; the first is meant when the design has none of them. */
const AMMO: Record<string, string[]> = {
  ac2: ["Autocannon/2"],
  ac5: ["Autocannon/5", "Ultra AC/5"],
  ac10: ["Autocannon/10", "LB 10-X AC"],
  ac20: ["Autocannon/20", "Ultra AC/20"],
  gauss: ["Gauss Rifle"],
  "lrm-5": ["LRM 5"],
  "lrm-10": ["LRM 10"],
  "lrm-15": ["LRM 15"],
  "lrm-20": ["LRM 20"],
  "srm-4": ["SRM 4"],
  "srm-6": ["SRM 6"],
  mg: ["Machine Gun"],
  ams: ["Anti-Missile System"],
};
const PLACES: readonly string[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"] satisfies BuilderLocation[];
const isPlace = (loc: string): loc is BuilderLocation => PLACES.includes(loc);

export function readOmniLab(save: OmniLabMech, catalog: Catalog): BuilderMech {
  const base = words(save["techBase"]);
  const side: Tech = base === "CLAN" || base === "MIXED_CLAN" ? "clan" : "inner-sphere";
  const motive = words(save["motiveType"]);
  const quad = motive === "QUAD" || motive === "QUADVEE";
  const tons = count(save["tonnage"]);
  const rating = count(save["engineRating"]);
  const engineKind = words(save["engineType"]);
  const engine = ENGINES[engineKind] ?? "Fusion";
  const armorKind = words(save["armorType"]);
  const [armor, armorTech] = ARMORS[armorKind] ?? ["Standard"];
  const [sinkKind, sinkTech] = SINKS[words(save["heatSinkType"])] ?? ["Single"];
  const structure = STRUCTURES[words(save["internalStructureType"])] ?? "Standard";
  const cockpit = COCKPITS[words(save["cockpitType"])];
  const gyro = GYROS[words(save["gyroType"])] ?? "Standard";
  const points = (loc: string, face: "front" | "rear" = "front"): number => {
    const at = save.armorPoints[loc];
    return isObject(at) ? count(at[face]) : 0;
  };
  const written = isObject(save["fluff"]) ? save["fluff"] : {};
  const [overview, capabilities, deployment, variants, notables] = ["overview", "capabilities", "battleHistory", "variants", "notableUnits"].map((key) => words(written[key]));
  const quirks = (Array.isArray(save["quirks"]) ? save["quirks"] : []).flatMap((quirk) => (isObject(quirk) ? quirksOf(words(quirk["name"]).replace(/\s*\(.*\)$/, ""), side === "clan") : []));
  const year = count(save["year"]);
  const mech: BuilderMech = {
    tool: "OmniMech Lab",
    chassis: words(save["chassis"]) || words(save["name"]),
    model: words(save["variant"]),
    tons,
    walk: tons > 0 ? Math.floor(rating / tons) : 0,
    jump: count(save["jumpJetsCount"]),
    ...(year > 0 ? { year } : {}),
    tech: base.startsWith("MIXED") ? "mixed" : side,
    quad,
    ...(motive === "TRIPOD"
      ? { body: "Tripod" as const, center: { points: 0, slots: [] } }
      : motive === "LAND_AIR_MECH"
        ? { body: "LAM" as const, lam: "Standard" as const }
        : motive === "QUADVEE"
          ? { body: "QuadVee" as const, motive: "Track" as const }
          : {}),
    omni: save["isOmni"] === true,
    engine,
    rating,
    gyro,
    structure,
    armor,
    ...(cockpit && cockpit !== "Standard" ? { cockpit } : {}),
    heatSinks: count(save["heatSinkCount"]),
    sinkKind,
    points: { HD: points("HD"), CT: points("CT"), LT: points("LT"), RT: points("RT"), LA: points("LA"), RA: points("RA"), LL: points("LL"), RL: points("RL") },
    rear: { LT: points("LT", "rear"), RT: points("RT", "rear"), CT: points("CT", "rear") },
    slots: emptySlots(),
    partTech: { engine: engine === "Light" || engine === "Compact" ? "inner-sphere" : side, structure: side, armor: armorTech ?? side, sinks: sinkTech ?? side },
    ...(overview ? { overview } : {}),
    fluff: Object.fromEntries(Object.entries({ capabilities, deployment, variants, notables }).filter(([, text]) => text)),
    ...(quirks.length > 0 ? { quirks } : {}),
    notes: [],
  };
  if (engineKind.startsWith("COMPACT_X")) tell(mech, `The file has a compact ${engine} engine, a fan-made kind. It is read as an ordinary ${engine} engine.`);
  if (!ARMORS[armorKind] && armorKind) tell(mech, "The file has a fan-made kind of armor. It is read as standard armor; choose the right kind in the editor.");
  if (words(save["heatSinkType"]) === "COMPACT_DOUBLE") tell(mech, "The file has compact double heat sinks, a fan-made kind. They are read as Clan double heat sinks.");
  if (["DUAL_COCKPIT", "SUPERHEAVY", "ROBOTIC_DRONE"].includes(words(save["cockpitType"]))) tell(mech, "The file's cockpit is of a kind we could not match. It is read as a standard one.");
  if (motive === "TRIPOD") tell(mech, "The file gives nothing for the third leg. Set its armor in the editor.");
  if (motive === "LAND_AIR_MECH") tell(mech, "The file does not name the slots of a Land-Air 'Mech's landing gear and avionics, which today's rules ask for.");
  if (save["isCompactMech"] === true) tell(mech, "The file marks the design as a compact 'Mech, a fan-made kind. It is read as an ordinary one.");
  if (isObject(save["frankenConfig"]) && save["frankenConfig"]["isFrankenMech"] === true) tell(mech, "The design is a FrankenMech. The 'Mechs its parts come from were left out; set them in the editor.");

  // The fixed parts, as the rules place them.
  const cells = mech.slots;
  for (const loc of Object.keys(cells) as BuilderLocation[]) cells[loc] = Array.from({ length: loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12 }, () => null);
  /** The first run of free slots, from a place on; false when there is none. */
  const put = (loc: BuilderLocation, from: number, cell: Cell, length: number): boolean => {
    const here = cells[loc];
    for (let at = from; at + length <= here.length; at += 1)
      if (here.slice(at, at + length).every((c) => c === null)) {
        here.fill(cell, at, at + length);
        return true;
      }
    return false;
  };
  const row = (loc: BuilderLocation, names: (string | undefined)[]) => names.forEach((name, i) => name && put(loc, i, fixed(name), 1));
  const torsoCockpit = cockpit === "Torso-Mounted";
  row(
    "HD",
    torsoCockpit ? ["Sensors", "Sensors"] : cockpit === "Small" ? ["Life Support", "Sensors", "Cockpit", "Sensors"] : ["Life Support", "Sensors", "Cockpit", cockpit === "Command Console" ? "Cockpit" : undefined, "Sensors", "Life Support"],
  );
  const leg = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
  for (const loc of quad ? (["LA", "RA", "LL", "RL"] as const) : (["LL", "RL"] as const)) row(loc, leg);
  if (mech.center) mech.center.slots = [...leg.map(fixed), null, null];
  if (!quad)
    for (const loc of ["LA", "RA"] as const) {
      const all = isObject(save["armActuators"]) ? save["armActuators"][loc] : undefined;
      const arm = isObject(all) ? all : {};
      if (arm["armInstalled"] === false) tell(mech, `The file marks the ${loc === "LA" ? "left" : "right"} arm as removed.`);
      else row(loc, ["Shoulder", "Upper Arm Actuator", arm["lowerArm"] === false ? undefined : "Lower Arm Actuator", arm["lowerArm"] === false || arm["hand"] === false ? undefined : "Hand Actuator"]);
    }
  const engineTech = mech.partTech?.engine;
  put("CT", 0, { kind: "engine" }, 3);
  put("CT", 3, { kind: "gyro" }, gyro === "Compact" ? 2 : gyro === "XL" ? 6 : 4);
  if (engine !== "Compact") put("CT", 3, { kind: "engine" }, rating > 400 ? 5 : 3);
  const beside = engine === "Light" ? 2 : engine === "XL" ? (engineTech === "clan" ? 2 : 3) : engine === "XXL" ? (engineTech === "clan" ? 4 : 6) : 0;
  for (const loc of ["LT", "RT"] as const) {
    if (beside > 0) put(loc, 0, { kind: "engine" }, beside);
    if (torsoCockpit) put(loc, 0, fixed("Life Support"), 1);
  }
  if (torsoCockpit) for (const name of ["Cockpit", "Sensors"]) put("CT", 0, fixed(name), 1);

  // The equipment: weapons first tell a targeting computer's size and the tech base of their ammunition.
  const slots = slotCounter(catalog, { tech: side, tons, quad, engine, rating });
  const find = (name: string, tech: Tech): EquipmentRow | undefined => catalog.match(name, tech) ?? catalog.match(name, tech === "clan" ? "inner-sphere" : "clan");
  const items = save.inventory.filter(isObject).map((item) => {
    const id = words(item.equipmentId);
    const tech: Tech = id.startsWith("clan-") ? "clan" : id.startsWith("is-") ? "inner-sphere" : side;
    return { id, tech, name: ITEMS[id.replace(/^(?:is|clan)-/, "")], loc: words(item.location), from: count(item.slotIndex), pod: item.isOmniPod === true && mech.omni };
  });
  const arms = new Map(items.flatMap((item) => (item.name ? [[item.name, item.tech] as const] : [])));
  let jets = 0;
  for (const item of items.sort((a, b) => a.from - b.from)) {
    const pod = item.pod ? { pod: true as const } : {};
    let cell: Cell;
    let length = 1;
    let named: string;
    if (/heat-sink$/.test(item.id)) {
      const tech: Tech = item.id === "is-heat-sink" ? side : (sinkTech ?? item.tech);
      cell = { kind: "sink", tech, ...pod };
      length = sinkKind === "Double" ? (tech === "clan" ? 2 : 3) : sinkKind === "Laser" ? 2 : 1;
      named = "A heat sink";
    } else if (item.id === "slot-endo-steel") {
      cell = { kind: "structure" };
      named = structure;
    } else if (item.id.startsWith("slot-")) {
      cell = { kind: "armor" };
      named = armor;
      // A fan-made armor, read as standard, takes no slots here.
      if (armor === "Standard") continue;
    } else {
      const fires = AMMO[/^ammo-(.+)$/.exec(item.id)?.[1] ?? ""];
      const launcher = fires?.find((name) => arms.has(name)) ?? fires?.[0];
      const tech = launcher ? (arms.get(launcher) ?? side) : item.tech;
      const name = launcher ? `${launcher} Ammo` : item.name;
      const found = name ? find(name, tech) : undefined;
      if (!name) tell(mech, `We do not know the file's item "${item.id}". Choose the right one in the editor.`);
      named = found?.name ?? name ?? item.id;
      cell = { kind: "item", name: named, tech: found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : tech, ...pod };
      if (found) {
        slots.arm(found, tech);
        length = slots.slotsOf(found, tech);
      }
      if (/jump-jet$/.test(item.id)) jets += 1;
      if (item.id === "is-tsm") mech.myomer = "Triple-Strength";
      // Six slots there in one place, which is how our rules count it too: the whole of it is spread over the free ones.
      if (item.id === "is-tsm") {
        if (isPlace(item.loc)) for (let i = 0; i < 6; i += 1) if (!put(item.loc, 0, cell, 1)) tell(mech, "Triple-strength myomer does not fit where the file puts it. Place the rest in the editor.");
        continue;
      }
    }
    if (!isPlace(item.loc)) tell(mech, `The file does not say where the ${named} is, so it was left out. Add it in the editor.`);
    else if (!put(item.loc, item.from, cell, length) && !put(item.loc, 0, cell, length)) tell(mech, `${named} does not fit where the file puts it (${item.loc}), so it was left out. Add it in the editor.`);
  }
  if (jets < mech.jump) tell(mech, `The file gives the design a Jumping MP of ${String(mech.jump)} but places ${jets === 0 ? "no jump jets" : jets === 1 ? "one jump jet" : `only ${String(jets)} jump jets`}. Add the rest in the editor.`);
  return mech;
}
