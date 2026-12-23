// Solaris Skunk Werks' 'Mech file (.ssw): XML that names each item and the first slot it takes. The slots it fills are our equipment table's, since the file does
// not say how many there are, and the engine, gyro, cockpit and actuators have their usual places. An OmniMech's file holds the base and every configuration.
// Worked out from the 3,358 record sheet files of the program's own data set, whose Battle Values and tonnages it was checked against.
import { QUIRKS } from "../../data/quirks";
import type { Catalog, EquipmentRow } from "../catalog";
import { megamekRow } from "../megamek/names";
import type { MechRecord, Mount } from "../mech";
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Slots, Tech } from "./mech";

const LOCATIONS: BuilderLocation[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"];
/** A quad's legs go by the arms' and legs' codes in the slots here. */
const QUAD_LEGS: Record<string, BuilderLocation> = { FLL: "LA", FRL: "RA", RLL: "LL", RRL: "RL" };
const place = (text: string | null | undefined): BuilderLocation | undefined => LOCATIONS.find((l) => l === (text ?? "").trim()) ?? QUAD_LEGS[(text ?? "").trim()];

const child = (of: Element | undefined, name: string): Element | undefined => (of ? [...of.children].find((c) => c.tagName.toLowerCase() === name) : undefined);
const childrenOf = (of: Element | undefined, name: string): Element[] => (of ? [...of.children].filter((c) => c.tagName.toLowerCase() === name) : []);
const words = (of: Element | undefined, name: string): string => (child(of, name)?.textContent ?? "").trim();
const numberOf = (text: string | null | undefined): number => {
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
};
const said = (of: Element | undefined, name: string): boolean => of?.getAttribute(name)?.toUpperCase() === "TRUE";
const techOf = (of: Element | undefined, name = "techbase"): Tech | undefined => (of?.getAttribute(name) === "1" ? "clan" : of?.getAttribute(name) === "0" ? "inner-sphere" : undefined);

/** The program's names that are not ours, as patterns on the name without its marks. */
const NAMES: [RegExp, string][] = [
  // Missile launchers are written "LRM-10" there and "LRM 10" in our tables.
  [/\b(LRM|SRM|MRM|LRT|SRT|MML|ATM|Streak|Thunderbolt)-(\d+)/g, "$1 $2"],
  [/^AC\//, "Autocannon/"],
  [/^i(ATM|LRM|SRM)\b/, "Improved $1"],
  [/^E(LRM)\b/, "Extended $1"],
  [/^N(LRM)\b/, "Enhanced $1"],
  [/^HVAC\//, "Hyper-Velocity AC/"],
  [/^iNarc(?: Launcher)?/, "Improved Narc Launcher"],
  [/^iGauss Rifle/, "Improved Gauss Rifle"],
  [/^Hyper Assault/, "Hyper-Assault"],
  [/^ER (Small|Medium|Large) Pulse Laser$/, "ER Pulse Laser, $1"],
  [/^Heavy (Small|Medium|Large) Laser$/, "Heavy $1 Laser"],
  [/^(Small|Medium|Large) Variable Speed Pulse Laser$/, "Variable Speed Laser, $1"],
  [/^(Small|Medium|Large) R-e Laser$/, "$1 Re-Engineered Laser"],
  [/^(Small|Medium|Large) Chemical Laser$/, "Chemical Laser, $1"],
  [/^TSEMP ?OS$/, "TSEMP One-Shot"],
  [/^TSEMP$/, "TSEMP Cannon"],
  [/^BattleMech Taser/, "Taser (BattleMech)"],
  [/^'?Mech Mortar[ -](\d)/, "'Mech Mortar/$1"],
  [/^Enhanced ER PPC$/, "Enhanced PPC"],
  // "Prototype" alone is the Primitive kind, "CP" a Clan prototype and "PP" the rocket launchers'.
  [/^Prototype (Autocannon\/\d+|AC\/\d+|PPC)$/, "Primitive Prototype $1"],
  [/^Primitive Prototype AC\//, "Primitive Prototype Autocannon/"],
  [/^Ultra AC\/(\d+) CP$/, "Prototype Ultra Autocannon/$1"],
  [/^(.+) (?:CP|PP)$/, "Prototype $1"],
  [/^C3 Boosted Computer \((Master|Slave)\)$/, "C3 Boosted $1"],
  [/^C3 Remote Launcher$/, "C3 Remote Sensor Launcher"],
  [/^MW Aquatic/, "MechWarrior Aquatic"],
  [/^Bridgelayer, (\w+)$/, "Bridgelayer ($1)"],
  [/^Fluid Suction System, Light$/, "Light Fluid Suction System"],
  [/^Extra Double Heat Sink \(Freezers\)$/, "Double Heat Sink (Recovered Prototype)"],
];
const ours = (name: string): string => NAMES.reduce((text, [from, to]) => text.replace(from, to), name);

interface Spelled {
  /** Our names to try, in order. */
  names: string[];
  /** The tech base the file names. */
  tech?: Tech;
  rear: boolean;
  turret: boolean;
  insulated: boolean;
  ammo: boolean;
}

/** "(R) (IS) @ MML-7 (LRM)" as our tables spell it. */
function spelled(raw: string): Spelled {
  let name = raw.trim();
  const has = (mark: string): boolean => {
    const found = name.startsWith(`(${mark})`);
    if (found) name = name.slice(mark.length + 2).trim();
    return found;
  };
  const rear = has("R");
  const turret = has("T");
  const tech: Tech | undefined = has("IS") ? "inner-sphere" : has("CL") ? "clan" : undefined;
  const ammo = name.startsWith("@");
  const insulated = / \(Insulated\)$/.test(name);
  name = name.replace(/^@\s*/, "").replace(/ \(Insulated\)$/, "");
  const marks = { ...(tech ? { tech } : {}), rear, turret, insulated, ammo };
  if (!ammo) return { names: [ours(name)], ...marks };
  const kind = /\s*\(([^)]*)\)\s*$/.exec(name);
  const what = kind?.[1] ?? "";
  const weapon = ours(kind ? name.slice(0, kind.index) : name);
  // An ATM's other missiles go by MegaMek's words, which the importer reads as the launcher's ammunition of that kind.
  const special = /^ATM (\d+)$/.exec(weapon);
  if (special && /^(?:ER|HE)$/.test(what)) return { names: [`Ammo ATM-${special[1] ?? ""} ${what}`, `${weapon} Ammo`], ...marks };
  const load = /\bLRM\b/.test(what) ? " LRM" : /\bSRM\b/.test(what) ? " SRM" : /^(?:Cluster|Explosive)$/.test(what) ? ` ${what}` : "";
  const exact = [`${weapon} (${what}) Ammo`, ...(what === "1/2" ? [`${weapon} Ammo (Half Ton)`] : [])];
  return { names: [...(kind ? exact : []), `${weapon}${load} Ammo`, `${weapon} Ammo`], ...marks };
}

const quirkIds = new Map(QUIRKS.filter((q) => q.scope === "unit").map((q) => [q.name.toLowerCase().replace(/[^a-z0-9]/g, ""), q.id]));
/** A quirk's id by the name the program gives it. */
function quirksOf(name: string, clan: boolean): string[] {
  const plain = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (plain === "battlefists") return ["battle_fists_la", "battle_fists_ra"];
  if (plain === "commandbattlemech") return ["command_mech"];
  if (plain === "rugged") return ["rugged_1"];
  if (plain === "ubiquitous") return [clan ? "ubiquitous_clan" : "ubiquitous_is"];
  if (plain === "badreputation") return [clan ? "bad_rep_clan" : "bad_rep_is"];
  const id = quirkIds.get(plain);
  return id === undefined ? [] : [id];
}

/** The configurations of an OmniMech's file, by name; empty for any other 'Mech. */
export const sswLoadouts = (text: string): string[] => {
  const root = parse(text);
  return said(root, "omnimech") ? childrenOf(root, "loadout").map((l) => l.getAttribute("name") ?? "") : [];
};

function parse(text: string): Element {
  // Some of the program's files hold an "&" it did not escape, and a few lost the start of the picture's attribute.
  const sound = text.replace(/&(?!(?:#\d+|#x[0-9a-f]+|\w+);)/gi, "&amp;").replace(/\bsswimage(?!\s*=)[^"<>]*"/, "");
  const root = new DOMParser().parseFromString(sound, "text/xml").documentElement as Element | null;
  if (root?.tagName.toLowerCase() !== "mech") throw new RangeError("no mech element");
  return root;
}

const plainText = (text: string): string => text.replace(/:(?:br|tab):/g, " ").trim();

/** The 'Mech a file holds: an OmniMech's configuration by its place in the file, or its base alone with "base". */
export function readSsw(text: string, catalog: Catalog, which: number | "base" = 0): BuilderMech {
  const root = parse(text);
  const omni = said(root, "omnimech");
  const base = child(root, "baseloadout");
  const chosen = omni && which !== "base" ? childrenOf(root, "loadout")[which] : undefined;
  const techWords = (words(chosen, "techbase") || words(root, "techbase")).toLowerCase();
  const chassisTech: Tech = /^clan/i.test(words(root, "techbase")) ? "clan" : "inner-sphere";
  const unitTech: Tech = techWords === "clan" ? "clan" : techWords === "mixed" ? chassisTech : "inner-sphere";
  const engine = child(root, "engine");
  const engineName = (engine?.textContent ?? "").trim();
  const engineKind = /\bXXL\b/i.test(engineName)
    ? "XXL"
    : /\bXL\b/i.test(engineName)
      ? "XL"
      : /\blight\b/i.test(engineName)
        ? "Light"
        : /\bcompact\b/i.test(engineName)
          ? "Compact"
          : /I\.?C\.?E|combustion/i.test(engineName)
            ? "ICE"
            : /fuel/i.test(engineName)
              ? "Fuel Cell"
              : /fission/i.test(engineName)
                ? "Fission"
                : "Fusion";
  const gyro = /^(\S+)/.exec(words(root, "gyro"))?.[1] ?? "Standard";
  const cockpitPart = child(root, "cockpit");
  const cockpitType = child(cockpitPart, "type");
  const cockpit = words(cockpitPart, "type").replace(/\s*Cockpit$/i, "").replace(/^Industrial w\/ Adv\. FC$/i, "Industrial AFC");
  const structure = child(root, "structure");
  const armor = child(root, "armor");
  const points = (name: string) => numberOf(words(armor, name));
  const tons = numberOf(root.getAttribute("tons"));
  const rating = numberOf(engine?.getAttribute("rating"));
  const last = <T>(of: (from: Element | undefined) => T | undefined): T | undefined => of(chosen) ?? of(base);
  const sinks = last((from) => child(from, "heatsinks"));
  const jets = last((from) => child(from, "jumpjets"));
  const actuators = last((from) => child(from, "actuators"));
  const quad = /quad/i.test(words(root, "motive_type"));
  const year = numberOf(words(chosen, "loadout_year")) || numberOf(words(root, "year"));
  const partKind = (type: string, drop: RegExp) => type.replace(drop, "").replace("Endo-Steel", "Endo Steel").replace(/^Ablation$/, "Anti-Penetrative Ablation").trim() || "Standard";
  const partTech: BuilderMech["partTech"] = {};
  for (const [part, of] of [["engine", engine], ["structure", structure], ["armor", armor], ["sinks", sinks]] as const) {
    const tech = techOf(of);
    if (tech) partTech[part] = tech;
  }
  const sinkName = words(sinks, "type");
  const sinkKind = (/^(Double|Compact|Laser)\b/i.exec(sinkName)?.[1] ?? "Single") as BuilderMech["sinkKind"];
  // The file rates a Primitive 'Mech's engine by its speed; a unit file gives it as built, a fifth above that.
  const primitive = /^primitive/i.test(cockpit);

  // The write-up, in the parts a unit file has; the history goes with the deployment and the rest with the notable pilots.
  const text0 = child(root, "fluff");
  const part = (...names: string[]) => names.map((name) => plainText(words(text0, name))).filter((t) => t !== "").join(" ");
  const source = words(chosen, "source") || words(base, "source");
  const fluff = { capabilities: part("capabilities"), deployment: part("battlehistory", "deployment"), variants: part("variants"), notables: [part("notables", "additional"), ...(source ? [`Source, as the file gives it: ${source}.`] : [])].filter((t) => t !== "").join(" ") };
  const overview = part("overview");
  const quirks = [...new Set(childrenOf(child(text0, "quirks"), "quirk").flatMap((q) => quirksOf(words(q, "name"), chassisTech === "clan")))];

  const mech: BuilderMech = {
    tool: "Solaris Skunk Werks",
    chassis: root.getAttribute("name") ?? "",
    model: [root.getAttribute("model") ?? "", chosen?.getAttribute("name") ?? ""].join(" ").trim(),
    tons,
    walk: tons > 0 ? Math.floor(rating / tons) : 0,
    jump: numberOf(jets?.getAttribute("number")),
    ...(year > 0 ? { year } : {}),
    tech: /mixed/.test(techWords) ? "mixed" : unitTech,
    quad,
    omni,
    engine: engineKind,
    rating: primitive ? Math.ceil((rating * 1.2) / 5 - 1e-9) * 5 : rating,
    gyro: /^(?:extra-light|XL)$/i.test(gyro) ? "XL" : /^no$/i.test(gyro) ? "None" : gyro,
    structure: partKind(words(structure, "type"), /\s*Structure$/i),
    armor: partKind(words(armor, "type"), /\s*Armor$/i),
    ...(said(cockpitType, "commandconsole") ? { cockpit: "Command Console" } : cockpit && !/^standard/i.test(cockpit) ? { cockpit } : {}),
    heatSinks: numberOf(sinks?.getAttribute("number")),
    sinkKind,
    points: { HD: points("hd"), CT: points("ct"), LT: points("lt"), RT: points("rt"), LA: points("la"), RA: points("ra"), LL: points("ll"), RL: points("rl") },
    rear: { LT: points("ltr"), RT: points("rtr"), CT: points("ctr") },
    slots: emptySlots(),
    partTech,
    ...(overview ? { overview } : {}),
    fluff: Object.fromEntries(Object.entries(fluff).filter(([, t]) => t !== "")),
    ...(quirks.length > 0 ? { quirks } : {}),
    ...(said(cockpitType, "fhes") ? { headEjection: true } : {}),
    notes: [],
  };
  if (/^patchwork$/i.test(mech.armor)) {
    // Patchwork armor: each location's points carry its own kind and tech base.
    mech.patchwork = {};
    mech.patchworkTech = {};
    for (const loc of LOCATIONS) {
      const of = child(armor, loc.toLowerCase());
      mech.patchwork[loc] = partKind(of?.getAttribute("type") ?? "", /\s*Armor$/i);
      mech.patchworkTech[loc] = techOf(of) ?? unitTech;
    }
  }
  if (!/^(?:single|double|compact|laser) heat sink$/i.test(sinkName) && sinkName !== "") tell(mech, `The file's heat sinks are "${sinkName}". They are read as ${mech.sinkKind.toLowerCase()} heat sinks; check them.`);
  if (child(root, "fractional")) tell(mech, "The design uses fractional accounting, so its parts weigh a little less in the file than they do here.");

  const slots: Slots = mech.slots;
  const size = (loc: BuilderLocation) => (loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12);
  for (const loc of LOCATIONS) slots[loc] = Array.from({ length: size(loc) }, () => null);
  /** Fills slots from a first one on, past any that is taken; false when they run out. */
  const put = (loc: BuilderLocation, at: number, cell: Cell, length = 1): boolean => {
    const here = slots[loc];
    const free = here.flatMap((c, i) => (i >= at && c === null ? [i] : [])).slice(0, length);
    if (free.length < length || (length > 0 && free[0] !== at)) return false;
    for (const i of free) here[i] = cell;
    return true;
  };

  const spots = (of: Element | undefined) =>
    childrenOf(of, "location").flatMap((l) => {
      const loc = place(l.textContent);
      return loc ? [{ loc, at: numberOf(l.getAttribute("index")) }] : [];
    });

  // The fixed parts. A small cockpit has its sensors where the others have a free slot; a torso-mounted one leaves the head its two sensors.
  const torso = /^torso/i.test(cockpit);
  const head = torso ? ["Sensors", "Sensors"] : /^small/i.test(cockpit) ? ["Life Support", "Sensors", "Cockpit", "Sensors"] : ["Life Support", "Sensors", "Cockpit", undefined, "Sensors", "Life Support"];
  for (const [at, name] of head.entries()) if (name) put("HD", at, fixed(name));
  const leg = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
  for (const loc of quad ? (["LA", "RA", "LL", "RL"] as const) : (["LL", "RL"] as const)) for (const [at, name] of leg.entries()) put(loc, at, fixed(name));
  if (!quad)
    for (const [loc, lower, hand] of [
      ["LA", "lla", "lh"],
      ["RA", "rla", "rh"],
    ] as const) {
      put(loc, 0, fixed("Shoulder"));
      put(loc, 1, fixed("Upper Arm Actuator"));
      if (said(actuators, lower)) put(loc, 2, fixed("Lower Arm Actuator"));
      if (said(actuators, hand)) put(loc, 3, fixed("Hand Actuator"));
    }
  const gyroSlots = mech.gyro === "None" ? 0 : /^compact$/i.test(gyro) ? 2 : mech.gyro === "XL" ? 6 : 4;
  put("CT", 0, { kind: "engine" }, 3);
  if (gyroSlots > 0) put("CT", 3, { kind: "gyro" }, gyroSlots);
  if (engineKind !== "Compact") put("CT", 3 + gyroSlots, { kind: "engine" }, 3);
  const engineTech = partTech.engine ?? unitTech;
  const side = engineKind === "Light" ? 2 : engineKind === "XL" ? (engineTech === "clan" ? 2 : 3) : engineKind === "XXL" ? (engineTech === "clan" ? 4 : 6) : 0;
  if (side > 0) {
    put("LT", Math.max(0, numberOf(engine?.getAttribute("lsstart"))), { kind: "engine" }, side);
    put("RT", Math.max(0, numberOf(engine?.getAttribute("rsstart"))), { kind: "engine" }, side);
  }
  let named = 0;
  for (const { loc, at } of spots(cockpitPart)) put(loc, at, fixed(loc === "CT" ? (named++ === 0 ? "Cockpit" : "Sensors") : "Life Support"));

  for (const { loc, at } of spots(structure)) put(loc, at, { kind: "structure" });
  for (const { loc, at } of spots(armor)) put(loc, at, { kind: "armor", ...(mech.patchwork?.[loc] ? { type: mech.patchwork[loc], tech: mech.patchworkTech?.[loc] ?? unitTech } : {}) });

  /** The tech base of a weapon the design has, for its ammunition where the file does not say it. */
  const weaponTech = new Map<string, Tech>();
  for (const from of [base, chosen])
    for (const equipment of childrenOf(from, "equipment")) {
      const s = spelled(words(equipment, "name").split(" + ")[0] ?? "");
      if (!s.ammo && s.tech) weaponTech.set((s.names[0] ?? "").replace(/ Rifle$/, ""), s.tech);
    }
  const row = (names: string[], tech: Tech): EquipmentRow | undefined => {
    for (const t of [tech, tech === "clan" ? "inner-sphere" : "clan"] as const)
      for (const name of names) {
        const found = megamekRow(`${t === "clan" ? "CL" : "IS"} ${name}`, t, catalog, year > 0 ? year : null);
        if (found) return found;
      }
    return undefined;
  };
  /** The design so far, for the slots of an item that takes more on a heavier 'Mech or with more weapons (rules/formulas.ts). */
  const stand: MechRecord = {
    schema: 1,
    id: "",
    editionId: "total-warfare",
    name: { chassis: "", model: "" },
    techBase: unitTech,
    year: null,
    unitType: "mech",
    tons,
    configuration: quad ? "quad" : "biped",
    chassis: { engine: { type: ({ XL: "xl", XXL: "xxl", Light: "light", Compact: "compact", ICE: "ice", "Fuel Cell": "fuel-cell", Fission: "fission" } as Record<string, string>)[engineKind] ?? "standard", rating }, gyro: "standard", cockpit: "standard", structure: "standard", armorType: "standard", myomer: "standard", heatSinks: { type: "single", count: 10 } },
    armor: {},
    mounts: [],
    notes: {},
  };
  const mountOf = (found: EquipmentRow, tech: Tech, amount?: number): Mount => ({ id: `m${String(stand.mounts.length + 1)}`, equipmentId: found.id, name: found.name, techBase: tech, location: null, slot: null, ...(amount === undefined ? {} : { amount }) });
  const techFor = (s: Spelled): Tech => s.tech ?? (s.ammo ? weaponTech.get((s.names.at(-1) ?? "").replace(/ Ammo$/, "").replace(/ Rifle$/, "")) : undefined) ?? unitTech;
  for (const from of [base, chosen])
    for (const equipment of childrenOf(from, "equipment")) {
      const s = spelled(words(equipment, "name").split(" + ")[0] ?? "");
      const found = row(s.names, techFor(s));
      if (found?.directFire) stand.mounts.push(mountOf(found, techFor(s)));
    }
  const slotsOf = (found: EquipmentRow, tech: Tech, amount?: number): number => {
    if (typeof found.slots === "number") return Math.max(1, found.slots);
    return Math.max(1, Math.ceil(catalog.factsOf(mountOf(found, tech, amount), stand)?.slots ?? 1));
  };
  /** An OmniMech's file may name an item of the base again in a configuration, in the same slot: that is the one item. */
  const again = (name: string, loc: BuilderLocation, at: number, marks: { pod?: boolean }): boolean => {
    const cell = slots[loc][at];
    return marks.pod === true && cell?.kind === "item" && cell.name === name && cell.pod !== true;
  };
  const misfit = (name: string, loc: BuilderLocation) => {
    tell(mech, `${name} does not fit where the file puts it (${loc}), so it was left out. Add it in the editor.`);
  };
  /** Puts one of our items in, by name; the slots are the table's. */
  const item = (name: string, tech: Tech, loc: BuilderLocation, at: number, marks: { pod?: boolean; size?: number }): number => {
    const found = row([name], tech);
    const length = found ? slotsOf(found, tech, marks.size) : 1;
    const cell: Cell = { kind: "item", name: found?.name ?? name, tech: found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : tech, ...marks };
    if (put(loc, at, cell, length)) return length;
    if (!again(cell.name, loc, at, marks)) misfit(cell.name, loc);
    return 0;
  };

  // Artemis or Apollo on a whole design is one mark in the file; each launcher then has its own system beside it.
  const GUIDED: [mark: string, launcher: RegExp, name: string][] = [
    ["fcsa4", /^(?:LRM|SRM|MML|LRT|SRT) \d+$/, "Artemis IV"],
    ["fcsa5", /^(?:LRM|SRM|LRT|SRT) \d+$/, "Artemis V FCS"],
    ["fcsapollo", /^MRM \d+$/, "MRM Apollo FCS"],
  ];
  /** What the file gives a first slot, put in with the lowest first so nothing that follows an item is in its way. */
  for (const [from, pod] of [
    [base, false],
    [chosen, true],
  ] as const) {
    const marks = omni && pod ? { pod: true } : {};
    const guidance = GUIDED.filter(([mark]) => said(from, mark));
    for (const turret of childrenOf(from, "turret")) {
      // A head turret's own slot is in the center torso, a shoulder turret's in its side torso.
      const type = turret.getAttribute("type") ?? "";
      item(`BattleMech Turret (${/head/i.test(type) ? "Head" : quad ? "Quad" : "Shoulder"})`, unitTech, /left/i.test(type) ? "LT" : /right/i.test(type) ? "RT" : "CT", numberOf(turret.getAttribute("index")), marks);
    }
    for (const equipment of childrenOf(from, "equipment")) {
      const raw = words(equipment, "name");
      const [main = "", extra] = raw.split(" + ");
      const s = spelled(main);
      const tech = techFor(s);
      // "MG Array (3 Machine Gun)" is the array and its guns.
      const array = /^MG Array \((\d) (.+)\)$/.exec(s.names[0] ?? "");
      const own = spots(equipment);
      if (array) {
        for (const { loc, at } of own) {
          let next = at + item("Machine Gun Array", tech, loc, at, marks);
          for (let i = 0; i < Number(array[1]); i += 1) next += item(array[2] ?? "", tech, loc, next, marks);
        }
        continue;
      }
      const found = row(s.names, tech);
      const amount = numberOf(words(equipment, "tons")) || undefined;
      const special = s.names[0]?.startsWith("Ammo ATM-") ? s.names[0] : undefined;
      const name = special ?? found?.name ?? s.names[0] ?? main;
      const cell: Cell = {
        kind: "item",
        name,
        tech: found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : tech,
        ...(s.rear ? { rear: true } : {}),
        ...(s.turret ? { turret: true } : {}),
        ...(amount !== undefined && found?.amount ? { size: amount } : {}),
        ...marks,
      };
      // A weapon split over two locations gives each one's share.
      const split = childrenOf(equipment, "splitlocation").flatMap((of) => {
        const loc = place(of.textContent);
        return loc ? [{ loc, at: numberOf(of.getAttribute("index")), slots: numberOf(of.getAttribute("number")) }] : [];
      });
      const length = found ? slotsOf(found, tech, amount) : 1;
      if (split.length === 0 && own.length === 0) tell(mech, `The file does not say where the ${name} is, so it was left out. Add it in the editor.`);
      for (const { loc, at, slots: n } of split.length > 0 ? split : own.map((o) => ({ ...o, slots: length }))) {
        // The file puts a tool in the hand's slot of an arm it still gives a hand.
        if (slots[loc][at]?.kind === "fixed" && !quad && (loc === "LA" || loc === "RA") && at >= 2) for (let i = at; i <= 3; i += 1) if (slots[loc][i]?.kind === "fixed") slots[loc][i] = null;
        if (!put(loc, at, cell, n)) {
          if (!again(name, loc, at, marks)) misfit(name, loc);
          continue;
        }
        let next = at + n;
        if (extra) next += item(ours(extra), tech, loc, next, marks);
        if (s.insulated) next += item("Laser Insulator", tech, loc, next, marks);
        for (const [, launcher, system] of guidance) if (launcher.test(name)) next += item(system, tech, loc, next, marks);
      }
    }
    // Equipment spread over the 'Mech a slot at a time.
    for (const spread of childrenOf(from, "multislot")) {
      const called = spread.getAttribute("name") ?? "";
      const name = /^chameleon/i.test(called) ? "Chameleon Light Polarization Shield" : /^null/i.test(called) ? "Null-Signature System" : /^void/i.test(called) ? "Void-Signature System" : /^blue shield/i.test(called) ? "Blue Shield Particle Field Damper" : called;
      for (const { loc, at } of spots(spread)) if (!put(loc, at, { kind: "item", name, tech: unitTech, ...marks })) misfit(name, loc);
    }
    // An actuator enhancement takes a slot for each weight class (rules/formulas.ts, "aes-slots").
    for (const aes of childrenOf(from, "arm_aes")) {
      const loc = place(aes.getAttribute("location"));
      if (loc) item("Actuator Enhancement System (Arm)", unitTech, loc, numberOf(aes.getAttribute("index")), marks);
    }
    for (const aes of childrenOf(from, "leg_aes")) for (const { loc, at } of spots(aes)) item("Actuator Enhancement System (Leg)", unitTech, loc, at, marks);
    for (const wing of childrenOf(from, "partialwing"))
      for (const [loc, start] of [["LT", "lsstart"], ["RT", "rsstart"]] as const) item("Partial Wing", techOf(wing, "tech") ?? unitTech, loc, numberOf(wing.getAttribute(start)), marks);
    for (const booster of childrenOf(from, "jumpbooster"))
      for (const loc of quad ? (["LA", "RA", "LL", "RL"] as const) : (["LL", "RL"] as const)) item("Mechanical Jump Booster", unitTech, loc, 4, { ...marks, size: numberOf(booster.getAttribute("mp")) });
    for (const trap of childrenOf(from, "boobytrap")) item("Booby Trap", unitTech, "CT", numberOf(trap.getAttribute("index")), marks);
    const heat = child(from, "heatsinks");
    const sinkTech = partTech.sinks ?? unitTech;
    const sinkSlots = sinkKind === "Double" ? (sinkTech === "clan" ? 2 : 3) : sinkKind === "Laser" ? 2 : 1;
    for (const { loc, at } of spots(heat)) if (!put(loc, at, { kind: "sink", tech: sinkTech, ...marks }, sinkSlots)) misfit("A heat sink", loc);
    const jump = child(from, "jumpjets");
    const jetName = words(jump, "type").replace(/^(?:Standard|Mech) /, "");
    for (const { loc, at } of spots(jump)) item(jetName, unitTech, loc, at, marks);
  }
  for (const enhancement of childrenOf(root, "enhancement")) {
    const type = words(enhancement, "type");
    const name = type === "TSM" ? "Triple-Strength Myomer" : type === "Industrial TSM" ? "Industrial Triple-Strength Myomer" : type;
    if (type !== "MASC") mech.myomer = type === "TSM" ? "Triple-Strength" : "Industrial Triple-Strength";
    for (const { loc, at } of spots(enhancement)) if (!put(loc, at, { kind: "item", name, tech: techOf(enhancement) ?? unitTech })) misfit(name, loc);
  }
  if (said(cockpitType, "ejectionseat")) {
    const at = slots.HD.indexOf(null);
    if (at >= 0) item("Ejection Seat", unitTech, "HD", at, {});
    else tell(mech, "The file has an ejection seat, for which the head has no free slot here. It was left out.");
  }
  // A command console is a second cockpit in the head, which the file does not place.
  if (mech.cockpit === "Command Console") {
    const at = slots.HD.indexOf(null);
    if (at >= 0) slots.HD[at] = fixed("Cockpit");
    else tell(mech, "The file has a command console, for which the head has no free slot here. Place it in the editor.");
  }
  // Armored components, by the slot; an item is armored whole.
  for (const from of [base, chosen])
    for (const { loc, at } of spots(child(from, "armored_locations"))) {
      const cell = slots[loc][at];
      if (cell && cell.kind !== "structure" && cell.kind !== "armor" && cell.kind !== "sink") slots[loc][at] = cell.kind === "item" ? cell : { ...cell, armored: true };
      if (cell?.kind === "item") cell.armored = true;
    }
  return mech;
}
