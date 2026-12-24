// The tables the aerospace .blk reader and writer share (rules/aero-blk-read.ts, rules/aero-blk-write.ts): MegaMek's unit types, equipment blocks,
// armor and engine codes and transporter keywords, and the figures of a record both of them work out the same way. The tags and codes are those of
// MegaMek's loaders and its own files, read on 2026-12-08.
import { craftArmorPointsPerTon, fighterArmorPointsPerTon } from "../data/aero";
import type { AeroType } from "../data/aero";
import { capitalArmor, capitalFuelPoints, capitalHeat, craftArmor, craftFuelPoints, craftHeat, fighterArmor, fighterHeat, fuelPoints, vesselGroup } from "./aero";
import type { AeroRecord } from "./aero";
import type { Catalog, EquipmentRow } from "./catalog";

/** MegaMek's `<UnitType>` words and our unit types. */
export const UNIT_TYPES: [word: string, type: AeroType][] = [
  ["AeroSpaceFighter", "aerospace-fighter"],
  ["ConvFighter", "conventional-fighter"],
  ["SmallCraft", "small-craft"],
  ["Dropship", "dropship"],
  ["Jumpship", "jumpship"],
  ["Warship", "warship"],
  ["SpaceStation", "space-station"],
];

export const isFighter = (type: string): boolean => type === "aerospace-fighter" || type === "conventional-fighter";
export const isCraft = (type: string): boolean => type === "small-craft" || type === "dropship";
export const isCapital = (type: string): boolean => type === "jumpship" || type === "warship" || type === "space-station";

export interface EquipmentBlock {
  tag: string;
  /** MegaMek's abbreviation of the location, as a weapon quirk names it. */
  abbr: string;
  /** Our arc for the front mounts and, where a "(R) " mount sits in another arc, for those. */
  arc: string;
  rearArc?: string;
}

/** The equipment blocks of a unit type, in the order MegaMek writes them. `sides` are the arcs of a craft whose record has six (a spheroid). */
export function equipmentBlocks(type: string, sixArcs: boolean): EquipmentBlock[] {
  const block = (tag: string, abbr: string, arc: string, rearArc?: string): EquipmentBlock => ({ tag: `${tag} Equipment`, abbr, arc, ...(rearArc === undefined ? {} : { rearArc }) });
  if (isFighter(type)) return [block("Nose", "NOS", "NO"), block("Left Wing", "LWG", "LW"), block("Right Wing", "RWG", "RW"), block("Aft", "AFT", "AF"), block("Wings", "WNG", "WG"), block("Fuselage", "FSLG", "FU")];
  if (isCraft(type)) {
    const side = (tag: string, abbr: string, s: "L" | "R") => (sixArcs ? block(tag, abbr, `F${s}`, `A${s}`) : block(tag, abbr, `${s}W`));
    return [block("Nose", "NOS", "NO"), side("Left Side", "LS", "L"), side("Right Side", "RS", "R"), block("Aft", "AFT", "AF"), block("Hull", "HULL", "FU")];
  }
  const capital = [block("Nose", "NOS", "NO"), block("Left Front Side", "FLS", "FL"), block("Right Front Side", "FRS", "FR"), block("Aft", "AFT", "AF"), block("Aft Left Side", "ALS", "AL"), block("Aft Right Side", "ARS", "AR"), block("Hull", "HULL", "FU")];
  return type === "warship" ? [...capital, block("Left Broadsides", "LBS", "LB"), block("Right Broadsides", "RBS", "RB")] : capital;
}

/** Our armor locations in the order of the `<armor>` block. MegaMek's loader takes the second figure as the right side. */
export function armorOrder(type: string, sixArcs: boolean): string[] {
  if (isCapital(type)) return ["NO", "FL", "FR", "AF", "AL", "AR"];
  return isCraft(type) && sixArcs ? ["NO", "RS", "LS", "AF"] : ["NO", "RW", "LW", "AF"];
}

