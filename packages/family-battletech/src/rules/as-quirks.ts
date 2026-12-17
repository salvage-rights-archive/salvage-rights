// What the Companion's design quirks (pp. 59-67, errata v1.6) do to a Target Number, and the extra rolls some of them ask for. The quirks
// themselves, with their costs, are in data/as-companion.ts. Pure functions: every roll is passed in.
import { AS_QUIRKS, companionCite } from "../data/as-companion";
import type { AsUnit, AsUnitQuirk } from "./as-unit";
import { check, choice, num, number, on, roll2, rolled, sum, targetLine } from "./as-calc";
import type { Calculator, CalcValues } from "./as-calc";

const s = String;

export type QuirkAttack = "S" | "M" | "L" | "E" | "physical" | "other-physical" | "anti-mech" | "control";

/** Every quirk that changes an attack or a Control Roll, on the side that has it: what it adds for this kind of roll. */
const ATTACKER: Readonly<Record<string, Partial<Record<QuirkAttack, number>>>> = {
  "improved-targeting-short": { S: -1 },
  "improved-targeting-medium": { M: -1 },
  "improved-targeting-long": { L: -1 },
  "variable-range": { S: -1, M: -1, L: -1, E: -1 },
  "poor-targeting-short": { S: 1 },
  "poor-targeting-medium": { M: 1 },
  "poor-targeting-long": { L: 1 },
  "sensor-ghosts": { S: 1, M: 1, L: 1, E: 1 },
  battlefists: { physical: -1 },
  "easy-to-pilot": { physical: -1, "other-physical": -1, control: -1 },
  "hard-to-pilot": { physical: 1, "other-physical": 1, control: 1 },
  "cramped-cockpit": { physical: 1, "other-physical": 1, control: 1 },
};
const TARGET: Readonly<Record<string, Partial<Record<QuirkAttack, number>>>> = {
  "low-profile": { S: 1, M: 1, L: 1, E: 1 },
  oversized: { S: -1, M: -1, L: -1, E: -1, physical: -1, "other-physical": -1, "anti-mech": -1 },
  "protected-actuators": { "anti-mech": 1 },
  "exposed-actuators": { "anti-mech": -1 },
};
const nameOf = (id: string): string => AS_QUIRKS.find((q) => q.id === id)?.name ?? id;

/** The quirks a game plays a unit with: its ids, and `id:points` beside a quirk that is bought by the point. */
export const quirkIds = (unit: Pick<AsUnit, "quirks"> | undefined): string[] => (unit?.quirks ?? []).flatMap((q) => (q.value === undefined ? [q.id] : [q.id, `${q.id}:${String(q.value)}`]));

/** The points behind a quirk, from a list made by `quirkIds`: 0 without it, 1 when none were set. */
export const quirkPoints = (ids: readonly string[] | undefined, id: string): number =>
  ids?.includes(id) !== true ? 0 : Math.max(1, Number.parseInt(ids.find((x) => x.startsWith(`${id}:`))?.slice(id.length + 1) ?? "1", 10) || 1);

/** What a unit's own quirks add to its attacks and Control Rolls, and to attacks on it, in short words; empty when they add nothing.
 * Sensor Ghosts are left out of the first: the table already counts them in every weapon attack. */
export function quirkToHitWords(ids: readonly string[]): { attacks: string; target: string } {
  const kinds: readonly (readonly [QuirkAttack, string])[] = [["S", "Short"], ["M", "Medium"], ["L", "Long"], ["E", "Extreme"], ["physical", "standard physical"], ["other-physical", "other physical"], ["anti-mech", "Anti-'Mech"], ["control", "Control Rolls"]];
  const words = (attacker: readonly string[], target: readonly string[]): string =>
    kinds.flatMap(([kind, label]) => {
      const total = quirkTerms(kind, attacker, target).reduce((a, [, n]) => a + n, 0);
      return total === 0 ? [] : [`${label} ${total > 0 ? "+" : ""}${s(total)}`];
    }).join(", ");
  return { attacks: words(ids.filter((id) => id !== "sensor-ghosts"), []), target: words([], ids) };
}

