// Artillery, off-board fire, counter-battery fire and Battlefield Support for Alpha Strike play (ASCE pp. 41, 47, 54-56, 143-145, 151-154,
// errata v7.02). The points of impact are on the players' table; these give the Target Numbers, flight times, scatter and damage. Pure.
import { asceCite } from "../data/alpha-strike";
import { check, choice, num, number, on, roll1, roll2, rolled, sum, targetLine, type Calculator } from "./as-calc";

export interface ArtilleryRow {
  id: string;
  name: string;
  /** Damage under the 2" template, and between 2" and 6" for a 6" one. 0 is 0*. */
  near: number;
  far?: number;
  /** The farthest range of a cannon; other artillery reaches the whole table. */
  cannon?: "Medium" | "Long";
  cruise?: true;
}

/** The artillery pieces (ASCE p. 47). */
export const AS_ARTILLERY: readonly ArtilleryRow[] = [
  { id: "ART-AIS", name: "Arrow IV (ART-AIS, ART-AC)", near: 2 },
  { id: "ART-T", name: "Thumper (ART-T)", near: 1 },
  { id: "ART-S", name: "Sniper (ART-S)", near: 2 },
  { id: "ART-LT", name: "Long Tom (ART-LT)", near: 3, far: 1 },
  { id: "ART-BA", name: "Battle armor tube artillery (ART-BA)", near: 1 },
  { id: "ART-TC", name: "Thumper cannon (ART-TC)", near: 0, cannon: "Medium" },
  { id: "ART-SC", name: "Sniper cannon (ART-SC)", near: 1, cannon: "Medium" },
  { id: "ART-LTC", name: "Long Tom cannon (ART-LTC)", near: 2, cannon: "Long" },
  { id: "ART-CM5", name: "Cruise missile 50 (ART-CM5)", near: 5, cruise: true },
  { id: "ART-CM7", name: "Cruise missile 70 (ART-CM7)", near: 7, far: 2, cruise: true },
  { id: "ART-CM9", name: "Cruise missile 90 (ART-CM9)", near: 9, far: 4, cruise: true },
  { id: "ART-CM12", name: "Cruise missile 120 (ART-CM12)", near: 12, far: 5, cruise: true },
];

const artilleryOf = (id: string | undefined): ArtilleryRow => AS_ARTILLERY.find((a) => a.id === id) ?? (AS_ARTILLERY[0] as ArtilleryRow);
const points = (n: number): string => (n === 0 ? "0*" : String(n));
const s = String;

/** The damage of a shell in words: "3 within 1\" of the point, 1 out to 3\"". The template sizes are diameters. */
const blast = (near: number, far?: number): string => (far === undefined ? `${points(near)} damage to everything under the 2" template` : `${points(near)} damage to everything under the 2" template and ${points(far)} to the rest of the 6" one`);

export interface ArtilleryLoad {
  id: string;
  name: string;
  /** The pieces that may fire it. */
  pieces: readonly string[];
  text: (row: ArtilleryRow) => string;
}

const TUBES = ["ART-T", "ART-S", "ART-LT"];
/** Other artillery rounds (ASCE pp. 143-145). Cannons, battle armor tubes and cruise missiles fire standard shells only. */
export const ARTILLERY_LOADS: readonly ArtilleryLoad[] = [
  { id: "standard", name: "Standard", pieces: AS_ARTILLERY.map((a) => a.id), text: (a) => `${blast(a.near, a.far)}.` },
  { id: "air-defense", name: "Air-Defense Arrow IV", pieces: ["ART-AIS"], text: () => "Only against an airborne unit, on the same table: Short range to 24\", Medium beyond, with -2 to hit in place of the artillery modifiers. 2 damage to that unit alone; it never scatters." },
  { id: "air-to-air", name: "Air-to-Air Arrow IV", pieces: ["ART-AIS"], text: () => "Fired by an airborne unit at another airborne unit at Medium range or closer, as an extra attack: 2 damage." },
  {
    id: "cluster",
    name: "Cluster",
    pieces: ["ART-AIS", ...TUBES],
    text: (a) => {
      const near = a.near - 1;
      const outer = Math.floor(near / 2);
      return a.far === undefined
        ? `A 6" template: ${points(near)} damage within the usual 2" and ${points(outer)} in the rest.`
        : `The template grows by 2" to 8": 1 less damage than standard (${points(near)}) everywhere in the usual 6", and ${points(a.far - 1)} in the added ring.`;
    },
  },
  { id: "copperhead", name: "Copperhead", pieces: TUBES, text: (a) => `A homing shell for a target painted by a friendly TAG: ${s(a.id === "ART-LT" ? 3 : a.id === "ART-S" ? 2 : 1)} damage to that unit alone, with no scatter. Use the homing rules.` },
  { id: "flechette", name: "Flechette", pieces: TUBES, text: (a) => `Twice the standard damage (${a.near * 2}${a.far === undefined ? "" : `, then ${s(a.far * 2)}`}) to conventional infantry, woods and jungle; nothing to anything else.` },
  { id: "illumination", name: "Illumination", pieces: ["ART-AIS", ...TUBES], text: (a) => `No damage. It lights a circle ${a.id === "ART-AIS" || a.id === "ART-LT" ? "8" : "6"}" across for 10 turns: no darkness modifier against anything in it.` },
  { id: "inferno", name: "Inferno IV", pieces: ["ART-AIS"], text: () => "No damage of its own: everything under the 2\" template catches fire, and each unit in it counts as having entered the fire (1 heat, or 1 damage to a unit with no heat scale)." },
  { id: "smoke", name: "Smoke", pieces: ["ART-AIS", ...TUBES], text: () => "No damage. Heavy smoke under the 2\" template, light smoke out to the 6\" one." },
  { id: "thunder", name: "Thunder or Thunder-Active", pieces: ["ART-AIS"], text: () => "No damage. A 2\" minefield of density 2 at the point of impact." },
];

