// Chassis tables for a standard BattleMech, read from TechManual (corrected sixth printing). Plain data: nothing here
// runs. Every table names the printed page it came from and whether that was settled against the page image
// ("page") or only the text extract ("text"). The tables are our own; the book's wording is not copied.
//
// Keys are lower-case and hyphenated. Where the Inner Sphere and Clan versions of a part differ in slots or weight
// they have separate keys, with a "-clan" suffix on the Clan one (xl and xl-clan, endo-steel and endo-steel-clan,
// double and double-clan, ferro-fibrous and ferro-fibrous-clan). A key that is not in a table is unknown to us;
// the functions in rules/mech.ts must cope with that.

import type { LocationCode } from "../rules/mech";
import type { EditionLamMode, EditionLamTable, LamMovement } from "./master-rules";
import { IO_AE_LAM_TABLES } from "./lam-tables";
import { PLEIADES_PILOT_SUIT } from "./pleiades-books";
import { HEDGEHOG_CITE } from "./hedgehog";
import { HEXAPOD_CITE } from "./hexapod";
import { QUAD_LAM_CITE, QUAD_LAM_NAME } from "./quad-lam";
import { SPACE_LAM_CITE, SPACE_LAM_NAME, SPACE_LAM_YEAR } from "./space-lam";
import { NARROW_HULLS, NARROW_HULL_CITE } from "./narrow-hull";
import type { GameId } from "./rulesets";
import type { UnitId } from "./units";

/** The `games` of a part or body type that BattleTech: Gothic also offers (gothic-design s.4: the parts every Introductory Gothic sheet
 * is built from, endo steel from the PXH-1T, sheets PDF index 8, and the quad from rulebook p. 6). A row without `games` is Classic's only. */
const WITH_GOTHIC: GameId[] = ["classic", "gothic"];

export interface Cite {
  book: "TechManual" | "Interstellar Operations: Alternate Eras" | "Tactical Operations: Advanced Units and Equipment" | "Campaign Operations" | "BattleTech Core Rulebook" | "Maximum Tech, Revised" | "A Time of War" | "A Time of War Companion" | "Handbook: House Liao" | `BattleTechnology Issue ${string}` | `Pleiades Mechworks: ${string}` | `Solaris7: ${string}` | `Dragon's Hobbies: ${string}` | `Technical Readout 2830, by ${string}` | `ReggNet Dark Phoenix: ${string}` | "BattleTech forums: A Hare-Brained Weapon (COIL beams on the tabletop)" | "r/battletech: the PPC-X on the tabletop" | `Froggie's BattleTech Page: ${string}` | `Damage Inc.: ${string}` | `The Gauss Bear: ${string}` | "Heavy Metal Pro and Heavy Metal Vehicle design files, items added by hand" | "Custom Equipment, a weapons list for Solaris Skunk Werks" | `Orion Aerospace TRO 3062 Addendum: ${string}` | `Archaeology-TRO: ${string}` | `Fan-made: ${string}` | `Stardate Vol. 3 No. ${number}`;
  page: number;
}
export type Checked = "page" | "text";
/** Years, inclusive, as the book prints them; no `to` means still available. A list of spans carries an extinction and a reintroduction. */
export interface Span {
  from: number;
  to?: number;
}
const UTA = (page: number): Cite => ({ book: "Interstellar Operations: Alternate Eras", page });
interface Sourced {
  cite: Cite;
  checked: Checked;
}

/**
 * What a part row says about itself beyond its construction numbers; every field is absent on a row the book treats as plain
 * standard technology. `techBase` is who may build it ("both" when the book prints one row for both); `introduced` is the first
 * (production) year the book prints for each tech base, with `prototype` naming the bases whose date is a prototype's only (the
 * book's "P", no production year printed); `rules`
 * is what the part does in play, in our words, shown as a note and never simulated; `industrial` marks a part that is printed
 * for IndustrialMechs and not BattleMechs; `primitive` marks one printed for the Age of War's Primitive 'Mechs.
 * A row whose figures come from another page than its table's keeps that page in `cite` (with `checked`).
 */
export type PartUnit = "mech" | "vehicle" | "aero";
export interface PartFacts {
  techBase?: "inner-sphere" | "clan" | "both";
  rulesLevel?: "standard" | "advanced" | "experimental";
  /** The unit tonnages the part is for, where the book limits it (a superheavy 'Mech's parts: 105 to 200 tons; the tripod's standard cockpit, up to 100). */
  tonnage?: { min: number; max: number };
  introduced?: { is?: number; clan?: number; prototype?: ("is" | "clan")[] };
  /** The year the part's prototype appears, before its production year (`introduced`, or the first span of `availability`), from the
   * Universal Technology Advancement Table's Prototype column or the P-marked date of the table the row cites. A number holds for the
   * row's own tech base; an object gives each base where a "both" row has two. Between the two years the part needs Experimental rules
   * (IO:AE printed p.27) unless `prototypeLevel` says the books keep it at a lower one. Absent: no prototype date is printed. */
  prototypeYear?: number | { is?: number; clan?: number };
  prototypeLevel?: RulesLevel;
  /** The years the part can be had (production dates, with an extinction and a reintroduction where the table prints them), for the
   * tech base the row is for. It takes the place of `introduced` in the availability rule; absent means no printed date, so no limit.
   * `availabilityCite` is the page of the Universal Technology Advancement Table (IO:AE printed pp.29-44), read against the page image. */
  availability?: Span[];
  availabilityCite?: Cite;
  rules?: string;
  rulesCite?: Cite;
  /** The page that prints the part's rules level, where it is neither `rulesCite` nor `cite` (levels.ts `partLevelCite`). */
  levelCite?: Cite;
  industrial?: true;
  primitive?: true;
  /** An internal combustion engine of a BattleMech (Maximum Tech p. 64): no Clan use, no jump jets, power amplifiers, no free heat sinks. */
  iceMech?: true;
  /** The kinds of unit the part is for, where it is not for BattleMechs (vehicular stealth armor: combat vehicles and fighters). Absent: a BattleMech's part. */
  units?: PartUnit[];
  cite?: Cite;
  checked?: Checked;
  /** The games that offer the part (data/rulesets.ts); absent means Classic only. */
  games?: GameId[];
  /** A part no current book prints: only a record of a named edition may have it (as `onlyEditions` on an equipment row). Absent: every edition the game and its list allow. */
  onlyEditions?: string[];
  /** What an edition's book prints differently for the part: only the fields that differ (a test fails on a field that repeats the part). */
  editions?: Record<string, PartOverlay>;
  /** The part as a combat vehicle has it, where a book prints it apart for vehicles (TO:AUE's CV-Fission and CV-Fuel Cell engines): these fields in place of the row's, and the IndustrialMech-only mark does not apply. */
  vehicle?: Pick<PartFacts, "techBase" | "rulesLevel" | "introduced" | "cite" | "checked">;
}

/** The figures of a part an edition's book may print differently: its tech base, and for a cockpit the head slots of its sensors and life support. */
export interface PartOverlay {
  techBase?: "inner-sphere" | "clan" | "both";
  sensors?: number[];
  lifeSupport?: number[];
}

/** The part as an edition sees it: its own figures with that edition's overlay on top. */
export const partIn = <T extends PartFacts>(part: T, editionId: string | undefined): T =>
  editionId !== undefined && part.editions !== undefined && Object.hasOwn(part.editions, editionId) ? { ...part, ...part.editions[editionId] } : part;

// ---------------------------------------------------------------------------------------------------------------
// Internal structure points by tonnage (printed p.47). Quads use the legs column for all four legs. The weight of the
// structure is a rule the book states in words, not a table of ours: see STRUCTURE_WEIGHT below. The tonnages in this
// table are the legal BattleMech tonnages.
// ---------------------------------------------------------------------------------------------------------------
export interface StructureRow {
  ct: number; // center torso points
  side: number; // each side torso
  arm: number; // each arm (biped only)
  leg: number; // each leg
}
export const HEAD_STRUCTURE: Sourced & { points: number } = {
  cite: { book: "TechManual", page: 47 },
  checked: "page",
  points: 3,
};
export const HEAD_MAX_ARMOR: Sourced & { points: number } = {
  cite: { book: "TechManual", page: 54 },
  checked: "page",
  points: 9,
};
export const INTERNAL_STRUCTURE: Sourced & { rows: Record<number, StructureRow> } = {
  cite: { book: "TechManual", page: 47 },
  checked: "page",
  rows: {
    // 10 and 15 tons are the IndustrialMech Ultra-Light Internal Structure Table (printed p.66, read against the page image); a
    // BattleMech starts at 20 tons (p.46), so only an IndustrialMech may use them (see MECH_TYPES).
    10: { ct: 4, side: 3, arm: 1, leg: 2 },
    15: { ct: 5, side: 4, arm: 2, leg: 3 },
    20: { ct: 6, side: 5, arm: 3, leg: 4 },
    25: { ct: 8, side: 6, arm: 4, leg: 6 },
    30: { ct: 10, side: 7, arm: 5, leg: 7 },
    35: { ct: 11, side: 8, arm: 6, leg: 8 },
    40: { ct: 12, side: 10, arm: 6, leg: 10 },
    45: { ct: 14, side: 11, arm: 7, leg: 11 },
    50: { ct: 16, side: 12, arm: 8, leg: 12 },
    55: { ct: 18, side: 13, arm: 9, leg: 13 },
    60: { ct: 20, side: 14, arm: 10, leg: 14 },
    65: { ct: 21, side: 15, arm: 10, leg: 15 },
    70: { ct: 22, side: 15, arm: 11, leg: 15 },
    75: { ct: 23, side: 16, arm: 12, leg: 16 },
    80: { ct: 25, side: 17, arm: 13, leg: 17 },
    85: { ct: 27, side: 18, arm: 14, leg: 18 },
    90: { ct: 29, side: 19, arm: 15, leg: 19 },
    95: { ct: 30, side: 20, arm: 16, leg: 20 },
    100: { ct: 31, side: 21, arm: 17, leg: 21 },
  },
};

// Structure weight, a stated rule (printed p.46): standard structure weighs a tenth of the 'Mech's tonnage; endo-steel
// weighs half as much, rounded up to a half ton. Each type's weightFactor multiplies the standard weight.
export const STRUCTURE_WEIGHT: Sourced & { fractionOfTons: number } = {
  cite: { book: "TechManual", page: 46 },
  checked: "text",
  fractionOfTons: 0.1,
};

// Structure types. Slots are the critical slots the type takes, placed anywhere (printed p.47). The weight factors of the
// newer types are stated in words (Tactical Operations: Advanced Units and Equipment printed p.154, read against the page
// image) and agree with the weight column of its cost table (p.223): composite half, endo-composite three-quarters,
// reinforced twice; an IndustrialMech's frame is twice the standard (TechManual printed p.67, "20 percent of the weight").
export interface StructureType extends PartFacts {
  name: string; // as shown to the player
  weightFactor: number;
  slots: number;
}
const TO = "Tactical Operations: Advanced Units and Equipment" as const;
const IO = "Interstellar Operations: Alternate Eras" as const;
const TO_STRUCTURE: Cite = { book: TO, page: 154 };
export const STRUCTURE_TYPES: Sourced & { types: Record<string, StructureType> } = {
  cite: { book: "TechManual", page: 47 },
  checked: "page",
  types: {
    standard: { name: "Standard", weightFactor: 1, slots: 0, availability: [{ from: 2439 }], prototypeYear: 2430, availabilityCite: UTA(42), games: WITH_GOTHIC },
    "endo-steel": { name: "Endo Steel", weightFactor: 0.5, slots: 14, techBase: "inner-sphere", availability: [{ from: 2487, to: 2850 }, { from: 3035 }], prototypeYear: 2480, availabilityCite: UTA(42), games: WITH_GOTHIC },
    "endo-steel-clan": { name: "Endo Steel (Clan)", weightFactor: 0.5, slots: 7, techBase: "clan", availability: [{ from: 2827 }], prototypeYear: 2825, availabilityCite: UTA(42) },
    composite: {
      name: "Composite",
      weightFactor: 0.5,
      slots: 0,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3082 },
      prototypeYear: 3061,
      cite: TO_STRUCTURE,
      checked: "page",
      rules: "All damage to this structure is doubled; excess damage that goes on to armored locations follows the armor's rules.",
      rulesCite: TO_STRUCTURE,
    },
    "endo-composite": {
      name: "Endo-Composite",
      weightFactor: 0.75,
      slots: 7,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3085 },
      prototypeYear: 3067,
      cite: TO_STRUCTURE,
      checked: "page",
      rules: "Plays as endo steel: a critical hit on one of its slots is rolled again.",
      rulesCite: TO_STRUCTURE,
    },
    "endo-composite-clan": {
      name: "Endo-Composite (Clan)",
      weightFactor: 0.75,
      slots: 4,
      techBase: "clan",
      rulesLevel: "experimental",
      introduced: { clan: 3073, prototype: ["clan"] },
      cite: TO_STRUCTURE,
      checked: "page",
      rules: "Plays as endo steel: a critical hit on one of its slots is rolled again.",
      rulesCite: TO_STRUCTURE,
    },
    reinforced: {
      name: "Reinforced",
      weightFactor: 2,
      slots: 0,
      techBase: "both",
      rulesLevel: "experimental",
      introduced: { is: 3057, clan: 3084, prototype: ["is"] },
      prototypeYear: { clan: 3065 },
      cite: TO_STRUCTURE,
      checked: "page",
      rules: "Each structure point takes two points of damage before it is lost, but only full structure circles removed count toward the 20-damage Piloting Skill Roll; critical hit rolls against the 'Mech take -1. It does not let more armor be mounted.",
      rulesCite: { book: TO, page: 155 },
    },
    // Age of War: the first endo steel took 2 more slots than the production kind (Interstellar Operations: Alternate Eras printed p.66).
    "prototype-endo-steel": {
      name: "Endo Steel (Prototype)",
      weightFactor: 0.5,
      slots: 16,
      techBase: "inner-sphere",
      introduced: { is: 2471 },
      cite: { book: IO, page: 66 },
      checked: "page",
      rules: "Plays as Inner Sphere endo steel; a critical hit on one of its slots is rolled again.",
    },
    // An IndustrialMech's frame weighs 20 percent of its tonnage and takes no slots (TechManual printed p.67; introduced 2350, p.224).
    industrial: {
      name: "Industrial",
      weightFactor: 2,
      slots: 0,
      techBase: "both",
      industrial: true,
      introduced: { is: 2350 },
      prototypeYear: 2300,
      cite: { book: "TechManual", page: 67 },
      checked: "page",
      rules: "Weighs 20 percent of the 'Mech, twice a standard BattleMech's structure, and takes no critical slots; only an IndustrialMech uses it.",
    },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Standard fusion engine weight in tons by rating (Master Engine Table, printed p.49), ratings 10 to 400 in steps of 5.
// The other fusion types the book states as factors on this weight (see ENGINE_TYPES); the table's XL, Light and Compact
// columns agree with those factors for every rating, so they are not repeated here. A BattleMech may use only fusion
// engines, so the non-fusion columns are left out.
// ---------------------------------------------------------------------------------------------------------------
export const ENGINE_WEIGHTS: Sourced & { rows: Record<number, number> } = {
  cite: { book: "TechManual", page: 49 },
  checked: "page",
  rows: {
    10: 0.5,
    15: 0.5,
    20: 0.5,
    25: 0.5,
    30: 1.0,
    35: 1.0,
    40: 1.0,
    45: 1.0,
    50: 1.5,
    55: 1.5,
    60: 1.5,
    65: 2.0,
    70: 2.0,
    75: 2.0,
    80: 2.5,
    85: 2.5,
    90: 3.0,
    95: 3.0,
    100: 3.0,
    105: 3.5,
    110: 3.5,
    115: 4.0,
    120: 4.0,
    125: 4.0,
    130: 4.5,
    135: 4.5,
    140: 5.0,
    145: 5.0,
    150: 5.5,
    155: 5.5,
    160: 6.0,
    165: 6.0,
    170: 6.0,
    175: 7.0,
    180: 7.0,
    185: 7.5,
    190: 7.5,
    195: 8.0,
    200: 8.5,
    205: 8.5,
    210: 9.0,
    215: 9.5,
    220: 10.0,
    225: 10.0,
    230: 10.5,
    235: 11.0,
    240: 11.5,
    245: 12.0,
    250: 12.5,
    255: 13.0,
    260: 13.5,
    265: 14.0,
    270: 14.5,
    275: 15.5,
    280: 16.0,
    285: 16.5,
    290: 17.5,
    295: 18.0,
    300: 19.0,
    305: 19.5,
    310: 20.5,
    315: 21.5,
    320: 22.5,
    325: 23.5,
    330: 24.5,
    335: 25.5,
    340: 27.0,
    345: 28.5,
    350: 29.5,
    355: 31.5,
    360: 33.0,
    365: 34.5,
    370: 36.5,
    375: 38.5,
    380: 41.0,
    385: 43.5,
    390: 46.0,
    395: 49.0,
    400: 52.5,
  },
};