/** A unit's quirk in words, with its points where it has them. */
export const quirkName = (q: AsUnitQuirk): string => `${nameOf(q.id)}${q.value === undefined ? "" : ` ${String(q.value)}`}`;

/** Quirks that are bought by the point. */
export const QUIRKS_WITH_VALUE: readonly string[] = ["accurate-weapon", "inaccurate-weapon"];

/** Advice on quirks that do not go together or do not fit the unit; never a refusal. */
export function quirkFindings(unit: Pick<AsUnit, "quirks" | "card">): { id: string; text: string; cite: string }[] {
  const ids = quirkIds(unit);
  const has = (id: string) => ids.includes(id);
  const out: { id: string; text: string; cite: string }[] = [];
  if (has("variable-range") && ids.some((id) => id.startsWith("improved-targeting") || id.startsWith("poor-targeting"))) out.push({ id: "quirk-targeting", text: "Variable Range Targeting does not go with Improved or Poor Targeting.", cite: companionCite(64) });
  for (const range of ["short", "medium", "long"]) if (has(`improved-targeting-${range}`) && has(`poor-targeting-${range}`)) out.push({ id: `quirk-targeting-${range}`, text: `Improved and Poor Targeting at the same range (${range}) cancel out.`, cite: companionCite("63, 67") });
  if (has("easy-to-pilot") && has("hard-to-pilot")) out.push({ id: "quirk-pilot", text: "Easy to Pilot and Hard to Pilot cancel out.", cite: companionCite("63, 65") });
  const accurate = (unit.quirks ?? []).find((q) => q.id === "accurate-weapon");
  const short = unit.card.damage.s?.value ?? 0;
  if (accurate && (accurate.value ?? 1) >= short) out.push({ id: "quirk-accurate", text: `Accurate Weapon must be worth less than the unit's Short damage (${s(short)}).`, cite: companionCite(59) });
  return out;
}

/** Classic design quirks and the Alpha Strike quirk of the same name: a converted unit brings these with it. */
const FROM_CLASSIC: Readonly<Record<string, string>> = {
  anti_air: "anti-aircraft", atmo_flyer: "atmospheric-flyer", battle_computer: "battle-computer", battle_fists_la: "battlefists", battle_fists_ra: "battlefists", battle_fists: "battlefists",
  combat_computer: "combat-computer", command_mech: "command-mech", compact_mech: "compact-mech", cowl: "cowl", distracting: "distracting", docking_arms: "docking-arms", easy_maintain: "easy-to-maintain",
  easy_pilot: "easy-to-pilot", ext_twist: "extended-torso-twist", hyper_actuator: "hyper-extending", imp_com: "improved-communications", imp_sensors: "improved-sensors",
  imp_target_short: "improved-targeting-short", imp_target_med: "improved-targeting-medium", imp_target_long: "improved-targeting-long", internal_bomb: "internal-bomb-bay", mod_weapons: "modular-weapons",
  multi_trac: "multi-trac", low_profile: "low-profile", overhead_arms: "overhead-arms", pro_actuator: "protected-actuators", reinforced_legs: "reinforced-legs", searchlight: "searchlight",
  trailer_hitch: "trailer-hitch", variable_range_targeting: "variable-range", ammo_feed_problems: "ammo-feed", atmo_instability: "flight-instability", flawed_cooling: "cooling-flaws",
  cramped_cockpit: "cramped-cockpit", difficult_eject: "difficult-ejection", difficult_maintain: "difficult-to-maintain", em_inter_whole: "em-interference", em_interference: "em-interference",
  exp_actuator: "exposed-actuators", exposed_linkage: "exposed-linkage", fragile_fuel: "fragile-fuel-tank", gas_hog: "gas-hog", hard_pilot: "hard-to-pilot", illegal_design: "illegal-design",
  large_dropper: "large-dropship", low_arms: "low-arms", no_arms: "no-arms", no_eject: "no-ejection", no_twist: "no-torso-twist", obsolete: "obsolete", oversized: "oversized",
  poor_life_support: "poor-life-support", poor_performance: "poor-performance", poor_sealing: "poor-sealing", poor_target_short: "poor-targeting-short", poor_target_med: "poor-targeting-medium",
  poor_target_long: "poor-targeting-long", poor_work: "poor-workmanship", prototype: "prototype", sensor_ghosts: "sensor-ghosts", static_feed: "static-ammo", unstreamlined: "unstreamlined",
  weak_legs: "weak-legs", weak_undercarriage: "weak-undercarriage",
};

