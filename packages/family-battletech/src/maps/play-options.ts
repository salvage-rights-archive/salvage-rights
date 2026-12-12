/**
 * Play options: the optional rules a Classic table may switch on, and how a rule in force changes play.
 *
 * An option is data (an id, a label, where it is printed, the year, the figures as tables) plus EFFECT HOOKS: small pure
 * functions the board's rules call at the points where a rule can change something. A rule that is switched on is fully
 * automated (owner, 2026-12-11): the hit number, the range brackets, the movement allowance and cost, the heat, the damage
 * and the ground all follow from the hooks, so nothing is left for the players to apply by hand.
 *
 * The hook points, each called by the board's own module and never by a page:
 *   brackets     maps/weapons.ts  the range brackets a weapon has (short, medium, long, and any the rule adds)
 *   weaponBarred maps/weapons.ts  a weapon the rule stops a unit using, with the reason
 *   toHit        maps/fire.ts     extra parts of the hit number, each with its label and cite
 *   cluster      maps/fire.ts     the missiles that land, where the rule has a table of its own
 *   damage       maps/fire.ts     the points a hit does
 *   allowance    maps/move.ts     the movement points of a mode (walk, run, jump)
 *   stepCost     maps/move.ts     the cost of one step
 *   terrain      maps/format.ts   the ground a hex counts as (read by move.ts and fire.ts)
 *   turnHeat     maps/turn.ts     the heat a unit gains as the turn closes
 *
 * A later batch of rules adds a file that exports a `PlayOption` and one line in `play-options-registry.ts`. Nothing in
 * fire.ts, move.ts, weapons.ts or turn.ts changes for a rule that uses a hook which already exists; a rule that needs a
 * new kind of change adds one hook here and one call site, and every earlier rule keeps working.
 *
 * Everything here is pure and holds no registry, so the board's modules can import it without importing the rules.
 */
import { TERRAIN, hexAt, type MapFile, type TerrainKind, type TerrainRule } from "./format";
import type { BoardUnit } from "./units";
import type { BoardWeapon } from "./weapons";
import type { RulesLevel } from "../data/chassis";

/** A range bracket of a weapon: its name, how far it reaches, and the number it adds to the hit number (Gunnery 4 base). */
export interface RangeBracket {
  id: string;
  label: string;
  /** The farthest distance in hexes the bracket covers. */
  upTo: number;
  /** What the bracket adds to the hit number, over the pilot's Gunnery. */
  modifier: number;
  /** The page the figure is read from, in words ("p. 118"). */
  cite: string;
}

export type MoveMode = "walk" | "run" | "jump";

/** One part of a sum shown to the player: a label, the figure, and the page it comes from. */
export interface Part {
  label: string;
  value: number;
  cite?: string;
}

/** The facts of a shot a hook may read. */
export interface ShotFacts {
  shooter: BoardUnit;
  target: BoardUnit;
  weapon: BoardWeapon;
  bracket: RangeBracket;
  distance: number;
  /** The ground of the target's hex, after any rule has changed it; null when there is no map. */
  targetGround: TerrainRule | null;
}

/** The facts of one step a hook may read. */
export interface StepFacts {
  unit: BoardUnit;
  ground: TerrainRule;
  kind: TerrainKind | null;
  /** The levels climbed. */
  climb: number;
  /** The sides turned. */
  turned: number;
  /** The cost so far: the ground, the climb and the turn. */
  cost: number;
}

export type Settings = Readonly<Record<string, number>>;

/** The change of a hit's damage: the new points, and a clause for the shot's sentence. */
export interface DamageChange {
  points: number;
  note?: string;
}

/** What a rule does where play can change. Every hook is optional, and every one is called with the option's settings last. */
export interface PlayEffects {
  brackets?(weapon: BoardWeapon, brackets: readonly RangeBracket[], settings: Settings): RangeBracket[];
  weaponBarred?(weapon: BoardWeapon, unit: BoardUnit, settings: Settings): string | null;
  toHit?(shot: ShotFacts, settings: Settings): Part[];
  cluster?(shot: ShotFacts & { missiles: number; roll: number }, settings: Settings): { hits: number; cite: string } | undefined;
  damage?(shot: ShotFacts & { points: number }, settings: Settings): DamageChange;
  allowance?(unit: BoardUnit, mode: MoveMode, base: number, settings: Settings): number;
  stepCost?(step: StepFacts, settings: Settings): number;
  terrain?(ground: TerrainRule, kind: TerrainKind | null, settings: Settings): TerrainRule;
  turnHeat?(unit: BoardUnit, ground: { rule: TerrainRule; kind: TerrainKind | null } | null, settings: Settings): Part[];
}

