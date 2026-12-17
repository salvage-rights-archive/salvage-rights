// What the Companion's design quirks (pp. 59-67, errata v1.6) do to a Target Number, and the extra rolls some of them ask for. The quirks
// themselves, with their costs, are in data/as-companion.ts. Pure functions: every roll is passed in.
import { AS_QUIRKS, companionCite } from "../data/as-companion";
import { check, choice, num, number, on, roll2, rolled, sum, targetLine } from "./as-calc";
import type { Calculator, CalcValues } from "./as-calc";

const s = String;

export type QuirkAttack = "S" | "M" | "L" | "E" | "physical" | "anti-mech" | "control";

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
  "easy-to-pilot": { physical: -1, control: -1 },
  "hard-to-pilot": { physical: 1, control: 1 },
  "cramped-cockpit": { physical: 1, control: 1 },
};
const TARGET: Readonly<Record<string, Partial<Record<QuirkAttack, number>>>> = {
  "low-profile": { S: 1, M: 1, L: 1, E: 1 },
  oversized: { S: -1, M: -1, L: -1, E: -1, physical: -1, "anti-mech": -1 },
  "protected-actuators": { "anti-mech": 1 },
  "exposed-actuators": { "anti-mech": -1 },
};
const nameOf = (id: string): string => AS_QUIRKS.find((q) => q.id === id)?.name ?? id;

export const quirkTerms = (kind: QuirkAttack, attacker: readonly string[], target: readonly string[]): [string, number][] => [
  ...attacker.map((id): [string, number] => [nameOf(id), ATTACKER[id]?.[kind] ?? 0]),
  ...target.map((id): [string, number] => [nameOf(id), TARGET[id]?.[kind] ?? 0]),
].filter(([, n]) => n !== 0);

const KINDS = [["S", "Weapon attack, Short range"], ["M", "Weapon attack, Medium range"], ["L", "Weapon attack, Long range"], ["E", "Weapon attack, Extreme range"], ["physical", "Standard physical attack"], ["anti-mech", "Infantry Anti-'Mech attack"], ["control", "Control Roll"]] as const;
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