// Engine types and the slots each takes (Engine Critical Space Table, printed p.50). ct is the center torso total
// (the standard sheet has 6); side is the count in each side torso; label is what the record sheets print in each cell.
// An engine weighs the standard weight for its rating times weightFactor, rounded up to a half ton. The factors are
// stated in words: Compact weighs 50 percent more (printed p.48 and p.214), Light about 25 percent less and XL roughly
// half (both p.214, equipment descriptions; read from the text extract). The half-ton rounding is the book's rounding
// everywhere else, and with it each factor reproduces the printed p.49 column for every rating.
/**
 * The non-fusion engines' weights, which the Master Engine Table (printed p.49, read against the page image) prints by rating
 * and which are not a share of the standard column. One value per rating from 10 to 400 in steps of 5.
 */
const NON_FUSION_RATINGS = Array.from({ length: 79 }, (_, i) => 10 + i * 5);
const byRating = (values: number[]): Record<number, number> => Object.fromEntries(NON_FUSION_RATINGS.map((r, i) => [r, values[i] ?? 0]));
const ICE_WEIGHTS = byRating([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 12, 14, 14, 15, 15, 16, 17, 17, 18, 19, 20, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 35, 36, 38, 39, 41, 43, 45, 47, 49, 51, 54, 57, 59, 63, 66, 69, 73, 77, 82, 87, 92, 98, 105]);
const FUEL_CELL_WEIGHTS = byRating([1, 1, 1, 1, 1.5, 1.5, 1.5, 1.5, 2, 2, 2, 2.5, 2.5, 2.5, 3, 3, 4, 4, 4, 4.5, 4.5, 5, 5, 5, 5.5, 5.5, 6, 6, 7, 7, 7.5, 7.5, 7.5, 8.5, 8.5, 9, 9, 10, 10.5, 10.5, 11, 11.5, 12, 12, 13, 13.5, 14, 14.5, 15, 16, 16.5, 17, 17.5, 19, 19.5, 20, 21, 22, 23, 23.5, 25, 26, 27, 28.5, 29.5, 31, 32.5, 34.5, 35.5, 38, 40, 41.5, 44, 46.5, 49.5, 52.5, 55.5, 59, 63]);
const FISSION_WEIGHTS = byRating([5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5.5, 5.5, 5.5, 6.5, 6.5, 7, 7, 7, 8, 8, 9, 9, 10, 10, 10.5, 10.5, 10.5, 12.5, 12.5, 13.5, 13.5, 14, 15, 15, 16, 17, 17.5, 17.5, 18.5, 19.5, 20.5, 21, 22, 23, 24, 24.5, 25.5, 27.5, 28, 29, 31, 31.5, 33.5, 34.5, 36, 38, 39.5, 41.5, 43, 45, 47.5, 50, 52, 55.5, 58, 60.5, 64, 67.5, 72, 76.5, 80.5, 86, 92]);

export interface EngineType extends PartFacts {
  name: string; // as shown to the player; label is what the record sheets print
  label: string;
  weightFactor: number;
  /** Weight by rating where the book prints it that way (the non-fusion engines): used in place of the standard column times `weightFactor`. */
  weightTable?: Record<number, number>;
  factorCite?: Cite;
  factorChecked?: Checked;
  ct: number;
  side: number;
}
const P214: Cite = { book: "TechManual", page: 214 };
/**
 * The Large Fusion Engine Table (Maximum Tech, Revised printed p. 58, read against the page image): the tons of a large engine for the ratings above 400, up to 500. The extralight and XXL kinds weigh a half and a third of it
 * (the Combined Engines Table, same page), to the half ton, and a large internal combustion engine twice it.
 */
export const LARGE_ENGINE_WEIGHTS: Record<number, number> = {
  405: 56.5, 410: 61, 415: 66.5, 420: 72.5, 425: 79.5, 430: 87.5, 435: 97, 440: 107.5, 445: 119.5, 450: 133.5,
  455: 150, 460: 168.5, 465: 190, 470: 214.5, 475: 243, 480: 275.5, 485: 313, 490: 356, 495: 405.5, 500: 462.5,
};
const largeWeights = (factor: number): Record<number, number> =>
  Object.fromEntries(Object.entries(LARGE_ENGINE_WEIGHTS).map(([rating, tons]) => [Number(rating), Math.ceil(Math.round(tons * factor * 2 * 1e6) / 1e6) / 2]));
/**
 * A large engine under the current rules (TO:AUE pp. 119-120, read against the page images): Experimental, rated 405 to 500 from the Large Engine Weight Table (whose standard column is
 * Maximum Tech's, above), 2 more center torso slots and the side torso slots of its kind (Advanced Engine Master Table, p. 120). The cost table (p. 219) prints only prototype years,
 * by tech base. Maximum Tech, Revised (p. 58) printed the same engines for its Level Three, less the large light engine; that edition reads them from its own pages (EDITION_PAGES).
 */
const LARGE_ENGINE = (name: string, factor: number, side: number, techBase: "inner-sphere" | "clan" | "both", prototype: { is?: number; clan?: number }, rules?: string): EngineType => ({
  name,
  label: name.replace(/ \(.*\)$/, "") + " Engine",
  weightFactor: factor,
  weightTable: largeWeights(factor),
  ct: 8,
  side,
  techBase,
  levelCite: { book: TO, page: 119 }, rulesLevel: "experimental",
  introduced: { ...prototype, prototype: Object.keys(prototype) as ("is" | "clan")[] },
  cite: { book: TO, page: 120 },
  checked: "page",
  ...(rules === undefined ? {} : { rules, rulesCite: { book: TO, page: 121 } }),
});
const XXL_HEAT = "Runs hotter: 2 heat standing, 4 walking, 6 running, and jumping heat is doubled (at least 6).";