// ---- On the table (ASCE p. 47) ------------------------------------------------------------------------------------------------------

export interface ArtilleryShot {
  skill: number;
  row: ArtilleryRow;
  /** For a cannon: the range modifier of its distance. */
  range?: number;
  indirect?: boolean;
  /** The spotter's Skill modifier and what the spotter has. */
  tag?: boolean;
  airborne?: boolean;
  other?: number;
}

/** The terms of an artillery attack on the table: +4 (a cannon uses range modifiers) and +1 for an area-effect attack. */
export const artilleryTerms = (shot: ArtilleryShot): [string, number][] => [
  ["Skill", shot.skill],
  ["artillery", shot.row.cannon === undefined ? 4 : 0],
  ["range", shot.row.cannon === undefined ? 0 : (shot.range ?? 0)],
  ["area effect", 1],
  ["spotter's TAG", shot.indirect === true && shot.tag === true ? -1 : 0],
  ["fired from the air", shot.airborne === true ? 1 : 0],
  ["other", shot.other ?? 0],
];

/** How far a missed shell scatters: twice the margin of failure, or the margin itself for a cannon. */
export const scatterInches = (tn: number, roll: number, cannon = false): number => Math.max(0, tn - roll) * (cannon ? 1 : 2);

// ---- Off the table (ASCE pp. 151-154) -------------------------------------------------------------------------------------------------

const FLIGHT: readonly (readonly [number, number])[] = [[34, 0], [90, 1], [170, 2], [240, 3], [300, 4], [340, 5]];

/** Turns a shell is in the air from this far away; a cruise missile needs 1 more for every 170 inches. */
export function flightTurns(distance: number, cruise = false): number {
  if (cruise) return 1 + Math.floor(distance / 170);
  const row = FLIGHT.find(([to]) => distance <= to);
  return row ? row[1] : 5 + Math.ceil((distance - 340) / 170);
}

/** The terms of an off-board artillery attack (p. 151). Earlier shells count only while a spotter sees the point. */
export const offBoardTerms = (v: { skill: number; earlier: number; spotter?: boolean; probe?: "" | "PRB" | "RCN"; spotterFired?: boolean; adjusting?: boolean }): [string, number][] => [
  ["Skill", v.skill],
  ["off-board", 7],
  ["earlier shells at the same point", v.spotter === true ? -v.earlier : 0],
  ["spotter", v.spotter === true ? -1 : 0],
  [v.probe === "PRB" ? "the spotter's probe" : "the spotter's recon gear", v.spotter !== true ? 0 : v.probe === "PRB" ? -2 : v.probe === "RCN" ? -1 : 0],
  ["the spotter attacks this turn", v.spotter === true && v.spotterFired === true ? 1 : 0],
  ["Adjusting Fire", v.adjusting === true ? -2 : 0],
];

/** Counter-battery fire: +7, less 1 for each shell seen landing after the first (most 4). */
export const counterBatteryTerms = (skill: number, seen: number): [string, number][] => [
  ["Skill", skill],
  ["off-board", 7],
  ["shells seen after the first", -Math.min(4, Math.max(0, seen - 1))],
];

// ---- Battlefield Support (ASCE pp. 54-56) ------------------------------------------------------------------------------------------------

