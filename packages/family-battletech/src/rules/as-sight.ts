// Line of sight and partial cover by levels for Alpha Strike and BattleTech: Aces, from the Commander's Edition rules for hex maps
// (pp. 68-70): every unit and every terrain feature has a height in levels, and a feature on the line intervenes when it is as high as
// both units, or stands next to one of them and is as high as that one. A table measured in inches uses the same rule with 1 inch of
// height as 1 level and 2 inches as one hex (p. 68). Our reading for a table in inches: "next to" a unit means within 2 inches of it on
// the line, and the woods that block are 6 inches of them (p. 40) rather than 3 hexes.
import { asceCite } from "../data/alpha-strike";
import { check, choice, num, number, on, type CalcValues, type Calculator } from "./as-calc";

/** The kinds of unit the heights table tells apart (p. 69). */
export type SightBody = "mech" | "superheavy" | "low" | "surface" | "large2" | "large3" | "large4" | "airborne";

export interface SightEnd {
  body: SightBody;
  /** The level of the ground it stands on, or of the water's surface. */
  ground: number;
  /** The depth of water in its hex; 0 on land. */
  depth: number;
  /** An airborne unit's elevation above its hex. */
  elevation?: number;
}

export type FeatureKind = "none" | "hill" | "building" | "woods" | "water";

/** A feature on the line. `level` is its top for a hill or building, its ground for woods, and its surface for water. */
export interface SightFeature {
  kind: FeatureKind;
  level: number;
}

export interface SightAsk {
  attacker: SightEnd;
  target: SightEnd;
  /** The two stand in adjacent hexes, or base to base. */
  adjacent: boolean;
  nearAttacker: SightFeature;
  nearTarget: SightFeature;
  /** The highest feature between them that stands next to neither. */
  between: SightFeature;
  /** Other woods on the line, next to neither unit, in hexes or inches as `inches` says, and the level of their ground. */
  woods: { amount: number; ground: number };
  inches: boolean;
}

export interface SightAnswer {
  attackerLevel: number;
  targetLevel: number;
  /** Why the line is blocked, or null. */
  blocked: string | null;
  /** Woods intervene without blocking: the woods modifier applies. */
  woods: boolean;
  /** Where the target's partial cover comes from, or null. */
  cover: "terrain" | "water" | null;
}

const HEIGHT: Record<SightBody, number> = { mech: 2, superheavy: 3, low: 1, surface: 1, large2: 2, large3: 3, large4: 4, airborne: 1 };

/** Where a unit's line of sight starts (p. 69), and whether it is wholly under water. A unit on the surface rides it; others stand on the bottom. */
export function sightLevel(end: SightEnd): { level: number; under: boolean } {
  if (end.body === "airborne") return { level: end.ground + (end.elevation ?? 1) + 1, under: false };
  if (end.body === "surface") return { level: end.ground + 1, under: false };
  const level = end.ground - end.depth + HEIGHT[end.body];
  return { level, under: end.depth > 0 && level <= end.ground };
}

const isMech = (body: SightBody): boolean => body === "mech" || body === "superheavy";

/** The line of sight between two units by levels (pp. 68-70). */
export function asSight(ask: SightAsk): SightAnswer {
  const a = sightLevel(ask.attacker);
  const t = sightLevel(ask.target);
  const base = { attackerLevel: a.level, targetLevel: t.level };
  // Water: a unit wholly under it sees and is seen only by another under it (p. 70).
  if (a.under !== t.under) return { ...base, blocked: `The ${a.under ? "attacker" : "target"} is wholly under water, and nothing above the surface sees it (p. 70).`, woods: false, cover: null };
  const waterCover = isMech(ask.target.body) && ask.target.depth > 0 && !t.under;
  if (ask.adjacent) return { ...base, blocked: null, woods: false, cover: waterCover ? "water" : null };
  const bothUnder = a.under && t.under;
  const intervenes = (top: number, where: "attacker" | "target" | "between"): boolean =>
    (top >= a.level && top >= t.level) || (where === "attacker" && top >= a.level) || (where === "target" && top >= t.level);
  let woods = 0;
  const hex = ask.inches ? 2 : 1;
  const places: [SightFeature, "attacker" | "target" | "between", string][] = [
    [ask.nearAttacker, "attacker", "next to the attacker"],
    [ask.between, "between", "between them"],
    [ask.nearTarget, "target", "next to the target"],
  ];
  for (const [feature, where, words] of places) {
    if (feature.kind === "hill" && intervenes(feature.level, where)) return { ...base, blocked: `The hill ${words}, at level ${String(feature.level)}, blocks the line (p. 70).`, woods: false, cover: null };
    if (feature.kind === "building" && intervenes(feature.level, where)) return { ...base, blocked: `The building ${words}, its roof at level ${String(feature.level)}, blocks the line (p. 70).`, woods: false, cover: null };
    if (feature.kind === "water" && !bothUnder && intervenes(feature.level, where)) return { ...base, blocked: `The water ${words} blocks the line (p. 70).`, woods: false, cover: null };
    // Woods stand 2 levels above their ground (p. 69).
    if (feature.kind === "woods" && intervenes(feature.level + 2, where)) woods += hex;
  }
  if (ask.woods.amount > 0 && intervenes(ask.woods.ground + 2, "between")) woods += ask.woods.amount;
  const limit = ask.inches ? 6 : 3;
  if (woods >= limit) return { ...base, blocked: ask.inches ? `${String(woods)} inches of woods intervene: 6 or more block the line (p. 40).` : `${String(woods)} hexes of woods intervene: 3 or more block the line (p. 70).`, woods: false, cover: null };
  // Partial cover (p. 70): a 'Mech beside a solid hex one level above its own ground, from an attacker no higher than it.
  const ground = ask.target.ground - ask.target.depth;
  const solid = ask.nearTarget.kind === "hill" || ask.nearTarget.kind === "building";
  const terrain = isMech(ask.target.body) && solid && ask.nearTarget.level === ground + 1 && a.level <= t.level;
  return { ...base, blocked: null, woods: woods > 0, cover: waterCover ? "water" : terrain ? "terrain" : null };
}

