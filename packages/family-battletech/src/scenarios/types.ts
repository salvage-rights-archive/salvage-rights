/**
 * A Classic scenario: a map tied to forces, with rules and a way to score the result.
 *
 * A scenario is data, written in our own words and figures (never the book's text). It names where it is printed, the
 * year of the print (which decides, by the same canon-by-year ruling as the magazine's designs, the editions it is canon
 * in), a recipe for its map, two sides with rosters, how each side starts, the special rules as play-option ids, the
 * victory tiers with scores, the turn limit and notes. The loader (loader.ts) turns it into a map and units on a board.
 */
import type { HexCoord, TerrainKind } from "../maps/format";

/** Where the scenario is printed: the book, the issue's id (for a magazine), and the pages as printed. */
export interface ScenarioSource {
  /** The title the book table (data/editions.ts `BOOKS`) names it under. */
  book: string;
  /** A magazine issue's id ("0102", "12", "LI"); absent for a book that is not a numbered issue. */
  issue?: string;
  /** The first and last printed page. */
  pages: [first: number, last: number];
  /** The year of the print: the copyright line. It decides the editions the scenario is canon in. */
  year: number;
  /** The date inside the setting the scenario is set on ("3027-08-27"), where the page gives one. */
  inUniverse?: string;
}

/** A design a roster names: the chassis the page prints, and the model code where the page prints one. */
export interface DesignRef {
  chassis: string;
  /** The model code ("AS7-D"). Absent where the page prints only the chassis: the loader then takes the one we hold. */
  model?: string;
  /** True when `model` is our reading and not on the page (a stock 3025 variant for a chassis the page names alone). */
  assumed?: true;
  /** The tonnage the page prints, so the lint can check the design we resolve against it. */
  printedTons?: number;
}

/** A unit the book gives as figures and no design (a gun emplacement): carried whole, with no design to look up. */
export interface StockFigures {
  name: string;
  role: "mech" | "vehicle" | "vtol" | "artillery" | "infantry";
  tons: number;
  move: number;
  /** A foot or jump platoon's men. Such a unit weighs 0 on the board. */
  troopers?: number;
}

export type SkillRating = "green" | "regular" | "veteran" | "elite";

export interface ScenarioPilot {
  name: string;
  /** The skills the page prints. Absent where the page gives only a rating: no book's rating-to-skill table is applied here. */
  piloting?: number;
  gunnery?: number;
  /** The rating word the page prints beside a pilot. */
  rating?: SkillRating;
}

/** The places a 'Mech's armor and internal structure are counted. */
export type DamageLocation = "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL" | "CTR" | "LTR" | "RTR";

/** What a unit has already lost when the scenario starts. */
export interface StartDamage {
  location: DamageLocation;
  /** Armor points gone. */
  armor?: number;
  /** Internal structure points gone. */
  internal?: number;
}

export interface StartState {
  damage?: StartDamage[];
  /** Equipment that does not work at the start, in our words ("right-arm heavy laser"). */
  inoperative?: string[];
}

export type Edge = "north" | "south" | "east" | "west";

/** When and where a unit that is not on the board at the start comes on. */
export interface Arrival {
  edge?: Edge;
  /** The first turn it may enter (the page's "turn" or "combat round"). */
  turn?: number;
  /** A die roll the unit waits for, in words and figures: "5 or 6 on 1D6, each turn". */
  roll?: string;
}

/** Why a unit is off the board at the start. */
export type HoldReason = "hidden" | "player-choice" | "reserve" | "roll";

export type Placement =
  /** On a named hex, facing a side. */
  | { kind: "hex"; at: HexCoord; facing?: 0 | 1 | 2 | 3 | 4 | 5 }
  /** On the first free hex of the side's zone: a default the player may change. */
  | { kind: "zone" }
  /** Off the board: the player places it (hidden, a choice the page leaves open) or it arrives later. */
  | { kind: "hold"; reason: HoldReason; arrival?: Arrival; text: string };