/** MegaMek's armor codes and our armor type ids, for the Inner Sphere and the Clan. */
const ARMOR_CODES: [code: number, is: string, clan?: string][] = [
  [0, "standard"],
  [41, "standard"],
  [19, "ferro-aluminum", "ferro-aluminum-clan"],
  [20, "heavy-ferro-aluminum"],
  [21, "light-ferro-aluminum"],
  [16, "ferro-lamellor"],
  [3, "laser-reflective", "laser-reflective-clan"],
  [2, "reactive", "reactive-clan"],
  [22, "vehicular-stealth"],
  [23, "anti-penetrative-ablation"],
  [26, "ballistic-reinforced"],
  [11, "ferro-carbide"],
  [12, "lamellor-ferro-carbide"],
  [13, "improved-ferro-aluminum"],
  [27, "ferro-aluminum-prototype"],
  [39, "primitive-fighter"],
  [40, "primitive-aerospace"],
];

export const armorTypeOfCode = (code: number, clan: boolean): string => {
  const found = ARMOR_CODES.find(([c]) => c === code);
  return found ? ((clan ? found[2] : undefined) ?? found[1]) : `megamek-armor-${String(code)}`;
};

/** The code to write for an armor type: the one the file had where it still means the type, else the unit's usual one (41, Aerospace, for a craft). */
export function armorCodeOf(type: string, unitType: string, kept?: number): number | undefined {
  if (kept !== undefined && (armorTypeOfCode(kept, false) === type || armorTypeOfCode(kept, true) === type)) return kept;
  if (type === "standard") return isFighter(unitType) ? 0 : 41;
  const found = ARMOR_CODES.find(([, is, clan]) => is === type || clan === type);
  if (found) return found[0];
  const other = /^megamek-armor-(\d+)$/.exec(type)?.[1];
  return other === undefined ? undefined : Number(other);
}

/** Whether an armor type id is the Clan's own. */
export const clanArmor = (type: string): boolean => type.endsWith("-clan") || type === "ferro-lamellor";

/** TechConstants levels that are the Clan's. */
export const CLAN_TECH_LEVELS = [2, 6, 8, 10];

/** MegaMek's engine codes for a fighter. */
export const ENGINES: [code: number, id: string, clan?: string][] = [
  [0, "standard"],
  [1, "ice"],
  [2, "xl", "xl-clan"],
  [3, "xxl", "xxl-clan"],
  [4, "light"],
  [5, "compact"],
  [6, "fuel-cell"],
  [7, "fission"],
];

/** Transport bays counted in cubicles: MegaMek's keyword and our bay kind. */
export const UNIT_BAYS: [keyword: string, kind: string][] = [
  ["mekbay", "mech"],
  // Older files spell it so; the first one is what we write.
  ["mechbay", "mech"],
  ["asfbay", "fighter"],
  ["smallcraftbay", "small-craft"],
  ["protomekbay", "protomech"],
  ["lightvehiclebay", "vehicle-light"],
  ["heavyvehiclebay", "vehicle-heavy"],
  ["superheavyvehiclebay", "vehicle-superheavy"],
];

/** Cargo bays: our `cargo` word and the cargo a ton of bay holds (TechManual p. 239; the last two have no figure here and count a ton a ton). */
export const CARGO: [keyword: string, cargo: string | undefined, factor: number][] = [
  ["cargobay", undefined, 1],
  ["liquidcargobay", "liquid", 0.91],
  ["insulatedcargobay", "insulated", 0.87],
  ["refrigeratedcargobay", "refrigerated", 1],
  ["livestockcargobay", "livestock", 1],
];

export const INFANTRY: Record<string, string> = { foot: "Foot", jump: "Jump", motorized: "Motorized", mechanized: "Mechanized" };

/** Transporters we have no bay kind of the books for; kept as bays of these kinds. */
export const OTHER_BAYS: [keyword: string, kind: string][] = [
  ["troopspace", "troop-space"],
  ["standardseats", "seats-standard"],
  ["pillionseats", "seats-pillion"],
  ["ejectionseats", "seats-ejection"],
];