export const ENGINE_TYPES: Sourced & { types: Record<string, EngineType> } = {
  cite: { book: "TechManual", page: 50 },
  checked: "page",
  types: {
    standard: { name: "Standard Fusion", label: "Fusion Engine", weightFactor: 1, ct: 6, side: 0, games: WITH_GOTHIC },
    xl: { name: "XL Fusion", label: "XL Fusion Engine", weightFactor: 0.5, factorCite: P214, factorChecked: "text", ct: 6, side: 3, techBase: "inner-sphere", availability: [{ from: 2579, to: 2865 }, { from: 3035 }], prototypeYear: 2556, availabilityCite: UTA(38) },
    "xl-clan": { name: "XL Fusion (Clan)", label: "XL Fusion Engine", weightFactor: 0.5, factorCite: P214, factorChecked: "text", ct: 6, side: 2, techBase: "clan", availability: [{ from: 2827 }], prototypeYear: 2824, availabilityCite: UTA(38) },
    light: { name: "Light Fusion", label: "Light Fusion Engine", weightFactor: 0.75, factorCite: P214, factorChecked: "text", ct: 6, side: 2, techBase: "inner-sphere", availability: [{ from: 3062 }], prototypeYear: 3055, availabilityCite: UTA(38) },
    compact: {
      // The Combined Engines Table (Maximum Tech p. 58) prints the compact engine's row with no Inner Sphere or Clan label, so the edition opens it to both (our reading of p. 58).
      editions: { "master-rules-revised": { techBase: "both" } },
      name: "Compact Fusion",
      label: "Compact Fusion Engine",
      weightFactor: 1.5,
      factorCite: { book: "TechManual", page: 48 },
      factorChecked: "text",
      ct: 3,
      side: 0,
      techBase: "inner-sphere",
      availability: [{ from: 3068 }],
      prototypeYear: 3065,
      availabilityCite: UTA(38),
    },
    // XXL fusion (Tactical Operations: Advanced Units and Equipment, Advanced Engine Master Table printed p.120, read against the
    // page image): one third of the standard weight (the table's "x0.333") and twice an XL's slots in each side torso (6 for
    // Inner Sphere, 4 for Clan). The rules box is p.121; the cost table (p.219) prints the dates, IS 3055P and Clan 3030P.
    // (The Inner Sphere row also prints 2954X, in the Clan column; the box dates the first Clan prototype 2954, so we keep
    // the Clan row's own figure.)
    xxl: {
      name: "XXL Fusion",
      label: "XXL Fusion Engine",
      weightFactor: 1 / 3,
      ct: 6,
      side: 6,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3110 },
      prototypeYear: 3055,
      cite: { book: TO, page: 120 },
      checked: "page",
      rules: "Runs hotter: 2 heat standing, 4 walking, 6 running, and jumping heat is doubled (at least 6).",
      rulesCite: { book: TO, page: 121 },
    },
    "xxl-clan": {
      name: "XXL Fusion (Clan)",
      label: "XXL Fusion Engine",
      weightFactor: 1 / 3,
      ct: 6,
      side: 4,
      techBase: "clan",
      rulesLevel: "experimental",
      introduced: { clan: 3084 },
      // Conflict: the Alternate Eras table prints ~2954 for the Clan prototype, and so does this book's own box (p. 121); its cost
      // table (p. 219) prints 3030P. Later source over Alternate Eras: Tactical Operations, p. 219 (seventh printing, 2024). The two
      // Tactical Operations entries are one book: undated, the table kept (CONFLICTS.md).
      prototypeYear: 3030,
      cite: { book: TO, page: 120 },
      checked: "page",
      rules: "Runs hotter: 2 heat standing, 4 walking, 6 running, and jumping heat is doubled (at least 6).",
      rulesCite: { book: TO, page: 121 },
    },
    // The large engines (TO:AUE pp. 119-120; Maximum Tech, Revised p. 58 for that edition): ratings above 400, 2 more slots in the center torso. Prototype years from the cost table (p. 219).
    large: LARGE_ENGINE("Large Fusion", 1, 0, "both", { is: 2630, clan: 2630 }),
    "large-light": LARGE_ENGINE("Large Light Fusion", 0.75, 2, "inner-sphere", { is: 3065 }),
    "large-xl": LARGE_ENGINE("Large XL Fusion", 0.5, 3, "inner-sphere", { is: 3045 }),
    "large-xl-clan": LARGE_ENGINE("Large XL Fusion (Clan)", 0.5, 2, "clan", { clan: 2840 }),
    "large-xxl": LARGE_ENGINE("Large XXL Fusion", 1 / 3, 6, "inner-sphere", { is: 3057 }, XXL_HEAT),
    "large-xxl-clan": LARGE_ENGINE("Large XXL Fusion (Clan)", 1 / 3, 4, "clan", { clan: 2970 }, XXL_HEAT),
    "large-ice": { ...LARGE_ENGINE("Large Internal Combustion", 2, 0, "both", { is: 2630, clan: 2630 }), iceMech: true },
    // The low-tech internal combustion engine of a BattleMech (Maximum Tech p. 64): twice the weight of the fusion engine of its rating, no extralight kind, no Clan use, no free heat sinks. Its own row, apart from the IndustrialMech engine of the same name.
    "ice-low-tech": { iceMech: true, name: "Internal Combustion (low-tech)", label: "I.C.E. Engine", weightFactor: 2, ct: 6, side: 0, techBase: "inner-sphere", onlyEditions: ["master-rules-revised"], cite: { book: "Maximum Tech, Revised", page: 64 }, checked: "page" },
    // Age of War extralight engine: mounted as an Inner Sphere XL (Interstellar Operations: Alternate Eras printed p.66).
    "prototype-xl": {
      name: "XL Fusion (Prototype)",
      label: "XL Fusion Engine",
      weightFactor: 0.5,
      factorCite: P214,
      factorChecked: "text",
      ct: 6,
      side: 3,
      techBase: "inner-sphere",
      introduced: { is: 2556 },
      cite: { book: IO, page: 66 },
      checked: "page",
      rules: "Plays as an Inner Sphere XL engine but adds 1 heat a turn, and each critical hit on it makes 5 plus half a die roll heat.",
    },
    // Non-fusion engines (TechManual, Master Engine Table printed p.49; IndustrialMech construction printed p.68): weight by rating,
    // the same six slots in the center torso as a standard engine, either tech base. Printed for IndustrialMechs, not BattleMechs.
    ice: { name: "Internal Combustion", label: "I.C.E. Engine", weightFactor: 1, weightTable: ICE_WEIGHTS, ct: 6, side: 0, techBase: "both", industrial: true, introduced: { is: 1950, clan: 1950 }, cite: { book: "TechManual", page: 49 }, checked: "page", rules: "Burns fuel: an IndustrialMech's ICE has a base range of 600 kilometers (20,000 Walking MP)." },
    // On a combat vehicle (`vehicle`): the CV-Fuel Cell and CV-Fission of TO:AUE (rules boxes p. 119, cost table p. 219, read against the page images), Advanced; the fission engine is Inner Sphere from 2470,
    // the fuel cell either base from Early Spaceflight (the table's "ES", no year: the TechManual one stands).
    "fuel-cell": { name: "Fuel Cell", label: "Fuel Cell Engine", weightFactor: 1, weightTable: FUEL_CELL_WEIGHTS, ct: 6, side: 0, techBase: "both", industrial: true, introduced: { is: 1950, clan: 1950 }, cite: { book: "TechManual", page: 49 }, checked: "page", rules: "An IndustrialMech's fuel cell has a base range of 450 kilometers (15,000 Walking MP).", vehicle: { rulesLevel: "advanced", cite: { book: TO, page: 119 }, checked: "page" } },
    fission: { name: "Fission", label: "Fission Engine", weightFactor: 1, weightTable: FISSION_WEIGHTS, ct: 6, side: 0, techBase: "both", industrial: true, introduced: { is: 1960, clan: 1960 }, cite: { book: "TechManual", page: 49 }, checked: "page", vehicle: { techBase: "inner-sphere", rulesLevel: "advanced", introduced: { is: 2470 }, cite: { book: TO, page: 119 }, checked: "page" } },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Gyro (printed p.50). Weight is the engine rating over 100, rounded up to a whole ton, times the multiplier, rounded
// up to a half ton. All gyro slots are in the center torso. Clan BattleMechs have only the standard gyro.
// ---------------------------------------------------------------------------------------------------------------
export interface GyroType extends PartFacts {
  name: string; // as shown to the player; label is what the record sheets print
  label: string; // as the record sheets print it
  multiplier: number;
  slots: number;
  /** The one configuration that may mount this gyro; absent means any. */
  only?: string;
}
export const GYROS: Sourced & { types: Record<string, GyroType> } = {
  cite: { book: "TechManual", page: 50 },
  checked: "page",
  types: {
    standard: { name: "Standard", label: "Gyro", multiplier: 1.0, slots: 4, availability: [{ from: 2350 }], prototypeYear: 2300, availabilityCite: UTA(42), games: WITH_GOTHIC },
    // Maximum Tech (p. 62) bars no tech base from the three special gyros, so the edition opens them to both.
    compact: { editions: { "master-rules-revised": { techBase: "both" } }, name: "Compact", label: "Compact Gyro", multiplier: 1.5, slots: 2, techBase: "inner-sphere", availability: [{ from: 3068 }], prototypeYear: 3055, availabilityCite: UTA(42) },
    "heavy-duty": { editions: { "master-rules-revised": { techBase: "both" } }, name: "Heavy-Duty", label: "Heavy Duty Gyro", multiplier: 2.0, slots: 4, techBase: "inner-sphere", availability: [{ from: 3067 }], prototypeYear: 3055, availabilityCite: UTA(42) },
    xl: { editions: { "master-rules-revised": { techBase: "both" } }, name: "XL", label: "XL Gyro", multiplier: 0.5, slots: 6, techBase: "inner-sphere", availability: [{ from: 3067 }], prototypeYear: 3055, availabilityCite: UTA(42) },
    // No gyro: only a BattleMech with an interface cockpit may be built without one, and its gyro slots are then empty (Interstellar Operations:
    // Alternate Eras, rules printed p.110). It weighs nothing, takes no slots and is dated and levelled as the interface cockpit is.
    none: { name: "None", label: "No Gyro", multiplier: 0, slots: 0, techBase: "both", rulesLevel: "experimental", introduced: { is: 3078, clan: 3083, prototype: ["is", "clan"] }, cite: { book: IO, page: 110 }, checked: "page", rules: "Only a 'Mech with an interface cockpit may go without a gyro." },
    // The superheavy gyro (Interstellar Operations: Alternate Eras, rules printed p.156 Add Gyroscope; table p.217, date and Advanced level): the
    // only gyro a superheavy 'Mech may use, weighing as much as a heavy-duty gyro (the engine rating over 100, rounded up, times 2) in two
    // center torso slots; `tonnage` keeps it to a superheavy 'Mech and the superheavy rules (SUPERHEAVY) allow no other.
    superheavy: { name: "Superheavy", label: "Superheavy Gyro", multiplier: 2.0, slots: 2, tonnage: { min: 105, max: 200 }, techBase: "inner-sphere", rulesLevel: "advanced", availability: [{ from: 2940 }], prototypeYear: 2905, cite: { book: IO, page: 217 }, checked: "page" },
  },
};

// Interstellar Operations: Alternate Eras, printed p.158 (Tripod 'Mech Game Rules, which state the rules level) and p.159
// (Tripod 'Mech Construction Rules). Both were read against the page image.
const IO_TRIPOD_RULES: Cite = { book: "Interstellar Operations: Alternate Eras", page: 158 };
const IO_TRIPOD_CONSTRUCTION: Cite = { book: "Interstellar Operations: Alternate Eras", page: 159 };

// ---------------------------------------------------------------------------------------------------------------
// Cockpit (BattleMech Cockpit Table, printed p.52). Default head slots are the book's own numbering, counted from 1.
// ---------------------------------------------------------------------------------------------------------------
export interface CockpitType extends PartFacts {
  name: string;
  tons: number;
  /** The one configuration that may mount this cockpit; absent means any configuration that does not require another. */
  only?: string;
  cockpit: number[];
  sensors: number[];
  lifeSupport: number[];
  /** The label of each cockpit slot where it is not "Cockpit" (the QuadVee's pilot and gunner). */
  cockpitLabels?: string[];
  /** Parts the cockpit puts outside the head, one label per slot, in the first free slots of each location (the book gives no places). */
  elsewhere?: Partial<Record<LocationCode, string[]>>;
}
export const COCKPITS: Sourced & { types: Record<string, CockpitType> } = {
  cite: { book: "TechManual", page: 52 },
  checked: "page",
  types: {
    standard: { name: "Standard", tons: 3, cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], availability: [{ from: 2470 }], prototypeYear: 2468, availabilityCite: UTA(33), games: WITH_GOTHIC },
    // The Small Cockpit row prints 3067 (Federated Suns) for the Inner Sphere and "Clan Intro: 3080".
    // Maximum Tech (p. 61) frees head slot 6 alone: the sensors stay where the standard cockpit has them, so slot 4 stays free as it is there.
    small: { editions: { "master-rules-revised": { sensors: [2, 5] } }, name: "Small", tons: 2, cockpit: [3], sensors: [2, 4], lifeSupport: [1], techBase: "both", introduced: { is: 3067, clan: 3080 }, prototypeYear: { is: 3060 }, availabilityCite: UTA(33) },
    // The tripod's special cockpit weighs 4 tons up to 100 tons and takes the same slots as the standard one (Interstellar
    // Operations: Alternate Eras, Tripod 'Mech Construction Rules, printed p.159); a superheavy tripod's is the 5-ton one below.
    tripod: { name: "Tripod", tons: 4, only: "tripod", tonnage: { min: 10, max: 100 }, cite: IO_TRIPOD_CONSTRUCTION, cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6] },
    // Torso-mounted cockpit (Tactical Operations: Advanced Units and Equipment, construction rules printed p.112, rules box p.113,
    // cost table p.219; all read against the page image): 4 tons, 2 slots in the center torso (the cockpit and its added sensors),
    // a Life Support slot moved to each side torso, and the head keeps the two default sensor slots.
    "torso-mounted": {
      name: "Torso-Mounted",
      tons: 4,
      techBase: "both",
      rulesLevel: "experimental",
      introduced: { is: 3080, clan: 3055, prototype: ["clan"] },
      prototypeYear: { is: 3053 },
      cite: { book: TO, page: 112 },
      checked: "page",
      cockpit: [],
      sensors: [2, 5],
      lifeSupport: [],
      elsewhere: { CT: ["Cockpit", "Sensors"], LT: ["Life Support"], RT: ["Life Support"] },
      rules:
        "No pilot damage from hits to the center torso; the 'Mech is not destroyed when its head is. Piloting Skill rolls take +1, ejection is impossible, and it survives 2 sensor hits (+2, then +4 to hit).",
      rulesCite: { book: TO, page: 113 },
    },
    // IndustrialMech cockpits (TechManual printed pp.68-69; production 2470 in the Universal table, IO:AE printed p.33, read against the
    // page image: the 2350 cockpit there is the Primitive IndustrialMech's): 3 tons, the default slots of a standard cockpit. Advanced Fire Control
    // only doubles the cost (the cost table, p.277); it takes no tonnage or space. Neither has the ejection a BattleMech's has.
    industrial: { name: "Industrial", tons: 3, cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], techBase: "both", industrial: true, availability: [{ from: 2470 }], prototypeYear: 2469, availabilityCite: UTA(33), cite: { book: "TechManual", page: 69 }, checked: "page", rules: "No pilot ejection, and every attack takes +1 to hit; Artemis IV, Beagle Active Probe, C3 and targeting computers may not be mounted without Advanced Fire Control." },
    "industrial-afc": { name: "Industrial (Advanced Fire Control)", tons: 3, cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], techBase: "both", industrial: true, availability: [{ from: 2470 }], prototypeYear: 2469, availabilityCite: UTA(33), cite: { book: "TechManual", page: 69 }, checked: "page", rules: "An industrial cockpit with Advanced Fire Control: no +1 to hit, and Artemis IV, Beagle Active Probe, C3 and targeting computers may be mounted. It adds no weight or space." },
    // BattleMech interface cockpit (Interstellar Operations: Alternate Eras, rules printed p.110, table p.213): replaces the standard cockpit,
    // weighs 4 tons and takes one extra cockpit slot (the book does not say which slot; the free fourth is used).
    interface: { name: "Interface", tons: 4, cockpit: [3, 4], sensors: [2, 5], lifeSupport: [1, 6], techBase: "inner-sphere", rulesLevel: "experimental", introduced: { is: 3078, prototype: ["is"] }, cite: { book: IO, page: 213 }, checked: "text", rules: "Lets a MechWarrior in an interface suit control the 'Mech through a neural link." },
    "interface-clan": { name: "Interface (Clan)", tons: 4, cockpit: [3, 4], sensors: [2, 5], lifeSupport: [1, 6], techBase: "clan", rulesLevel: "experimental", introduced: { clan: 3083, prototype: ["clan"] }, cite: { book: IO, page: 213 }, checked: "text", rules: "Lets a MechWarrior in an interface suit control the 'Mech through a neural link." },
    // Virtual reality piloting pod (IO:AE entry printed pp. 63-65, table p. 213, read against the page images): a torso-mounted cockpit of 3 tons; the head keeps its
    // 2 sensor slots, each torso (center and sides) takes a Life Support slot and the center torso the Cockpit slot. Prototype-only: 3052, extinct 3055 (p. 33).
    vrpp: {
      name: "Virtual Reality Piloting Pod",
      tons: 3,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      availability: [{ from: 3052, to: 3055 }],
      availabilityCite: UTA(33),
      cite: { book: IO, page: 213 },
      checked: "page",
      cockpit: [],
      sensors: [2, 5],
      lifeSupport: [],
      elsewhere: { CT: ["Cockpit", "Life Support"], LT: ["Life Support"], RT: ["Life Support"] },
      rules: "A torso-mounted cockpit: no pilot damage from head hits. Gunnery -1 and Piloting -2, but hostile ECM or other electronic effects blind the unit.",
      rulesCite: { book: IO, page: 63 },
    },
    // Primitive BattleMechs mount only the primitive cockpit, 5 tons (Interstellar Operations: Alternate Eras printed p.117).
    primitive: {
      name: "Primitive",
      tons: 5,
      techBase: "inner-sphere",
      primitive: true,
      introduced: { is: 2439 },
      prototypeYear: 2430,
      cite: { book: IO, page: 117 },
      checked: "page",
      cockpit: [3],
      sensors: [2, 5],
      lifeSupport: [1, 6],
      rules: "Slots as a standard cockpit. Printed for Primitive BattleMechs, which have their own construction rules.",
    },
    // The Primitive IndustrialMech's cockpit (IO:AE printed p.117, cost table p.215, table of dates p.44): 5 tons, the slots of a standard cockpit, no fire control and no ejection.
    "primitive-industrial": {
      name: "Primitive Industrial",
      tons: 5,
      techBase: "inner-sphere",
      primitive: true,
      industrial: true,
      availability: [{ from: 2350, to: 2520 }, { from: 2521 }], // from 2521 on RetroTech (p.116)
      prototypeYear: 2300,
      cite: { book: IO, page: 117 },
      checked: "page",
      cockpit: [3],
      sensors: [2, 5],
      lifeSupport: [1, 6],
      rules: "No targeting systems and no ejection; every attack takes +1 to hit besides the industrial fire control modifiers, unless the cockpit is upgraded (TechManual p.69).",
    },
    // The QuadVee's cockpit (IO:AE printed pp.127-128, cost table p.215): 4 tons, two cockpit slots in the head, the pilot's and the gunner's (the record sheet, p.226).
    quadvee: {
      name: "QuadVee",
      tons: 4,
      only: "quadvee",
      techBase: "clan",
      rulesLevel: "advanced",
      availability: [{ from: 3135 }],
      prototypeYear: 3130,
      cite: { book: IO, page: 128 },
      checked: "page",
      cockpit: [3, 4],
      cockpitLabels: ["Cockpit (Pilot)", "Cockpit (Gunner)"],
      sensors: [2, 5],
      lifeSupport: [1, 6],
      rules: "Seats a pilot and a gunner.",
    },
    // Pleiades Mechworks' Pilot Suit interface cockpit (r/NormalBattletech, 2026-11-15): 5 tons including the suit, a full-head
    // ejection system, -1 to Piloting and Gunnery for a pilot in the suit, no gyro required. The post prints no price: the price is
    // ours. Homebrew: Pleiades Mechworks (idea and printed rules) and the Salvage Rights Archive Team (slot layout, price and level work), CC BY-NC 4.0.
    "pilot-suit": {
      name: "Pilot Suit Interface",
      tons: 5,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      availability: [{ from: 3151 }],
      cite: { book: PLEIADES_PILOT_SUIT, page: 1 },
      checked: "text",
      cockpit: [3],
      sensors: [2, 5],
      lifeSupport: [1, 6],
      rules: "5 tons with the pilot suit and a full-head ejection system. A pilot in the suit gets -1 to Piloting and Gunnery; the 'Mech cannot be piloted without the suit and needs no gyro (the app still weighs the standard gyro). Homebrew: Pleiades Mechworks and the Salvage Rights Archive Team, CC BY-NC 4.0.",
    },
    // Superheavy 'Mech cockpits (Interstellar Operations: Alternate Eras, rules printed p.156, Add Cockpit; costs and dates the Additional Alternate
    // Era table, printed p.215 for the first two and p.217 for the tripod's; Advanced rules level, the table's Rules Level column). A superheavy
    // 'Mech is 105 to 200 tons and its cockpit weighs 4 tons (5 for the tripod's) and keeps the standard head slots. `tonnage` keeps each to a superheavy
    // 'Mech (the rules in SUPERHEAVY pick which one a body takes). The dates are the table's Latest
    // Intro Date; the Universal Technology Advancement Table prints 3135 (not 2940) for the tripod cockpit, a conflict the book leaves: one book and printing, so undated, the cost table's 2940 kept (CONFLICTS.md).
    superheavy: { name: "Superheavy", tons: 4, tonnage: { min: 105, max: 200 }, techBase: "inner-sphere", rulesLevel: "advanced", availability: [{ from: 3076 }], prototypeYear: 3060, cite: { book: IO, page: 215 }, checked: "page", cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], rules: "The reinforced cockpit gives the head 4 points of structure and room for 12 armor points. A biped or quad superheavy may add a Command Console; no other cockpit type fits." },
    "superheavy-industrial": { name: "Superheavy Industrial", tons: 4, tonnage: { min: 105, max: 200 }, techBase: "inner-sphere", rulesLevel: "advanced", industrial: true, availability: [{ from: 2940 }], prototypeYear: 2905, cite: { book: IO, page: 215 }, checked: "page", cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], rules: "For superheavy IndustrialMechs." },
    "superheavy-tripod": { name: "Superheavy Tripod", tons: 5, only: "tripod", tonnage: { min: 105, max: 200 }, techBase: "inner-sphere", rulesLevel: "advanced", availability: [{ from: 2940 }], cite: { book: IO, page: 217 }, checked: "page", cockpit: [3], sensors: [2, 5], lifeSupport: [1, 6], rules: "Takes the place of the superheavy cockpit and duplicates a Command Console, so a superheavy tripod mounts no separate one." },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Heat sinks. The slots each type takes are the Heat Sinks Table (printed p.54). The weight and "held by the engine"
