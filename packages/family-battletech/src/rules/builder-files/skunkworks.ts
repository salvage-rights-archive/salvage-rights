// What the XML files of the old builders share, Solaris Skunk Werks' 'Mechs (.ssw), Solaris Armor Werks' vehicles (.saw) and RemLab's 'Mechs: the XML, and the programs' names for equipment and quirks as our tables spell them.
import { QUIRKS } from "../../data/quirks";
import { SSW_AMMUNITION, SSW_NAMES } from "../../data/ssw-gear-rows";
import type { Catalog, EquipmentRow } from "../catalog";
import type { MechRecord, Mount } from "../mech";
import { megamekRow } from "../megamek/names";
import type { Tech } from "./mech";

export const child = (of: Element | undefined, name: string): Element | undefined => (of ? [...of.children].find((c) => c.tagName.toLowerCase() === name) : undefined);
export const childrenOf = (of: Element | undefined, name: string): Element[] => (of ? [...of.children].filter((c) => c.tagName.toLowerCase() === name) : []);
export const words = (of: Element | undefined, name: string): string => (child(of, name)?.textContent ?? "").trim();
export const numberOf = (text: string | null | undefined): number => {
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
};
export const said = (of: Element | undefined, name: string): boolean => of?.getAttribute(name)?.toUpperCase() === "TRUE";
export const techOf = (of: Element | undefined, name = "techbase"): Tech | undefined => (of?.getAttribute(name) === "1" ? "clan" : of?.getAttribute(name) === "0" ? "inner-sphere" : undefined);

/** The file's own element, by its name; throws when the file has another. */
export function parseXml(text: string, tag: string): Element {
  // Some of the program's files hold an "&" it did not escape, and a few lost the start of the picture's attribute.
  const sound = text.replace(/&(?!(?:#\d+|#x[0-9a-f]+|\w+);)/gi, "&amp;").replace(/\bsswimage(?!\s*=)[^"<>]*"/, "");
  const root = new DOMParser().parseFromString(sound, "text/xml").documentElement as Element | null;
  // A browser that meets an error reads as far as it got and leaves its own word for it in the document.
  if (root?.tagName.toLowerCase() !== tag || root.getElementsByTagName("parsererror").length > 0 || !sound.toLowerCase().includes(`</${tag}>`)) throw new RangeError(`no whole ${tag} element`);
  return root;
}

export const plainText = (text: string): string => text.replace(/:(?:br|tab):/g, " ").trim();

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
export const ours = (name: string): string => NAMES.reduce((text, [from, to]) => text.replace(from, to), name);

export interface Spelled {
  /** Our names to try, in order. */
  names: string[];
  /** The tech base the file names. */
  tech?: Tech;
  rear: boolean;
  turret: boolean;
  insulated: boolean;
  ammo: boolean;
  /** A special load of the weapons list's, of which we have the standard one alone. */
  load?: string;
}

/** "(R) (IS) @ MML-7 (LRM)" as our tables spell it. */
export function spelled(raw: string): Spelled {
  let name = raw.trim();
  const has = (mark: string): boolean => {
    const found = name.startsWith(`(${mark})`);
    if (found) name = name.slice(mark.length + 2).trim();
    return found;
  };
  const rear = has("R");
  const turret = has("T");
  // A weapon of the list that players loaded into the program (data/ssw-gear-rows.ts), or its ammunition.
  const listed = SSW_NAMES.get(name);
  if (listed) return { names: [listed[0]], tech: listed[1], rear, turret, insulated: false, ammo: false };
  const fed = SSW_AMMUNITION.get(name);
  if (fed) return { names: [...fed[0]], ...(has("IS") ? { tech: "inner-sphere" as const } : has("CL") ? { tech: "clan" as const } : {}), rear, turret, insulated: false, ammo: true, ...(fed[1] ? { load: fed[1] } : {}) };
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
export function quirksOf(name: string, clan: boolean): string[] {
  const plain = name.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (plain === "battlefists") return ["battle_fists_la", "battle_fists_ra"];
  if (plain === "commandbattlemech") return ["command_mech"];
  if (plain === "rugged") return ["rugged_1"];
  if (plain === "ubiquitous") return [clan ? "ubiquitous_clan" : "ubiquitous_is"];
  if (plain === "badreputation") return [clan ? "bad_rep_clan" : "bad_rep_is"];
  const id = quirkIds.get(plain);
  return id === undefined ? [] : [id];
}

/** Finds our row for a name of the program's, in the tech base it names first and then the other. */
export const rowFinder =
  (catalog: Catalog, year: number) =>
  (names: string[], tech: Tech): EquipmentRow | undefined => {
    for (const t of [tech, tech === "clan" ? "inner-sphere" : "clan"] as const)
      for (const name of names) {
        const found = megamekRow(`${t === "clan" ? "CL" : "IS"} ${name}`, t, catalog, year > 0 ? year : null);
        if (found) return found;
      }
    return undefined;
  };

const ENGINE_TYPES: Record<string, string> = { XL: "xl", XXL: "xxl", Light: "light", Compact: "compact", ICE: "ice", "Fuel Cell": "fuel-cell", Fission: "fission" };
/** How many slots our items take in a design whose file does not say: some take more on a heavier 'Mech, and a targeting computer more for the weapons it aims
 * (rules/formulas.ts), so `arm` tells it each weapon first. */
export function slotCounter(catalog: Catalog, of: { tech: Tech; tons: number; quad: boolean; engine: string; rating: number }) {
  const stand: MechRecord = {
    schema: 1,
    id: "",
    editionId: "total-warfare",
    name: { chassis: "", model: "" },
    techBase: of.tech,
    year: null,
    unitType: "mech",
    tons: of.tons,
    configuration: of.quad ? "quad" : "biped",
    chassis: { engine: { type: ENGINE_TYPES[of.engine] ?? "standard", rating: of.rating }, gyro: "standard", cockpit: "standard", structure: "standard", armorType: "standard", myomer: "standard", heatSinks: { type: "single", count: 10 } },
    armor: {},
    mounts: [],
    notes: {},
  };
  const mountOf = (found: EquipmentRow, tech: Tech, amount?: number): Mount => ({ id: `m${String(stand.mounts.length + 1)}`, equipmentId: found.id, name: found.name, techBase: tech, location: null, slot: null, ...(amount === undefined ? {} : { amount }) });
  return {
    arm(found: EquipmentRow, tech: Tech): void {
      if (found.directFire) stand.mounts.push(mountOf(found, tech));
    },
    slotsOf(found: EquipmentRow, tech: Tech, amount?: number): number {
      if (typeof found.slots === "number") return Math.max(1, found.slots);
      return Math.max(1, Math.ceil(catalog.factsOf(mountOf(found, tech, amount), stand)?.slots ?? 1));
    },
  };
}