/** Quarters by MegaMek's keyword: our key, and the catalog row that says what a person's quarters weigh. */
export const QUARTERS: [keyword: string, key: string][] = [
  ["steeragequarters", "steerage"],
  ["2ndclassquarters", "second-class"],
  ["crewquarters", "second-class"],
  ["1stclassquarters", "first-class"],
];
export const quartersTons = (key: string, catalog: Catalog): number => {
  const tons = catalog.byId(`quarters-${key}-is`)?.tons;
  return typeof tons === "number" && tons > 0 ? tons : key === "steerage" ? 5 : key === "first-class" ? 10 : 7;
};

export const REPAIR: [keyword: string, system: string][] = [
  ["navalrepairunpressurized", "repair-unpressurized"],
  ["navalrepairpressurized", "repair-pressurized"],
  ["reinforcedrepairfacility", "repair-reinforced"],
];

export const gravDeckKind = (metres: number): string => (metres < 100 ? "grav-deck-small" : metres <= 250 ? "grav-deck-medium" : "grav-deck-large");
export const GRAV_DECKS: [kind: string, metres: number][] = [["grav-deck-small", 50], ["grav-deck-medium", 150], ["grav-deck-large", 300]];

/** The head counts a large craft's file holds beyond its crew, by their tags. */
export const COUNT_TAGS = ["officers", "gunners", "passengers", "marines", "battlearmor", "otherpassenger", "other_crew"] as const;

export const isLifeboat = (id: string | null): boolean => /^lifeboat-/.test(id ?? "");
export const isEscapePod = (id: string | null): boolean => /^escape-pod-/.test(id ?? "");

// ---- Figures of a record -----------------------------------------------------------------------------------------------------------

/** The heat sinks the engine gives free. */
export function freeSinks(record: AeroRecord): number {
  const bare = { ...record, heatSinks: { ...record.heatSinks, count: 0 } };
  const group = vesselGroup(record);
  const heat = group === "craft" ? craftHeat(bare) : group === "capital" ? capitalHeat(bare) : fighterHeat(bare);
  return heat?.free ?? 0;
}

/** Fuel points a ton, or undefined where the edition prints none for the unit. */
export function fuelPerTon(record: AeroRecord): number | undefined {
  const one = { ...record, fuelTons: 1 };
  const group = vesselGroup(record);
  const points = group === "craft" ? craftFuelPoints(one) : group === "capital" ? capitalFuelPoints(one) : fuelPoints(one);
  return points === null || points <= 0 ? undefined : points;
}

/** The armor tons a unit's points take: the points past the free ones, up to the half ton. Zero where the type has no figure here. */
export function armorTonsFor(record: AeroRecord): number {
  const group = vesselGroup(record);
  const bare = { ...record, armor: { ...record.armor, tons: 0 } };
  const figures = group === "craft" ? craftArmor(bare) : group === "capital" ? capitalArmor(bare) : undefined;
  const perTon = figures === undefined ? fighterArmorPointsPerTon(record.armor.type, record.editionId) : (figures?.perTon ?? craftArmorPointsPerTon(record.armor.type, record.editionId, record.shape ?? "aerodyne", record.tons, record.techBase));
  const free = figures === undefined ? fighterArmor(bare).free : (figures?.free ?? 0);
  if (perTon === undefined || perTon === null || perTon <= 0) return 0;
  const points = Object.values(record.armor.points).reduce((sum, n) => sum + n, 0);
  return Math.max(0, Math.ceil(Math.round(((points - free) / perTon) * 2 * 1e6) / 1e6) / 2);
}

/** The shots a ton of an ammunition row (or of the standard ammunition a special bin is loaded as) holds, or undefined where the tables give none. */
export function shotsPerTon(row: EquipmentRow, loadedAs: string | undefined, catalog: Catalog): number | undefined {
  const standard = loadedAs === undefined ? undefined : catalog.byId(loadedAs);
  if (row.tonsPerShot !== undefined && row.tonsPerShot > 0) return 1 / row.tonsPerShot;
  const shots = standard?.shotsPerTon ?? standard?.shots ?? row.shotsPerTon ?? row.shots;
  return shots === undefined || shots <= 0 ? undefined : shots;
}