/** A figure the player may set for an option: a number between two limits, or a switch (0 or 1). */
export interface PlayOptionSetting {
  id: string;
  label: string;
  /** What the figure counts, in words ("G"). */
  unit?: string;
  min: number;
  max: number;
  step: number;
  default: number;
  /** A switch shows as a checkbox; its figure is 0 or 1. */
  toggle?: true;
  hint?: string;
}

/** A table of the rule's figures as the page prints them, kept as our own table of figures. */
export interface PlayOptionTable {
  id: string;
  caption: string;
  columns: readonly string[];
  rows: readonly (readonly (string | number)[])[];
  cite: string;
}

export interface PlayOption {
  /** The key a board saves. */
  id: string;
  label: string;
  /** What the rule changes, in our own words. */
  note: string;
  /** The book that prints it, and the printed page. */
  book: string;
  page: number;
  /** The variant's own name in the book, where it has one ("0103-A"). */
  variant?: string;
  /** The real year of the printing: the rule is canon in each FASA-era edition printed in or after it, and Licensed non-canon in every later one. */
  year: number;
  /** The level it carries where it is not canon. Never OFFICIAL. */
  level: RulesLevel;
  /** An option is off until a table switches it on. */
  defaultOn: false;
  /** A figure completed from outside the books we hold (owner ruling 2026-12-11): the option is Licensed non-canon in every edition. */
  reconstructed?: true;
  /** The unit roles the rule touches, so the panel can say so. Absent: every role. */
  roles?: readonly string[];
  settings?: readonly PlayOptionSetting[];
  tables: readonly PlayOptionTable[];
  /** What the board does that the rule does not change, or the part of the rule the board cannot play yet. */
  notModelled?: string;
  effects: PlayEffects;
}

/** An option in force with its settings read. */
export interface ActiveOption {
  option: PlayOption;
  settings: Settings;
}

/** The options in force. Empty is the plain game. */
export type PlayRules = readonly ActiveOption[];
export const NO_RULES: PlayRules = [];

/** The base brackets every weapon has (Total Warfare p. 118): short none, medium +2, long +4. */
export function baseBrackets(weapon: BoardWeapon): RangeBracket[] {
  return [
    { id: "short", label: "short", upTo: weapon.short, modifier: 0, cite: "p. 118" },
    { id: "medium", label: "medium", upTo: weapon.medium, modifier: 2, cite: "p. 118" },
    { id: "long", label: "long", upTo: weapon.long, modifier: 4, cite: "p. 118" },
  ];
}

/** The brackets of a weapon with the rules in force applied in order, nearest first. */
export function bracketsFor(weapon: BoardWeapon, rules: PlayRules = NO_RULES): RangeBracket[] {
  let brackets = baseBrackets(weapon);
  for (const { option, settings } of rules) brackets = option.effects.brackets?.(weapon, brackets, settings) ?? brackets;
  return brackets;
}

/** The bracket a shot at this distance falls in, or null when the weapon cannot reach it. */
export function bracketAt(weapon: BoardWeapon, distance: number, rules: PlayRules = NO_RULES): RangeBracket | null {
  return bracketsFor(weapon, rules).find((bracket) => distance <= bracket.upTo) ?? null;
}

/** The farthest hex a weapon reaches with the rules in force. */
export const reachOf = (weapon: BoardWeapon, rules: PlayRules = NO_RULES): number => Math.max(...bracketsFor(weapon, rules).map((bracket) => bracket.upTo));

/** The reason a rule stops this unit using this weapon, or null. */
export function weaponBarredBy(weapon: BoardWeapon, unit: BoardUnit, rules: PlayRules = NO_RULES): string | null {
  for (const { option, settings } of rules) {
    const why = option.effects.weaponBarred?.(weapon, unit, settings) ?? null;
    if (why !== null) return why;
  }
  return null;
}

/** The parts the rules add to a hit number. */
export const toHitParts = (shot: ShotFacts, rules: PlayRules = NO_RULES): Part[] => rules.flatMap(({ option, settings }) => option.effects.toHit?.(shot, settings) ?? []);

/** The missiles a rule's own table lands, or undefined where no rule has one for this shot. The first rule that answers wins. */
export function clusterFor(shot: ShotFacts & { missiles: number; roll: number }, rules: PlayRules = NO_RULES): { hits: number; cite: string } | undefined {
  for (const { option, settings } of rules) {
    const answer = option.effects.cluster?.(shot, settings);
    if (answer !== undefined) return answer;
  }
  return undefined;
}

/** The damage of a hit after every rule, with the clauses they add. */
export function damageFor(shot: ShotFacts & { points: number }, rules: PlayRules = NO_RULES): { points: number; notes: string[] } {
  let points = shot.points;
  const notes: string[] = [];
  for (const { option, settings } of rules) {
    const change = option.effects.damage?.({ ...shot, points }, settings);
    if (change === undefined) continue;
    points = Math.max(0, change.points);
    if (change.note !== undefined) notes.push(change.note);
  }
  return { points, notes };
}