/** The Alpha Strike quirks a Classic record's quirks become: each once, the codes with no Alpha Strike quirk left out. */
export function quirksFromClassic(codes: readonly string[]): AsUnitQuirk[] {
  const ids = [...new Set(codes.flatMap((code) => FROM_CLASSIC[code] ?? []))];
  return ids.filter((id) => AS_QUIRKS.some((q) => q.id === id)).map((id) => ({ id }));
}

export const quirkTerms = (kind: QuirkAttack, attacker: readonly string[], target: readonly string[]): [string, number][] => [
  ...attacker.map((id): [string, number] => [nameOf(id), ATTACKER[id]?.[kind] ?? 0]),
  ...target.map((id): [string, number] => [nameOf(id), TARGET[id]?.[kind] ?? 0]),
].filter(([, n]) => n !== 0);

/** The same terms as parts of a Target Number, for the table, the to-hit calculator and Aces. */
export const quirkParts = (kind: QuirkAttack | undefined, attacker: readonly string[] = [], target: readonly string[] = []): { id: string; label: string; value: number; cite: string }[] =>
  kind === undefined ? [] : [
    ...attacker.map((id) => ({ id: `quirk-${id}`, label: `${nameOf(id)} (attacker's quirk)`, value: ATTACKER[id]?.[kind] ?? 0, cite: companionCite(AS_QUIRKS.find((q) => q.id === id)?.page ?? "59-67") })),
    ...target.map((id) => ({ id: `quirk-target-${id}`, label: `${nameOf(id)} (target's quirk)`, value: TARGET[id]?.[kind] ?? 0, cite: companionCite(AS_QUIRKS.find((q) => q.id === id)?.page ?? "59-67") })),
  ].filter((p) => p.value !== 0);

/** Quirks that change a Target Number: the attacker's, and the target's. */
export const ATTACKER_QUIRKS: readonly string[] = Object.keys(ATTACKER);
export const TARGET_QUIRKS: readonly string[] = Object.keys(TARGET);

const KINDS = [["S", "Weapon attack, Short range"], ["M", "Weapon attack, Medium range"], ["L", "Weapon attack, Long range"], ["E", "Weapon attack, Extreme range"], ["physical", "Standard physical attack"], ["other-physical", "Melee weapon, Charge or Death from Above"], ["anti-mech", "Infantry Anti-'Mech attack"], ["control", "Control Roll"]] as const;
const kindOf = (v: CalcValues): QuirkAttack => KINDS.find(([id]) => id === v.kind)?.[0] ?? "S";