const BODIES: readonly (readonly [string, string])[] = [
  ["mech", "'Mech (2 levels)"],
  ["superheavy", "Superheavy 'Mech (3 levels)"],
  ["low", "ProtoMech, vehicle or infantry (1 level)"],
  ["surface", "Hover, WiGE or naval on water (1 level above the surface)"],
  ["large2", "Large support vehicle or small craft (2 levels)"],
  ["large3", "Very large support vehicle (3 levels)"],
  ["large4", "Super large support vehicle (4 levels)"],
  ["airborne", "VTOL or WiGE in the air (its elevation + 1)"],
];

const FEATURES: readonly (readonly [string, string])[] = [
  ["none", "Nothing"],
  ["hill", "Hill (level of its top)"],
  ["building", "Building (level of its roof)"],
  ["woods", "Woods (level of their ground)"],
  ["water", "Water (level of its surface)"],
];

const featureOf = (v: CalcValues, id: string): SightFeature => ({ kind: (v[`${id}Kind`] ?? "none") as FeatureKind, level: num(v, `${id}Level`) });

const endOf = (v: CalcValues, id: "a" | "t"): SightEnd => {
  const raw = v[`${id}Body`] ?? "";
  const body: SightBody = Object.hasOwn(HEIGHT, raw) ? (raw as SightBody) : "mech";
  return { body, ground: num(v, `${id}Ground`), depth: num(v, `${id}Depth`), ...(body === "airborne" ? { elevation: num(v, `${id}Elevation`, 1) } : {}) };
};

/** The question the calculator's answers ask. */
export function sightAskOf(v: CalcValues): SightAsk {
  return {
    attacker: endOf(v, "a"),
    target: endOf(v, "t"),
    adjacent: on(v, "adjacent"),
    nearAttacker: featureOf(v, "na"),
    nearTarget: featureOf(v, "nt"),
    between: featureOf(v, "mid"),
    woods: { amount: num(v, "woods"), ground: num(v, "woodsGround") },
    inches: v.scale === "inches",
  };
}

/** The Target Number flags the answer sets, as the Aces attack form names them. */
export function sightFlags(answer: SightAnswer): ("woods" | "partial-cover")[] {
  if (answer.blocked !== null) return [];
  return [...(answer.woods ? (["woods"] as const) : []), ...(answer.cover !== null ? (["partial-cover"] as const) : [])];
}

const endFields = (id: "a" | "t", who: string) => [
  choice(`${id}Body`, `The ${who}`, BODIES),
  number(`${id}Ground`, `Level of the ${who}'s ground (or water surface)`, 0, -10, 60),
  number(`${id}Depth`, "Water depth in its hex", 0, 0, 20, (v) => v[`${id}Body`] !== "airborne" && v[`${id}Body`] !== "surface"),
  number(`${id}Elevation`, "Its elevation in the air", 1, 1, 60, (v) => v[`${id}Body`] === "airborne"),
];

const featureFields = (id: string, words: string, where: string) => [choice(`${id}Kind`, words, FEATURES), number(`${id}Level`, `Level of the feature ${where}`, 1, -10, 60, (v) => v[`${id}Kind`] !== "none")];

/** The calculator, for the Alpha Strike battlefield page and the Aces attack form. */
export const sightCalc: Calculator = {
  id: "line-of-sight",
  title: "Line of sight and partial cover by levels",
  group: "terrain",
  cite: asceCite("68-70"),
  hint: "For a hex map, or a table with terrain heights in inches (1 inch of height is 1 level, 2 inches one hex). Give each unit's ground and the features on the line; a level is counted from the map's base ground, so a 2-inch building on a 1-inch hill has its roof at level 3.",
  fields: [
    choice("scale", "Measured in", [
      ["hexes", "Hexes"],
      ["inches", "Inches on a table"],
    ]),
    ...endFields("a", "attacker"),
    ...endFields("t", "target"),
    check("adjacent", "They are in adjacent hexes, or base to base"),
    ...featureFields("na", "Next to the attacker on the line", "next to the attacker"),
    ...featureFields("mid", "The highest feature between them, next to neither", "between them"),
    ...featureFields("nt", "Next to the target on the line", "next to the target"),
    number("woods", "Other woods on the line (hexes, or inches on a table)", 0, 0, 99),
    number("woodsGround", "The level of that woods' ground", 0, -10, 60, (v) => num(v, "woods") > 0),
  ],
  run: (v) => {
    const answer = asSight(sightAskOf(v));
    const lines = [`The attacker sees from level ${String(answer.attackerLevel)}, the target from level ${String(answer.targetLevel)}.`];
    if (answer.blocked !== null) return [...lines, `No line of sight. ${answer.blocked}`];
    lines.push("The line of sight is clear.");
    if (answer.woods) lines.push("Woods intervene: +1 to the Target Number (p. 44).");
    if (answer.cover === "terrain") lines.push("The target 'Mech has partial cover from the higher ground beside it: +1 (p. 70).");
    if (answer.cover === "water") lines.push("The target 'Mech stands in water to its waist: partial cover, +1, from any attacker (p. 70).");
    if (!answer.woods && answer.cover === null) lines.push("No terrain modifier.");
    return lines;
  },
};