/** The movement points of a mode: the base, then every rule's change. */
export function allowanceWith(unit: BoardUnit, mode: MoveMode, base: number, rules: PlayRules = NO_RULES): number {
  let value = base;
  for (const { option, settings } of rules) value = option.effects.allowance?.(unit, mode, value, settings) ?? value;
  return Math.max(0, value);
}

/** The cost of a step after every rule. */
export function stepCostWith(step: StepFacts, rules: PlayRules = NO_RULES): number {
  let cost = step.cost;
  for (const { option, settings } of rules) cost = option.effects.stepCost?.({ ...step, cost }, settings) ?? cost;
  return Math.max(1, cost);
}

/** The ground a hex counts as after every rule. */
export function groundWith(ground: TerrainRule, kind: TerrainKind | null, rules: PlayRules = NO_RULES): TerrainRule {
  let held = ground;
  for (const { option, settings } of rules) held = option.effects.terrain?.(held, kind, settings) ?? held;
  return held;
}

/** The heat the rules add to a unit as the turn closes, with the reason for each part. */
export const turnHeatParts = (unit: BoardUnit, ground: { rule: TerrainRule; kind: TerrainKind | null } | null, rules: PlayRules = NO_RULES): Part[] =>
  rules.flatMap(({ option, settings }) => option.effects.turnHeat?.(unit, ground, settings) ?? []);

/** Whether any rule in force changes how far a unit may move, so the board offers the choice of running. */
export const rulesChangeRunning = (rules: PlayRules): boolean => rules.some(({ option }) => option.effects.allowance !== undefined);

// ---------------------------------------------------------------------------------------------------------------------
// The selection a table keeps: which options are on, and the figures set for them. Plain data, saved with the board.

export interface PlayOptionSelection {
  /** The ids switched on. An id this version does not know is kept, and read as nothing. */
  enabled: string[];
  /** The figures set, by option and then setting. */
  settings: Record<string, Record<string, number>>;
}

export const NO_SELECTION: PlayOptionSelection = { enabled: [], settings: {} };

/** Reads a selection kept beside a board. Anything that cannot be read is the empty selection, and what can be read is kept. */
export function readSelection(value: unknown): PlayOptionSelection {
  if (typeof value !== "object" || value === null) return { enabled: [], settings: {} };
  const { enabled, settings } = value as Record<string, unknown>;
  const ids = Array.isArray(enabled) ? [...new Set(enabled.filter((id): id is string => typeof id === "string" && id !== ""))] : [];
  const read: Record<string, Record<string, number>> = {};
  if (typeof settings === "object" && settings !== null && !Array.isArray(settings)) {
    for (const [optionId, figures] of Object.entries(settings)) {
      if (typeof figures !== "object" || figures === null || Array.isArray(figures)) continue;
      const kept: Record<string, number> = {};
      for (const [settingId, figure] of Object.entries(figures)) if (typeof figure === "number" && Number.isFinite(figure)) kept[settingId] = figure;
      read[optionId] = kept;
    }
  }
  return { enabled: ids, settings: read };
}

/** The selection with one option switched on or off. */
export const withOption = (selection: PlayOptionSelection, id: string, on: boolean): PlayOptionSelection => ({
  ...selection,
  enabled: on ? [...new Set([...selection.enabled, id])] : selection.enabled.filter((held) => held !== id),
});

/** The selection with one figure set. */
export const withSetting = (selection: PlayOptionSelection, optionId: string, settingId: string, value: number): PlayOptionSelection => ({
  ...selection,
  settings: { ...selection.settings, [optionId]: { ...selection.settings[optionId], [settingId]: value } },
});

/** An option's settings as the table set them, each kept inside its limits and the unset ones at their default. */
export function resolveSettings(option: PlayOption, given: Readonly<Record<string, number>> | undefined): Settings {
  const out: Record<string, number> = {};
  for (const setting of option.settings ?? []) {
    const raw = given?.[setting.id];
    const value = typeof raw === "number" && Number.isFinite(raw) ? raw : setting.default;
    out[setting.id] = Math.min(setting.max, Math.max(setting.min, setting.toggle === true ? (value >= 0.5 ? 1 : 0) : value));
  }
  return out;
}

/** Whether two selections mean the same, for a page that compares what it holds with what the table sent. */
export const sameSelection = (a: PlayOptionSelection, b: PlayOptionSelection): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The ground of a hex with the rules in force applied, and its kind; null off the map. */
export function groundAt(map: MapFile, column: number, row: number, rules: PlayRules = NO_RULES): { rule: TerrainRule; kind: TerrainKind } | null {
  const hex = hexAt(map, column, row);
  if (hex === null) return null;
  return { rule: groundWith(TERRAIN[hex.terrain], hex.terrain, rules), kind: hex.terrain };
}