export interface RosterEntry {
  /** Unique within the scenario; the victory conditions name units by it. */
  key: string;
  /** A design, or figures where the book gives no design. */
  design: DesignRef | { stock: StockFigures };
  /** The pilot, where the page gives one. */
  pilot?: ScenarioPilot;
  start?: StartState;
  placement: Placement;
  /** A line in our words about the unit. */
  note?: string;
}

/** The ground a side may start on. */
export type ZoneRule =
  | { kind: "hexes"; hexes: HexCoord[] }
  | { kind: "area"; from: HexCoord; to: HexCoord }
  | { kind: "edge"; edge: Edge; depth: number };

export interface ScenarioSide {
  /** The name the page and the board show: "Kurita (Daggers of Death)". */
  name: string;
  /** The role the page gives: "Attacker", "Defender". */
  role?: string;
  zone: ZoneRule | ZoneRule[];
  /** How the side sets up, in our words. */
  deployment: string;
  roster: RosterEntry[];
}

/** One layer of ground painted over the map's base. */
export interface PaintStep {
  terrain: TerrainKind;
  elevation?: number;
  hexes?: HexCoord[];
  area?: { from: HexCoord; to: HexCoord };
}

/** How the scenario's map is made. The printed map sheets and art are never copied: a recipe holds only the size, the ground and hex notes. */
export interface MapRecipe {
  name: string;
  columns: number;
  rows: number;
  /** "printed": the book prints this map and the recipe is our reading of it; "free": the book lets the players use any map. */
  basis: "printed" | "free";
  /** Where the page's map or sheets are, in our words. */
  reference: string;
  base?: TerrainKind;
  paint?: PaintStep[];
  hexNotes?: { at: HexCoord; note: string }[];
  /** True when the ground is our reading of art that is partly cut off or not to scale. */
  approximate?: true;
  notes: string;
}

/** A special rule: a play-option id (from maps/play-options-registry.ts, or a scenario-only rule; see play-option-ids.ts) with its figures and our words. */
export interface ScenarioRule {
  option: string;
  params?: Record<string, number | string | boolean>;
  text: string;
}

/** One test of a victory tier, read against what happened in the game (see victory.ts). */
export type Condition =
  /** At least `min` and at most `max` of the side's units (all of them, or the keys named) are destroyed. */
  | { kind: "destroyed"; side: 0 | 1; units?: string[]; min?: number; max?: number }
  /** At least `min` of the named units (or the whole side) are not destroyed (one that left by an edge still counts). */
  | { kind: "operational"; side: 0 | 1; units?: string[]; min?: number }
  /** More of `side`'s units are destroyed than of the other side's. */
  | { kind: "destroyed-more"; side: 0 | 1 }
  /** The named units left by an edge, and by which turn. */
  | { kind: "exited"; side: 0 | 1; units?: string[]; edge?: Edge; byTurn?: number; min?: number }
  /** The game ended on a turn in the range. */
  | { kind: "turn"; atLeast?: number; atMost?: number }
  /** Something the players judge ("the captain is rescued"): true or false in the outcome. */
  | { kind: "flag"; flag: string };

export interface VictoryTier {
  /** The page's word for it: "Spectacular victory". */
  label: string;
  side: 0 | 1;
  /** Points: the higher a tier, the more it scores; a defeat is below zero. */
  score: number;
  /** Every test must hold. */
  all: Condition[];
  /** The page's rule in our words. */
  text: string;
}

export interface Scenario {
  id: string;
  name: string;
  source: ScenarioSource;
  /** The rules the page asks for ("advanced", "citytech"): shown on the card, not yet enforced. */
  baseRules: string[];
  map: MapRecipe;
  sides: [ScenarioSide, ScenarioSide];
  rules: ScenarioRule[];
  victory: VictoryTier[];
  /** The turn the page ends the game on, or null where it names none. */
  turnLimit: number | null;
  /** What a reader of the page should know, in our words, including each printed slip we ruled on. */
  notes: string[];
  /** Printed slips we ruled on, each named in BT\CONFLICTS.md; shown on the card without ledger numbers. */
  slips?: string[];
}