const attack: Calculator = {
  id: "quirk-attack",
  title: "Design quirks in an attack or Control Roll",
  group: "attacks",
  cite: companionCite("59-67"),
  hint: "Work out the Target Number without quirks first. Variable Range Targeting does not go with Improved or Poor Targeting.",
  fields: [
    choice("kind", "Roll", KINDS),
    number("tn", "Target Number without quirks", 6, 0, 20),
    ...Object.entries(ATTACKER).map(([id, kinds]) => check(`a-${id}`, `${nameOf(id)}: the unit that rolls`, (v) => kinds[kindOf(v)] !== undefined)),
    ...Object.entries(TARGET).map(([id, kinds]) => check(`t-${id}`, `${nameOf(id)}: the target`, (v) => kinds[kindOf(v)] !== undefined)),
  ],
  run: (v) => {
    const picked = (side: string, table: object) => Object.keys(table).filter((id) => on(v, `${side}-${id}`));
    const attacker = picked("a", ATTACKER);
    const terms = quirkTerms(kindOf(v), attacker, picked("t", TARGET));
    const clash = attacker.includes("variable-range") && attacker.some((id) => id.startsWith("improved-targeting") || id.startsWith("poor-targeting"));
    return [targetLine([["before quirks", num(v, "tn")], ...terms]), ...(clash ? ["Variable Range Targeting cannot be combined with Improved or Poor Targeting: take one off."] : [])];
  },
};

/** A quirk that asks for 2D6: the bonus to the roll, when it goes wrong, and what happens then. */
interface QuirkRoll {
  id: string;
  when: string;
  /** Bad on this total or more, or, with `low`, on this total or less. */
  at: number;
  low?: true;
  effect: string;
}
export const QUIRK_ROLLS: readonly QuirkRoll[] = [
  { id: "ammo-feed", when: "With each weapon attack until it has jammed once.", at: 4, low: true, effect: "It jams: take half of its best artillery, ballistic or missile special (round up) off that special and off its damage, for the rest of the game." },
  { id: "cooling-flaws", when: "After a physical hit, or more than 2 damage from one weapon attack.", at: 10, effect: "It gains 1 heat now, and from now on 1 more in each turn it moves and makes a weapon attack." },
  { id: "exposed-linkage", when: "Each time it takes damage.", at: 10, effect: "It takes a Weapon Hit, on top of anything else." },
  { id: "fragile-fuel-tank", when: "Each time an attack on it calls for a critical hit roll.", at: 10, effect: "The fuel tank blows up and it is destroyed." },
  { id: "illegal-design", when: "At the start of every sixth turn, or of every turn at capital scale.", at: 8, low: true, effect: "Roll a critical hit on it at +2, undamaged or not. 12 or more destroys it." },
  { id: "poor-life-support", when: "When it ends a turn with heat, adding its heat level (4 when shut down).", at: 11, effect: "Its crew is stunned until the next End Phase. An airborne unit counts as shut down." },
  { id: "weak-legs", when: "After each Death from Above attack, hit or miss.", at: 8, effect: "It takes an MP Hit." },
];

const rolls: Calculator = {
  id: "quirk-rolls",
  title: "Design quirks that ask for a roll",
  group: "attacks",
  cite: companionCite("64-67"),
  fields: [choice("quirk", "Quirk", QUIRK_ROLLS.map((q) => [q.id, nameOf(q.id)] as const)), number("heat", "Its heat level (4 when shut down)", 1, 0, 4, (v) => v.quirk === "poor-life-support"), roll2("roll", "2D6")],
  run: (v) => {
    const q = QUIRK_ROLLS.find((r) => r.id === v.quirk) ?? QUIRK_ROLLS[0]!;
    const heat = q.id === "poor-life-support" ? num(v, "heat") : 0;
    if (q.id === "poor-life-support" && heat === 0) return [q.when, "It is at heat 0: no roll."];
    const roll = rolled(v, "roll");
    const total = sum([["", roll ?? 0], ["", heat]]).total;
    const bad = q.low === true ? total <= q.at : total >= q.at;
    return [q.when, roll === undefined ? `On ${s(q.at)} or ${q.low === true ? "less" : "more"}: ${q.effect.charAt(0).toLowerCase()}${q.effect.slice(1)}` : bad ? `${s(total)}: ${q.effect.charAt(0).toLowerCase()}${q.effect.slice(1)}` : `${s(total)}: nothing happens.`];
  },
};

export const QUIRK_CALCULATORS: readonly Calculator[] = [attack, rolls];