export interface SupportRow {
  id: string;
  name: string;
  kind: "air" | "cover" | "artillery" | "mines";
  /** 2D6 target; damage; cost in points. */
  tn: number;
  damage: number;
  far?: number;
  cost: number;
}

export const BATTLEFIELD_SUPPORT: readonly SupportRow[] = [
  { id: "light-strike", name: "Light strike", kind: "air", tn: 5, damage: 1, cost: 2 },
  { id: "light-bombing", name: "Light bombing", kind: "air", tn: 5, damage: 1, cost: 3 },
  { id: "heavy-strike", name: "Heavy strike", kind: "air", tn: 6, damage: 2, cost: 3 },
  { id: "heavy-bombing", name: "Heavy bombing", kind: "air", tn: 7, damage: 2, cost: 4 },
  { id: "strafing", name: "Strafing", kind: "air", tn: 7, damage: 2, cost: 5 },
  { id: "light-cover", name: "Light air cover", kind: "cover", tn: 0, damage: 0, cost: 1 },
  { id: "heavy-cover", name: "Heavy air cover", kind: "cover", tn: 0, damage: 0, cost: 2 },
  { id: "thumper", name: "Thumper", kind: "artillery", tn: 7, damage: 1, cost: 2 },
  { id: "sniper", name: "Sniper", kind: "artillery", tn: 8, damage: 2, cost: 3 },
  { id: "long-tom", name: "Long Tom", kind: "artillery", tn: 9, damage: 3, far: 1, cost: 5 },
  { id: "light-mines", name: "Light minefield", kind: "mines", tn: 9, damage: 1, cost: 0.5 },
  { id: "medium-mines", name: "Medium minefield", kind: "mines", tn: 8, damage: 2, cost: 2 },
  { id: "heavy-mines", name: "Heavy minefield", kind: "mines", tn: 7, damage: 3, cost: 4 },
];

/** The 2D6 target for air cover to drive off a support mission (p. 55). */
export const AIR_COVER: Readonly<Record<"light-cover" | "heavy-cover", Readonly<Record<string, number>>>> = {
  "light-cover": { "light-strike": 3, "light-bombing": 4, "heavy-strike": 9, strafing: 11, "heavy-bombing": 11 },
  "heavy-cover": { "light-strike": 9, "light-bombing": 9, "heavy-strike": 5, strafing: 6, "heavy-bombing": 6 },
};

// ---- Calculators ---------------------------------------------------------------------------------------------------------------------------

const PIECES = AS_ARTILLERY.map((a) => [a.id, a.name] as const);
const cannonChosen = (v: Readonly<Record<string, string>>): boolean => artilleryOf(v.piece).cannon !== undefined;

const onBoard: Calculator = {
  id: "artillery",
  title: "Artillery on the table",
  group: "artillery",
  cite: asceCite("41, 47, 143-145, 151"),
  hint: "An artillery attack comes on top of the unit's weapon or physical attack. Aimed at a point it ignores the target's movement; an indirect shot may only be aimed at a point.",
  fields: [
    choice("piece", "Artillery", PIECES),
    choice("load", "Shell", ARTILLERY_LOADS.map((l) => [l.id, l.name] as const)),
    number("skill", "Skill", 4, 0, 8),
    choice("range", "Range", [["0", "Short"], ["2", "Medium"], ["4", "Long"]], cannonChosen),
    check("indirect", "Indirect fire, with a spotter"),
    check("tag", "The spotter has TAG within 24\" of the point (LTAG: 6\")", (v) => on(v, "indirect")),
    check("airborne", "Fired by an airborne unit"),
    number("other", "Other modifiers", 0, -9, 20),
    roll2("roll", "2D6"),
    roll1("direction", "Scatter die"),
  ],
  run: (v) => {
    const row = artilleryOf(v.piece);
    const load = ARTILLERY_LOADS.find((l) => l.id === v.load) ?? (ARTILLERY_LOADS[0] as ArtilleryLoad);
    if (!load.pieces.includes(row.id)) return [`${row.name} cannot fire ${load.name} shells.`];
    if (load.id === "copperhead" || load.id === "air-defense" || load.id === "air-to-air") return [load.text(row)];
    if (on(v, "airborne") && row.cannon === undefined && row.id !== "ART-AIS") return ["From the air only Arrow IV and artillery cannons can fire, and with the advanced rules (p. 151) only Arrow IV, as indirect fire."];
    const range = num(v, "range");
    if ((row.cannon === "Medium" && range > 2) || (row.cannon === "Long" && range > 4)) return [`${row.name} reaches ${row.cannon ?? ""} range at most.`];
    const terms = artilleryTerms({ skill: num(v, "skill"), row, range, indirect: on(v, "indirect"), tag: on(v, "tag"), airborne: on(v, "airborne"), other: num(v, "other") });
    const tn = sum(terms).total;
    const lines = [targetLine(terms), load.text(row)];
    const roll = rolled(v, "roll");
    const die = rolled(v, "direction", 1);
    if (roll === undefined) lines.push(`A miss scatters ${row.cannon === undefined ? "2\" for each point it missed by" : "1\" for each point it missed by"}, in the direction of 1D6 on the template.`);
    else if (roll >= tn) lines.push(`${s(roll)}: it lands on the point.`);
    else lines.push(`${s(roll)}: it scatters ${s(scatterInches(tn, roll, row.cannon !== undefined))}"${die === undefined ? "; roll 1D6 for the direction" : ` in direction ${s(die)}`}.`);
    return lines;
  },
};

