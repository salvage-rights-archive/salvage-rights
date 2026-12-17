// Terrain, buildings, skidding, fire, smoke and minefields for Alpha Strike play (ASCE pp. 34, 56-60, 72-74, 136-139, 166-168, 173, errata
// v7.02). The table has no map, so these are calculators: the players say what the ground is, the rules say what it costs. Pure.
import { asceCite } from "../data/alpha-strike";
import { findSpaName } from "../data/as-abilities";
import { check, choice, num, number, on, roll1, roll2, rolled, targetLine, type Calculator } from "./as-calc";

// ---- Terrain -------------------------------------------------------------------------------------------------------------------

/** Who is moving, for the terrain costs. */
export type MoverKind = "mech" | "proto" | "infantry" | "tracked" | "wheeled" | "hover" | "wige" | "naval" | "rail";

export const MOVERS: readonly (readonly [MoverKind, string])[] = [
  ["mech", "'Mech"], ["proto", "ProtoMech"], ["infantry", "Infantry"], ["tracked", "Tracked vehicle"], ["wheeled", "Wheeled vehicle"], ["hover", "Hovercraft"], ["wige", "WiGE on the ground"],
  ["naval", "Naval vessel"], ["rail", "Rail unit"],
];

export interface TerrainRow {
  id: string;
  name: string;
  /** Extra Move for each inch, by mover; a number is the same for everyone. Null: may not enter. */
  cost: number | Partial<Record<MoverKind, number | null>> & { others: number | null };
  /** Added to attacks into or through it. */
  attack: number;
  page: string;
  note?: string;
}

const NO_SHIPS = { naval: null } as const;
const NO_SHIPS_OR_TRAINS = { naval: null, rail: null } as const;
const WOODS_BARRED = { hover: null, wige: null, naval: null, rail: null, wheeled: null } as const;
const VEHICLES_BARRED = { ...WOODS_BARRED, tracked: null } as const;
const INFANTRY_ONLY = { ...VEHICLES_BARRED, mech: null, proto: null } as const;
const FLOATS = { hover: 0, wige: 0 } as const;
const LARGE = "A BattleMech with LG pays 1\" less.";

