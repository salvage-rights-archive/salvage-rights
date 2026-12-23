// Jeff's BattleTech Tools' saved 'Mechs: JSON that names each item by a tag and gives every movable item its location and first slot. The engine, gyro, cockpit and
// actuators are not in the list; the program puts them in their usual places before the rest, and so does this reader. An OmniMech's save holds what is fixed and each
// configuration's pods. Its download is a list of designs, and its settings backup holds the same list. Two versions write it: the public one (HeySporky's), which has
// one tag for both sides' version of a weapon and no OmniMech configurations, and a later test version with many more items. Worked out from saves both made of 3,358 record sheets.
import type { Catalog, EquipmentRow } from "../catalog";
import { JBT_ITEMS } from "./jbt-codes";
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Tech } from "./mech";
import { quirksOf } from "./skunkworks";

interface JbtSlot {
  tag?: string;
  name?: string;
  uuid?: string;
  loc?: string;
  slot?: number;
  crits?: number;
  /** The slots it takes here: a split weapon has an entry for each location. */
  size?: number;
}
interface JbtItemSaved {
  tag?: string;
  loc?: string;
  uuid?: string;
  rear?: boolean;
  weight?: number;
  size?: number;
  feedsWeaponTag?: string;
  omniFixed?: boolean;
  armored?: boolean;
  turret?: boolean;
}
interface JbtConfiguration {
  name?: string;
  equipment?: JbtItemSaved[];
  allocation?: JbtSlot[];
  chassis?: { additionalHeatSinks?: number; jumpSpeed?: number; noActuators?: Partial<Record<"lala" | "laha" | "rala" | "raha", boolean>>; slots?: JbtSlot[] };
}
/** What this reader takes from a saved 'Mech. A file is a stranger's, so nothing in it is relied on to be there. */
export interface JbtMech {
  name?: string;
  model?: string;
  tech?: string;
  tonnage: number;
  mechType: string;
  walkSpeed?: number;
  jumpSpeed?: number;
  omnimech?: boolean;
  additionalHeatSinks?: number;
  allocation?: JbtSlot[];
  equipment?: JbtItemSaved[];
  armor_allocation?: Record<string, number>;
  armor_type?: string;
  patchworkArmor?: Record<string, string>;
  weight_accounting?: string;
  engineType?: string;
  engineTechBase?: string;
  mixedTechBases?: { structure?: string; armor?: string; heatSink?: string };
  is_type?: string;
  gyro?: string;
  heat_sink_type?: string;
  myomer_type?: string;
  features?: string[];
  armored_components?: string[];
  era?: string;
  lamType?: string;
  quadVeeMotive?: string;
  frankenMech?: unknown;
  handheldWeapon?: unknown;
  jumpPackTons?: number;
  omniConfigurations?: JbtConfiguration[];
  omniBaseHeatSinks?: number;
  omniBaseJumpSpeed?: number;
  quirks?: { tag?: string }[];
  tro?: { text?: Record<string, string> };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isMech = (value: unknown): value is JbtMech => isObject(value) && typeof value["tonnage"] === "number" && typeof value["mechType"] === "string" && isObject(value["armor_allocation"]) && "walkSpeed" in value;

/** The 'Mechs in a file of the program: one design, its download of them all, a favorite group, or a settings backup. Undefined for any other file. */
export function jbtMechs(parsed: unknown): JbtMech[] | undefined {
  if (isMech(parsed)) return [parsed];
  const list: unknown = isObject(parsed) ? (parsed["battleMechSaves"] ?? parsed["units"]) : parsed;
  if (!Array.isArray(list)) return undefined;
  const mechs = list.filter(isMech);
  return mechs.length > 0 ? mechs : undefined;
}

const list = <T>(value: T[] | undefined): T[] => (Array.isArray(value) ? value.filter((one) => isObject(one)) : []);
const count = (value: unknown): number => (typeof value === "number" && Number.isFinite(value) ? value : 0);
const words = (value: unknown): string => (typeof value === "string" ? value : "");

/** The configurations of an OmniMech's save, by name; empty for any other 'Mech. */
export const jbtLoadouts = (save: JbtMech): string[] => (save.omnimech === true ? list(save.omniConfigurations).map((one, i) => words(one.name) || String(i + 1)) : []);

const ENGINES: Record<string, string> = { xl: "XL", light: "Light", compact: "Compact", xxl: "XXL", ice: "ICE", cell: "Fuel Cell", fission: "Fission" };
const STRUCTURES: Record<string, string> = { "endo-steel": "Endo Steel", "endo-steel-prototype": "Endo Steel Prototype", "endo-composite": "Endo-Composite", reinforced: "Reinforced", composite: "Composite", industrial: "Industrial" };
const ARMORS: Record<string, string> = {
  "ferro-fibrous": "Ferro-Fibrous",
  "light-ferro-fibrous": "Light Ferro-Fibrous",
  "heavy-ferro-fibrous": "Heavy Ferro-Fibrous",
  "ferro-fibrous-prototype": "Ferro-Fibrous Prototype",
  stealth: "Stealth",
  "stealth-basic": "Stealth",
  "vehicular-stealth": "Vehicular Stealth",
  hardened: "Hardened",
  "laser-reflective": "Laser-Reflective",
  reactive: "Reactive",
  "ferro-lamellor": "Ferro-Lamellor",
  "ballistic-reinforced": "Ballistic-Reinforced",
  "heat-dissipating": "Heat-Dissipating",
  "impact-resistant": "Impact-Resistant",
  "anti-penetrative-ablation": "Anti-Penetrative Ablation",
  primitive: "Primitive",
  industrial: "Industrial",
  commercial: "Commercial",
};
const GYROS: Record<string, string> = { standard: "Standard", xl: "XL", compact: "Compact", "heavy-duty": "Heavy Duty", none: "None" };
const JETS: Record<string, string> = { "jj-improved": "Improved Jump Jet", "jj-umu": "UMU", "jj-prototype-improved": "Prototype Improved Jump Jet", "jj-primitive-prototype": "Primitive Prototype Jump Jet" };
const ERAS: Record<string, string> = {
  "age-of-war": "the Age of War",
  "star-league": "the Star League",
  "early-sw": "the early Succession Wars",
  "late-sw-lt": "the late Succession Wars",
  "late-sw-rn": "the late Succession Wars",
  "clan-inv": "the Clan Invasion",
  "civil-war": "the Civil War",
  jihad: "the Jihad",
  "early-rep": "the early Republic",
  "late-rep": "the late Republic",
  "dark-ages": "the Dark Age",
  ilclan: "the ilClan era",
};
const PLACES: Record<string, BuilderLocation> = { hd: "HD", ct: "CT", lt: "LT", rt: "RT", la: "LA", ra: "RA", ll: "LL", rl: "RL", fll: "LA", frl: "RA" };
const LONG: Record<string, BuilderLocation> = { head: "HD", centerTorso: "CT", leftTorso: "LT", rightTorso: "RT", leftArm: "LA", rightArm: "RA", leftLeg: "LL", rightLeg: "RL", frontLeftLeg: "LA", frontRightLeg: "RA" };

const sinkOrJet = (tag: string): boolean => tag === "heat-sink" || tag.startsWith("jj-");

/** The 'Mech a save holds: an OmniMech's configuration by its place in the list, or its base alone with "base". */
export function readJbt(save: JbtMech, catalog: Catalog, which: number | "base" = 0): BuilderMech {
  const configurations = save.omnimech === true ? list(save.omniConfigurations) : [];
  const omni = save.omnimech === true;
  const chosen = which === "base" ? undefined : configurations[which];
  const tag = words(save.tech).toLowerCase();
  const mixed = tag.startsWith("m");
  const side: Tech = tag.endsWith("clan") ? "clan" : "inner-sphere";
  const techOf = (value: string | undefined): Tech => (value === "clan" ? "clan" : value === "is" ? "inner-sphere" : side);
  const has = new Set(Array.isArray(save.features) ? save.features : []);
  const tons = count(save.tonnage);
  const walk = count(save.walkSpeed);
  const body = save.mechType;
  // The public version says nothing of the engine's side, and gives a Clan weapon the tag of the Inner Sphere's: the design's side tells which it is.
  const plainTags = save.engineTechBase === undefined;
  const quad = body === "quad" || body === "quadvee";
  const engineTag = words(save.engineType).replace(/^large-/, "").replace(/^clan-/, "clan_");
  const engine = ENGINES[engineTag.replace(/^clan_/, "")] ?? "Fusion";
  const primitive = has.has("primitive");
  const rating = primitive ? Math.ceil((tons * walk * 1.2) / 5 - 1e-9) * 5 : tons * walk;
  const industrial = save.is_type === "industrial";
  const cockpit = has.has("command_console")
    ? "Command Console"
    : has.has("torso_cockpit")
      ? "Torso-Mounted"
      : has.has("interface_cockpit")
        ? "Interface"
        : has.has("sm_cockpit")
          ? "Small"
          : primitive
            ? industrial
              ? "Primitive Industrial"
              : "Primitive"
            : body === "tripod"
              ? tons > 100
                ? "Superheavy Tripod"
                : "Tripod"
              : body === "quadvee"
                ? "QuadVee"
                : tons > 100
                  ? industrial
                    ? "Superheavy Industrial"
                    : "Superheavy"
                  : industrial && !has.has("afc")
                    ? "Industrial"
                    : industrial
                      ? "Industrial AFC"
                      : undefined;

  // What every configuration has in the same place is the base's, up to the number the save gives the base.
  const pods = new Set(configurations.flatMap((one) => list(one.equipment).map((item) => item.uuid)));
  const spotOf = (slot: JbtSlot) => `${words(slot.tag)}@${words(slot.loc)}:${String(slot.slot)}`;
  const placed = configurations.map((one) => list(one.chassis?.slots));
  const shared = (placed[0] ?? []).filter((slot) => placed.every((slots) => slots.some((other) => spotOf(other) === spotOf(slot))));
  const least = (of: (one: JbtConfiguration) => number | undefined, main: number): number => (configurations.length > 0 ? Math.min(...configurations.map((one) => of(one) ?? main)) : main);
  const baseSinks = save.omniBaseHeatSinks ?? least((one) => one.chassis?.additionalHeatSinks, count(save.additionalHeatSinks));
  const baseJump = save.omniBaseJumpSpeed ?? least((one) => one.chassis?.jumpSpeed, count(save.jumpSpeed));
  const free = engineTag === "ice" ? 0 : engineTag === "cell" ? 1 : engineTag === "fission" ? 5 : 10;
  const inEngine = Math.floor(rating / 25) * (save.heat_sink_type === "compact" ? 2 : 1);
  let jetsLeft = baseJump;
  let sinksLeft = Math.max(0, free + baseSinks - inEngine);
  const baseSpots = new Set(shared.filter((slot) => (words(slot.tag) === "heat-sink" ? sinksLeft-- > 0 : jetsLeft-- > 0)).map(spotOf));
  const main = list(save.allocation);
  const whole = !omni || configurations.length === 0;
  const chassisSlots = whole ? [] : which === "base" ? shared.filter((slot) => baseSpots.has(spotOf(slot))) : (chosen?.chassis?.slots ?? main.filter((slot) => sinkOrJet(words(slot.tag))));
  const allocation: (JbtSlot & { pod?: boolean })[] = whole
    ? main
    : [...main.filter((slot) => !pods.has(slot.uuid) && !sinkOrJet(words(slot.tag))), ...list(chassisSlots).map((slot) => ({ ...slot, pod: which !== "base" && !baseSpots.has(spotOf(slot)) })), ...list(chosen?.allocation).map((slot) => ({ ...slot, pod: true }))];
  const equipment = whole ? list(save.equipment) : [...list(save.equipment).filter((item) => !pods.has(item.uuid)), ...list(chosen?.equipment)];
  const lacks = (arm: "lala" | "laha" | "rala" | "raha"): boolean => {
    if (whole) return has.has(`no_${arm}`);
    const of = (one: JbtConfiguration) => (one.chassis?.noActuators ? one.chassis.noActuators[arm] === true : has.has(`no_${arm}`));
    return chosen ? of(chosen) : configurations.every(of);
  };

  const sinkTag = words(save.heat_sink_type);
  const sinkKind = (sinkTag.startsWith("double") ? "Double" : sinkTag === "compact" ? "Compact" : sinkTag === "laser" ? "Laser" : "Single") satisfies BuilderMech["sinkKind"];
  const points = (key: string): number => count(save.armor_allocation?.[key]);
  const text = isObject(save.tro?.text) ? save.tro.text : {};
  const plain = (...keys: string[]): string =>
    keys
      .map((key) => words(text[key]).replace(/:(?:br|tab):/g, " ").trim())
      .filter((t) => t !== "")
      .join(" ");
  const fluff = { capabilities: plain("capabilities"), deployment: plain("battleHistory", "history", "deployment"), variants: plain("variants"), notables: plain("notables", "notablePilots", "additional") };
  const overview = plain("overview");
  const quirks = [...new Set(list(save.quirks).flatMap((q) => quirksOf(words(q.tag).replace(/^quirk-/, ""), side === "clan")))];
  const armorOf = (kind: string): string => ARMORS[kind] ?? "Standard";

  const mech: BuilderMech = {
    tool: "Jeff's BattleTech Tools",
    chassis: words(save.name),
    model: [words(save.model), chosen ? words(chosen.name) : ""].join(" ").trim(),
    tons,
    walk,
    jump: whole ? count(save.jumpSpeed) : which === "base" ? baseJump : (chosen?.chassis?.jumpSpeed ?? count(save.jumpSpeed)),
    tech: mixed ? "mixed" : side,
    quad,
    omni,
    ...(body === "tripod" ? { body: "Tripod" as const } : body === "lam" ? { body: "LAM" as const, lam: save.lamType === "bimodal" ? ("Bimodal" as const) : ("Standard" as const) } : body === "quadvee" ? { body: "QuadVee" as const, motive: save.quadVeeMotive === "wheeled" ? ("Wheel" as const) : ("Track" as const) } : {}),
    engine,
    rating,
    gyro: GYROS[words(save.gyro)] ?? "Standard",
    structure: STRUCTURES[words(save.is_type)] ?? "Standard",
    armor: armorOf(words(save.armor_type)),
    ...(cockpit ? { cockpit } : {}),
    heatSinks: free + (whole ? count(save.additionalHeatSinks) : which === "base" ? baseSinks : (chosen?.chassis?.additionalHeatSinks ?? count(save.additionalHeatSinks))),
    sinkKind,
    points: { HD: points("head"), CT: points("centerTorso"), LT: points("leftTorso"), RT: points("rightTorso"), LA: points(quad ? "frontLeftLeg" : "leftArm") || points("leftArm"), RA: points(quad ? "frontRightLeg" : "rightArm") || points("rightArm"), LL: points("leftLeg"), RL: points("rightLeg") },
    rear: { LT: points("leftTorsoRear"), RT: points("rightTorsoRear"), CT: points("centerTorsoRear") },
    slots: emptySlots(),
    partTech: {
      engine: engineTag.startsWith("clan") || save.engineTechBase === "clan" ? "clan" : save.engineTechBase === "is" ? "inner-sphere" : side,
      structure: techOf(save.mixedTechBases?.structure),
      armor: techOf(save.mixedTechBases?.armor),
      sinks: techOf(save.mixedTechBases?.heatSink),
    },
    ...(overview ? { overview } : {}),
    fluff: Object.fromEntries(Object.entries(fluff).filter(([, t]) => t !== "")),
    ...(quirks.length > 0 ? { quirks } : {}),
    notes: [],
  };
  if (save.armor_type === "patchwork" && isObject(save.patchworkArmor)) {
    mech.armor = "Patchwork";
    mech.patchwork = {};
    for (const [key, kind] of Object.entries(save.patchworkArmor)) {
      const loc = LONG[key];
      if (loc) mech.patchwork[loc] = armorOf(words(kind));
    }
  }
  const era = ERAS[words(save.era)];
  tell(mech, `The file gives no year${era ? `, only ${era}` : ""}. Set one in the editor.`);
  if (sinkTag === "double-prototype" || sinkTag === "double-freezers") tell(mech, "The file's heat sinks are prototype double heat sinks. They are read as double heat sinks; check them.");
  if (save.weight_accounting === "fractional") tell(mech, "The design uses fractional accounting, so its parts weigh a little less in the file than they do here.");
  if (save.lamType?.startsWith("vtolam") || save.lamType === "pam") tell(mech, "The file has a fan-made kind of Land-Air 'Mech. It is read as a standard one.");
  if (save.frankenMech) tell(mech, "The design is a FrankenMech. The 'Mechs its parts come from were left out; set them in the editor.");
  if (isObject(save.handheldWeapon)) tell(mech, "The design carries a handheld weapon, which was left out.");
  if (count(save.jumpPackTons) > 0) tell(mech, "The design wears a jump pack, which was left out.");
  if (has.has("srcs") || has.has("srcs-improved")) tell(mech, "The design has a robotic control system, which was left out. Add it in the editor.");

  // The slots, the fixed parts first as the program has them.
  const size = (loc: BuilderLocation) => (loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12);
  const cells = mech.slots;
  for (const loc of Object.keys(cells) as BuilderLocation[]) cells[loc] = Array.from({ length: size(loc) }, () => null);
  if (body === "tripod") mech.center = { points: points("centerLeg"), slots: Array.from({ length: 6 }, () => null) };
  const at = (code: string): (Cell | null)[] | undefined => (code === "cl" ? mech.center?.slots : PLACES[code] ? cells[PLACES[code]] : undefined);
  /** Fills the first free slots from a place on; false when they run out or the first is taken. */
  const put = (here: (Cell | null)[] | undefined, from: number, cell: Cell, length = 1): boolean => {
    const open = (here ?? []).flatMap((c, i) => (i >= from && c === null ? [i] : [])).slice(0, length);
    if (!here || open.length < length || open[0] !== from) return false;
    for (const i of open) here[i] = cell;
    return true;
  };
  const next = (here: (Cell | null)[], cell: Cell, length = 1): void => {
    const from = here.indexOf(null);
    if (from >= 0) put(here, from, cell, length);
  };
  // A superheavy 'Mech's slot holds what two hold on another.
  const half = (slots: number): number => (tons > 100 ? Math.ceil(slots / 2) : slots);
  const head = has.has("torso_cockpit") ? ["Sensors", "Sensors"] : has.has("sm_cockpit") ? ["Life Support", "Sensors", "Cockpit", "Sensors"] : ["Life Support", "Sensors", "Cockpit", body === "lam" ? "Avionics" : has.has("command_console") || body === "tripod" || cockpit === "Superheavy" || cockpit === "Superheavy Industrial" ? "Cockpit" : undefined, "Sensors", "Life Support"];
  for (const [i, name] of head.entries()) if (name) put(cells.HD, i, fixed(name));
  const leg = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
  for (const here of [cells.LL, cells.RL, ...(quad ? [cells.LA, cells.RA] : []), ...(mech.center ? [mech.center.slots] : [])]) {
    for (const [i, name] of leg.entries()) put(here, i, fixed(name));
    if (body === "quadvee") for (const [i, name] of ["Conversion Gear", mech.motive === "Wheel" ? "Wheels" : "Tracks"].entries()) put(here, 4 + i, fixed(name));
  }
  if (!quad && !has.has("armless"))
    for (const [here, lower, hand] of [
      [cells.LA, "lala", "laha"],
      [cells.RA, "rala", "raha"],
    ] as const) {
      put(here, 0, fixed("Shoulder"));
      put(here, 1, fixed("Upper Arm Actuator"));
      if (has.has("armless-arms") || lacks(lower)) continue;
      put(here, 2, fixed("Lower Arm Actuator"));
      if (!lacks(hand)) put(here, 3, fixed("Hand Actuator"));
    }
  const engineTech = mech.partTech?.engine;
  const middle = half((engine === "Compact" ? 3 : 6) + (rating > 400 ? 2 : 0));
  put(cells.CT, 0, { kind: "engine" }, Math.min(3, middle));
  const gyroSlots = half(mech.gyro === "None" ? 0 : mech.gyro === "Compact" ? 2 : mech.gyro === "XL" ? 6 : 4);
  if (gyroSlots > 0) next(cells.CT, { kind: "gyro" }, gyroSlots);
  if (middle > 3) next(cells.CT, { kind: "engine" }, middle - 3);
  const sideSlots = half(engine === "Light" ? 2 : engine === "XL" ? (engineTech === "clan" ? 2 : 3) : engine === "XXL" ? (engineTech === "clan" ? 4 : 6) : 0);
  for (const here of [cells.LT, cells.RT]) {
    if (sideSlots > 0) put(here, 0, { kind: "engine" }, sideSlots);
    if (has.has("torso_cockpit")) next(here, fixed("Life Support"));
    if (body === "lam") for (const name of ["Avionics", "Landing Gear"]) next(here, fixed(name));
  }
  if (has.has("torso_cockpit")) for (const name of ["Cockpit", "Sensors"]) next(cells.CT, fixed(name));
  if (body === "lam") next(cells.CT, fixed("Landing Gear"));

  /** The row an item is, with the item our tables keep apart from it. */
  const named = (code: string, feeds: string | undefined): { name: string; extra?: string; tech: Tech; row?: EquipmentRow } | undefined => {
    const found = JBT_ITEMS.get(code);
    if (!found) return undefined;
    const weapon = JBT_ITEMS.get(feeds ?? "");
    const [main = "", extra] = found.name.split(" + ");
    const tech = plainTags ? side : (found.tech ?? weapon?.tech ?? side);
    // A bin's rounds are for the rack it feeds, or for the first launcher of their kind.
    let name = main;
    if (main.includes("#")) {
      const family = main.slice(0, main.indexOf("#")).trim();
      const launcher = weapon ?? equipment.flatMap((item) => JBT_ITEMS.get(words(item.tag)) ?? []).find((item) => new RegExp(`^${family}[ /]\\d`).test(item.name) && !item.name.endsWith("Ammo"));
      const rack = /\d+/.exec(weapon?.name.split(" + ")[0] ?? "")?.[0] ?? (plainTags ? /-(\d+)(?:-|$)/.exec(code)?.[1] : undefined) ?? /\d+/.exec(launcher?.name.split(" + ")[0] ?? "")?.[0];
      if (rack === undefined) return { name: main.replace(/ ?#/, ""), tech };
      name = main.replace("#", rack);
      // One launcher fires its cousin's rounds: an MML takes LRMs and SRMs, each a bin of its own.
      const multi = /^MML \d+/.exec(launcher?.name ?? "")?.[0];
      if (multi) name = `${multi} ${family} Ammo`;
    }
    const row = catalog.match(name, tech) ?? catalog.match(name, tech === "clan" ? "inner-sphere" : "clan");
    return { name: row?.name ?? name, ...(extra ? { extra } : {}), tech: row?.techBase === "clan" || row?.techBase === "inner-sphere" ? row.techBase : tech, ...(row ? { row } : {}) };
  };
  const byId = new Map(equipment.map((item) => [item.uuid, item]));
  const armored = new Set((Array.isArray(save.armored_components) ? save.armored_components : []).map((key) => words(key).replace(/^.*@/, "")));
  const misfit = (name: string, loc: string) => {
    tell(mech, `${name} does not fit where the file puts it (${loc.toUpperCase()}), so it was left out. Add it in the editor.`);
  };
  const order = [...allocation].sort((a, b) => count(a.slot) - count(b.slot));
  for (const slot of order) {
    const code = words(slot.tag);
    const loc = words(slot.loc);
    const from = count(slot.slot);
    const length = Math.max(1, count(slot.size) || count(slot.crits));
    const pod = slot.pod === true && omni ? { pod: true as const } : {};
    if (code === words(save.is_type)) {
      if (!put(at(loc), from, { kind: "structure" }, length)) misfit(mech.structure, loc);
      continue;
    }
    const patch = PLACES[loc] ? mech.patchwork?.[PLACES[loc]] : undefined;
    if (code === words(save.armor_type) || (patch !== undefined && ARMORS[code] === patch)) {
      if (!put(at(loc), from, { kind: "armor", ...(patch ? { type: patch, tech: mech.partTech?.armor ?? side } : {}) }, length)) misfit(mech.armor, loc);
      continue;
    }
    if (code === "heat-sink") {
      if (!put(at(loc), from, { kind: "sink", tech: mech.partTech?.sinks ?? side, ...pod }, length)) misfit("A heat sink", loc);
      continue;
    }
    if (code.startsWith("jj-")) {
      if (!put(at(loc), from, { kind: "item", name: JETS[code] ?? "Jump Jet", tech: side, ...pod }, length)) misfit("A jump jet", loc);
      continue;
    }
    if (code === words(save.myomer_type) || /tsm|myomer$/.test(code)) {
      const industrialKind = code.startsWith("industrial");
      const cooled = code.includes("super-cooled");
      mech.myomer = industrialKind ? "Industrial Triple-Strength" : cooled ? "Super-Cooled" : code.startsWith("prototype") ? "Prototype Triple-Strength" : "Triple-Strength";
      if (!put(at(loc), from, { kind: "item", name: industrialKind ? "Industrial Triple-Strength Myomer" : cooled ? "Super-Cooled Myomer" : code.startsWith("prototype") ? "Prototype Triple-Strength Myomer" : "Triple-Strength Myomer", tech: side }, length)) misfit("Myomer", loc);
      continue;
    }
    const item = byId.get(slot.uuid);
    const found = named(code, item?.feedsWeaponTag);
    // Only machine guns' ammunition is sold by the half ton. An item we have no row for keeps the name the file gives it, and the import says so.
    const halfTon = found && item?.weight === 0.5 ? catalog.match(`${found.name} (Half Ton)`, found.tech) : undefined;
    const name = halfTon?.name ?? found?.name ?? (words(slot.name).replace(/ \(turret\)$/, "") || code);
    const amount = found?.row?.amount ? count(item?.size) || count(item?.weight) || undefined : undefined;
    const cell: Cell = { kind: "item", name, tech: found?.tech ?? side, ...(item?.rear ? { rear: true } : {}), ...(item?.turret ? { turret: true } : {}), ...(item?.armored ? { armored: true } : {}), ...(amount === undefined ? {} : { size: amount }), ...pod };
    const extraRow = found?.extra ? (catalog.match(found.extra, cell.tech) ?? catalog.match(found.extra, "inner-sphere")) : undefined;
    const beside = found?.extra ? Math.max(1, typeof extraRow?.slots === "number" ? half(extraRow.slots) : 1) : 0;
    const own = Math.max(1, length - beside);
    if (!put(at(loc), from, cell, own)) {
      misfit(name, loc);
      continue;
    }
    if (found?.extra) {
      const here = at(loc) ?? [];
      const free = here.findIndex((c, i) => i >= from + own && c === null);
      const extra: Cell = { kind: "item", name: extraRow?.name ?? found.extra, tech: extraRow?.techBase === "clan" ? "clan" : cell.tech, ...(cell.rear ? { rear: true } : {}), ...pod };
      if (free < 0 || !put(here, free, extra, beside)) misfit(extra.name, loc);
    }
  }
  if (cockpit === "Command Console" && !cells.HD.some((c, i) => i !== 2 && c?.kind === "fixed" && c.name === "Cockpit")) tell(mech, "The file has a command console, for which the head has no free slot here. Place it in the editor.");
  for (const spot of armored) {
    const [loc = "", index = ""] = spot.split(":");
    const cell = at(loc)?.[Number(index)];
    if (cell && (cell.kind === "fixed" || cell.kind === "engine" || cell.kind === "gyro")) (at(loc) as (Cell | null)[])[Number(index)] = { ...cell, armored: true };
  }
  const jets = allocation.filter((slot) => words(slot.tag).startsWith("jj-")).length;
  if (jets < mech.jump) tell(mech, `The file gives the design a Jumping MP of ${mech.jump} but places ${jets === 0 ? "no jump jets" : jets === 1 ? "one jump jet" : `only ${jets} jump jets`}. Add the rest in the editor.`);
  // Equipment the design has but never placed, and what takes no slot.
  const slotted = new Set(allocation.map((slot) => slot.uuid));
  const tags = new Set(allocation.map((slot) => slot.tag));
  for (const item of equipment) {
    const code = words(item.tag);
    if (slotted.has(item.uuid) || tags.has(code)) continue;
    const name = named(code, item.feedsWeaponTag)?.name ?? code;
    tell(mech, `The file does not say where the ${name} is, so it was left out. Add it in the editor.`);
  }
  return mech;
}