const offBoard: Calculator = {
  id: "off-board",
  title: "Off-board artillery",
  group: "artillery",
  cite: asceCite("151-153"),
  hint: "Choose the point of impact when the shell is fired; it lands after its flight time. A shell that hits locks the point: later ones there hit without a roll, as do shells at points plotted before the game.",
  fields: [
    choice("piece", "Artillery", PIECES.filter(([id]) => artilleryOf(id).cannon === undefined)),
    number("skill", "Skill", 4, 0, 8),
    number("distance", "Distance to the point in inches", 100, 0, 2000),
    check("spotter", "A spotter sees the point"),
    number("earlier", "Earlier shells at this point, all seen", 0, 0, 12, (v) => on(v, "spotter")),
    choice("probe", "The spotter has", [["", "Nothing special"], ["PRB", "LPRB, PRB or BH"], ["RCN", "RCN only"]], (v) => on(v, "spotter")),
    check("fired", "The spotter attacks this turn", (v) => on(v, "spotter")),
    check("adjusting", "Adjusting Fire: another of your pieces has fired at this target (one attack a turn)"),
    roll2("roll", "2D6"),
    roll1("direction", "Scatter die"),
  ],
  run: (v) => {
    const row = artilleryOf(v.piece);
    const turns = flightTurns(num(v, "distance"), row.cruise === true);
    const terms = offBoardTerms({ skill: num(v, "skill"), earlier: num(v, "earlier"), spotter: on(v, "spotter"), probe: (v.probe ?? "") as "PRB", spotterFired: on(v, "fired"), adjusting: on(v, "adjusting") });
    const tn = sum(terms).total;
    const roll = rolled(v, "roll");
    const die = rolled(v, "direction", 1);
    return [
      turns === 0 ? "It lands this turn." : `It lands ${s(turns)} turn${turns === 1 ? "" : "s"} after it is fired.`,
      targetLine(terms),
      `${blast(row.near, row.far)}.`,
      roll === undefined ? "A miss scatters 2\" for each point it missed by." : roll >= tn ? `${s(roll)}: it lands on the point, and the point is locked in.` : `${s(roll)}: it scatters ${s(scatterInches(tn, roll))}"${die === undefined ? "; roll 1D6 for the direction" : ` in direction ${s(die)}`}.`,
    ];
  },
};

const homing: Calculator = {
  id: "homing",
  title: "Homing shells",
  group: "artillery",
  cite: asceCite("143, 147, 153"),
  hint: "Homing Arrow IV and Copperhead shells look for a unit that a friend painted with TAG or LTAG in the turn they land.",
  fields: [choice("piece", "Artillery", PIECES.filter(([id]) => ["ART-AIS", ...TUBES].includes(id))), check("painted", "A painted target is within 42\" of the point"), roll2("roll", "2D6")],
  run: (v) => {
    if (!on(v, "painted")) return ["No painted target within 42\" of the point of impact: the shell is wasted."];
    const row = artilleryOf(v.piece);
    const roll = rolled(v, "roll");
    const result = `${s(row.near)} damage to the painted unit alone`;
    return ["Target Number 4, with no modifiers.", roll === undefined ? `A hit does ${result}. A miss does nothing and does not scatter.` : roll >= 4 ? `${s(roll)}: ${result}.` : `${s(roll)}: it misses. Homing shells do not scatter.`];
  },
};

