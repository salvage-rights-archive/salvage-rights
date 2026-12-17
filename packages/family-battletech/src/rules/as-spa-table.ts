// Special pilot abilities (ASCE pp. 92-101, errata v7.02) that a player uses at the table: the ones with a limit (Lucky, Combat Intuition and
// the like), the ones that cow an enemy, what they add to Initiative, and what a physical attack does now. The counts live on the unit's play
// state, so the Alpha Strike table and Aces share them. Pure: every roll is passed in.
import { asceCite } from "../data/alpha-strike";
import type { AsPhysicalType } from "../data/alpha-strike";
import { companionCite } from "../data/as-companion";
import { physicalOptions, specialValue } from "./aces-resolve";
import { myomerDamage, physicalDamage } from "./as-attack";
import { attackDamage, tracksHeat } from "./as-play";
import type { PlayState } from "./as-play";
import { spaDamage, spaHas, spaValue } from "./as-spa";
import type { AsCard } from "./as-unit";

/** An ability with a limit, as a button: what one use does, and how many uses or turns are left. */
export interface SpaAction {
  id: string;
  name: string;
  /** What a use does, in our words. */
  text: string;
  /** In words: "2 left", "ready in turn 5". */
  state: string;
  ready: boolean;
  cite: string;
}

/** Counted abilities: this many uses in a game, or as many as the points behind them. */
const COUNTED: readonly { id: string; name: string; page: number; text: string; uses: number | "points" }[] = [
  { id: "lucky", name: "Lucky", page: 97, uses: "points", text: "Rerolls one of its failed attack or Control Rolls; the second roll stands." },
  { id: "float-like-a-butterfly", name: "Float Like a Butterfly", page: 96, uses: "points", text: "Makes an enemy reroll an attack on it, or the critical hit effect roll; the second roll stands." },
  { id: "human-tro", name: "Human TRO", page: 97, uses: 1, text: "Looks for a weak spot: declared before the roll, a hit also rolls once on the critical hit table." },
  { id: "urban-guerrilla", name: "Urban Guerrilla", page: 101, uses: 1, text: "Calls up local help in the End Phase: a foot infantry unit within 6\", Move 2\"f, armor 1, structure 1, damage 1 at Short, Skill 2 worse than its own (8 at most)." },
];
/** Abilities used again after a rest of some turns. */
const TIMED: readonly { id: string; name: string; page: number; text: string; every: number }[] = [
  { id: "combat-intuition", name: "Combat Intuition", page: 93, every: 3, text: "With Initiative won, it moves and makes all its attacks in the Movement Phase, its damage applied at once." },
  { id: "tactical-genius", name: "Tactical Genius", page: 100, every: 2, text: "As the command unit, rerolls a lost Initiative; the second roll stands." },
];

const used = (play: PlayState, id: string): number => play.uses?.[id] ?? 0;
const withUse = (play: PlayState, id: string, value: number): PlayState => ({ ...play, uses: { ...(play.uses ?? {}), [id]: value } });

/** The uses a counted ability has left; 0 for a pilot without it. */
export function usesLeft(play: PlayState, spas: readonly string[], id: string): number {
  const row = COUNTED.find((c) => c.id === id);
  if (!row || !spaHas(spas, id)) return 0;
  const total = row.uses === "points" ? Number(spaValue(spas, id) ?? 1) : row.uses;
  return Math.max(0, total - used(play, id));
}

/** The limited abilities this pilot has, and where each stands in this turn. */
export function spaActions(play: PlayState, spas: readonly string[], turn: number): SpaAction[] {
  return [
    ...COUNTED.filter((c) => spaHas(spas, c.id)).map((c): SpaAction => {
      const left = usesLeft(play, spas, c.id);
      return { id: c.id, name: c.name, text: c.text, state: left === 0 ? "used up" : `${String(left)} left`, ready: left > 0, cite: asceCite(c.page) };
    }),
    ...TIMED.filter((c) => spaHas(spas, c.id)).map((c): SpaAction => {
      const last = play.uses?.[c.id];
      const ready = last === undefined || turn >= last + c.every;
      return { id: c.id, name: c.name, text: c.text, state: ready ? "ready" : `ready again in turn ${String((last ?? 0) + c.every)}`, ready, cite: asceCite(c.page) };
    }),
  ];
}

/** Marks one use; unchanged when the ability is not ready. */
export function spendSpa(play: PlayState, spas: readonly string[], id: string, turn: number): PlayState {
  const action = spaActions(play, spas, turn).find((a) => a.id === id);
  if (!action?.ready) return play;
  return withUse(play, id, TIMED.some((c) => c.id === id) ? turn : used(play, id) + 1);
}

/** A Headhunter's tally: enemy command units killed or disabled, worth 1 Initiative each, 3 at most (ASCE p. 96). */
export const HEADHUNTER_MOST = 3;
export const setHeadhunter = (play: PlayState, kills: number): PlayState => withUse(play, "headhunter", Math.min(HEADHUNTER_MOST, Math.max(0, kills)));

/** A Slugger picks up a weapon (2" more of Move in woods, jungle, rubble or a building) or drops it: it fights as if it had MEL (ASCE p. 99). */
export const setSlugger = (play: PlayState, armed: boolean): PlayState => withUse(play, "slugger", armed ? 1 : 0);
export const hasImprovised = (play: PlayState): boolean => used(play, "slugger") > 0;

// ---- Working on an enemy's nerve (pp. 92-95) -----------------------------------------------------------------------------------

