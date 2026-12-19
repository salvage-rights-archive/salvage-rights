// Solaris Skunk Werks' 'Mech file (.ssw): XML that names each item and the first slot it takes. The slots it fills are our equipment table's, since the file does
// not say how many there are, and the engine, gyro, cockpit and actuators have their usual places.
import type { Catalog, EquipmentRow } from "../catalog";
import { megamekRow } from "../megamek/names";
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Slots, Tech } from "./mech";

const LOCATIONS: BuilderLocation[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"];
const place = (text: string | null): BuilderLocation | undefined => LOCATIONS.find((l) => l === (text ?? "").trim());

const child = (of: Element | undefined, name: string): Element | undefined => (of ? [...of.children].find((c) => c.tagName.toLowerCase() === name) : undefined);
const childrenOf = (of: Element | undefined, name: string): Element[] => (of ? [...of.children].filter((c) => c.tagName.toLowerCase() === name) : []);
const words = (of: Element | undefined, name: string): string => (child(of, name)?.textContent ?? "").trim();
const numberOf = (text: string | null | undefined): number => {
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
};
const said = (of: Element | undefined, name: string): boolean => of?.getAttribute(name)?.toUpperCase() === "TRUE";
const techOf = (of: Element | undefined): Tech | undefined => (of?.getAttribute("techbase") === "1" ? "clan" : of?.getAttribute("techbase") === "0" ? "inner-sphere" : undefined);

/** "(R) (IS) @ MML-7 (LRM)" as our tables spell it: the candidates in order, the tech base and the rear mark. */
function spelled(raw: string, unitTech: Tech): { names: string[]; tech: Tech; rear: boolean } {
  let name = raw.trim();
  const rear = /^\(R\)\s*/.test(name);
  name = name.replace(/^\((?:R|T)\)\s*/, "");
  const tag = /^\((IS|CL)\)\s*/.exec(name);
  const tech: Tech = tag ? (tag[1] === "CL" ? "clan" : "inner-sphere") : unitTech;
  name = name.slice(tag?.[0].length ?? 0);
  const ammo = name.startsWith("@");
  // Missile launchers are written "LRM-10" here and "LRM 10" in our tables.
  name = name.replace(/^@\s*/, "").replace(/\b(LRM|SRM|MRM|LRT|SRT|MML|ATM|Streak)-(\d+)/g, "$1 $2").replace(/^AC\//, "Autocannon/").replace(/^Hyper Assault/, "Hyper-Assault").replace(/^ER (Small|Medium|Large) Pulse Laser$/, "ER Pulse Laser, $1").replace(/^Heavy (Small|Medium|Large) Laser$/, "Heavy $1 Laser");
  if (!ammo) return { names: [name], tech, rear };
  const kind = /\s*\(([^)]*)\)\s*$/.exec(name);
  const weapon = kind ? name.slice(0, kind.index) : name;
  const load = /\bLRM\b/.test(kind?.[1] ?? "") ? " LRM" : /\bSRM\b/.test(kind?.[1] ?? "") ? " SRM" : /^Cluster$/.test(kind?.[1] ?? "") ? " Cluster" : "";
  return { names: [`${weapon}${load} Ammo`, `${weapon} Ammo`], tech, rear };
}

export function readSsw(text: string, catalog: Catalog): BuilderMech {
  const root = new DOMParser().parseFromString(text, "text/xml").documentElement as Element | null;
  if (root?.tagName.toLowerCase() !== "mech") throw new RangeError("no mech element");
  const techWords = words(root, "techbase").toLowerCase();
  const clan = techWords === "clan";
  const unitTech: Tech = clan ? "clan" : "inner-sphere";
  const engine = child(root, "engine");
  const engineName = (engine?.textContent ?? "").trim();
  const engineKind = /\bXXL\b/i.test(engineName) ? "XXL" : /\bXL\b/i.test(engineName) ? "XL" : /\blight\b/i.test(engineName) ? "Light" : /\bcompact\b/i.test(engineName) ? "Compact" : /I\.?C\.?E|combustion/i.test(engineName) ? "ICE" : "Fusion";
  const gyro = /^(\S+)/.exec(words(root, "gyro"))?.[1] ?? "Standard";
  const cockpit = words(child(root, "cockpit"), "type");
  const structure = child(root, "structure");
  const armor = child(root, "armor");
  const points = (name: string) => numberOf(words(armor, name));
  const tons = numberOf(root.getAttribute("tons"));
  const rating = numberOf(engine?.getAttribute("rating"));
  const base = child(root, "baseloadout");
  const omni = said(root, "omnimech");
  const loadouts = omni ? childrenOf(root, "loadout") : [];
  const chosen = loadouts[0];
  const last = <T>(of: (from: Element | undefined) => T | undefined): T | undefined => of(chosen) ?? of(base);
  const sinks = last((from) => child(from, "heatsinks"));
  const jets = last((from) => child(from, "jumpjets"));
  const actuators = last((from) => child(from, "actuators"));
  const quad = /quad/i.test(words(root, "motive_type"));
  const year = numberOf(words(root, "year"));
  const fluff = words(child(root, "fluff"), "overview").replace(/:(?:br|tab):/g, " ");
  const partKind = (of: Element | undefined, drop: RegExp) => words(of, "type").replace(drop, "").replace("Endo-Steel", "Endo Steel").trim() || "Standard";
  const partTech: BuilderMech["partTech"] = {};
  for (const [part, of] of [["engine", engine], ["structure", structure], ["armor", armor], ["sinks", sinks]] as const) {
    const tech = techOf(of);
    if (tech) partTech[part] = tech;
  }
  const sinkName = words(sinks, "type");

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
    rating,
    gyro: /^(?:extra-light|XL)$/i.test(gyro) ? "XL" : gyro,
    structure: partKind(structure, /\s*Structure$/i),
    armor: partKind(armor, /\s*Armor$/i),
    ...(cockpit && !/^standard/i.test(cockpit) ? { cockpit: said(child(child(root, "cockpit"), "type"), "commandconsole") ? "Command Console" : cockpit } : {}),
    heatSinks: numberOf(sinks?.getAttribute("number")),
    sinkKind: /double/i.test(sinkName) ? "Double" : "Single",
    points: { HD: points("hd"), CT: points("ct"), LT: points("lt"), RT: points("rt"), LA: points("la"), RA: points("ra"), LL: points("ll"), RL: points("rl") },
    rear: { LT: points("ltr"), RT: points("rtr"), CT: points("ctr") },
    slots: emptySlots(),
    partTech,
    ...(fluff.trim() ? { overview: fluff } : {}),
    notes: [],
  };
  if (!/^(?:single|double) heat sink$/i.test(sinkName) && sinkName !== "") tell(mech, `The file's heat sinks are "${sinkName}". They are read as ${mech.sinkKind.toLowerCase()} heat sinks; check them.`);
  if (loadouts.length > 1) {
    const rest = loadouts.slice(1).map((l) => l.getAttribute("name") ?? "unnamed");
    tell(mech, `The file holds ${String(loadouts.length)} configurations. We read the first, ${chosen?.getAttribute("name") ?? "unnamed"}; ${rest.join(", ")} ${rest.length === 1 ? "is" : "are"} not read.`);
  }

  const slots: Slots = mech.slots;
  const size = (loc: BuilderLocation) => (loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12);
  for (const loc of LOCATIONS) slots[loc] = Array.from({ length: size(loc) }, () => null);
  /** Fills slots from a first one on; false when one is already taken or past the end. */
  const put = (loc: BuilderLocation, at: number, cell: Cell, length = 1): boolean => {
    const here = slots[loc];
    for (let i = at; i < at + length; i += 1) if (i >= here.length || here[i] !== null) return false;
    for (let i = at; i < at + length; i += 1) here[i] = cell;
    return true;
  };

  // The fixed parts.
  for (const [at, name] of ["Life Support", "Sensors", "Cockpit", undefined, "Sensors", "Life Support"].entries()) if (name) put("HD", at, fixed(name));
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
  const gyroSlots = /^compact$/i.test(gyro) ? 2 : mech.gyro === "XL" ? 6 : 4;
  put("CT", 0, { kind: "engine" }, 3);
  put("CT", 3, { kind: "gyro" }, gyroSlots);
  if (engineKind !== "Compact") put("CT", 3 + gyroSlots, { kind: "engine" }, 3);
  const engineTech = partTech.engine ?? unitTech;
  const side = engineKind === "Light" ? 2 : engineKind === "XL" ? (engineTech === "clan" ? 2 : 3) : engineKind === "XXL" ? (engineTech === "clan" ? 4 : 6) : 0;
  if (side > 0) {
    put("LT", Math.max(0, numberOf(engine?.getAttribute("lsstart"))), { kind: "engine" }, side);
    put("RT", Math.max(0, numberOf(engine?.getAttribute("rsstart"))), { kind: "engine" }, side);
  }

  const spots = (of: Element | undefined) =>
    childrenOf(of, "location").flatMap((l) => {
      const loc = place(l.textContent);
      return loc ? [{ loc, at: numberOf(l.getAttribute("index")) }] : [];
    });
  for (const { loc, at } of spots(structure)) put(loc, at, { kind: "structure" });
  for (const { loc, at } of spots(armor)) put(loc, at, { kind: "armor" });
  const row = (names: string[], tech: Tech): EquipmentRow | undefined => {
    for (const t of [tech, tech === "clan" ? "inner-sphere" : "clan"] as const)
      for (const name of names) {
        const found = megamekRow(`${t === "clan" ? "CL" : "IS"} ${name}`, t, catalog, year > 0 ? year : null);
        if (found) return found;
      }
    return undefined;
  };
  const misfit = (name: string, loc: BuilderLocation) => {
    tell(mech, `${name} does not fit where the file puts it (${loc}), so it was left out. Add it in the editor.`);
  };

  // Artemis IV on a whole design is one mark in the file; each launcher then has its own system beside it.
  const launcher = /^(?:LRM|SRM|MML) \d+$/;
  for (const [from, pod] of [
    [base, false],
    [chosen, true],
  ] as const) {
    const marks = omni && pod ? { pod: true } : {};
    const artemis = said(from, "fcsa4");
    for (const equipment of childrenOf(from, "equipment")) {
      const raw = words(equipment, "name");
      const [main = "", extra] = raw.split(" + ");
      const { names, tech, rear } = spelled(main, unitTech);
      const found = row(names, tech);
      const name = found?.name ?? names[0] ?? main;
      const cell: Cell = { kind: "item", name, tech: found?.techBase === "clan" || found?.techBase === "inner-sphere" ? found.techBase : tech, ...(rear ? { rear: true } : {}), ...marks };
      const own = spots(equipment);
      // A weapon split over two locations gives each one's share.
      const split = childrenOf(equipment, "splitlocation").flatMap((s) => {
        const loc = place(s.textContent);
        return loc ? [{ loc, at: numberOf(s.getAttribute("index")), slots: numberOf(s.getAttribute("number")) }] : [];
      });
      let length = typeof found?.slots === "number" ? Math.max(1, found.slots) : 0;
      if (length === 0) {
        length = found && /targeting computer/i.test(found.name) ? numberOf(equipment.getAttribute("slots")) || 1 : 1;
        if (found && typeof found.slots !== "number") tell(mech, `The file does not say how many slots the ${found.name} takes. It is read with one; check it in the editor.`);
      }
      for (const { loc, at, slots: n } of split.length > 0 ? split : own.map((o) => ({ ...o, slots: length }))) {
        if (!put(loc, at, cell, n)) misfit(name, loc);
        else {
          let next = at + n;
          if (extra) {
            const other = row([extra], tech);
            if (put(loc, next, { kind: "item", name: other?.name ?? extra, tech, ...marks })) next += 1;
            else misfit(extra, loc);
          }
          if (artemis && launcher.test(name) && !put(loc, next, { kind: "item", name: "Artemis IV", tech, ...marks })) misfit("Artemis IV", loc);
        }
      }
    }
    // Equipment spread over the 'Mech a slot at a time.
    for (const spread of childrenOf(from, "multislot")) {
      const named = spread.getAttribute("name") ?? "";
      const name = /^chameleon/i.test(named) ? "Chameleon Light Polarization Shield" : /^null/i.test(named) ? "Null Signature System" : /^void/i.test(named) ? "Void Signature System" : named;
      for (const { loc, at } of spots(spread)) if (!put(loc, at, { kind: "item", name, tech: unitTech, ...marks })) misfit(name, loc);
    }
    // An arm's actuator enhancement takes a slot for each weight class (rules/formulas.ts, "aes-slots").
    for (const aes of childrenOf(from, "arm_aes")) {
      const loc = place(aes.getAttribute("location"));
      const name = "Actuator Enhancement System (Arm)";
      if (loc && !put(loc, numberOf(aes.getAttribute("index")), { kind: "item", name, tech: unitTech }, tons <= 35 ? 1 : tons <= 55 ? 2 : tons <= 75 ? 3 : 4)) misfit(name, loc);
    }
    if (childrenOf(from, "leg_aes").length > 0) tell(mech, "The file has an Actuator Enhancement System in the legs, which is not read. Add it in the editor.");
    const heat = child(from, "heatsinks");
    const sinkTech = partTech.sinks ?? unitTech;
    for (const { loc, at } of spots(heat)) if (!put(loc, at, { kind: "sink", tech: sinkTech }, mech.sinkKind === "Double" ? (sinkTech === "clan" ? 2 : 3) : 1)) misfit("A heat sink", loc);
    const jump = child(from, "jumpjets");
    const jetName = words(jump, "type").replace(/^Standard /, "").replace(/^Mech /, "");
    for (const { loc, at } of spots(jump)) if (!put(loc, at, { kind: "item", name: jetName, tech: unitTech, ...marks }, /improved/i.test(jetName) ? 2 : 1)) misfit(jetName, loc);
  }
  return mech;
}