// numbers are stated rules from the prose on p.53, read from the text extract only: the engine gives `freeWithEngine`
// sinks that cost no tonnage; every sink beyond them costs `tonsEach`, whatever its type. An engine also holds one
// sink per `ratingPerHeldSink` of rating (rounded down) without critical slots.
// ---------------------------------------------------------------------------------------------------------------
export interface HeatSinkType extends PartFacts {
  name: string;
  slots: number;
  /** Tons of one sink where it is not the usual one ton (HEAT_SINK_RULES). */
  tonsEach?: number;
  /** Sinks one mounted item stands for where it is not one (compact sinks go two to a slot). */
  perMount?: number;
  /** How many times the usual number the engine holds without slots, where it is not once (compact sinks: TO:AUE p. 128; Maximum Tech, Revised p. 80). */
  engineHoldsTimes?: number;
  /** The sink cannot be mounted in an engine, so the engine provides no free sinks of it (the prototype doubles, IO:AE p.65). */
  notInEngine?: true;
}
export const HEAT_SINK_RULES: Sourced & {
  freeWithEngine: number;
  tonsEach: number;
  ratingPerHeldSink: number; // read by the checks (Task 3), not by layout or weights
  /** The two types a mixed technology record may carry together (the owner's ruling of 2026-11-25 under TO:AUE p.189; the standard rule of
   * TechManual p.53 is one type per 'Mech). Compact and laser sinks keep their own "may not be mixed" rule (TO:AUE p.128). */
  mixable: [string, string];
} = {
  cite: { book: "TechManual", page: 53 },
  checked: "page",
  freeWithEngine: 10,
  tonsEach: 1,
  ratingPerHeldSink: 25,
  mixable: ["double", "double-clan"],
};
export const HEAT_SINKS: Sourced & { types: Record<string, HeatSinkType> } = {
  cite: { book: "TechManual", page: 54 },
  checked: "page",
  types: {
    single: { name: "Single", slots: 1, games: WITH_GOTHIC },
    double: { name: "Double", slots: 3, techBase: "inner-sphere", availability: [{ from: 2567, to: 2865 }, { from: 3040 }], prototypeYear: 2559, availabilityCite: UTA(36) },
    "double-clan": { name: "Double (Clan)", slots: 2, techBase: "clan", availability: [{ from: 2827 }], prototypeYear: 2825, availabilityCite: UTA(36) },
    // The prototype doubles (IO:AE printed p.65, the Age of War kind, 2559 to 2566; p.97, the Late Succession Wars kind, 3022 to 3039, "identical" rules): the production
    // double's weight, slots and heat, never mounted in an engine, and they may share a 'Mech with single sinks (levels.ts, heatSinkMixAllowed).
    "double-prototype": { name: "Double (Prototype)", slots: 3, techBase: "inner-sphere", rulesLevel: "experimental", availability: [{ from: 2559, to: 2566 }], notInEngine: true, cite: { book: IO, page: 65 }, checked: "page" },
    "double-recovered": { name: "Double (Recovered Prototype)", slots: 3, techBase: "inner-sphere", rulesLevel: "experimental", availability: [{ from: 3022, to: 3039 }], notInEngine: true, cite: { book: IO, page: 97 }, checked: "page" },
    // Tactical Operations: Advanced Units and Equipment: compact sinks (rules p.128, table p.219) weigh 1.5 tons and go two to a slot; laser
    // sinks (p.128) are Clan doubles in every way (weight, capacity and space) but may not be mixed with standard doubles.
    compact: { name: "Compact", slots: 1, tonsEach: 1.5, perMount: 2, engineHoldsTimes: 2, techBase: "inner-sphere", rulesLevel: "experimental", introduced: { is: 3079 }, prototypeYear: 3058, cite: { book: TO, page: 219 }, rulesCite: { book: TO, page: 128 }, checked: "page", rules: "Two sinks fit in each critical slot. May not be mixed with another heat sink type." },
    laser: { name: "Laser (Clan)", slots: 2, techBase: "clan", rulesLevel: "advanced", introduced: { clan: 3051 }, prototypeYear: 3040, cite: { book: TO, page: 219 }, rulesCite: { book: TO, page: 128 }, levelCite: { book: TO, page: 129 }, checked: "page", rules: "Works as a Clan double heat sink. May not be mixed with standard double heat sinks." },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Armor (BattleMech Armor Table, printed p.56). Points per ton is the base times the multiplier, the points a given
// number of tons carries rounded down; tons for a given number of points rounded up to a half ton. Slots are
// critical slots, placed anywhere except where `slotsIn` says (stealth armor takes 2 slots in each arm, leg and side torso,
// none in the head or center torso, printed p.56 footnote and p.55 text; the text says 2 slots in each location but those two, so on a
// quad the four legs and the two side torsos carry them, which makes the same 12; a tripod's center leg carries 2 more, 14,
// per Interstellar Operations: Alternate Eras printed p.159: the rule says the third leg takes the extra slots, not how many). Stealth armor also wants a Guardian
// ECM Suite (printed p.56 footnote, p.213); the stealth check in rules/checks.ts asks for one.
// ---------------------------------------------------------------------------------------------------------------
type Spread = Partial<Record<LocationCode, number>>;
const TO_ARMOR: Cite = { book: TO, page: 92 };
const IO_ARMOR: Cite = { book: IO, page: 82 };
export interface ArmorType extends PartFacts {
  name: string;
  multiplier: number;
  slots: number;
  /** Changes to the 'Mech's movement points while it wears this armor (hardened armor: 1 less Running MP). */
  movement?: { run: number };
  slotsIn?: { biped: Spread; quad: Spread; tripod: Spread; hexapod?: Spread }; // slots per location, where the type has to go in particular places
}
export const ARMOR: Sourced & { basePointsPerTon: number; types: Record<string, ArmorType> } = {
  cite: { book: "TechManual", page: 56 },
  checked: "page",
  basePointsPerTon: 16,
  types: {
    standard: { name: "Standard", multiplier: 1.0, slots: 0, availability: [{ from: 2470 }], prototypeYear: 2460, availabilityCite: UTA(29), games: WITH_GOTHIC },
    // Inner Sphere BattleMechs only (TechManual printed p.55, table p.56). Dates from the Universal Technology Advancement Table (IO:AE printed
    // p.29, read against the page image): prototype about 3051, production 3063, common 3072. IO:AE is the newer book, so its dates stand.
    stealth: {
      name: "Stealth",
      multiplier: 1.0,
      slots: 12,
      techBase: "inner-sphere",
      availability: [{ from: 3063 }],
      prototypeYear: 3051,
      availabilityCite: UTA(29),
      slotsIn: {
        biped: { LA: 2, RA: 2, LL: 2, RL: 2, LT: 2, RT: 2 },
        quad: { FLL: 2, FRL: 2, RLL: 2, RRL: 2, LT: 2, RT: 2 },
        // A tripod's third leg takes its share of distributed equipment such as stealth armor (IO:AE printed p.159).
        tripod: { LA: 2, RA: 2, LL: 2, RL: 2, CL: 2, LT: 2, RT: 2 },
        // Our reading for the fan-made hexapod: the quad's six places, so the armor keeps its 12 slots; the middle legs take none.
        hexapod: { FLL: 2, FRL: 2, RLL: 2, RRL: 2, LT: 2, RT: 2 },
      },
    },
    "light-ferro-fibrous": { name: "Light Ferro-Fibrous", multiplier: 1.06, slots: 7, techBase: "inner-sphere", availability: [{ from: 3067 }], prototypeYear: 3055, availabilityCite: UTA(29) },
    "ferro-fibrous": { name: "Ferro-Fibrous", multiplier: 1.12, slots: 14, techBase: "inner-sphere", availability: [{ from: 2571, to: 2810 }, { from: 3040 }], prototypeYear: 2557, availabilityCite: UTA(29) },
    "ferro-fibrous-clan": { name: "Ferro-Fibrous (Clan)", multiplier: 1.2, slots: 7, techBase: "clan", availability: [{ from: 2825 }], prototypeYear: 2820, availabilityCite: UTA(29) },
    "heavy-ferro-fibrous": { name: "Heavy Ferro-Fibrous", multiplier: 1.24, slots: 21, techBase: "inner-sphere", availability: [{ from: 3069 }], prototypeYear: 3056, availabilityCite: UTA(29) },
    // The newer types. A row's multiplier is its printed points per ton over the base 16. Tactical Operations: Advanced Units and
    // Equipment, Advanced Armor Table (printed p.92) for the first six, Interstellar Operations: Alternate Eras, Advanced Armor
    // Table (printed p.82) for the next four; each was read against the page image. The dates are the books' (cost table p.217, p.84).
    // The standard armor of the BattleMech table is the IndustrialMech table's "Heavy Industrial" (TechManual p.72), so it has no row of its own.
    hardened: {
      name: "Hardened",
      multiplier: 0.5,
      slots: 0,
      movement: { run: -1 },
      techBase: "both",
      rulesLevel: "experimental",
      introduced: { is: 3081, clan: 3061, prototype: ["clan"] },
      prototypeYear: { is: 3047 },
      cite: TO_ARMOR,
      checked: "page",
      rules:
        "Each armor point takes two points of damage before it is lost, but counts as one point for the 20-damage Piloting roll; critical hit rolls against the location take -2; armor-piercing bonuses do nothing. The 'Mech takes +1 on Piloting Skill rolls and loses 1 Running MP (applied here). Not for OmniMechs.",
      rulesCite: { book: TO, page: 93 },
    },
    "ferro-lamellor": {
      name: "Ferro-Lamellor",
      multiplier: 14 / 16,
      slots: 12,
      techBase: "clan",
      rulesLevel: "experimental",
      introduced: { clan: 3109 },
      prototypeYear: 3070,
      cite: TO_ARMOR,
      checked: "page",
      rules: "Each hit is reduced by 1 for every 5 points (or part) it delivers, to a minimum of 0; armor-piercing bonuses do nothing.",
      rulesCite: TO_ARMOR,
    },
    "laser-reflective": {
      name: "Laser-Reflective",
      multiplier: 1,
      slots: 10,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3080 },
      prototypeYear: 3058,
      cite: TO_ARMOR,
      checked: "page",
      rules:
        "Each point takes up to two points from flamers, lasers, PPCs and plasma rifles, and those heat effects are halved; only full armor circles removed count toward the 20-damage Piloting Skill Roll; damage from falls, physical attacks, building walls, crashes and area effect weapons such as artillery is doubled.",
      rulesCite: { book: TO, page: 93 },
    },
    "laser-reflective-clan": {
      name: "Laser-Reflective (Clan)",
      multiplier: 1,
      slots: 5,
      techBase: "clan",
      rulesLevel: "experimental",
      introduced: { clan: 3080 },
      prototypeYear: 3061,
      cite: TO_ARMOR,
      checked: "page",
      rules:
        "Each point takes up to two points from flamers, lasers, PPCs and plasma rifles, and those heat effects are halved; only full armor circles removed count toward the 20-damage Piloting Skill Roll; damage from falls, physical attacks, building walls, crashes and area effect weapons such as artillery is doubled.",
      rulesCite: { book: TO, page: 93 },
    },
    reactive: {
      name: "Reactive",
      multiplier: 1,
      slots: 14,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3081 },
      prototypeYear: 3063,
      cite: TO_ARMOR,
      checked: "page",
      rules: "Halves damage (rounded down, at least 1) from missiles, mortars and artillery; a critical hit on one of its slots can destroy all the armor in the location.",
      rulesCite: { book: TO, page: 94 },
    },
    "reactive-clan": {
      name: "Reactive (Clan)",
      multiplier: 1,
      slots: 7,
      techBase: "clan",
      rulesLevel: "experimental",
      introduced: { clan: 3081 },
      prototypeYear: 3065,
      cite: TO_ARMOR,
      checked: "page",
      rules: "Halves damage (rounded down, at least 1) from missiles, mortars and artillery; a critical hit on one of its slots can destroy all the armor in the location.",
      rulesCite: { book: TO, page: 94 },
    },
    // Combat vehicles and fighters only (TO:AUE printed pp.92 and 94, read against the page images): 16 points a ton; the vehicle and fighter slots are in
    // VEHICLE_ARMOR and FIGHTER_ARMOR_TYPES, the BattleMech columns print NA. Dates: IO:AE printed p.29 (prototype 3067, production 3084).
    "vehicular-stealth": {
      name: "Vehicular Stealth",
      multiplier: 1,
      slots: 0,
      techBase: "inner-sphere",
      rulesLevel: "experimental",
      introduced: { is: 3084 },
      prototypeYear: 3067,
      units: ["vehicle", "aero"],
      cite: TO_ARMOR,
      checked: "page",
      rules:
        "Gives the stealth modifiers of a BattleMech's stealth armor. Needs a working ECM suite of any type and makes 10 heat while active, so the unit needs heat sinks for it; no fusion engine or power amplifier is needed. A fighter loses the benefit above the space/atmosphere interface when it spends Thrust.",
      rulesCite: { book: TO, page: 94 },
    },
    "anti-penetrative-ablation": {
      name: "Anti-Penetrative Ablation",
      multiplier: 12 / 16,
      slots: 6,
      techBase: "inner-sphere",
      rulesLevel: "advanced",
      introduced: { is: 3114 },
      prototypeYear: 3105,
      cite: IO_ARMOR,
      checked: "page",
      rules: "While the location keeps 1 point of armor, critical hit checks from armor-piercing weapons take -2.",
      rulesCite: { book: IO, page: 80 },
    },
    "ballistic-reinforced": {
      name: "Ballistic-Reinforced",
      multiplier: 12 / 16,
      slots: 10,
      techBase: "inner-sphere",
      rulesLevel: "advanced",
      introduced: { is: 3131 },
      prototypeYear: 3120,
      cite: IO_ARMOR,
      checked: "page",
      rules: "Each point takes up to two points from direct-fire ballistic and missile attacks.",
      rulesCite: { book: IO, page: 81 },
    },
    "heat-dissipating": {
      name: "Heat-Dissipating",
      multiplier: 10 / 16,
      slots: 6,
      techBase: "both",
      rulesLevel: "advanced",
      // Clan 3125 is the rules page (IO:AE p. 82); the book's cost table (p. 215) prints 3126. One book, undated: the rules page kept (CONFLICTS.md).
      introduced: { is: 3123, clan: 3125 },
      prototypeYear: { is: 3111 },
      cite: IO_ARMOR,
      checked: "page",
      rules: "While the location keeps 1 point of armor, heat from flamers, plasma weapons, infernos and fire is halved.",
      rulesCite: { book: IO, page: 81 },
    },
    "impact-resistant": {
      name: "Impact-Resistant",
      multiplier: 14 / 16,
      slots: 10,
      techBase: "inner-sphere",
      rulesLevel: "advanced",
      introduced: { is: 3103 },
      prototypeYear: 3092,
      cite: IO_ARMOR,
      checked: "page",
      rules: "While the location keeps 1 point of armor, collision, fall and physical attack damage is reduced by 1 for every 3 points (or part); armor-piercing critical rolls take +1.",
      rulesCite: { book: IO, page: 82 },
    },
    // Age of War: the first ferro-fibrous took 2 more slots than the production kind (Interstellar Operations: Alternate Eras printed p.66).
    "prototype-ferro-fibrous": {
      name: "Ferro-Fibrous (Prototype)",
      multiplier: 1.12,
      slots: 16,
      techBase: "inner-sphere",
      introduced: { is: 2557 },
      cite: { book: IO, page: 66 },
      checked: "page",
      rules: "Plays as Inner Sphere ferro-fibrous armor.",
    },
    // Primitive BattleMechs mount only primitive armor, 0.67 of standard (Interstellar Operations: Alternate Eras printed p.118).
    primitive: {
      name: "Primitive",
      multiplier: 0.67,
      slots: 0,
      techBase: "inner-sphere",
      primitive: true,
      introduced: { is: 2439 },
      prototypeYear: 2430,
      cite: { book: IO, page: 118 },
      checked: "page",
      rules: "Barrier Armor Rating 10. Printed for Primitive BattleMechs, which have their own construction rules.",
    },
    // IndustrialMech armor (TechManual printed pp.72 and 205): Commercial has Barrier Armor Rating 5, so any hit of 6 points or more
    // may cause a critical hit; Industrial has 10.
    industrial: {
      name: "Industrial",
      multiplier: 0.67,
      slots: 0,
      techBase: "both",
      industrial: true,
      introduced: { is: 2439 },
      prototypeYear: 2430,
      cite: { book: "TechManual", page: 72 },
      checked: "page",
      rules: "Barrier Armor Rating 10. Printed for IndustrialMechs.",
    },
    commercial: {
      name: "Commercial",
      multiplier: 1.5,
      slots: 0,
      techBase: "both",
      industrial: true,
      introduced: { is: 2300 },
      prototypeYear: 2290,
      cite: { book: "TechManual", page: 72 },
      checked: "page",
      rules: "Barrier Armor Rating 5: a hit of 6 or more points at a time may cause a critical hit. Printed for IndustrialMechs.",
    },
  },
};

/**
 * Modular armor is an item, not an armor type (TO:AUE printed pp.92-93, read against the page images): each one is a ton, a slot and 10 armor points in the location it is
 * mounted in, over whatever armor the location wears (the points count at that armor's Battle Value modifier, never toward the unit's armor limit). One to a location, never on
 * a head or rotor. While any of its points stand the unit takes +1 on its Piloting or Driving rolls (a fighter's control rolls) and 1 less Walking or Cruise MP (Safe Thrust), and
 * stealth armor does not work. The speed penalty is not counted in Battle Value (p.192). Catalog rows: `modular-armor-is` and `-clan`.
 */
export const MODULAR_ARMOR = {
  stem: "modular-armor",
  pointsEach: 10,
  piloting: 1,
  speed: 1,
  cite: { book: TO, page: 93 } as Cite,
  armorCite: { book: TO, page: 92 } as Cite,
};

/** Vehicular stealth armor (TO:AUE printed pp.92, 94 and 192): 10 heat while active, and a working ECM suite of any type. In Battle Value a vehicle takes a BattleMech's stealth armor modifier
 * and a fighter adds 0.3 to its unit type modifier besides. `ecm` matches the catalog ids of the ECM suites a unit may carry. */
export const VEHICULAR_STEALTH = {
  id: "vehicular-stealth",
  heat: 10,
  fighterTypeModifier: 0.3,
  ecm: /^(prototype-)?guardian-ecm|^angel-ecm|^ecm-suite|^watchdog-cews|^nova-cews|^black-knight-ews/,
  cite: { book: TO, page: 94 } as Cite,
  bvCite: { book: TO, page: 192 } as Cite,
};

/**
 * Patchwork armor: a different armor type in each location, an Advanced construction option (Tactical Operations: AUE printed p.189,
 * read against the page image). Its dates are the Construction Options row of Interstellar Operations: Alternate Eras (printed p.45):
 * prototype "PS" (always, so `prototypeYear` is 0), production 3075, common ~3080. Before production it is Experimental (IO:AE printed
 * p.27); from production, Advanced. Weight is the location's points times the type's tons per point (the Fractional Armor Table, printed
 * p.188, which is 1 over the points per ton of the armor table), rounded up to the half ton for each location. `slots` is the space the
 * Patchwork Armor Table gives each location that wears the type, the figure left of the slash (BattleMechs and Support Vehicles); the
 * last four types are the Patchwork Armor Addendum (IO:AE printed p.82). A type with no entry (prototype ferro-fibrous, primitive,
 * modular armor) is not offered. Stealth armor installed this way gives no stealth modifiers (the table's note).
 */