export type NerveAbility = "demoralizer" | "animal-mimicry" | "antagonizer";
export const NERVE_ABILITIES: readonly { id: NerveAbility; name: string; effect: "intimidated" | "enraged"; range: string; page: number }[] = [
  { id: "demoralizer", name: "Demoralizer", effect: "intimidated", range: "in sight within Medium range", page: 93 },
  { id: "animal-mimicry", name: "Animal Mimicry", effect: "intimidated", range: "in sight within Medium range", page: 92 },
  { id: "antagonizer", name: "Antagonizer", effect: "enraged", range: "within Short range, in place of its attack", page: 92 },
];

/** An enemy that resists with +2: Iron Will, or an ability of this kind of its own (pp. 92-97). */
export const ironNerve = (spas: readonly string[] | undefined): boolean => ["iron-will", ...NERVE_ABILITIES.map((n) => n.id)].some((id) => spaHas(spas, id));

/** The 2D6 an attempt needs: 8 (7 for a Demoralizer in a Distracting unit, Companion p. 62) or 5, plus the Skill, less the Size where fear does the work. */
export function nerveTarget(ability: NerveAbility, skill: number, size: number, opts: { distracting?: boolean; resists?: boolean } = {}): number {
  const base = ability === "antagonizer" ? 5 + skill : (ability === "demoralizer" && opts.distracting === true ? 7 : 8) + skill - size;
  return base + (opts.resists === true ? 2 : 0);
}

// ---- Initiative ----------------------------------------------------------------------------------------------------------------

export interface InitiativeUnit {
  name: string;
  play: PlayState;
  /** The force commander. */
  commander: boolean;
}

/** What the units of one side add to its Initiative: the best Headhunter's tally, and a command unit's Battle Computer or Command BattleMech
 * quirk while it leads four units or more; the two quirks do not add up (ASCE p. 96; Companion p. 62). */
export function initiativeBonuses(units: readonly InitiativeUnit[]): { label: string; value: number; cite: string }[] {
  const alive = units.filter((u) => !u.play.destroyed && !u.play.escaped && u.play.abandoned !== true);
  const out: { label: string; value: number; cite: string }[] = [];
  const kills = Math.max(0, ...alive.map((u) => Math.min(HEADHUNTER_MOST, used(u.play, "headhunter"))));
  if (kills > 0) out.push({ label: "Headhunter", value: kills, cite: asceCite(96) });
  const quirks = alive.find((u) => u.commander)?.play.quirks ?? [];
  if (alive.length >= 4 && quirks.includes("battle-computer")) out.push({ label: "Battle Computer", value: 2, cite: companionCite(62) });
  else if (alive.length >= 4 && quirks.includes("command-mech")) out.push({ label: "Command BattleMech", value: 1, cite: companionCite(62) });
  return out;
}

// ---- Damage now ----------------------------------------------------------------------------------------------------------------

export interface PhysicalNow {
  type: AsPhysicalType;
  damage: number;
  notes: string[];
}

/** What each physical attack open to the unit does now: the card, its heat and TMM, an improvised weapon, and the pilot's abilities (ASCE p. 46). */
export function physicalNow(play: PlayState, card: AsCard, spas: readonly string[]): PhysicalNow[] {
  const improvised = spaHas(spas, "slugger") && hasImprovised(play);
  const armed: AsCard = improvised && !card.specials.some((s) => s.code === "MEL") ? { ...card, specials: [...card.specials, { code: "MEL", values: [], raw: "MEL" }] } : card;
  const short = attackDamage(play, card).s;
  const shortDamage = short === null ? 0 : Math.max(short.value, short.minimal === true ? 1 : 0);
  const jets = [specialValue(card, "JMPS") >= 2, specialValue(card, "JMPW") >= 2];
  return physicalOptions(armed)
    .filter((type) => type !== "dfa" || card.move.some((m) => m.mode === "j" && m.inches > 0))
    .map((type) => {
      const base = physicalDamage({
        type,
        size: card.size,
        tmm: play.moved?.tmm ?? 0,
        targetSize: 0,
        shortDamage,
        bonus: myomerDamage(card, tracksHeat(card) ? play.heat : 0, type),
        ...(jets[0] !== jets[1] ? { jumpJets: jets[0] ? ("strong" as const) : ("weak" as const) } : {}),
      }).toTarget;
      const out = spaDamage({ attacker: spas, attack: type, base, size: card.size, shortDamage, hasMel: armed !== card || card.specials.some((s) => s.code === "MEL"), inBaseContact: true });
      return { type, damage: out.damage, notes: out.notes };
    });
}

/** The weapon damage at Short, Medium and Long with the pilot's abilities, or null when none changes it: how it moved this turn counts. */
export function weaponNow(play: PlayState, card: AsCard, spas: readonly string[]): { damage: string; notes: string[] } | null {
  const now = attackDamage(play, card);
  const notes = new Set<string>();
  const aerospace = ["AF", "CF", "SC", "DS", "DA"].includes(card.type);
  const cells = (["S", "M", "L"] as const).map((range) => {
    const d = range === "S" ? now.s : range === "M" ? now.m : now.l;
    if (d === null) return "-";
    if (d.minimal === true) return "0*";
    const out = spaDamage({ attacker: spas, attack: "weapon", range, base: d.value, stoodStill: play.moved?.mode === "standstill", specials: aerospace ? [] : card.specials.map((s) => s.code) });
    for (const n of out.notes) notes.add(n.split(":")[0] ?? n);
    return String(out.damage);
  });
  return notes.size === 0 ? null : { damage: cells.join("/"), notes: [...notes] };
}