/** Basic, additional and advanced terrain with its Move cost and attack modifier (ASCE pp. 34, 56-60, 136-137). */
export const AS_TERRAIN: readonly TerrainRow[] = [
  { id: "clear", name: "Clear or paved", cost: { others: 0, ...NO_SHIPS }, attack: 0, page: "34" },
  { id: "rough", name: "Rough", cost: { others: 1, wheeled: null, ...NO_SHIPS }, attack: 0, page: "34" },
  { id: "rubble", name: "Rubble", cost: { others: 1, ...NO_SHIPS }, attack: 0, page: "34" },
  { id: "ultra-rough", name: "Ultra rough", cost: { others: 2, wheeled: null, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: LARGE },
  { id: "ultra-rubble", name: "Ultra rubble", cost: { others: 2, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: LARGE },
  { id: "light-woods", name: "Woods, or light woods", cost: { others: 1, infantry: 0, ...WOODS_BARRED }, attack: 1, page: "34, 136-137", note: "6\" of it blocks line of sight. Bicycles and monocycles may enter." },
  { id: "heavy-woods", name: "Heavy woods (optional)", cost: { others: 2, infantry: 1, ...VEHICLES_BARRED }, attack: 2, page: "136-137", note: `4" of it blocks line of sight. ${LARGE}` },
  { id: "ultra-woods", name: "Ultra-heavy woods (optional)", cost: { others: 3, ...INFANTRY_ONLY }, attack: 3, page: "136-137", note: "2\" of it blocks line of sight." },
  { id: "light-jungle", name: "Jungle, or light jungle", cost: { others: 2, ...VEHICLES_BARRED }, attack: 1, page: "57, 136-137", note: "6\" of it blocks line of sight." },
  { id: "heavy-jungle", name: "Heavy jungle (optional)", cost: { others: 3, ...VEHICLES_BARRED }, attack: 2, page: "136-137", note: `4" of it blocks line of sight. ${LARGE}` },
  { id: "ultra-jungle", name: "Ultra-heavy jungle (optional)", cost: { others: 4, ...INFANTRY_ONLY }, attack: 3, page: "136-137", note: "2\" of it blocks line of sight." },
  { id: "deep-snow", name: "Deep snow", cost: { others: 1, ...FLOATS, wheeled: null }, attack: 0, page: "56-57", note: "May bog down. A unit that overheats here sheds 1 more heat." },
  { id: "gravel", name: "Gravel piles", cost: { others: 1, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "56-57", note: "May bog down. Climbing the pile is paid on top." },
  { id: "heavy-industrial", name: "Heavy industrial zone", cost: { others: 0, mech: 1, ...NO_SHIPS_OR_TRAINS }, attack: 1, page: "57-58", note: "Blocks line of sight as woods do. A missed or area attack into it rolls 2D6: 5 or more does 1 damage to everything within 2\" and starts a fire." },
  { id: "ice", name: "Ice", cost: { others: 1, ...FLOATS, ...NO_SHIPS }, attack: 0, page: "57-59", note: "May break, unless it is frozen solid, and units may skid on it." },
  { id: "crust", name: "Magma crust", cost: { others: 0, infantry: null, wheeled: null, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 59", note: "May break and may bog down. 1 heat in the End Phase." },
  { id: "magma", name: "Liquid magma", cost: { others: null, mech: 1 }, attack: 0, page: "57, 59", note: "1 heat; may bog down; with no armor left, 1 damage and 1 more for every full 2\". Anything but a 'Mech is destroyed, and so is an IndustrialMech without SEAL or without armor." },
  { id: "mud", name: "Mud", cost: { others: 1, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: "May bog down." },
  { id: "fields", name: "Planted fields", cost: { others: 0, ...NO_SHIPS_OR_TRAINS }, attack: 1, page: "57, 60", note: "Only when 4\" or more of it lies between; 1 more against infantry in it. 12\" blocks line of sight." },
  { id: "rails", name: "Rails", cost: { others: 1, rail: 0, ...NO_SHIPS }, attack: 0, page: "57, 60" },
  { id: "sand", name: "Sand", cost: { others: 0, infantry: 1, wheeled: 1, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: "A wheeled unit with DUN pays nothing extra; one without it may bog down." },
  { id: "swamp", name: "Swamp", cost: { others: 2, mech: 1, proto: 1, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: "May bog down; a stuck unit that then rolls 12 is in quicksand." },
  { id: "tundra", name: "Tundra", cost: { others: 0, ...NO_SHIPS_OR_TRAINS }, attack: 0, page: "57, 60", note: "May bog down." },
  { id: "water-1", name: "Water, 1\" deep", cost: { others: null, mech: 1, proto: 1, ...FLOATS, naval: 0 }, attack: 0, page: "34", note: "Hovercraft, WiGEs and ships stay on the surface. Infantry need UMU; a vehicle with AMP pays 1\" more an inch on the surface." },
  { id: "water-2", name: "Water, 2\" deep or more", cost: { others: null, mech: 3, proto: 3, ...FLOATS, naval: 0 }, attack: 0, page: "34", note: "Along the bottom; with submarine movement there is no extra cost. An IndustrialMech needs SEAL, infantry UMU." },
];

// ---- Pilot abilities that make ground cheaper (pp. 92-101) ------------------------------------------------------------------------------

const ALL_WOODS = ["light-woods", "heavy-woods", "ultra-woods"];
const ALL_JUNGLE = ["light-jungle", "heavy-jungle", "ultra-jungle"];
const ULTRA_GROWTH = ["ultra-woods", "ultra-jungle"];
const ALL_ROCKS = ["rough", "rubble", "ultra-rough", "ultra-rubble"];
const BUILDINGS_TOO = "It counts in buildings as well.";

/** What each ability takes off the extra cost of an inch (never below 0), where, and what else it does for movement. */
const TERRAIN_SPAS: readonly { id: string; less: number; on: readonly string[]; also?: string }[] = [
  { id: "animal-mimicry", less: 2, on: ULTRA_GROWTH, also: BUILDINGS_TOO },
  { id: "natural-grace", less: 1, on: ULTRA_GROWTH, also: BUILDINGS_TOO },
  { id: "maneuvering-ace", less: 1, on: [...ALL_WOODS, ...ALL_JUNGLE] },
  { id: "terrain-master-forest-ranger", less: 1, on: [...ALL_WOODS, ...ALL_JUNGLE] },
  { id: "terrain-master-frogman", less: 1, on: ["water-1", "water-2"], also: "Only while it is fully submerged." },
  { id: "terrain-master-mountaineer", less: 1, on: ALL_ROCKS, also: "Level changes and climbing cost 1\" less for each inch too." },
  { id: "terrain-master-sea-monster", less: 1, on: ["water-1", "water-2"] },
  { id: "terrain-master-swamp-beast", less: 1, on: ["swamp", "mud"], also: "It never bogs down in mud or swamp." },
  { id: "light-horseman", less: 1, on: [...ALL_WOODS, "rough", "ultra-rough"] },
  { id: "foot-cavalry", less: 1, on: [...ALL_WOODS, ...ALL_JUNGLE, ...ALL_ROCKS], also: `${BUILDINGS_TOO} Level changes cost half.` },
];
/** Where a Cross-Country driver may go although the vehicle may not (p. 93). */
const CROSS_COUNTRY = ["light-woods", "heavy-woods", "rough", "rubble", "water-1"];

/** Extra Move an inch costs with a pilot ability: less in the ability's terrain, or a Cross-Country driver let in at double what a 'Mech pays. */
export function terrainCostWith(id: string, mover: MoverKind, spa: string): number | null {
  const plain = terrainCost(id, mover);
  if (spa === "cross-country") {
    const mech = terrainCost(id, "mech");
    return plain === null && CROSS_COUNTRY.includes(id) && mech !== null && ["tracked", "wheeled", "hover", "wige"].includes(mover) ? 2 * (1 + mech) - 1 : plain;
  }
  const row = TERRAIN_SPAS.find((t) => t.id === spa);
  return plain === null || !row?.on.includes(id) ? plain : Math.max(0, plain - row.less);
}

/** Extra Move an inch of this terrain costs, or null where this unit may not enter. */
export function terrainCost(id: string, mover: MoverKind): number | null {
  const row = AS_TERRAIN.find((t) => t.id === id);
  if (!row) return 0;
  if (typeof row.cost === "number") return row.cost;
  const own = row.cost[mover];
  return own === undefined ? row.cost.others : own;
}

export type BogTerrain = "swamp" | "tundra" | "crust" | "deep-snow" | "mud" | "gravel" | "sand" | "magma";

/** Bogging down (ASCE p. 60): the 2D6 target, or null for a unit that cannot bog down (hovercraft and WiGEs). */
export function bogTarget(skill: number, terrain: BogTerrain, legs: "two" | "three" | "four" | "none", floats: boolean): number | null {
  if (floats) return null;
  return skill + (["tundra", "crust", "deep-snow", "mud"].includes(terrain) ? 1 : 0) - (legs === "three" || legs === "four" ? 1 : 0);
}

/** Damage of a fall or a collapsing span: 1 for every 3 inches or part of them (ASCE p. 57). */
export const bridgeFall = (height: number): number => Math.ceil(Math.max(0, height) / 3);

// ---- Buildings (ASCE pp. 72-74, 138-139) ------------------------------------------------------------------------------------------

export interface BuildingRow {
  id: string;
  name: string;
  /** Low, usual and high construction factor. */
  cf: readonly [number, number, number];
  /** The Size it holds on one level; null holds anything. */
  capacity: number | null;
  move: number;
  infantry: number;
  others: number;
  /** Collapse damage for each 4 inches of height; 0 is 0*. */
  collapse: number;
}

export const AS_BUILDINGS: readonly BuildingRow[] = [
  { id: "light", name: "Light", cf: [1, 3, 5], capacity: 2, move: 1, infantry: 1, others: 0, collapse: 0 },
  { id: "medium", name: "Medium", cf: [2, 4, 8], capacity: 4, move: 2, infantry: 2, others: 1, collapse: 1 },
  { id: "heavy", name: "Heavy", cf: [6, 12, 18], capacity: 6, move: 3, infantry: 3, others: 2, collapse: 2 },
  { id: "hardened", name: "Hardened", cf: [10, 20, 40], capacity: 8, move: 4, infantry: 8, others: 4, collapse: 4 },
  { id: "brian-heavy", name: "Castle Brian, heavy", cf: [40, 80, 120], capacity: null, move: 3, infantry: 10, others: 10, collapse: 10 },
  { id: "brian-hardened", name: "Castle Brian, hardened", cf: [80, 160, 200], capacity: null, move: 4, infantry: 10, others: 10, collapse: 20 },
];

export interface BuildingHit {
  /** Damage to the building's CF and to the unit inside. */
  toBuilding: number;
  toUnit: number;
}

/**
 * One hit on a unit inside a building (ASCE p. 73). Infantry are hit through the building, which takes the full damage; any other unit is the
 * target itself, and the building takes only what it absorbs. Inside the same building the absorption is halved, and infantry attack directly.
 */
export function hitInside(building: BuildingRow, damage: number, infantry: boolean, sameBuilding: "no" | "unit" | "infantry" = "no"): BuildingHit {
  if (sameBuilding === "infantry") return { toBuilding: 0, toUnit: damage };
  const full = infantry ? building.infantry : building.others;
  const absorbed = Math.min(damage, sameBuilding === "unit" ? Math.floor(full / 2) : full);
  return { toBuilding: infantry ? damage : absorbed, toUnit: damage - absorbed };
}

/** Damage to a unit inside (or on) a building that collapses (ASCE pp. 73-74, 139). Infantry are destroyed. "0*" for a light building. */
export function collapseDamage(building: BuildingRow, height: number, onRoof: boolean, armored = false): string {
  const roof = onRoof ? (armored ? 2 : 1) : 0;
  if (armored) return String(Math.max(1, Math.floor(height / 2)) + roof);
  if (building.collapse === 0) return roof > 0 ? "1, and 0* more" : "0*";
  return String(Math.max(1, building.collapse * Math.floor(height / 4)) + roof);
}

// ---- Skidding (ASCE p. 74) ---------------------------------------------------------------------------------------------------------

/** The 2D6 target to keep control: Skill plus TMM; -2 with four legs, -1 with three, -2 for a Sure-Footed pilot. */
export const skidTarget = (skill: number, tmm: number, legs: "two" | "three" | "four", sureFooted: boolean): number => skill + tmm - (legs === "four" ? 2 : legs === "three" ? 1 : 0) - (sureFooted ? 2 : 0);

export interface Skid {
  inches: number;
  /** 1 damage for every 4 inches. */
  damage: number;
}

export const skid = (move: number): Skid => {
  const inches = Math.ceil(move / 2);
  return { inches, damage: Math.floor(inches / 4) };
};

// ---- Fire and smoke (ASCE pp. 166-167) ----------------------------------------------------------------------------------------------

const FIRE_TARGETS: readonly { id: string; name: string; meant: number; accident: number }[] = [
  { id: "clear", name: "Clear", meant: 11, accident: 11 },
  { id: "rough", name: "Rough or rubble", meant: 12, accident: 12 },
  { id: "jungle", name: "Jungle", meant: 7, accident: 10 },
  { id: "woods", name: "Woods", meant: 6, accident: 9 },
  { id: "building", name: "Building", meant: 9, accident: 10 },
  { id: "industrial", name: "Heavy industrial zone", meant: 4, accident: 6 },
  { id: "magma", name: "Magma", meant: 4, accident: 6 },
];
const FIRE_GROUND: readonly (readonly [string, string, number])[] = [["", "Nothing special", 0], ["snow", "Deep snow", 3], ["geyser", "Geysers", 3], ["ice", "Ice", 4], ["mud", "Mud", 5], ["fields", "Planted fields", -2], ["swamp", "Swamp", 5]];
const FIRE_AIR: readonly (readonly [string, string, number])[] = [["", "Standard", 0], ["trace", "Trace", 5], ["thin", "Thin", 3], ["thick", "High pressure", -2], ["very-thick", "Very high pressure", -4]];
const FIRE_WIND: readonly (readonly [string, string, number])[] = [["", "Force 0 or 1", 0], ["2", "Force 2", 1], ["3", "Force 3", 2], ["4", "Force 4", 4]];
const FIRE_WEATHER: readonly (readonly [string, string, number])[] = [["", "Dry", 0], ["rain", "Rain", 1], ["torrential", "Torrential rain", 2], ["snow", "Snow", 1], ["sleet", "Sleet", 1], ["blizzard", "Blizzard", 2]];
const FIRE_HEAT: readonly (readonly [string, string, number])[] = [["", "Normal", 0], ["cold", "Extreme cold", 1], ["hot", "Extreme heat", -2]];
const pickValue = (rows: readonly (readonly [string, string, number])[], id: string | undefined): number => rows.find((r) => r[0] === id)?.[2] ?? 0;
const pickOptions = (rows: readonly (readonly [string, string, number])[]): (readonly [string, string])[] => rows.map(([id, name]) => [id, name] as const);

/** The 2D6 target to set this terrain alight, or null where nothing burns (water and pavement, or no air). */
export function fireTarget(terrain: string, meant: boolean, conditions: { ground?: string; air?: string; wind?: string; weather?: string; heat?: string; ht?: boolean; indirect?: boolean }): number | null {
  const row = FIRE_TARGETS.find((f) => f.id === terrain);
  if (!row) return null;
  return (meant ? row.meant : row.accident) + pickValue(FIRE_GROUND, conditions.ground) + pickValue(FIRE_AIR, conditions.air) + pickValue(FIRE_WIND, conditions.wind) + pickValue(FIRE_WEATHER, conditions.weather) + pickValue(FIRE_HEAT, conditions.heat) + (conditions.ht === true ? -2 : 0) + (conditions.indirect === true ? 1 : 0);
}

// ---- Minefields (ASCE p. 168) -------------------------------------------------------------------------------------------------------

/** The 2D6 target a minefield needs to go off against a unit that enters it: density 5 on a 5, down to density 1 on a 9. */
export const mineTarget = (density: number): number => 10 - Math.min(5, Math.max(1, density));

// ---- Terrain Factors (ASCE p. 173) --------------------------------------------------------------------------------------------------

export const TERRAIN_FACTORS: readonly { id: string; name: string; tf: number; becomes: string }[] = [
  { id: "clear", name: "Clear or rough", tf: 20, becomes: "a hole 1\" deeper" },
  { id: "snow", name: "Deep snow", tf: 2, becomes: "mud" },
  { id: "dirt-road", name: "Dirt road", tf: 2, becomes: "rough" },
  { id: "gravel", name: "Gravel piles", tf: 10, becomes: "rough" },
  { id: "gravel-road", name: "Gravel road", tf: 5, becomes: "rough" },
  { id: "ice", name: "Ice", tf: 4, becomes: "water, or the ground under it" },
  { id: "light-jungle", name: "Light jungle", tf: 6, becomes: "rough" },
  { id: "heavy-jungle", name: "Heavy jungle", tf: 10, becomes: "rough" },
  { id: "ultra-jungle", name: "Ultra-heavy jungle", tf: 13, becomes: "rough" },
  { id: "crust", name: "Magma crust", tf: 3, becomes: "liquid magma" },
  { id: "paved", name: "Paved", tf: 20, becomes: "rough" },
  { id: "paved-road", name: "Paved road", tf: 15, becomes: "rough" },
  { id: "fields", name: "Planted fields", tf: 3, becomes: "rough" },
  { id: "sand", name: "Sand", tf: 10, becomes: "a hole 1\" deeper" },
  { id: "tundra", name: "Tundra", tf: 7, becomes: "rough" },
  { id: "light-woods", name: "Light woods", tf: 5, becomes: "rough" },
  { id: "heavy-woods", name: "Heavy woods", tf: 9, becomes: "rough" },
  { id: "ultra-woods", name: "Ultra-heavy woods", tf: 12, becomes: "rough" },
];

// ---- The calculators --------------------------------------------------------------------------------------------------------------

const s = String;
const LEGS = [["two", "Two legs"], ["four", "Four legs (quad)"], ["three", "Three legs (tripod)"]] as const;
const buildingOptions = AS_BUILDINGS.map((b) => [b.id, b.name] as const);
const buildingOf = (id: string | undefined): BuildingRow => AS_BUILDINGS.find((b) => b.id === id) ?? (AS_BUILDINGS[0] as BuildingRow);

const costCalc: Calculator = {
  id: "terrain-cost",
  title: "Terrain: Move cost and attack modifier",
  group: "terrain",
  cite: asceCite("34, 56-60, 136-137"),
  hint: "Each inch costs 1\" plus the extra shown; a jump or flight ignores it. Level changes are paid apart.",
  fields: [
    choice("terrain", "Terrain", AS_TERRAIN.map((t) => [t.id, t.name] as const)),
    choice("mover", "Moving unit", MOVERS),
    number("inches", "Inches of it crossed", 4, 0, 60),
    number("move", "Move left", 10, 0, 60),
    choice("spa", "Pilot ability", [["", "None that helps"], ["cross-country", findSpaName("cross-country")], ...TERRAIN_SPAS.map((t) => [t.id, findSpaName(t.id)] as const)]),
    check("stand", "It crosses an enemy unit with Stand-Aside"),
  ],
  run: (v) => {
    const row = AS_TERRAIN.find((t) => t.id === v.terrain);
    if (!row) return ["Choose the terrain."];
    const mover = (v.mover ?? "mech") as MoverKind;
    const spa = v.spa ?? "";
    const extra = terrainCostWith(row.id, mover, spa);
    const lines: string[] = [];
    if (extra === null) lines.push(`${row.name}: this unit may not enter it on the ground.`);
    else {
      const aside = on(v, "stand") ? 1 : 0;
      const total = num(v, "inches") * (1 + extra) + aside;
      lines.push(`${row.name}: ${s(1 + extra)}" of Move an inch${extra === terrainCost(row.id, mover) ? "" : ` with ${findSpaName(spa)}`}, so ${s(num(v, "inches"))}" costs ${s(total)}"${aside > 0 ? ", 1\" of it for the enemy it passes through" : ""}.`);
      lines.push(total <= num(v, "move") ? `${s(num(v, "move") - total)}" of Move left.` : `Too far: with ${s(num(v, "move"))}" of Move it gets ${s(Math.max(0, Math.floor((num(v, "move") - aside) / (1 + extra))))}" in.`);
    }
    const also = TERRAIN_SPAS.find((t) => t.id === spa)?.also;
    if (also) lines.push(`${findSpaName(spa)}: ${also}`);
    if (row.attack > 0) lines.push(`Attacks into or through it: +${s(row.attack)}.`);
    if (row.note) lines.push(row.note);
    return [...lines, `ASCE p. ${row.page}.`];
  },
};

const bogCalc: Calculator = {
  id: "bogging",
  title: "Bogging down and quicksand",
  group: "terrain",
  cite: asceCite(60),
  hint: "Roll when a unit starts its move in the terrain or enters it, and again for every full 2\" it covers there. A jump gets a bogged unit out.",
  fields: [
    number("skill", "Skill", 4, 0, 8),
    choice("terrain", "Terrain", [["swamp", "Swamp"], ["mud", "Mud"], ["deep-snow", "Deep snow"], ["tundra", "Tundra"], ["crust", "Magma crust"], ["gravel", "Gravel piles"], ["sand", "Sand (wheeled, no DUN)"], ["magma", "Liquid magma"]]),
    choice("legs", "Unit", [...LEGS, ["none", "A vehicle or infantry"]]),
    check("floats", "A hovercraft or WiGE"),
    check("beast", "Terrain Master (Swamp Beast)"),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    if (on(v, "beast") && (v.terrain === "swamp" || v.terrain === "mud")) return ["A Swamp Beast does not bog down in mud or swamp (ASCE p. 101)."];
    const tn = bogTarget(num(v, "skill"), (v.terrain ?? "swamp") as BogTerrain, (v.legs ?? "two") as "two", on(v, "floats"));
    if (tn === null) return ["Hovercraft and WiGEs do not bog down."];
    const roll = rolled(v, "roll");
    const lines = [`Target Number ${s(tn)}.`];
    if (roll === undefined) lines.push("On a miss the unit stops there, bogged down: it may roll again at the start of its next move, and if that fails its TMM is 0 that turn.");
    else if (roll >= tn) lines.push(`${s(roll)}: it keeps moving.`);
    else lines.push(`${s(roll)}: it bogs down and its move ends. If it fails to get free next turn, its TMM is 0 that turn.${v.terrain === "swamp" ? " Roll 2D6 again: on a 12 it is quicksand, and each failed try to get out sinks the unit 2\"." : ""}`);
    return lines;
  },
};

const iceCalc: Calculator = {
  id: "ice",
  title: "Ice and magma crust breaking",
  group: "terrain",
  cite: asceCite("56-60"),
  hint: "Roll 1D6 for every 2\" a unit moves on it, and for a jump that ends on it (+2 on magma crust).",
  fields: [choice("what", "Surface", [["ice", "Ice"], ["crust", "Magma crust"]]), check("jump", "The unit landed from a jump"), roll1("die", "1D6")],
  run: (v) => {
    const bonus = v.what === "crust" && on(v, "jump") ? 2 : 0;
    const die = rolled(v, "die", 1);
    const after = v.what === "crust" ? "it stands in liquid magma, which destroys anything but a sealed 'Mech" : "the unit falls in the water: 1 damage and a hull breach check";
    if (die === undefined) return [`On ${bonus > 0 ? "4" : "6"} or more the surface breaks: ${after}.`];
    return [die + bonus >= 6 ? `${s(die)}${bonus > 0 ? " +2" : ""}: the surface breaks; ${after}.` : `${s(die)}${bonus > 0 ? " +2" : ""}: it holds.`];
  },
};

const hazardCalc: Calculator = {
  id: "hazards",
  title: "Hazardous pools, bridges and falls",
  group: "terrain",
  cite: asceCite("56-60"),
  fields: [
    choice("what", "Hazard", [["pool", "Hazardous liquid pool"], ["bridge", "A bridge and its load"], ["fall", "Falling with a bridge"]]),
    number("inches", "Inches moved in it", 2, 0, 60, (v) => v.what === "pool"),
    check("sealed", "A BattleMech, or a unit with SEAL", (v) => v.what === "pool"),
    number("cf", "Bridge CF", 4, 0, 10, (v) => v.what === "bridge"),
    number("size", "Size of the biggest unit on it", 4, 0, 5, (v) => v.what === "bridge"),
    number("height", "Height of the fall in inches", 4, 0, 60, (v) => v.what === "fall"),
  ],
  run: (v) => {
    if (v.what === "bridge") return [num(v, "size") <= num(v, "cf") ? `It holds: Size ${s(num(v, "size"))} on CF ${s(num(v, "cf"))}.` : `It gives way: Size ${s(num(v, "size"))} is more than CF ${s(num(v, "cf"))}. Everything on it falls: 1 damage for every 3" or part of it.`, "A bridge carries units up to a Size equal to its CF (1 to 10), and every hit on it takes the damage off that CF."];
    if (v.what === "fall") return [`${s(bridgeFall(num(v, "height")))} damage: 1 for every 3" or part of it.`];
    const damage = (1 + Math.floor(num(v, "inches") / 2)) * (on(v, "sealed") ? 1 : 2);
    return [`${s(damage)} damage: 1, and 1 more for every 2" moved${on(v, "sealed") ? "" : ", doubled for a unit that is not sealed"}.`];
  },
};

const skidCalc: Calculator = {
  id: "skidding",
  title: "Skidding and collisions",
  group: "terrain",
  cite: asceCite(74),
  hint: "For a 'Mech, ProtoMech, tracked or wheeled unit that sprints on pavement or ice, or on ice ends a jump or uses more than half its Move. Roll after its first inch.",
  fields: [
    number("skill", "Skill", 4, 0, 8),
    number("tmm", "TMM", 2, 0, 9),
    number("move", "Move in inches", 12, 0, 60),
    number("size", "Size", 3, 1, 5),
    choice("legs", "Unit", LEGS),
    check("sure", "The pilot is Sure-Footed or a Drag Racer"),
    roll2("roll", "2D6"),
    check("hit", "It runs into a building, terrain or another unit"),
    check("infantry", "What it runs into is infantry", (v) => on(v, "hit")),
  ],
  run: (v) => {
    const tn = skidTarget(num(v, "skill"), num(v, "tmm"), (v.legs ?? "two") as "two", on(v, "sure"));
    const roll = rolled(v, "roll");
    const slide = skid(num(v, "move"));
    const lines = [`Target Number ${s(tn)}.`];
    if (roll !== undefined && roll >= tn) return [...lines, `${s(roll)}: it keeps control.`];
    lines.push(`${roll === undefined ? "On a miss" : `${s(roll)}:`} it skids ${s(slide.inches)}" in a random direction (1D6, with 3-4 the way it was facing), takes ${s(slide.damage)} damage and its move is over.`);
    if (on(v, "hit")) {
      const size = num(v, "size");
      const given = on(v, "infantry") ? size : size + Math.floor(num(v, "tmm") / 2);
      lines.push(on(v, "infantry") ? `It does ${s(given)} damage to the infantry and skids on.` : `Collision: it does ${s(given)} to what it hits and takes ${s(size)} itself, and it stops. A vehicle also rolls for motive damage.`);
      lines.push("Against a unit in its way, roll to hit first as a Charge with +2; a miss slides past.");
    }
    return lines;
  },
};

const buildingCalc: Calculator = {
  id: "buildings",
  title: "Attacks on and into buildings",
  group: "terrain",
  cite: asceCite("72-74"),
  hint: "A building is an immobile target (-4). Infantry inside cannot be aimed at: attack the building.",
  fields: [
    choice("type", "Building", buildingOptions),
    number("cf", "CF left", 3, 0, 250),
    number("damage", "Damage of the hit", 4, 0, 40),
    choice("who", "Aimed at", [["unit", "A 'Mech, vehicle or ProtoMech inside"], ["infantry", "The building, with infantry inside"], ["building", "The building alone"]]),
    check("same", "The attacker is in the same building", (v) => v.who !== "building"),
    check("from", "The attacker is infantry", (v) => v.who !== "building" && on(v, "same")),
    check("siege", "The attacking force has Tactical Experts (Siege)", (v) => v.who !== "building"),
  ],
  run: (v) => {
    const row = buildingOf(v.type);
    const b = on(v, "siege") ? { ...row, infantry: Math.floor(row.infantry / 2), others: Math.floor(row.others / 2) } : row;
    const damage = num(v, "damage");
    const hit = v.who === "building" ? { toBuilding: damage, toUnit: 0 } : hitInside(b, damage, v.who === "infantry", on(v, "same") ? (on(v, "from") ? "infantry" : "unit") : "no");
    const left = Math.max(0, num(v, "cf") - hit.toBuilding);
    const lines = [`The building takes ${s(hit.toBuilding)}: CF ${s(left)} left.`];
    if (v.who !== "building") lines.push(`The unit inside takes ${s(hit.toUnit)}.`);
    if (left === 0) lines.push("CF 0: it collapses. See the next calculator.");
    lines.push(`${row.name}: usual CF ${s(row.cf[1])} (${s(row.cf[0])} to ${s(row.cf[2])}), holds Size ${row.capacity === null ? "without limit" : `${s(row.capacity)} on a level`}, +${s(row.move)}" of Move an inch (infantry nothing, ProtoMechs 1").`);
    return lines;
  },
};

const collapseCalc: Calculator = {
  id: "collapse",
  title: "Building collapse and weight",
  group: "terrain",
  cite: asceCite("73-74, 139"),
  hint: "Moving through a building costs it 1 CF an inch, unless the unit is infantry. A Large or aerospace unit that enters or lands on one brings it down.",
  fields: [choice("type", "Building", buildingOptions), number("height", "Height in inches", 4, 1, 60), number("load", "Total Size on the fullest level", 3, 0, 60), check("roof", "The unit is on the roof"), check("armored", "An armored building")],
  run: (v) => {
    const b = buildingOf(v.type);
    const lines = b.capacity === null ? ["It holds any weight."] : [num(v, "load") > b.capacity ? `Overloaded: Size ${s(num(v, "load"))} on a level that holds ${s(b.capacity)}. It collapses.` : `It holds Size ${s(num(v, "load"))} (limit ${s(b.capacity)}).`];
    lines.push(`If it collapses: infantry inside or on it are destroyed; any other unit takes ${collapseDamage(b, num(v, "height"), on(v, "roof"), on(v, "armored"))} damage, with nothing absorbed.`);
    return lines;
  },
};

const armedCalc: Calculator = {
  id: "armed-buildings",
  title: "Armed and armored buildings",
  group: "terrain",
  cite: asceCite("138-139"),
  fields: [number("cf", "CF", 20, 1, 250), number("armor", "Armor on each side", 10, 0, 250), number("s", "Short damage", 5, 0, 99), number("m", "Medium damage", 5, 0, 99), number("l", "Long damage", 3, 0, 99), number("artillery", "Artillery damage", 0, 0, 99), number("skill", "Crew Skill", 4, 0, 8), check("auto", "Automated")],
  run: (v) => {
    const cf = num(v, "cf");
    const wrong: string[] = [];
    if (num(v, "armor") > cf) wrong.push(`armor is at most its CF (${s(cf)}) on each side`);
    if (num(v, "s") > cf) wrong.push(`damage is at most its CF (${s(cf)})`);
    if (num(v, "s") < num(v, "m") || num(v, "m") < num(v, "l")) wrong.push("damage may not rise with range");
    if (num(v, "artillery") > Math.floor(cf / 2)) wrong.push(`artillery damage is at most half its CF (${s(Math.floor(cf / 2))})`);
    return [
      wrong.length === 0 ? "The building is legal." : `Not legal: ${wrong.join("; ")}.`,
      `It attacks at Skill ${s(num(v, "skill") + (on(v, "auto") ? 1 : 0))}, with -1 for standing still.`,
      `Against boarders its crew counts as CRW${s(Math.ceil(cf / 5))}.`,
      "While a side has armor left, enemies cannot enter there (infantry may board) and nothing inside can be hurt through it.",
    ];
  },
};

const fireCalc: Calculator = {
  id: "fire",
  title: "Starting fires",
  group: "terrain",
  cite: asceCite("166-167"),
  hint: "Aim at the terrain to start a fire on purpose, or roll for an accident when an attack into it misses or goes through. Inferno always starts one. Water, pavement and places without air do not burn.",
  fields: [
    choice("terrain", "Terrain", FIRE_TARGETS.map((f) => [f.id, f.name] as const)),
    choice("meant", "Fire", [["yes", "Set on purpose"], ["no", "By accident"]]),
    choice("ground", "Ground", pickOptions(FIRE_GROUND)),
    choice("air", "Air", pickOptions(FIRE_AIR)),
    choice("wind", "Wind", pickOptions(FIRE_WIND)),
    choice("weather", "Weather", pickOptions(FIRE_WEATHER)),
    choice("heat", "Temperature", pickOptions(FIRE_HEAT)),
    check("ht", "The attack has HT"),
    check("indirect", "It is indirect fire"),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    const tn = fireTarget(v.terrain ?? "", v.meant !== "no", { ground: v.ground ?? "", air: v.air ?? "", wind: v.wind ?? "", weather: v.weather ?? "", heat: v.heat ?? "", ht: on(v, "ht"), indirect: on(v, "indirect") });
    if (tn === null) return ["Nothing burns here."];
    const roll = rolled(v, "roll");
    return [
      `It catches fire on ${s(tn)} or more${tn > 12 ? ", which 2D6 cannot reach" : ""}.`,
      ...(roll === undefined ? [] : [roll >= tn ? `${s(roll)}: it burns.` : `${s(roll)}: no fire.`]),
      "Each End Phase a fire spreads 2\" downwind on a new roll at +1 (+3 to cross water or pavement), takes 2 off the CF or Terrain Factor it stands on, and heats each unit in it by 1, or does 1 damage to one with no heat scale (1 for every 2\" of a Large unit). FR units and DropShips ignore it.",
      "It goes out under an area attack of 4 or more damage, or when infantry beside it roll 10 or more (+1 for each extra unit). Firefighters (FF) within 2\" need 8, 1 less for each turn and each extra unit, at most 3 less.",
    ];
  },
};

const smokeCalc: Calculator = {
  id: "smoke",
  title: "Smoke",
  group: "terrain",
  cite: asceCite("166-167"),
  fields: [choice("kind", "Smoke", [["light", "Light"], ["heavy", "Heavy"]]), choice("wind", "Wind force", [["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["tornado", "Tornado"]]), roll2("roll", "2D6 in the End Phase")],
  run: (v) => {
    const wind = v.wind ?? "0";
    const bonus = { "2": 1, "3": 2, "4": 5, tornado: 10 }[wind] ?? 0;
    const drift = wind === "tornado" ? 6 : Math.min(6, 2 * Number(wind));
    const roll = rolled(v, "roll");
    return [
      `${v.kind === "heavy" ? "Heavy smoke: +2" : "Light smoke: +1"} to attacks into, out of or through it.`,
      `It drifts ${s(drift)}" downwind each End Phase.`,
      roll === undefined ? `It thins on ${s(Math.max(2, 10 - bonus))} or more on 2D6: heavy smoke becomes light, light smoke is gone. Smoke from a fire stays at least 2 turns after the fire.` : roll + bonus >= 10 ? `${s(roll)}${bonus > 0 ? ` +${s(bonus)}` : ""}: ${v.kind === "heavy" ? "it thins to light smoke" : "it clears"}.` : `${s(roll)}${bonus > 0 ? ` +${s(bonus)}` : ""}: it stays.`,
    ];
  },
};

const mineCalc: Calculator = {
  id: "minefields",
  title: "Minefields",
  group: "terrain",
  cite: asceCite("87, 168"),
  hint: "A mine dispenser (MDS#) lays density 1 a turn, up to 5 in one place. A minesweeper in contact with the field rolls instead of attacking.",
  fields: [
    choice("what", "Roll", [["enter", "A unit enters the field"], ["sweep", "A minesweeper (MSW) clears it"]]),
    number("density", "Density", 3, 1, 5),
    check("eagle", "The pilot has Eagle's Eyes", (v) => v.what === "enter"),
    check("infantry", "The sweeper is infantry", (v) => v.what === "sweep"),
    roll2("roll", "2D6"),
  ],
  run: (v) => {
    const density = Math.min(5, Math.max(1, num(v, "density", 1)));
    const roll = rolled(v, "roll");
    if (v.what === "sweep") {
      if (roll === undefined) return [`2D6${on(v, "infantry") ? "" : " +4"}: 10 or more clears the field, 5 or less sets it off, anything else leaves it.`];
      const total = roll + (on(v, "infantry") ? 0 : 4);
      return [total >= 10 ? `${s(total)}: the field is cleared.` : total <= 5 ? `${s(total)}: it goes off for ${s(density)} damage.` : `${s(total)}: not cleared yet.`];
    }
    const tn = mineTarget(density) + (on(v, "eagle") ? 2 : 0);
    if (roll === undefined) return [`It goes off on ${s(tn)} or more, for ${s(density)} damage. Each explosion takes 1 off its density.`];
    return [roll >= tn ? `${s(roll)}: ${s(density)} damage; the field drops to density ${s(density - 1)}.` : `${s(roll)}: the unit gets through.`];
  },
};

const hiddenCalc: Calculator = {
  id: "hidden-units",
  title: "Hidden units and fortified positions",
  group: "terrain",
  cite: asceCite(168),
  hint: "A unit with Trenchworks (TRN) or Engineering (ENG) makes a 2\" fortified position in one full turn of doing nothing else. Units may not hide on clear ground, pavement or the surface of water.",
  fields: [choice("probe", "The searching unit has", [["", "No probe"], ["LPRB", "Light probe (LPRB)"], ["PRB", "Active probe (PRB)"], ["BH", "Bloodhound (BH)"]]), number("distance", "Distance in inches", 8, 0, 99), number("skill", "Skill of the hidden unit", 4, 0, 8), number("crits", "Its fire control hits", 0, 0, 4), check("eagle", "The searcher's pilot has Eagle's Eyes")],
  run: (v) => {
    const probe = { LPRB: 6, PRB: 10, BH: 16 }[v.probe ?? ""] ?? 0;
    const eagle = on(v, "eagle");
    const reach = probe + (eagle && probe > 0 ? 2 : 0);
    const distance = num(v, "distance");
    return [
      eagle && distance <= 2 ? "Found: Eagle's Eyes see hidden units within 2\", even through ECM." : reach === 0 ? "Without a probe a unit finds a hidden unit only by coming into contact with it." : distance <= reach ? `Found: the probe reaches ${s(reach)}".` : `Not found: the probe reaches only ${s(reach)}".`,
      distance <= 2 ? targetLine([["Skill", num(v, "skill")], ["fire control hits", 2 * num(v, "crits")]], "Surprise attack at once, Target Number") : "It may spring a surprise attack when an enemy comes within 2\".",
      "A unit that springs a surprise attack does nothing else that turn.",
    ];
  },
};

const clearingCalc: Calculator = {
  id: "terrain-factor",
  title: "Clearing and wrecking terrain",
  group: "terrain",
  cite: asceCite(173),
  fields: [choice("terrain", "Terrain", TERRAIN_FACTORS.map((t) => [t.id, t.name] as const)), number("damage", "Damage done to it", 6, 0, 99), number("saws", "Units with SAW or ENG at work (woods only)", 0, 0, 12)],
  run: (v) => {
    const row = TERRAIN_FACTORS.find((t) => t.id === v.terrain);
    if (!row) return ["Choose the terrain."];
    const woods = row.id.includes("woods") || row.id.includes("jungle");
    const total = num(v, "damage") + (woods ? 3 * num(v, "saws") : 0);
    const lines = [`Terrain Factor ${s(row.tf)}; ${s(total)} off it ${total >= row.tf ? `turns a 2" area into ${row.becomes}` : `leaves ${s(row.tf - total)}`}.`];
    if (woods) lines.push(`A saw or engineers in place of an attack take 3 off a turn: one unit needs ${s(Math.ceil(row.tf / 3))} turns.`);
    lines.push("Engineers clear a 2\" path through rubble in 4 turns, 3 for two units, 2 for three and 1 for four.");
    return lines;
  },
};

export const TERRAIN_CALCULATORS: readonly Calculator[] = [costCalc, bogCalc, iceCalc, hazardCalc, skidCalc, buildingCalc, collapseCalc, armedCalc, fireCalc, smokeCalc, mineCalc, hiddenCalc, clearingCalc];