export const PATCHWORK_ARMOR: {
  rulesLevel: RulesLevel;
  availability: Span[];
  prototypeYear: number;
  cite: Cite;
  availabilityCite: Cite;
  addendumCite: Cite;
  checked: Checked;
  slots: Record<string, number>;
  /** The slots an edition's book prints differently, by edition: Maximum Tech (p. 75) gives Ferro-Fibrous 3, Heavy Ferro-Fibrous 4 and Reactive 3 for an Inner Sphere 'Mech. */
  editions?: Record<string, Record<string, number>>;
} = {
  editions: { "master-rules-revised": { "ferro-fibrous": 3, "heavy-ferro-fibrous": 4, reactive: 3 } },
  rulesLevel: "advanced",
  availability: [{ from: 3075 }],
  prototypeYear: 0,
  cite: { book: TO, page: 189 },
  availabilityCite: { book: IO, page: 45 },
  addendumCite: { book: IO, page: 82 },
  checked: "page",
  slots: {
    standard: 0,
    stealth: 2,
    "light-ferro-fibrous": 1,
    "ferro-fibrous": 2,
    "ferro-fibrous-clan": 1,
    "heavy-ferro-fibrous": 3,
    industrial: 0,
    commercial: 0,
    "ferro-lamellor": 2,
    hardened: 0,
    "laser-reflective": 2,
    "laser-reflective-clan": 1,
    reactive: 2,
    "reactive-clan": 1,
    "anti-penetrative-ablation": 1,
    "ballistic-reinforced": 2,
    "heat-dissipating": 1,
    "impact-resistant": 2,
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Myomer enhancements (BattleMech MASC and TSM Table, printed p.52). MASC weighs a percentage of the 'Mech's tonnage
// and takes the same number of slots (rounded normally); Triple-Strength Myomer weighs nothing and takes 6 slots,
// Inner Sphere only. "standard" is plain myomer. The two enhancements may not be combined.
// ---------------------------------------------------------------------------------------------------------------
export interface MyomerType extends PartFacts {
  name: string;
  catalogId?: string; // the equipment row whose mounts stand for this myomer (a perMech item), read by the checks
  percentOfTons: number;
  slots: number | "percent";
}
// Read by the checks and by setMyomer (rules/mech.ts), not by layout or weights.
export const MYOMER: Sourced & { types: Record<string, MyomerType> } = {
  cite: { book: "TechManual", page: 52 },
  checked: "page",
  types: {
    standard: { name: "Standard", percentOfTons: 0, slots: 0, games: WITH_GOTHIC },
    masc: { name: "MASC", catalogId: "masc-is", percentOfTons: 5, slots: "percent", techBase: "inner-sphere", availability: [{ from: 2740, to: 2795 }, { from: 3035 }], prototypeYear: 2730, availabilityCite: UTA(29) },
    // RISC super-cooled myomer (Interstellar Operations: Alternate Eras printed p.88): six slots, one in each arm, leg and side torso; BattleMechs only.
    "super-cooled": { name: "Super-Cooled Myomer", catalogId: "super-cooled-myomer-is", percentOfTons: 0, slots: 6, techBase: "inner-sphere", rulesLevel: "experimental", introduced: { is: 3132, prototype: ["is"] }, cite: { book: IO, page: 88 }, checked: "page" },
    "masc-clan": { name: "MASC (Clan)", catalogId: "masc-clan", percentOfTons: 4, slots: "percent", techBase: "clan", availability: [{ from: 2827 }], prototypeYear: 2820, availabilityCite: UTA(29) },
    tsm: { name: "Triple-Strength Myomer", catalogId: "tsm-is", percentOfTons: 0, slots: 6, techBase: "inner-sphere", availability: [{ from: 3050 }], prototypeYear: 3028, availabilityCite: UTA(42) },
    // IndustrialMech Triple-Strength Myomer (TechManual printed p.70; production 3045, IO:AE printed p.42): weightless, twelve slots anywhere.
    "industrial-tsm": { name: "Industrial Triple-Strength Myomer", catalogId: "industrial-tsm-is", percentOfTons: 0, slots: 12, techBase: "inner-sphere", industrial: true, availability: [{ from: 3045 }], prototypeYear: 3035, availabilityCite: UTA(42), cite: { book: "TechManual", page: 70 }, checked: "page", rules: "Twice as bulky as battlefield TSM and difficult to use in combat. The Battle Value counts it as tonnage times 1.15, not as extra movement." },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Land-Air 'Mechs (Interstellar Operations: Alternate Eras, LAM Construction, printed pp.108-109; rules level and years
// p.100). Built by the TechManual rules with the changes here. Both kinds are experimental rules (p.100, "Rules Level:
// Experimental"; the worked Phoenix Hawk on p.109 says "Advanced", and the heading wins). Conversion equipment weighs a
// percentage of the 'Mech's tonnage rounded up to a whole ton, 15 for a bimodal LAM and 10 for a standard one; its landing
// gear and avionics take the slots of the Conversion Equipment Table. The book does not say which slot of a location they
// take, so layout() puts each in the first free one. The free ton of fuel is in the engine (no weight, no slot); more fuel
// comes in whole tons of one slot each, 80 points a ton (the "LAM Fuel" row in equipment/other.ts).
// ---------------------------------------------------------------------------------------------------------------
const IO_AE = "Interstellar Operations: Alternate Eras" as const;
export const LAM: Sourced & {
  levelCite: Cite;
  maxTons: number;
  minJumpMP: number;
  conversionPercent: Record<string, number>;
  parts: { label: string; locations: LocationCode[] }[];
  engines: string[];
  gyros: string[];
  /** Catalog ids the Prohibited Technologies list bars: construction equipment that interferes with conversion (backhoe,
   * combine, bridge-laying) and a weapon that needs a Piloting skill roll (the heavy Gauss rifle, the book's example). */
  barred: { ids: string[]; why: string }[];
  /** How the other two modes are worked out from the BattleMech's movement (printed p.102), and the fuel the fighter mode burns. */
  movement: LamMovement;
  /** Extra fuel: whole tons of 1 slot each, 80 fuel points a ton, beyond the free ton in the engine (p.108). */
  fuelTank: { tons: number; slots: number; points: number; ids: string[] };
  /** Internal bomb bays (p.108): at most `max`, each `tons` and 1 critical slot in a left or right torso, with no effect on the 'Mech's movement. */
  bombBays: { max: number; tons: number; slots: number; locations: LocationCode[]; ids: string[] };
  /** The mode figures the book prints, as play text (pp.100-107). */
  modes: EditionLamMode[];
  /** The tables the book prints (pp. 100-106). */
  tables: EditionLamTable[];
  /** What the book leaves unsaid. */
  notPrinted: string[];
} = {
  cite: { book: IO_AE, page: 108 },
  checked: "page",
  levelCite: { book: IO_AE, page: 100 },
  maxTons: 55,
  minJumpMP: 3,
  conversionPercent: { lam: 10, "bimodal-lam": 15 },
  parts: [
    { label: "Landing Gear", locations: ["CT", "LT", "RT"] },
    { label: "Avionics", locations: ["HD", "LT", "RT"] },
  ],
  engines: ["standard", "compact"],
  gyros: ["standard", "compact", "heavy-duty"],
  barred: [
    { ids: ["backhoe-is", "combine-is"], why: "it interferes with conversion" },
    { ids: ["heavy-gauss-rifle-is"], why: "it needs a Piloting skill roll to use" },
  ],
  // Printed p.102: AirMech Walking is the BattleMech Walking MP times 0.33 rounded up, Running 1.5 times that, Cruise 3 times the Jumping MP, Flank 1.5 times
  // Cruise rounded up; a fighter's Safe Thrust is the Jumping MP and its Maximum Thrust 1.5 times that, rounded up. Fuel is the free ton's 80 points (p.108);
  // structural integrity is the center torso's internal structure points; bombs are carried in internal bays only (pp.105, 108).
  movement: {
    page: 102,
    airMechWalk: 0.33,
    airMechRun: "from-walk",
    cruisePerJump: 3,
    flankFactor: 1.5,
    fighter: { thrust: "jump", maxThrust: "times-1.5", fuel: 80, fuelPerTon: 80, structuralIntegrity: "center-torso", bombs: "bays" },
  },
  fuelTank: { tons: 1, slots: 1, points: 80, ids: ["lam-fuel-is", "lam-fuel-tanks-is"] },
  bombBays: { max: 20, tons: 1, slots: 1, locations: ["LT", "RT"], ids: ["lam-bomb-bay-is"] },
  tables: IO_AE_LAM_TABLES,
  notPrinted: [
    "What the record sheet's Aero column holds: the pages that print the sheet (IO:AE pp. 100-109 and the LAM Record Sheet) do not say. Our reading, shown as such: the fighter firing arc of each weapon, by the LAM Fighter Firing Arcs Table (p. 106)",
  ],
  modes: [
    {
      mode: "BattleMech",
      figures: [
        ["movement and combat", "as an ordinary BattleMech; in space it burns fuel from its fighter allotment, a point for each Thrust point, not jump jet reaction mass"],
        ["pilot skills", "two sets: BattleMech Gunnery and Piloting, and aerospace Gunnery and Piloting; an AirMech spending AirMech MP rolls aerospace Piloting and BattleMech Gunnery (p. 100)"],
      ],
      page: 102,
    },
    {
      mode: "AirMech",
      figures: [
        ["Walking MP", "the BattleMech Walking MP times 0.33, rounded up"],
        ["Running MP", "the AirMech Walking MP times 1.5, rounded up"],
        ["AirMech Cruise MP", "the BattleMech Jumping MP times 3"],
        ["AirMech Flank MP", "the Cruise MP times 1.5, rounded up"],
        ["heat", "AirMech MP spent divided by 3, rounded normally; Walking and Running heat as a BattleMech's (p. 107)"],
        ["take-off", "5 AirMech MP; at least 5 hexes a turn to stay aloft unless hovering (5 MP)"],
        ["climbing", "1 more MP for each level gained, up to 25 above the ground"],
        ["crash", "a Control Roll when it misses a physical attack, is hit by a push, charge or Death From Above, takes 20 or more points in a turn aloft, or lands with a damaged gyro or leg actuator (p. 108)"],
      ],
      page: 102,
    },
    {
      mode: "Fighter",
      figures: [
        ["Safe Thrust", "the Jumping MP"],
        ["Maximum Thrust", "1.5 times the Safe Thrust, rounded up"],
        ["structural integrity", "the number of internal structure points in the center torso"],
        ["fuel", "80 points from the free ton in the engine, 80 more for each extra ton"],
        ["bombs", "internal bays only, each holding one single-slot item of the LAM Bomb Bay Ordnance Table (printed p. 105)"],
        ["weapons", "arcs by the LAM Fighter Firing Arcs Table, hits by the LAM Fighter Hit Location Table (p. 106)"],
        ["control", "free facing turns as an aerospace fighter; VSTOL for special maneuvers, landing and lift-off"],
      ],
      page: 102,
    },
    {
      mode: "Conversion",
      figures: [
        ["time", "announced at the start of movement and complete at the end of it; half the normal MP that turn, rounded down"],
        ["attacks", "+3 to hit while converting, with the skills of the mode it is leaving"],
        ["standard LAMs", "BattleMech or fighter to AirMech, or AirMech to either, in one turn; BattleMech and fighter not directly (on the space or high-altitude map, any mode in one turn)"],
        ["bimodal LAMs", "BattleMech and fighter only; no AirMech"],
        ["critical hits", "a gyro hit stops every conversion (the first on a heavy-duty gyro adds +1 to Piloting only); a hip, upper leg or lower leg actuator stops conversion to or from fighter; a shoulder, upper arm or lower arm actuator stops conversion to or from BattleMech"],
      ],
      page: 101,
    },
  ],
};
// ---------------------------------------------------------------------------------------------------------------
// Shields (Tactical Operations: Advanced Units and Equipment: 'Mech Shield Table printed p.103, read against the page image;
// construction rules printed p.100). Keyed by catalog row id. DA (Damage Absorption) and DC (Damage Capacity) are the shield's
// own points; DC is what the record sheet's shield boxes hold. Mobility is the Walking, Running and Jumping MP the shield takes
// away (the table's "-1MP"; a large shield adds "No jump"). Only one shield may be mounted per arm, in an arm and no other
// location, and it has no actuator requirements, but each missing arm or hand actuator in its arm takes 1 from DA and from DC.
// ---------------------------------------------------------------------------------------------------------------
export interface ShieldRow {
  size: "small" | "medium" | "large";
  da: number;
  dc: number;
  bash: number; // the to-hit modifier of a Shield Bash
  mp: number; // Walking, Running and Jumping MP taken away
  noJump?: true;
}
export const SHIELDS: Sourced & {
  rulesCite: Cite;
  perArm: number;
  lostPerMissingActuator: number;
  rows: Record<string, ShieldRow>;
} = {
  cite: { book: TO, page: 103 },
  checked: "page",
  rulesCite: { book: TO, page: 100 },
  perArm: 1,
  lostPerMissingActuator: 1,
  rows: {
    "shield-small-is": { size: "small", da: 3, dc: 11, bash: -2, mp: 0 },
    "shield-medium-is": { size: "medium", da: 5, dc: 18, bash: -3, mp: 1 },
    "shield-large-is": { size: "large", da: 7, dc: 25, bash: -4, mp: 1, noJump: true },
  },
};

// ---------------------------------------------------------------------------------------------------------------
// Fixed slot layout (Standard 'Mech Critical Space Table, printed p.45; actuator and head labels from the record
// sheet, printed p.24). Slots are counted from 0 here. `size` is the slots in a location; `fixed` lists the labels
// that fill a location from slot 0 upward. The head, the center torso and the side torsos also take cells from the
// cockpit, gyro and engine tables above (see rules/mech.ts). The cell order for engines and gyros follows the
// published record sheets (Catalyst Game Labs, "Record Sheets: Jihad", 2022): the center torso carries `engineAbove`
// engine cells, then the gyro, then the rest of the engine, whatever the gyro's size; side-torso engine cells are the
// first slots of the side torso. Combinations no sheet shows follow the same pattern.
//
// Each configuration is one row. `rulesLevel` is the rules level the book prints for the body type; the biped and the quad are
// standard and say nothing more. A tripod is Advanced (Interstellar Operations: Alternate Eras, printed p.158) and follows the
// biped's construction rules with the changes the row names (printed p.159): `structureExtra` is the fraction added to the
// weight of the internal structure of any type, rounded up to a half ton, and `cockpit` is the only cockpit it may mount. The
// book gives no slot table for the third leg; "the same construction rules as a biped" makes it a leg of 6 slots with the other
// legs' four actuators, which is our reading and so `checked` is "text" on that row.
// ---------------------------------------------------------------------------------------------------------------
export type RulesLevel = "introductory" | "standard" | "advanced" | "experimental" | "licensed-noncanon" | "fan-made" | "unlimited";

/** The rules levels in order; each includes every level before it. The four published ones carry the page that names them
 * (Total Warfare printed p.10 and p.257, p.275; Tactical Operations: Advanced Units and Equipment p.87); Apocryphal and
 * Fan-made are the owner's additions and have none. Labels and descriptions are the words the screens show. */
export interface RulesLevelRow {
  id: RulesLevel;
  label: string;
  description: string;
  cite?: { book: string; page: number };
  /** Further pages that bear on the level, shown after the cite. */
  see?: { book: string; page: number }[];
  checked?: Checked;
}
export const RULES_LEVELS: RulesLevelRow[] = [
  { id: "introductory", label: "Introductory", description: "3025 technology only: Inner Sphere 'Mechs like those of the Introductory Box Set, with the Succession Wars era's standard equipment.", cite: { book: "Total Warfare", page: 275 }, see: [{ book: "Quick-Strike: Introductory 'Mech Cards", page: 2 }], checked: "page" },
  { id: "standard", label: "Standard", description: "The tournament-legal rules of the core rulebook and TechManual (the rules levels are Total Warfare's; the Core Rulebook has none).", cite: { book: "Total Warfare", page: 10 }, checked: "page" },
  { id: "advanced", label: "Advanced", description: "Mainstream technology beyond the tournament rules, such as Tactical Operations equipment.", cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 87 }, checked: "page" },
  { id: "experimental", label: "Experimental", description: "Technology that has not reached mass production: prototypes, lost technology and rarities.", cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 87 }, checked: "page" },
  { id: "licensed-noncanon", label: "Licensed non-canon", description: "Published under license but not canon, or canon since retconned." },
  { id: "fan-made", label: "Fan-made", description: "Made by fans, not published by the rules publisher. Meant to be balanced." },
  { id: "unlimited", label: "Unlimited", description: "Anything goes: joke equipment, superpowered gear. The check still tells you what breaks the rules." },
];
/**
 * What the books print about the Introductory level, and what we infer. PRINTED: Total Warfare p.275 calls "3025
 * (introductory) technology" the technology of the classic 'Mechs, vehicles and infantry; the Quick-Strike: Introductory
 * 'Mech Cards p.2 (PDF page; the booklet prints no page numbers) say the Introductory Box Set's 24 'Mechs are the
 * Technical Readout: 3039 designs; the Quick-Start Rules (2021) print two such designs, the Griffin GRF-1N and Wolverine
 * WVR-6R (Inner Sphere; LRM 10, PPC, medium laser, SRM 6, AC/5, jump jets; printed p.14) and say the Tech Base has "no
 * significance at this rules level" (p.9). The Quick-Start and Beginner Box rules print no construction rules and no
 * list of allowed parts, and the Salvage Box's record sheets (Clan 'Mechs, ER weapons) are marked as advanced technology
 * beyond the Introductory game (p.1), so they do not widen the level. INFERRED, since no book lists them: the parts below
 * and the 3025 cut-off for equipment (equipmentLevel in rules/levels.ts), read from the TechManual dates.
 * The chassis parts that are 3025 technology, by table: the plain ones the Succession Wars 'Mechs were built from. Every
 * other part of TechManual is Standard (that book is the standard construction rules, Tactical Operations p.87); a part
 * not named here is therefore Standard, not Introductory.
 */
export const INTRODUCTORY_PARTS: Record<"configuration" | "engine" | "gyro" | "cockpit" | "structure" | "armor" | "heatSink" | "myomer", string[]> = {
  configuration: ["biped", "quad"],
  engine: ["standard"],
  gyro: ["standard"],
  cockpit: ["standard"],
  structure: ["standard"],
  armor: ["standard"],
  heatSink: ["single"],
  myomer: ["standard"],
};
export interface ConfigurationRow {
  name: string; // as shown to the player
  body?: string; // the layout whose slots, structure and armor grid this shares (a Land-Air 'Mech has a biped's); its own name if absent
  rulesLevel: RulesLevel;
  /** The years the body type can be had, from the Construction Options table (IO:AE printed p.44, read against the page image):
   * the production date, then any extinction. `clanAvailability` is for a Clan 'Mech where the table prints another extinction. */
  availability: Span[];
  clanAvailability?: Span[];
  /** The year its prototype appears (the Construction Options table's Prototype column), before the production year; `clanPrototypeYear` for a Clan 'Mech. */
  prototypeYear?: number;
  clanPrototypeYear?: number;
  /** Set when the table gives the body type to one tech base only (the tripod: Inner Sphere; the QuadVee: Clan). */
  techBase?: "inner-sphere" | "clan";
  /** Conversion equipment, as a percentage of the unit's tonnage rounded up to a whole ton (a QuadVee's; the Land-Air 'Mech's are in LAM). */
  conversionPercent?: number;
  /** Conversion equipment rounds up to the half ton, not to the whole ton (the fan-made quad Land-Air 'Mech). */
  conversionHalfTon?: true;
  levelCite?: Cite; // the page that states a rules level other than standard
  construction?: Sourced; // the page that states this body type's construction changes
  structureExtra?: number;
  /** "arm": every leg has the structure of an arm of the 'Mech's weight, not of a leg (the hexapod, data/hexapod.ts). */
  legStructure?: "arm";
  cockpit?: string;
  size: Spread;
  fixed: Partial<Record<LocationCode, readonly string[]>>;
  /** The games that offer the body type (data/rulesets.ts); absent means Classic only. */
  games?: GameId[];
}
const BIPED_SIZE = { HD: 6, CT: 12, LT: 12, RT: 12, LA: 12, RA: 12, LL: 6, RL: 6 } as const;
const LEG = ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"];
// A QuadVee's legs carry the conversion gear in the fifth slot and the tracks or wheels in the sixth (the record sheet, IO:AE printed p.226).
const QUADVEE_LEG = [...LEG, "Conversion Gear"];
const MOUNTING = ["Mounting Actuator"];
const ARM = ["Shoulder", "Upper Arm Actuator", "Lower Arm Actuator", "Hand Actuator"];
// A Land-Air 'Mech is built on a biped's body; both kinds are experimental rules (IO:AE printed p.100).
const LAM_ROW = {
  body: "biped",
  rulesLevel: "experimental",
  levelCite: LAM.levelCite,
  size: BIPED_SIZE,
  fixed: { LA: ARM, RA: ARM, LL: LEG, RL: LEG },
} as const;
// The fan-made Narrow Hulls (data/narrow-hull.ts): a biped with slots moved from its side torsos to its center torso.
const NARROW_HULL_ROW = {
  body: "biped",
  rulesLevel: "fan-made",
  levelCite: NARROW_HULL_CITE,
  construction: { cite: NARROW_HULL_CITE, checked: "text" },
  fixed: { LA: ARM, RA: ARM, LL: LEG, RL: LEG },
  games: WITH_GOTHIC,
} as const;
export const SHEET = {
  // Labels and their order rest on the record sheet (p.24); the slot counts on the Critical Space Table (p.45).
  cites: { labels: { book: "TechManual", page: 24 }, counts: { book: "TechManual", page: 45 } } satisfies Record<string, Cite>,
  checked: "page" as Checked,
  engineAbove: 3,
  configurations: {
    biped: {
      name: "Biped",
      rulesLevel: "standard",
      availability: [{ from: 2470 }],
      prototypeYear: 2460,
      size: BIPED_SIZE,
      fixed: { LA: ARM, RA: ARM, LL: LEG, RL: LEG },
      games: WITH_GOTHIC,
    },
    quad: {
      name: "Quad",
      rulesLevel: "standard",
      availability: [{ from: 2470 }],
      prototypeYear: 2460,
      size: { HD: 6, CT: 12, LT: 12, RT: 12, FLL: 6, FRL: 6, RLL: 6, RRL: 6 },
      fixed: { FLL: LEG, FRL: LEG, RLL: LEG, RRL: LEG },
      games: WITH_GOTHIC,
    },
    tripod: {
      name: "Tripod",
      rulesLevel: "advanced",
      techBase: "inner-sphere",
      availability: [{ from: 2602 }],
      prototypeYear: 2585,
      levelCite: IO_TRIPOD_RULES,
      construction: { cite: IO_TRIPOD_CONSTRUCTION, checked: "text" },
      structureExtra: 0.1,
      cockpit: "tripod",
      size: { ...BIPED_SIZE, CL: 6 },
      fixed: { LA: ARM, RA: ARM, LL: LEG, RL: LEG, CL: LEG },
    },
    // The armless tripod of Stardate's Hedgehog (data/hedgehog.ts): a kind of tripod whose legs hang from the body by a mounting each, with no arms or side torsos. The sheet weighs its
    // structure and cockpit as any 'Mech's, not as Interstellar Operations' tripod. The article dates it to 2602. The magazine prints no critical table, so the slots are ours: 18 in the
    // body, as a narrow hull has, for the engine, the gyro and all the weapons the sheet puts there, and six in each mounting and leg.
    "armless-tripod": {
      name: "Armless tripod",
      rulesLevel: "licensed-noncanon",
      techBase: "inner-sphere",
      availability: [{ from: 2602 }],
      levelCite: HEDGEHOG_CITE,
      construction: { cite: HEDGEHOG_CITE, checked: "page" },
      size: { HD: 6, CT: 18, LM: 6, RM: 6, CM: 6, LL: 6, RL: 6, CL: 6 },
      fixed: { LM: MOUNTING, RM: MOUNTING, CM: MOUNTING, LL: LEG, RL: LEG, CL: LEG },
    },
    // The QuadVee (IO:AE printed pp.127-128; years from the Construction Options table, p.44: prototype ~3130, production 3135, Clan Hell's Horses). Advanced
    // rules, Clan technology only, a four-legged BattleMech of 20 to 100 tons that may be an OmniMech. Conversion equipment is 10 percent of the tonnage.
    quadvee: {
      name: "QuadVee",
      body: "quad",
      rulesLevel: "advanced",
      techBase: "clan",
      availability: [{ from: 3135 }],
      prototypeYear: 3130,
      levelCite: { book: IO_AE, page: 127 },
      construction: { cite: { book: IO_AE, page: 128 }, checked: "page" },
      conversionPercent: 10,
      cockpit: "quadvee",
      size: { HD: 6, CT: 12, LT: 12, RT: 12, FLL: 6, FRL: 6, RLL: 6, RRL: 6 },
      fixed: { FLL: QUADVEE_LEG, FRL: QUADVEE_LEG, RLL: QUADVEE_LEG, RRL: QUADVEE_LEG },
    },
    // The years are ours: the Marauder and the Bushwacker are the article's own examples of the two hulls, and these are the years they came out.
    "narrow-hull": { ...NARROW_HULL_ROW, name: NARROW_HULLS["narrow-hull"].name, availability: [{ from: 2612 }], size: { ...BIPED_SIZE, CT: 18, LT: 9, RT: 9 } },
    "extreme-narrow-hull": { ...NARROW_HULL_ROW, name: NARROW_HULLS["extreme-narrow-hull"].name, availability: [{ from: 3053 }], size: { ...BIPED_SIZE, CT: 24, LT: 6, RT: 6 } },
    // The hexapod: Thunder's six-legged 'Mech (Solaris7, "6 Legged mechs", 2 August 2020), formalized by the team in data/hexapod.ts. Fan-made, so every
    // edition offers it at the Fan-made level (owner ruling 2026-12-03). A quad with a middle pair of legs: each leg 6 slots with the four leg actuators,
    // and each leg the structure of an arm (Thunder's rule E). Standard structure weight (rule N). The post names no year; it takes the quad's.
    hexapod: {
      name: "Hexapod (six-legged)",
      rulesLevel: "fan-made",
      availability: [{ from: 2470 }],
      prototypeYear: 2460,
      levelCite: HEXAPOD_CITE,
      construction: { cite: HEXAPOD_CITE, checked: "text" },
      legStructure: "arm",
      size: { HD: 6, CT: 12, LT: 12, RT: 12, FLL: 6, FRL: 6, MLL: 6, MRL: 6, RLL: 6, RRL: 6 },
      fixed: { FLL: LEG, FRL: LEG, MLL: LEG, MRL: LEG, RLL: LEG, RRL: LEG },
    },
    // The four-legged Land-Air 'Mech of PaleRider's UberUrbie Brigade (data/quad-lam.ts), Fan-made in every edition. A quad whose conversion gear is a tenth
    // of its weight, to the half ton, and one slot of the head. The year is the one the Brigade's designs carry.
    "quad-lam": {
      name: QUAD_LAM_NAME,
      body: "quad",
      rulesLevel: "fan-made",
      techBase: "inner-sphere",
      availability: [{ from: 3050 }],
      levelCite: QUAD_LAM_CITE,
      construction: { cite: QUAD_LAM_CITE, checked: "text" },
      conversionPercent: 10,
      conversionHalfTon: true,
      size: { HD: 6, CT: 12, LT: 12, RT: 12, FLL: 6, FRL: 6, RLL: 6, RRL: 6 },
      fixed: { FLL: LEG, FRL: LEG, RLL: LEG, RRL: LEG },
    },
    // The Space Land-Air 'Mech of ketsuen ryu (data/space-lam.ts), Fan-made in every edition: a biped with conversion gear of a tenth of its weight and no slots for it.
    "space-lam": {
      ...LAM_ROW,
      name: SPACE_LAM_NAME,
      rulesLevel: "fan-made",
      techBase: "inner-sphere",
      availability: [{ from: SPACE_LAM_YEAR }],
      levelCite: SPACE_LAM_CITE,
      construction: { cite: SPACE_LAM_CITE, checked: "text" },
      conversionPercent: 10,
      conversionHalfTon: true,
    },
    lam: { ...LAM_ROW, name: "Land-Air 'Mech", availability: [{ from: 2688, to: 3085 }], clanAvailability: [{ from: 2688, to: 2825 }], prototypeYear: 2683 },
    "bimodal-lam": { ...LAM_ROW, name: "Bimodal Land-Air 'Mech", availability: [{ from: 2684, to: 2781 }], clanAvailability: [{ from: 2684, to: 2801 }], prototypeYear: 2680 },
  } satisfies Record<string, ConfigurationRow>,
};

// ---------------------------------------------------------------------------------------------------------------
// 'Mech types: what kind of 'Mech a record is. The edition's unit-type list (data/editions.ts) is built from this table for its
// 'Mech entries. A type has its own tonnage limits and construction rules. A BattleMech (the combat 'Mech) takes every part not
// printed for IndustrialMechs; an IndustrialMech takes only the parts its `industrial` rules name.
// `availability` is the Construction Options table of Interstellar Operations: Alternate Eras (printed pp.44-45, read against the
// page image), the production year of the standard 'Mech of the type: Standard BattleMechs and Standard IndustrialMechs 2470 (the
// Primitive kinds, 2443 and 2350, have their own construction rules, IO:AE p.116, which this tool does not build); Omni Technology
// 2856 for the Clans and 3052 for the Inner Sphere (p.45: "IS Intro: 3052").
// ---------------------------------------------------------------------------------------------------------------
export type MechType = "mech" | "industrialmech" | "omnimech" | "primitive-mech" | "primitive-industrialmech";
export interface IndustrialRules {
  /** The page each rule is read from: TechManual's IndustrialMech Construction chapter (printed pp.64-75). */
  cites: Record<"techBase" | "configuration" | "structure" | "engine" | "heatSinks" | "jump" | "cockpit" | "gyro" | "myomer" | "armor" | "powerAmplifier" | "fireControl", Cite>;
  /** Inner Sphere or Clan under the standard rules (TechManual p.64), and mixed as the Advanced option of Tactical Operations: AUE p.189 (MIXED_TECHNOLOGY). */
  techBases: ("inner-sphere" | "clan" | "mixed")[];
  /** Only biped and quad bodies: "design type (biped or four-legged)". */
  configurations: string[];
  /** Part keys (the tables above) an IndustrialMech may use, per table. Standard armor is the book's Heavy Industrial. */
  parts: Record<"structure" | "engine" | "gyro" | "cockpit" | "heatSink" | "myomer" | "armor", string[]>;
  /** What an IndustrialMech's book calls a part the BattleMech tables name otherwise: the standard armor is "Heavy Industrial" (p.72). */
  armorNames: Record<string, string>;
  /** Heat sinks that cost no tonnage with each engine type (the IndustrialMech Bonus Heat Sinks Table, p.71). */
  freeHeatSinks: Record<string, number>;
  /** Engines whose IndustrialMech may mount jump jets (fusion and fission). Only standard jump jets, in torso and legs. */
  jumpEngines: string[];
  /** Engines whose energy weapons need power amplifiers: a share of the energy weapons' weight, up to the half ton, no slots. */
  powerAmplifier: { engines: string[]; share: number };
  /** Catalog rows barred unless the cockpit has Advanced Fire Control (Artemis IV, Beagle Active Probe or its Clan equivalent, C3 and C3i units, targeting computers). */
  needsFireControl: string[];
}
/**
 * The Primitive 'Mech construction rules (Interstellar Operations: Alternate Eras, game rules printed pp.114-116, construction rules pp.116-118, read
 * against the page images): a BattleMech or IndustrialMech of the Age of War, built by the TechManual rules with these changes. Inner Sphere only; a biped
 * or quad of 10 to 100 tons; the structure, armor, cockpit, gyro, engines and heat sinks its row lists; the engine rating times 1.2, rounded up to the
 * Master Engine Table, is what the engine and gyro weigh and what the free heat sinks are counted from; jump jets only from the year the prototype
 * appears and only on a fusion or fission engine; no speed or strength enhancements; equipment only if it was introduced by 2500.
 */
export interface PrimitiveRules {
  cite: Cite;
  /** The page of the Restricted Technologies the rules above quote, and of the equipment limit. */
  restrictedCite: Cite;
  equipmentCite: Cite;
  ratingFactor: number;
  /** The Master Engine Table's step: the modified rating is rounded up to a multiple of it. */
  ratingStep: number;
  /** The last year of introduction an item may have: "an introduction date of 2500 or earlier". */
  equipmentUntil: number;
  /** The last year of true primitive construction. One built later is RetroTech (IO:AE p.116): the same frame, with weapons, equipment and jump jets of any era. */
  retroAfter: number;
  /** A RetroTech 'Mech built after this year may be a Mixed one with Clan-made weapons and their accessories (these id stems); "other Clan components" are "simply too far advanced" (IO:AE p.116). */
  clanWeapons: { after: number; accessories: string[] };
  /** Heat sinks that weigh nothing, by engine type "as per the normal rules in TechManual (see p. 71, TM)" (IO:AE p.118). */
  freeHeatSinks: Record<string, number>;
  /** The part keys the type may use, by table, the way an IndustrialMech's rules list them. */
  parts: Record<"structure" | "engine" | "gyro" | "cockpit" | "heatSink" | "myomer" | "armor", string[]>;
  /** The first year a primitive 'Mech may jump (the prototype jump jets, IO:AE p.114: introduced 2464) and the engines that may power jump jets. */
  jumpFrom: number;
  jumpEngines: string[];
  /** Catalog id stems a primitive 'Mech may not mount: improved jump jets and jump boosters, speed and strength enhancements. */
  barredStems: string[];
  configurations: string[];
  techBases: ("inner-sphere" | "clan" | "mixed")[];
}
export interface MechTypeRow {
  id: MechType;
  label: string;
  /** The words the screens show beside the choice. */
  description: string;
  /** The unit type the equipment table is read as (data/units.ts): an OmniMech mounts what a BattleMech does. */
  unit: UnitId;
  rulesLevel: RulesLevel;
  /** False while the rules for the type are not built: the choice is listed, disabled, with `notReady` beside it. */
  ready: boolean;
  notReady?: string;
  /** The page where the type's construction rules start, and the page that says its years. */
  cite: Cite;
  availabilityCite: Cite;
  checked: Checked;
  availability: Span[];
  clanAvailability?: Span[];
  /** Prototype years, as on ConfigurationRow: Omni technology's Clan prototype is 2854 and its production year 2856 (IO:AE printed p.45). */
  prototypeYear?: number;
  clanPrototypeYear?: number;
  tonnage: { min: number; max: number; step: number; cite: Cite };
  /** The type may also be superheavy, above `tonnage.max` (SUPERHEAVY): a BattleMech, an IndustrialMech and an OmniMech, not a primitive one. */
  superheavy?: true;
  industrial?: IndustrialRules;
  /** Present on a Primitive BattleMech or IndustrialMech: the rules above, which replace the type's part lists. */
  primitive?: PrimitiveRules;
  omni?: OmniRules;
}
/** What the books say about an OmniMech (TechManual pp.19-20, 44-58, read against the page image except where `checked` says text). */
export interface OmniRules {
  /** The body types an OmniMech may have; a Land-Air 'Mech and a primitive 'Mech may not (IO:AE pp.105, 108, 117), and an IndustrialMech never. */
  bodies: string[];
  bodyCite: Cite;
  /** What the base holds, whatever the configuration: the chassis parts and the armor (pp.19-20 name them; the pages after give each part's rule). */
  fixed: { part: string; rule: string; cite: Cite }[];
  /** What a configuration alone may carry or change. */
  pod: { part: string; rule: string; cite: Cite }[];
  checked: Checked;
}
/**
 * Mixed technology: Clan and Inner Sphere parts on one chassis of any unit type, an Advanced construction option (Tactical
 * Operations: AUE printed p.189). The dates are the Construction Options row of Interstellar Operations: Alternate Eras (printed p.45,
 * read against the page image): prototype ~3050 (DC/FS/LC), production ~3082, common ~3115, and a Clan prototype year of ~2820.
 * Every one of those years carries a "~" in the book, so they are approximate and `approximate` says so: the app uses them as
 * printed. From the prototype year to the year before production the option is Experimental (IO:AE printed p.27); from production
 * it is Advanced. A record on this option draws on both tech bases, so it takes the earlier (Clan) prototype year.
 */
export const MIXED_TECHNOLOGY: {
  rulesLevel: RulesLevel;
  availability: Span[];
  prototypeYear: number;
  clanPrototypeYear: number;
  /** Printed with a "~" in the book: the years are approximate. */
  approximate: true;
  cite: Cite;
  availabilityCite: Cite;
  checked: Checked;
} = {
  rulesLevel: "advanced",
  availability: [{ from: 3082 }],
  prototypeYear: 3050,
  clanPrototypeYear: 2820,
  approximate: true,
  cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 189 },
  availabilityCite: { book: IO_AE, page: 45 },
  checked: "page",
};
/** When the Clan technology base exists for a design: Interstellar Operations: Alternate Eras printed p.17 opens the Clan Sub-Eras at 2800
 * and says nothing may be produced with a Clan technology base in the Age of War or the Age of the Star League (Early Succession Wars:
 * Clan technology only among Clan factions). Equipment and parts carry their own, later, dates; this only gates the choice of the tech base. */
export const CLAN_TECHNOLOGY: { firstYear: number; cite: Cite; checked: Checked } = { firstYear: 2800, cite: { book: IO_AE, page: 17 }, checked: "page" };
/**
 * Star League technology is Inner Sphere technology that existed before the Succession Wars, not a tech base of its own (owner's ruling of
 * 2026-11-26). A Clan record may use it as its own, with no Mixed option: Interstellar Operations: Alternate Eras printed p.17 says that among
 * Clan forces only Inner Sphere units built before 2781 may appear, and that the same limit applies to equipment selections. 2781 is where the
 * Early Succession Wars begin (the era table, p.16), so the Star League ends in 2780. An item counts when its first production year is
 * before 2781. Inner Sphere items from later stay Mixed-only for a Clan record (the Clan Invasion, 3050, is when Clan forces first meet
 * Inner Sphere developments; the era table on p.16 ends the Clan Golden Years in 3049).
 */
export const STAR_LEAGUE_TECH: { endsBefore: number; cite: Cite; checked: Checked } = { endsBefore: 2781, cite: { book: IO, page: 17 }, checked: "page" };
/** Whether an Inner Sphere row, by its production spans, is Star League technology: first available before 2781. No dates printed: not known to be. */
export const isStarLeagueTech = (base: "inner-sphere" | "clan" | "both" | undefined, spans: Span[] | undefined): boolean =>
  base === "inner-sphere" && spans !== undefined && spans.length > 0 && Math.min(...spans.map((s) => s.from)) < STAR_LEAGUE_TECH.endsBefore;

/**
 * The FrankenMech option (Campaign Operations, corrected fourth printing, printed p.213; the v5.0 errata of 22 August 2024 only adds the
 * line barring heavier jump jets, which the fourth printing's text already holds). Campaign Operations calls all its rules optional and
 * advanced (introduction, p.7), so the option is Advanced. The page builds a 'Mech from the eight body locations of donors: the center torso
 * donor fixes the tonnage (the record's `tons`), and the hybrid internal structure weighs a share of each donor's structure weight.
 * Not modelled: smaller jump jets kept from a lighter donor (every jet weighs its class's weight), the donors' own armor and equipment
 * (the record holds the finished 'Mech), patchwork armor (its own piece), and the refit time and Quality Rating rules.
 */
export const FRANKENMECH: {
  rulesLevel: RulesLevel;
  cite: Cite;
  levelCite: Cite;
  checked: Checked;
  /** The share of the hybrid structure weight each location carries; a limb is any location not listed. */
  structureShare: { HD: number; CT: number; LT: number; RT: number; limb: number };
  /** The locations the page's structure rule covers: head, three torso and four limbs. */
  locationCount: number;
  /** Piloting Skill Roll modifiers for legs not from one 'Mech, and for legs of different tonnages. */
  legPiloting: { notOneMech: number; differentTonnage: number };
} = {
  rulesLevel: "advanced",
  cite: { book: "Campaign Operations", page: 213 },
  levelCite: { book: "Campaign Operations", page: 7 },
  checked: "page",
  structureShare: { HD: 0.05, CT: 0.25, LT: 0.15, RT: 0.15, limb: 0.1 },
  locationCount: 8,
  legPiloting: { notOneMech: 1, differentTonnage: 2 },
};
/**
 * Superheavy 'Mechs: a BattleMech or IndustrialMech of 105 to 200 tons (Interstellar Operations: Alternate Eras, game rules printed p.153,
 * construction rules pp.154-157, read against the page images; the corrected second printing). Not a body type of its own: a biped, quad or
 * tripod is superheavy by its tonnage. Advanced rules, Inner Sphere only, and no OmniMech if an IndustrialMech. The construction changes,
 * each a rule the code reads from here: the structure table and the weights of the four structure types (twice the standard figure for the
 * type), a head of 4 structure points that may carry 12 armor, half the critical slots (rounded up) for every engine, armor and equipment
 * cell (the structure types and the gyro print their own counts), more than one heat sink or round of ammunition to a cell, no jump
 * equipment, no speed or strength enhancements, and cockpits of their own.
 */
export interface SuperheavyRules {
  rulesLevel: RulesLevel;
  /** The page of the game rules (the level, the tech base, the dates) and of the construction rules. */
  levelCite: Cite;
  cite: Cite;
  checked: Checked;
  minTons: number;
  maxTons: number;
  step: number;
  /** The most a standard 'Mech weighs; a 'Mech above it is a superheavy one. */
  standardMaxTons: number;
  structure: {
    cite: Cite;
    /** Points per location by tonnage (the Superheavy 'Mech Structure Table, printed p.155). */
    rows: Record<number, StructureRow>;
    headPoints: number;
    headMaxArmor: number;
    /** What a standard 'Mech's weight factor for the type is multiplied by (standard 20 percent, endo steel 10, endo composite 15, industrial 40). */
    weightMultiplier: number;
    /** The critical slots of the types that take any; the others take none. */
    slots: Record<string, number>;
  };
  /** The part keys a superheavy 'Mech may use, by 'Mech type; a table not listed takes what its type's rules allow. */
  parts: Record<"mech" | "industrialmech", Partial<Record<"structure" | "engine" | "gyro" | "myomer", string[]>>>;
  /** The cockpit keys: the tripod's own for every tripod, else the type's. A superheavy BattleMech that is not a tripod may add a command console. */
  cockpits: { tripod: string; mech: string; industrialmech: string };
  /** The share of a standard slot count a superheavy 'Mech's engine, armor and equipment take, rounded up. */
  slotFactor: number;
  /** Heat sinks in one cell, by heat sink type key; a type not listed holds one. `ammoPerCell`: rounds of one kind of ammunition in one cell. */
  heatSinksPerCell: Record<string, number>;
  ammoPerCell: number;
  /** Catalog id stems no superheavy 'Mech may mount, and the stealth items that do nothing on one. */
  barred: { stems: string[]; why: string }[];
  noEffect: { stems: string[]; why: string };
  /** Production and prototype years by 'Mech type and body: the Word of Blake's BattleMech (the entry, p.153), the Free Worlds League's IndustrialMech, and the tripods (p.157, p.42). */
  dates: Record<"mech" | "industrialmech" | "mechTripod" | "industrialTripod", { availability: Span[]; prototypeYear?: number }>;
  datesCite: Cite;
}
export const SUPERHEAVY: SuperheavyRules = {
  rulesLevel: "advanced",
  levelCite: { book: IO, page: 153 },
  cite: { book: IO, page: 154 },
  checked: "page",
  minTons: 105,
  maxTons: 200,
  step: 5,
  standardMaxTons: 100,
  structure: {
    cite: { book: IO, page: 155 },
    headPoints: 4,
    headMaxArmor: 12,
    weightMultiplier: 2,
    slots: { "endo-steel": 7, "endo-composite": 4 },
    rows: {
      105: { ct: 32, side: 22, arm: 17, leg: 22 },
      110: { ct: 33, side: 23, arm: 18, leg: 23 },
      115: { ct: 35, side: 24, arm: 19, leg: 24 },
      120: { ct: 36, side: 25, arm: 20, leg: 25 },
      125: { ct: 38, side: 26, arm: 21, leg: 26 },
      130: { ct: 39, side: 27, arm: 21, leg: 27 },
      135: { ct: 41, side: 28, arm: 22, leg: 28 },
      140: { ct: 42, side: 29, arm: 23, leg: 29 },
      145: { ct: 44, side: 31, arm: 24, leg: 31 },
      150: { ct: 45, side: 32, arm: 25, leg: 32 },
      155: { ct: 47, side: 33, arm: 26, leg: 33 },
      160: { ct: 48, side: 34, arm: 26, leg: 34 },
      165: { ct: 50, side: 35, arm: 27, leg: 35 },
      170: { ct: 51, side: 36, arm: 28, leg: 36 },
      175: { ct: 53, side: 37, arm: 29, leg: 37 },
      180: { ct: 54, side: 38, arm: 30, leg: 38 },
      185: { ct: 56, side: 39, arm: 31, leg: 39 },
      190: { ct: 57, side: 40, arm: 31, leg: 40 },
      195: { ct: 59, side: 41, arm: 32, leg: 41 },
      200: { ct: 60, side: 42, arm: 33, leg: 42 },
    },
  },
  parts: {
    mech: { structure: ["standard", "endo-steel", "endo-composite"], engine: ["standard", "light", "compact", "xl", "xxl"], gyro: ["superheavy"], myomer: ["standard"] },
    industrialmech: { structure: ["industrial"], engine: ["standard"], gyro: ["superheavy"], myomer: ["standard"] },
  },
  cockpits: { tripod: "superheavy-tripod", mech: "superheavy", industrialmech: "superheavy-industrial" },
  slotFactor: 0.5,
  heatSinksPerCell: { single: 2, compact: 4, "double-clan": 1 },
  ammoPerCell: 2,
  barred: [
    { stems: ["jump-jet", "improved-jump-jet", "mechanical-jump-booster", "partial-wing", "umu", "jump-pack"], why: "nothing has been built that can lift or drive a machine this heavy through the air or under water" },
    { stems: ["masc", "supercharger", "aes-arm", "aes-leg"], why: "a machine this big cannot use a speed or strength booster" },
    { stems: ["armored-component"], why: "the rules do not let a machine this size carry armored components" },
  ],
  noEffect: { stems: ["chameleon-lps", "null-signature-system", "void-signature-system"], why: "a machine this large is too big for the system to hide it" },
  dates: {
    // The book panel's ruling (2026-11-27): the entry's 3076 is the BattleMech's production year (the Construction Options row's 3077 and 3078 are dropped; the
    // parts' own rows, pp.42 and 215, agree), with no prototype year; the IndustrialMech 2940; the tripods follow their own structure rows, ~3130 / 3135 and ~2930 / 2940.
    mech: { availability: [{ from: 3076 }] },
    industrialmech: { availability: [{ from: 2940 }] },
    mechTripod: { availability: [{ from: 3135 }], prototypeYear: 3130 },
    industrialTripod: { availability: [{ from: 2940 }], prototypeYear: 2930 },
  },
  datesCite: { book: IO, page: 153 },
};

/** The chassis part tables by the kind a list names them with (`engine:xl`): the one place a part is found by kind and key. */
export const PART_TABLES: Record<"engine" | "gyro" | "cockpit" | "structure" | "armor" | "heatSink" | "myomer", { types: Record<string, PartFacts & { name: string; only?: string }> }> = {
  engine: ENGINE_TYPES,
  gyro: GYROS,
  cockpit: COCKPITS,
  structure: STRUCTURE_TYPES,
  armor: ARMOR,
  heatSink: HEAT_SINKS,
  myomer: MYOMER,
};
/** A part's facts by the kind and key a list names it with; undefined for a kind with no table here (a body type, an option) or a key it lacks. */
export const partFacts = (kind: string, key: string): (PartFacts & { name: string }) | undefined =>
  Object.hasOwn(PART_TABLES, kind) && Object.hasOwn(PART_TABLES[kind as keyof typeof PART_TABLES].types, key) ? PART_TABLES[kind as keyof typeof PART_TABLES].types[key] : undefined;

const TM_P = (page: number): Cite => ({ book: "TechManual", page });
/** The chassis parts and body types an older edition's book has, as `kind:key` with the printed page that gives each; an edition with no
 * entry has every part. BattleTech Master Rules, Revised Edition: one cockpit and one gyro (pp. 116, 118), standard, Light and XL engines
 * (pp. 117-118), standard and endo steel structure (p. 116), standard, ferro-fibrous and stealth armor (p. 119), single and double heat
 * sinks (p. 118), MASC and triple-strength myomer (pp. 122-123), and the biped and four-legged bodies (pp. 82, 115). Read against the pages. */
export const PARTS_IN_EDITION: Record<string, readonly (readonly [part: string, page: number])[]> = {
  // The BattleTech Compendium (1990): the standard and XL engines (pp. 111, 122), gyro and cockpit (p. 111), standard and endo steel structure
  // (pp. 112, 119), standard and ferro-fibrous armor (p. 119), single and double heat sinks (pp. 112, 119), standard, MASC and triple-strength
  // myomer (pp. 120, 122), and the biped and four-legged bodies (pp. 111, 56) with the one Land-Air 'Mech (p. 105). It has no Light or compact engine,
  // no stealth armor, no bimodal LAM (a later book's body) and no ProtoMech.
  "compendium-1990": [
    ["engine:standard", 111], ["engine:xl", 122], ["engine:xl-clan", 122],
    ["gyro:standard", 111], ["cockpit:standard", 111],
    ["structure:standard", 112], ["structure:endo-steel", 112], ["structure:endo-steel-clan", 112],
    ["armor:standard", 119], ["armor:ferro-fibrous", 119], ["armor:ferro-fibrous-clan", 119],
    ["heatSink:single", 112], ["heatSink:double", 119], ["heatSink:double-clan", 119],
    ["myomer:standard", 111], ["myomer:masc", 120], ["myomer:masc-clan", 120], ["myomer:tsm", 122],
    ["configuration:biped", 111], ["configuration:quad", 56], ["configuration:lam", 105],
  ],
  // The BattleTech Manual (1987): the standard fusion engine, gyro and cockpit (p. 78), standard structure and armor, the single heat sink
  // (p. 79), the standard myomer and the biped body (p. 78), with the one Land-Air 'Mech (p. 78). It has no XL or Light engine, no endo
  // steel, no ferro-fibrous, no double sink, no MASC or TSM and no quad.
  "manual-1987": [
    ["engine:standard", 78], ["gyro:standard", 78], ["cockpit:standard", 78],
    ["structure:standard", 79], ["armor:standard", 79], ["heatSink:single", 79],
    ["myomer:standard", 78], ["configuration:biped", 78], ["configuration:lam", 78],
  ],
  // BattleTech, Second Edition (1985): the standard fusion engine and its gyro (the Engine Table, p. 37, and the control components, p. 38), the
  // cockpit and standard structure (p. 38), the single heat sink (p. 39), standard armor (p. 40) and the biped body (p. 37). It has no XL or Light
  // engine, no endo steel, no ferro-fibrous, no double sink, no MASC or TSM, no quad and no Land-Air 'Mech.
  "second-edition": [
    ["engine:standard", 37], ["gyro:standard", 38], ["cockpit:standard", 38],
    ["structure:standard", 38], ["armor:standard", 40], ["heatSink:single", 39],
    ["myomer:standard", 38], ["configuration:biped", 37],
  ],
  // Battledroids (FASA 1604, 1984): the standard fusion engine (p. 23), the cockpit and gyro, the standard structure, the single heat sink and the
  // armor (p. 24, where the armor's 16 points a ton are given) and the biped body (p. 23). It has no XL or Light engine, no endo steel, no
  // ferro-fibrous, no double sink, no MASC or TSM, no quad and no Land-Air 'Mech.
  "battledroids": [
    ["engine:standard", 23], ["gyro:standard", 24], ["cockpit:standard", 24],
    ["structure:standard", 24], ["armor:standard", 24], ["heatSink:single", 24],
    ["myomer:standard", 24], ["configuration:biped", 23],
  ],
  // BattleTech, Third Edition (1992): the standard engine (its table, p. 44), gyro, cockpit, structure, armor, single heat sink, myomer and
  // the biped body (pp. 42-43). It has no XL or Light engine, no endo steel, no ferro-fibrous, no double sinks and no quad.
  "third-edition": [
    ["engine:standard", 44], ["gyro:standard", 42], ["cockpit:standard", 42],
    ["structure:standard", 42], ["armor:standard", 43], ["heatSink:single", 43],
    ["myomer:standard", 42], ["configuration:biped", 42],
  ],
  // BattleTech Compendium: The Rules of Warfare: standard, XL and Clan XL engines (pp. 103, 122), gyro and cockpit (p. 100), standard and
  // endo steel structure (pp. 100-101), standard and ferro-fibrous armor (pp. 101, 116), single and double heat sinks (pp. 101, 117), MASC and
  // triple-strength myomer (pp. 119, 121), and the biped and four-legged bodies (pp. 99, 87). It has no Light engine, stealth armor or ProtoMech.
  "rules-of-warfare": [
    ["engine:standard", 103], ["engine:xl", 122], ["engine:xl-clan", 122],
    ["gyro:standard", 100], ["cockpit:standard", 100],
    ["structure:standard", 100], ["structure:endo-steel", 101], ["structure:endo-steel-clan", 101],
    ["armor:standard", 101], ["armor:ferro-fibrous", 116], ["armor:ferro-fibrous-clan", 116],
    ["heatSink:single", 101], ["heatSink:double", 117], ["heatSink:double-clan", 117],
    ["myomer:standard", 100], ["myomer:masc", 119], ["myomer:masc-clan", 119], ["myomer:tsm", 121],
    ["configuration:biped", 99], ["configuration:quad", 87],
  ],
  "master-rules-revised": [
    ["engine:standard", 117], ["engine:light", 118], ["engine:xl", 118], ["engine:xl-clan", 118],
    ["gyro:standard", 118],
    ["cockpit:standard", 116],
    ["structure:standard", 116], ["structure:endo-steel", 116], ["structure:endo-steel-clan", 116],
    ["armor:standard", 119], ["armor:ferro-fibrous", 119], ["armor:ferro-fibrous-clan", 119], ["armor:stealth", 119],
    ["heatSink:single", 118], ["heatSink:double", 118], ["heatSink:double-clan", 118],
    ["myomer:standard", 115], ["myomer:masc", 122], ["myomer:masc-clan", 123], ["myomer:tsm", 122],
    ["configuration:biped", 115], ["configuration:quad", 82],
    // A ProtoMech has the one cockpit, armor and jump jet of its construction rules and may not be four-legged (pp. 82, 124-126).
    ["protomech:standard", 124], ["protomech:biped", 124],
  ],
};

/** The chassis parts and options Maximum Tech, Revised (FanPro 35013) lists as Level Three, by `kind:key` with the printed page that gives each (read against the page images and, for pp. 59-63, the extract text,
 * audit A section 3): the compact and XXL engines (pp. 57-58), the torso-mounted cockpit (p. 61), reinforced and composite structure (p. 62), the armors of the Combined Armor Table (p. 75), the compact and
 * laser heat sinks (p. 80), and Mixed technology (p. 57). Items it describes with figures that differ from the table above are overlays and join the list in the same pass. */
export const PARTS_IN_BOOK: Record<string, readonly (readonly [part: string, page: number])[]> = {
  "Maximum Tech, Revised": [
    ["engine:compact", 58], ["engine:xxl", 58], ["engine:xxl-clan", 58],
    ["engine:large", 58], ["engine:large-xl", 58], ["engine:large-xl-clan", 58], ["engine:large-xxl", 58], ["engine:large-xxl-clan", 58],
    ["cockpit:torso-mounted", 61],
    ["structure:reinforced", 62], ["structure:composite", 62],
    ["armor:hardened", 75], ["armor:light-ferro-fibrous", 75], ["armor:heavy-ferro-fibrous", 75],
    ["armor:laser-reflective", 75], ["armor:laser-reflective-clan", 75], ["armor:reactive", 75], ["armor:reactive-clan", 75],
    ["heatSink:compact", 80], ["heatSink:laser", 80],
    ["techBase:mixed", 57],
    ["cockpit:small", 61],
    ["gyro:compact", 62], ["gyro:heavy-duty", 62], ["gyro:xl", 62],
    ["option:patchwork", 75],
    // The construction options of pp. 62-65: the low-tech internal combustion engine, very light 10 and 15 ton 'Mechs, utility 'Mechs, armless 'Mechs, the critical space limits and armored components.
    ["engine:ice-low-tech", 64], ["option:very-light", 64], ["option:utility", 64], ["option:armless", 62], ["option:limits", 63], ["option:armored", 62], ["option:fractional", 57],
    // The vehicle options of pp. 65-66: a second turret, sponson turrets, the VTOL chin turret and dual or co-axial rotors.
    ["option:second-turret", 65], ["option:sponsons", 66], ["option:chin-turret", 66], ["option:rotors", 66],
    // The infantry types and special equipment of pp. 38-42 (Level Three): the LRM platoons on the table of p. 40, the engineers p. 41, each piece of equipment on its entry's page.
    ["platoon:foot-lrm", 40], ["platoon:motorized-lrm", 40], ["platoon:jump-lrm", 40], ["platoon:motorized-engineers", 41],
    ["unit-option:ecm", 38], ["unit-option:camo", 38], ["unit-option:field-gun", 38], ["unit-option:heavy-armor", 39], ["unit-option:narc", 40], ["unit-option:tag", 40], ["unit-option:paratroops", 40], ["unit-option:submersible", 42],
  ],
};

/**
 * Omni Technology, one row for every Omni unit (TechManual p.292 prints 3052 / 2854 as the introduction dates). Construction Options (IO:AE p.45,
 * read against the page image): prototype ~2854 (Clan Coyote, Clan Star Adder), production 2856 (Clan Coyote), common 2864, "IS Intro: 3052"
 * (Draconis Combine); the Inner Sphere prints no earlier prototype. Production is the gate; the Clan prototype year opens it at Experimental level.
 */
export const OMNI_TECHNOLOGY: { availability: Span[]; clanAvailability: Span[]; clanPrototypeYear: number } = {
  availability: [{ from: 3052 }],
  clanAvailability: [{ from: 2856 }],
  clanPrototypeYear: 2854,
};

export const MECH_TYPES: MechTypeRow[] = [
  {
    id: "mech",
    label: "BattleMech",
    description: "The combat 'Mech of the core rules' play, built by the BattleMech construction rules.",
    unit: "mech",
    rulesLevel: "introductory", // the Introductory game is BattleMechs of 3025 technology (Total Warfare p.275); IndustrialMechs begin at Standard
    ready: true,
    cite: TM_P(44),
    availabilityCite: { book: IO_AE, page: 44 },
    checked: "page",
    availability: [{ from: 2470 }],
    prototypeYear: 2460,
    tonnage: { min: 20, max: 100, step: 5, cite: TM_P(46) },
    superheavy: true,
  },
  {
    id: "industrialmech",
    label: "IndustrialMech",
    description: "A civilian work 'Mech with its own construction rules: industrial structure, a simple cockpit, engines that need not be fusion, and armor from commercial to heavy industrial.",
    unit: "industrialmech",
    rulesLevel: "standard",
    ready: true,
    cite: TM_P(64),
    availabilityCite: { book: IO_AE, page: 44 },
    checked: "page",
    availability: [{ from: 2470 }],
    prototypeYear: 2460,
    tonnage: { min: 10, max: 100, step: 5, cite: TM_P(64) },
    superheavy: true,
    industrial: {
      cites: {
        techBase: TM_P(64),
        configuration: TM_P(65),
        structure: TM_P(67),
        engine: TM_P(68),
        jump: TM_P(69),
        cockpit: TM_P(69),
        gyro: TM_P(69),
        myomer: TM_P(70),
        heatSinks: TM_P(71),
        armor: TM_P(72),
        powerAmplifier: TM_P(74),
        fireControl: TM_P(69),
      },
      techBases: ["inner-sphere", "clan", "mixed"],
      // A tripod IndustrialMech is the Tripod 'Mech rules' (IO:AE printed pp.158-159: available to BM and IM, its own 4-ton cockpit).
      configurations: ["biped", "quad", "tripod"],
      parts: {
        structure: ["industrial"],
        engine: ["standard", "ice", "fuel-cell", "fission"],
        gyro: ["standard"],
        cockpit: ["industrial", "industrial-afc", "tripod"],
        heatSink: ["single"],
        myomer: ["standard", "industrial-tsm"],
        armor: ["standard", "industrial", "commercial"],
      },
      armorNames: { standard: "Heavy Industrial" },
      freeHeatSinks: { standard: 10, ice: 0, "fuel-cell": 1, fission: 5 },
      jumpEngines: ["standard", "fission"],
      powerAmplifier: { engines: ["ice", "fuel-cell"], share: 0.1 },
      needsFireControl: [
        "artemis-iv-is",
        "artemis-iv-clan",
        "prototype-artemis-iv-is",
        "beagle-active-probe-is",
        "prototype-beagle-active-probe-is",
        "active-probe-clan",
        "c3-computer-master-is",
        "c3-computer-slave-is",
        "improved-c3-computer-is",
        "c3-boosted-master-is",
        "c3-boosted-slave-is",
        "c3-emergency-master-is",
        "targeting-computer-is",
        "targeting-computer-clan",
      ],
    },
  },
  {
    id: "omnimech",
    label: "OmniMech",
    description: "A 'Mech built on a base chassis that keeps its fixed parts and carries interchangeable pods in several configurations, Prime being the mainstay layout.",
    unit: "mech",
    rulesLevel: "standard",
    ready: true,
    cite: TM_P(19),
    availabilityCite: { book: IO_AE, page: 45 },
    checked: "page",
    availability: OMNI_TECHNOLOGY.availability,
    clanAvailability: OMNI_TECHNOLOGY.clanAvailability,
    clanPrototypeYear: OMNI_TECHNOLOGY.clanPrototypeYear,
    tonnage: { min: 20, max: 100, step: 5, cite: TM_P(46) },
    superheavy: true,
    omni: {
      bodies: ["biped", "quad", "tripod", "quadvee"],
      bodyCite: TM_P(44),
      checked: "page",
      fixed: [
        { part: "Structure", rule: "Type and slots per location are set in the base; the slots may shift within their location.", cite: TM_P(47) },
        { part: "Engine", rule: "Type, rating and size; side-torso engine slots may shift within the torso.", cite: TM_P(48) },
        { part: "Gyro and cockpit", rule: "May not be altered.", cite: TM_P(50) },
        { part: "Actuators", rule: "Shoulder, upper arm, hip, upper and lower leg and foot are fixed; the lower arm and hand are pod items.", cite: TM_P(45) },
        { part: "Armor", rule: "Type, tons, points in every location (front and rear) and its slots; only Modular Armor may be a pod.", cite: TM_P(55) },
        { part: "Myomer", rule: "MASC and Triple-Strength Myomer are base only.", cite: TM_P(53) },
        { part: "Heat sinks", rule: "The base keeps its sinks and their type; engine-held sinks are free of slots.", cite: TM_P(53) },
        { part: "Jump jets", rule: "A jet in the base is permanent; it may shift within its location.", cite: TM_P(51) },
      ],
      pod: [
        { part: "Weapons, ammunition, equipment", rule: "Pod items by default; any may be made fixed in the base.", cite: TM_P(57) },
        { part: "Heat sinks", rule: "Extra sinks of the base's type, every one of them taking slots.", cite: TM_P(54) },
        { part: "Jump jets", rule: "More jets, up to the maximum for the jet type, if the base has fewer.", cite: TM_P(51) },
        { part: "Lower arm and hand", rule: "May be removed to free slots; both must go for a Gauss rifle, autocannon or PPC in the arm.", cite: TM_P(45) },
      ],
    },
  },
];

const industrialRules = MECH_TYPES.find((row) => row.id === "industrialmech")?.industrial as IndustrialRules;
const IO_PRIMITIVE = (page: number): Cite => ({ book: IO, page });
const PRIMITIVE_COMMON = {
  cite: IO_PRIMITIVE(116),
  restrictedCite: IO_PRIMITIVE(115),
  equipmentCite: IO_PRIMITIVE(118),
  ratingFactor: 1.2,
  ratingStep: 5,
  equipmentUntil: 2500,
  retroAfter: 2520,
  clanWeapons: { after: 2850, accessories: ["artemis-iv", "artemis-v", "targeting-computer"] },
  freeHeatSinks: industrialRules.freeHeatSinks,
  jumpFrom: 2464,
  jumpEngines: ["standard", "fission"],
  barredStems: ["improved-jump-jet", "mechanical-jump-booster", "partial-wing", "jump-pack", "masc", "supercharger", "aes-arm", "aes-leg"],
  configurations: ["biped", "quad"],
  techBases: ["inner-sphere" as const],
};
// Primitive BattleMechs and IndustrialMechs: the Construction Options table (IO:AE printed p.44, read against the page image) gives the Primitive BattleMech
// (Biped and Quad) a prototype in 2439 and production from 2443, and the Primitive IndustrialMech a prototype in 2300 and production from 2350; both are
// extinct in 2520 ("Ext: 2520"). The game rules (p.116) say Advanced. Both are 10 to 100 tons in steps of 5 (printed p.116, Choose Weight).
MECH_TYPES.push(
  {
    id: "primitive-mech",
    label: "Primitive BattleMech",
    description: "An Age of War 'Mech: plain structure, a 5-ton cockpit with its own fire control, primitive armor and engines that must be rated a fifth higher for the same speed.",
    unit: "mech",
    rulesLevel: "advanced",
    ready: true,
    cite: IO_PRIMITIVE(116),
    availabilityCite: IO_PRIMITIVE(44),
    checked: "page",
    availability: [{ from: 2443, to: 2520 }, { from: 2521 }], // from 2521 as RetroTech (p.116)
    prototypeYear: 2439,
    tonnage: { min: 10, max: 100, step: 5, cite: IO_PRIMITIVE(116) },
    primitive: { ...PRIMITIVE_COMMON, parts: { structure: ["standard"], engine: ["standard", "ice", "fuel-cell", "fission"], gyro: ["standard"], cockpit: ["primitive"], heatSink: ["single"], myomer: ["standard"], armor: ["primitive"] } },
  },
  {
    id: "primitive-industrialmech",
    label: "Primitive IndustrialMech",
    description: "An Age of War work 'Mech: industrial structure, a 5-ton cockpit with no fire control, commercial armor and engines that must be rated a fifth higher.",
    unit: "industrialmech",
    rulesLevel: "advanced",
    ready: true,
    cite: IO_PRIMITIVE(116),
    availabilityCite: IO_PRIMITIVE(44),
    checked: "page",
    availability: [{ from: 2350, to: 2520 }, { from: 2521 }], // from 2521 as RetroTech (p.116)
    prototypeYear: 2300,
    tonnage: { min: 10, max: 100, step: 5, cite: IO_PRIMITIVE(116) },
    primitive: { ...PRIMITIVE_COMMON, parts: { structure: ["industrial"], engine: ["standard", "ice", "fuel-cell", "fission"], gyro: ["standard"], cockpit: ["primitive-industrial"], heatSink: ["single"], myomer: ["standard"], armor: ["commercial"] } },
    industrial: {
      ...industrialRules,
      techBases: ["inner-sphere"],
      configurations: ["biped", "quad"],
      parts: { structure: ["industrial"], engine: ["standard", "ice", "fuel-cell", "fission"], gyro: ["standard"], cockpit: ["primitive-industrial"], heatSink: ["single"], myomer: ["standard"], armor: ["commercial"] },
    },
  },
);