const counterBattery: Calculator = {
  id: "counter-battery",
  title: "Counter-battery fire",
  group: "artillery",
  cite: asceCite("153-154"),
  hint: "Artillery may fire at enemy artillery off the table once a shell of it has been seen to land, when it can reach as far as that piece. Spotters and probes do not help.",
  fields: [number("skill", "Skill", 4, 0, 8), number("seen", "Shells of that piece seen landing", 1, 1, 12), choice("piece", "Your artillery", PIECES.filter(([id]) => artilleryOf(id).cannon === undefined)), roll2("roll", "2D6")],
  run: (v) => {
    const terms = counterBatteryTerms(num(v, "skill"), num(v, "seen", 1));
    const tn = sum(terms).total;
    const row = artilleryOf(v.piece);
    const roll = rolled(v, "roll");
    const lines = [targetLine(terms), "The shell is in the air as long as one of theirs."];
    const halfDamage = Math.floor(row.near / 2);
    if (roll === undefined) lines.push(`Beaten by 1 or more: ${s(row.near)} damage. Rolled exactly: ${s(halfDamage)}.`);
    else lines.push(roll > tn ? `${s(roll)}: ${s(row.near)} damage to the enemy piece.` : roll === tn ? `${s(roll)}, exactly: half damage, ${s(halfDamage)}.` : `${s(roll)}: no damage.`);
    return lines;
  },
};

const support: Calculator = {
  id: "battlefield-support",
  title: "Battlefield Support",
  group: "artillery",
  cite: asceCite("54-56"),
  hint: "Agree on a pool before the game: 5, 12, 20 or 35 points. Each choice is used once. No modifiers apply; units wholly under water are not hit.",
  fields: [
    choice("type", "Support", BATTLEFIELD_SUPPORT.map((b) => [b.id, b.name] as const)),
    choice("cover", "Enemy air cover", [["", "None"], ["light-cover", "Light air cover"], ["heavy-cover", "Heavy air cover"]], (v) => BATTLEFIELD_SUPPORT.find((b) => b.id === v.type)?.kind === "air"),
    roll2("coverRoll", "2D6 for the air cover", (v) => (v.cover ?? "") !== "" && BATTLEFIELD_SUPPORT.find((b) => b.id === v.type)?.kind === "air"),
    roll2("roll", "2D6 for the support", (v) => BATTLEFIELD_SUPPORT.find((b) => b.id === v.type)?.kind !== "cover"),
  ],
  run: (v) => {
    const row = BATTLEFIELD_SUPPORT.find((b) => b.id === v.type);
    if (!row) return ["Choose the support."];
    const lines = [`Cost ${s(row.cost)} point${row.cost === 1 ? "" : "s"}.`];
    if (row.kind === "cover") {
      const table = AIR_COVER[row.id as "light-cover"];
      return [...lines, `It drives off one enemy air mission on 2D6: ${Object.entries(table).map(([id, tn]) => `${BATTLEFIELD_SUPPORT.find((b) => b.id === id)?.name.toLowerCase() ?? id} ${s(tn)}+`).join(", ")}.`];
    }
    if (row.kind === "air" && (v.cover === "light-cover" || v.cover === "heavy-cover")) {
      const tn = AIR_COVER[v.cover][row.id] ?? 12;
      const roll = rolled(v, "coverRoll");
      lines.push(roll === undefined ? `The air cover drives it off on ${s(tn)} or more.` : roll >= tn ? `${s(roll)} against ${s(tn)}: the air cover drives it off.` : `${s(roll)} against ${s(tn)}: it gets through the air cover.`);
      if (roll !== undefined && roll >= tn) return lines;
    }
    const roll = rolled(v, "roll");
    const hits = row.kind === "mines" ? `${s(row.damage)} damage to the unit that set it off; the field is then gone` : row.kind === "artillery" ? blast(row.damage, row.far) : row.id.endsWith("bombing") ? `${s(row.damage)} damage to everything within 2" of the point` : `${s(row.damage)} damage`;
    const misses = row.kind === "mines" ? "the field stays" : row.kind === "artillery" || row.id.endsWith("bombing") ? `it scatters ${roll === undefined ? "2\" for each point it missed by" : `${s(scatterInches(row.tn, roll))}"`}` : "it misses";
    lines.push(roll === undefined ? `${row.kind === "mines" ? "It goes off when a ground unit enters" : "It hits"} on ${s(row.tn)} or more: ${hits}. Otherwise ${misses}.` : roll >= row.tn ? `${s(roll)} against ${s(row.tn)}: ${hits}.` : `${s(roll)} against ${s(row.tn)}: ${misses}.`);
    if (row.kind === "mines") lines.push("Each field is a 6\" template; fields may not overlap.");
    return lines;
  },
};

export const ARTILLERY_CALCULATORS: readonly Calculator[] = [onBoard, offBoard, homing, counterBattery, support];
