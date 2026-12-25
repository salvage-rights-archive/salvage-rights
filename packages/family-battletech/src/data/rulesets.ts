// What each game of the BattleTech family offers a 'Mech built under it: its eras, rules levels, tech bases and 'Mech types, whether
// item dates limit it, whether cost is shown. A record's edition decides its game (Edition.game in data/editions.ts), and every
// shared rule reads the game through `rulesetOf(record.editionId)`; an edition the tool does not know reads as Classic, so a
// caller that passes no edition gets Classic's answer. No equipment lives here: which catalog rows, chassis parts and body types
// a game offers is the `games` field on those rows (absent means Classic only), and the few Gothic values that differ from a
// catalog row are the sparse overlay in data/equipment/gothic.ts (gothic-design s.2, s.2.1). Plain data and small lookups.
import { MECH_TYPES, PARTS_IN_BOOK, PARTS_IN_EDITION, RULES_LEVELS, SHEET, partFacts } from "./chassis";
import type { RulesLevel } from "./chassis";
import { CURRENT_EDITION_PRINTS, apocryphalWalk, kindOf } from "./apocryphal";
import type { Apocryphal, WalkStep } from "./apocryphal";
import { ALL_EDITIONS, BOOKS, DEFAULT_EDITION, EDITIONS, ERAS, LEGACY_EDITIONS, SUB_ERAS, registerPlayPageMapper } from "./editions";
import type { Edition, EraRow } from "./editions";
import { COMPENDIUM_1990 as COMPENDIUM_1990_DIFF } from "./compendium-1990";
import { MANUAL_1987 as MANUAL_1987_DIFF } from "./manual-1987";
import { BATTLEDROIDS as BATTLEDROIDS_DIFF } from "./battledroids";
import { SECOND_EDITION as SECOND_EDITION_DIFF } from "./second-edition";
import { FOURTH_EDITION as FOURTH_EDITION_DIFF } from "./fourth-edition";
import { MASTER_RULES_1998 as MASTER_RULES_1998_DIFF } from "./master-rules-1998";
import { RULES_OF_WARFARE as RULES_OF_WARFARE_DIFF } from "./rules-of-warfare";
import { THIRD_EDITION as THIRD_EDITION_DIFF } from "./third-edition";
import { MASTER_RULES_REVISED_LIST, MASTER_RULES_REVISED_ONLY_ROWS, MASTER_RULES_REVISED_VEHICLE_LIST } from "./equipment/master-rules";
import { MAXIMUM_TECH_REVISED_LIST, MAXIMUM_TECH_REVISED_ON_CATALOG_WEIGHTS, MAXIMUM_TECH_REVISED_ROWS } from "./equipment/maximum-tech";
import { MASTER_RULES_REVISED_RULES } from "./master-rules";
import type { EditionLevelThree, EditionRules } from "./master-rules";
import { unitListing } from "./master-rules-units";
import type { EditionUnits } from "./master-rules-units";
import { deriveRuleset } from "./edition-diff";
import type { PageMap } from "./edition-diff";

/** Which list of which book offers a row or part, at what rules level, on which printed page. */
export interface ListedBy {
  level: RulesLevel;
  book: string;
  page: number;
  /** The book is named only because the catalog row the weight comes from is cited to it, and the edition builds from no rule of it (Maximum Tech prints no weight for the jump pack). */
  weightFrom?: true;
}

/** Builds a list: every key at the book's level and page. A key already listed keeps its first (lower) listing. */
export function listing(book: string, level: RulesLevel, rows: readonly (readonly [key: string, page: number])[], into: Map<string, ListedBy> = new Map()): Map<string, ListedBy> {
  for (const [key, page] of rows) if (!into.has(key)) into.set(key, { level, book, page });
  return into;
}

export type GameId = "classic" | "gothic";
export type TechBaseChoice = "inner-sphere" | "clan" | "mixed";

export interface Ruleset {
  game: GameId;
  /** The one edition these answers are for, where an edition of a game has its own (the older Classic editions). Absent: the game's. */
  edition?: string;
  /** The edition this one is declared against (data/edition-diff.ts `deriveRuleset`): its rows, overlays, `onlyEditions` names and page map are read through this one. Absent: no base. */
  base?: string;
  /** The page map this edition was derived with, kept so a base page can be chained down the lineage (`bookPage`). */
  pageMap?: PageMap;
  /** The game's name as screens and findings show it. */
  name: string;
  /** Era table for selectors, `setEra`, `setYear`, `eraOfYear`. */
  eras: EraRow[];
  /** Eras that overlap `eras` (Classic's Clan sub-eras): a year in two of them asks the player to pick one. */
  subEras?: EraRow[];
  /** Default year for a new record. Classic: none. */
  defaultYear?: number;
  /** Levels offered, in ladder order (ids from RULES_LEVELS); a level not listed is hidden in this game's selectors. */
  levels: RulesLevel[];
  /** Labels that differ from RULES_LEVELS in this game. */
  levelLabels?: Partial<Record<RulesLevel, string>>;
  /** The edition's own words for a level, with the page that gives them, where the game's description does not fit its books. */
  levelText?: Partial<Record<RulesLevel, { description: string; cite: { book: string; page: number } }>>;
  techBases: TechBaseChoice[];
  /** Whether item dates limit what is offered. Without dates every offered item is in production. */
  dated: boolean;
  /** Whether C-bill cost is shown. */
  cost: boolean;
  /** An edition that offers only what its books list: each catalog id it lists, with the level, book and printed page of the list that gives it. Absent: no list, every row of the game is offered. */
  equipment?: ReadonlyMap<string, ListedBy>;
  /** The same for chassis parts, body types and construction options, as `kind:key` (data/chassis.ts PARTS_IN_EDITION). Absent: every part. */
  parts?: ReadonlyMap<string, ListedBy>;
  /** The page that lists the game's equipment, cited once for membership. */
  listCite?: { book: string; page: number };
  /** From this level up the game's lists are lifted: every catalog row, part and body type, every tech base and 'Mech type, each still
   * tested for its level. Absent: the lists always hold. */
  openAt?: RulesLevel;
  /** Where an older edition builds differently from TechManual, and how (data/master-rules.ts). Absent: the existing rules, unchanged. */
  rules?: EditionRules;
  /** What an older edition lists and this one lacks (data/apocryphal.ts `apocryphalWalk`), each at Licensed non-canon with the older book and page. Absent: none. Nothing offers these yet. */
  apocrypha?: ReadonlyMap<string, Apocryphal>;
  /** What this edition's book leaves out of the BV1 tables' note A (`data/bv1.ts` `bv1Book`). Absent: Revised's own note, carried whole. */
  bv1?: { tagMinus?: readonly string[] };
}

/** What a row with no `games` field belongs to. */
export const DEFAULT_GAMES: readonly GameId[] = ["classic"];

export const CLASSIC: Ruleset = {
  game: "classic",
  name: "Classic BattleTech",
  eras: ERAS,
  subEras: SUB_ERAS,
  levels: RULES_LEVELS.map((row) => row.id),
  techBases: ["inner-sphere", "clan", "mixed"],
  dated: true,
  cost: true,
};

const PRIMER = "BattleTech: Gothic Primer";
/** Gothic's eras (Primer spreads, printed pages; read against the page images). The Endless War runs to the present, which the
 * Primer (p. 2) and the rulebook's readout (p. 106) put in 3015. */
export const GOTHIC_ERAS: EraRow[] = [
  { id: "gothic-age-of-war", name: "Age of War", startYear: 2100, endYear: 2569, cite: { book: PRIMER, page: 2 }, checked: "page" },
  { id: "gothic-star-league", name: "Star League", startYear: 2570, endYear: 2780, cite: { book: PRIMER, page: 3 }, checked: "page" },
  { id: "gothic-endless-war", name: "Endless War", startYear: 2781, cite: { book: PRIMER, page: 5 }, checked: "page" },
];

/**
 * BattleTech: Gothic (gothic-design s.4). Its sheets print Introductory, Standard and "Unofficial", which is our Licensed non-canon
 * level inside Gothic (owner ruling 2026-11-25); Fan-made and Unlimited are ours. Advanced and Experimental are hidden: nothing in
 * Gothic has them. Inner Sphere BattleMechs only (every sheet is Inner Sphere; the box has no other unit type but Abominations).
 * The book prints no equipment dates and no prices. Unlimited lifts the lists (owner answer 4).
 */
export const GOTHIC: Ruleset = {
  game: "gothic",
  name: "BattleTech: Gothic",
  eras: GOTHIC_ERAS,
  defaultYear: 3015,
  levels: ["introductory", "standard", "licensed-noncanon", "fan-made", "unlimited"],
  levelLabels: { "licensed-noncanon": "Unofficial" },
  techBases: ["inner-sphere"],
  dated: false,
  cost: false,
  listCite: { book: "BattleTech: Gothic", page: 93 },
  openAt: "unlimited",
};

/**
 * BattleTech Master Rules, Revised Edition (FanPro 35000), an older Classic edition. A unit is Inner Sphere or Clan: the construction
 * rules build factory models and leave mixing the two to the customizing rules (printed p. 115). No table in the book prints an
 * introduction date, so nothing is dated: what the book lists is on offer. It has its own prices (pp. 149-151).
 */
const MAXIMUM_TECH = "Maximum Tech, Revised";
/** Everything the Master Rules book lists, at its Level Two (printed p. 6: none of its rules is Level Three). */
const REVISED_EQUIPMENT = listing(MASTER_RULES_REVISED_RULES.book, "standard", [...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST]);
const REVISED_PARTS = listing(MASTER_RULES_REVISED_RULES.book, "standard", [...(PARTS_IN_EDITION["master-rules-revised"] ?? []), ...(MASTER_RULES_REVISED_RULES.units === undefined ? [] : unitListing(MASTER_RULES_REVISED_RULES.units))]);
// Maximum Tech's Level Three lists join them (a key the Master Rules book lists keeps that lower listing). The items it lists but prints no weight for are cited to the book their catalog row comes from.
listing(MAXIMUM_TECH, "experimental", MAXIMUM_TECH_REVISED_LIST, REVISED_EQUIPMENT);
for (const { id, book, page } of MAXIMUM_TECH_REVISED_ON_CATALOG_WEIGHTS) if (!REVISED_EQUIPMENT.has(id)) REVISED_EQUIPMENT.set(id, { level: "experimental", book, page, weightFrom: true });
listing(MAXIMUM_TECH, "experimental", PARTS_IN_BOOK[MAXIMUM_TECH] ?? [], REVISED_PARTS);

export const MASTER_RULES_REVISED: Ruleset = {
  ...CLASSIC,
  edition: "master-rules-revised",
  levels: ["standard", "experimental", "licensed-noncanon", "fan-made", "unlimited"],
  // The books call the levels by number: the Master Rules book is Level Two, and Maximum Tech's optional rules and equipment are Level Three (Master Rules p. 6, Maximum Tech p. 6).
  levelLabels: { standard: "Level Two", experimental: "Level Three" },
  levelText: {
    standard: { description: "What a tournament plays.", cite: { book: MASTER_RULES_REVISED_RULES.book, page: 6 } },
    experimental: { description: "Adds the optional rules and equipment, for play beyond the tournament game.", cite: { book: MAXIMUM_TECH, page: 6 } },
  },
  openAt: "unlimited",
  eras: [], // the book names no eras, so a unit has no era and no year, and screens do not ask for either
  subEras: undefined,
  techBases: ["inner-sphere", "clan"],
  dated: false,
  equipment: REVISED_EQUIPMENT,
  parts: REVISED_PARTS,
  rules: MASTER_RULES_REVISED_RULES,
};

/** BattleTech Master Rules (1998): Master Rules, Revised with the differences of data/master-rules-1998.ts. The edition is not
 * offered while none of its unit types is ready (Task 10 builds the 'Mech and the OmniMech). */
export const MASTER_RULES_1998: Ruleset = deriveRuleset(MASTER_RULES_REVISED, MASTER_RULES_1998_DIFF);
export const FOURTH_EDITION: Ruleset = deriveRuleset(MASTER_RULES_1998, FOURTH_EDITION_DIFF);
export const RULES_OF_WARFARE: Ruleset = deriveRuleset(MASTER_RULES_1998, RULES_OF_WARFARE_DIFF);
/** BattleTech, Third Edition (1992): the Rules of Warfare's next older neighbour, declared as its differences (plan third-edition). */
export const THIRD_EDITION: Ruleset = deriveRuleset(RULES_OF_WARFARE, THIRD_EDITION_DIFF);
/** The BattleTech Compendium (FASA 1640, 1990): the Third Edition's next older neighbour (plan compendium-1990). */
export const COMPENDIUM_1990: Ruleset = deriveRuleset(THIRD_EDITION, COMPENDIUM_1990_DIFF);
/** The BattleTech Manual (FASA 1626, 1987): the Compendium's next older neighbour (plan manual-1987). */
export const MANUAL_1987: Ruleset = deriveRuleset(COMPENDIUM_1990, MANUAL_1987_DIFF);
/** BattleTech, Second Edition (FASA 1604, 1985): the Manual's next older neighbour, with CityTech (FASA 1608, 1986) as its second book (plan
 * second-edition). */
export const SECOND_EDITION: Ruleset = deriveRuleset(MANUAL_1987, SECOND_EDITION_DIFF);
/** Battledroids (FASA 1604, 1984): the Second Edition's next older neighbour, one book for play and construction (plan battledroids). */
export const BATTLEDROIDS: Ruleset = deriveRuleset(SECOND_EDITION, BATTLEDROIDS_DIFF);

export const RULESETS: Record<GameId, Ruleset> = { classic: CLASSIC, gothic: GOTHIC };
/** The editions that answer for themselves, not as their game does. */
const EDITION_RULESETS: Record<string, Ruleset> = {
  "master-rules-revised": MASTER_RULES_REVISED,
  "master-rules-1998": MASTER_RULES_1998,
  "fourth-edition": FOURTH_EDITION,
  "rules-of-warfare": RULES_OF_WARFARE,
  "third-edition": THIRD_EDITION,
  "compendium-1990": COMPENDIUM_1990,
  "manual-1987": MANUAL_1987,
  "second-edition": SECOND_EDITION,
  battledroids: BATTLEDROIDS,
};

/** The edition and each base it is declared against, newest first: `[id]` for an edition with no base, `[]` for none. */
export function lineage(editionId: string | undefined): string[] {
  const out: string[] = [];
  for (let id = editionId; id !== undefined && !out.includes(id); id = rulesetOf(id).base) out.push(id);
  return out;
}

/** Whether a list of editions a thing is limited to (`onlyEditions`) allows this edition: no list allows every edition, else the edition or one it is declared against must be named. */
export const onlyEditionsAllow = (only: readonly string[] | undefined, editionId: string | undefined): boolean =>
  only === undefined || lineage(editionId).some((id) => only.includes(id));

/** The page a page of the oldest edition of the lineage is printed on in the book of `editionId`: each edition's page map applied from the root down, with the optional data key's `byKey` entry at a step that has one. undefined where a step has no entry or the book lacks the page. */
export function bookPage(editionId: string | undefined, rootPage: number, key?: string): number | undefined {
  let page: number | undefined = rootPage;
  for (const id of lineage(editionId).reverse()) {
    const map = rulesetOf(id).pageMap;
    if (map === undefined) continue;
    const own = key === undefined ? undefined : map.byKey?.[key];
    const next: number | "absent" | undefined = page === undefined ? undefined : own ?? map.map[page];
    page = typeof next === "number" ? next : undefined;
  }
  return page;
}
// The play citations live in data/editions.ts beside PLAY_RULES; they read pages through this one mapper.
registerPlayPageMapper((editionId, page, key) => bookPage(editionId, page, key));

/** Adds an edition and its ruleset for a test; returns the undo, which may be called again harmlessly. */
export function registerEditionForTest(edition: Edition, ruleset: Ruleset): () => void {
  ALL_EDITIONS.push(edition);
  EDITION_RULESETS[edition.id] = ruleset;
  return () => {
    const at = ALL_EDITIONS.indexOf(edition);
    if (at >= 0) ALL_EDITIONS.splice(at, 1);
    if (EDITION_RULESETS[edition.id] === ruleset) delete EDITION_RULESETS[edition.id];
  };
}

/** The ruleset of the game an edition belongs to; an edition id the tool does not know, or none, is Classic. */
export function rulesetOf(editionId: string | undefined): Ruleset {
  if (editionId !== undefined && Object.hasOwn(EDITION_RULESETS, editionId)) return EDITION_RULESETS[editionId] ?? CLASSIC;
  const game = ALL_EDITIONS.find((edition) => edition.id === editionId)?.game ?? "classic";
  return RULESETS[game];
}

/** Where Gothic's pages live: the game's own routes, served now that Gothic is ready. */
export const GOTHIC_BASE = "/battletech/gothic";

/** The pages' base address of a game. */
export const baseOf = (game: GameId): string => (game === "gothic" ? GOTHIC_BASE : "/battletech/classic");

/** Where a record's pages live: Classic's or Gothic's. */
export const gameBase = (record: { editionId: string }): string => baseOf(rulesetOf(record.editionId).game);

/** The game a page address belongs to: for pages that cannot read a record (a missing one) and still must link to the right home. */
export const gameOfPath = (pathname: string): GameId => (/\/battletech\/gothic(-preview)?\//.test(pathname) ? "gothic" : "classic");

const rank = (level: RulesLevel) => RULES_LEVELS.findIndex((row) => row.id === level);

/** Whether the game's lists are lifted for a unit at `level` (from `openAt` up). Never in Classic, which has no lists to lift. */
export const listsOpen = (ruleset: Ruleset, level: RulesLevel | undefined): boolean =>
  ruleset.openAt !== undefined && level !== undefined && rank(level) >= rank(ruleset.openAt);

/** Whether a row of level `rowLevel` is lifted for a unit at `level`: a Fan-made row goes to every edition whose ladder has that level, from that level up, whatever game or list it came with (owner ruling 13,
 * 2026-12-03: Fan-made and above go to every edition, at their own figures). Unlimited lifts every list as before. */
export const fanMadeOpen = (rowLevel: RulesLevel | undefined, ruleset: Ruleset, level: RulesLevel | undefined): boolean =>
  rowLevel === "fan-made" && level !== undefined && ruleset.levels.includes("fan-made") && rank(readLevel(level, ruleset)) >= rank("fan-made");

/** Items the Custom levels (Fan-made and up) lend to a unit of any Classic edition, though its book does not list them (owner, 2026-12-23): the claw. */
const CUSTOM_ITEMS: ReadonlySet<string> = new Set(["claws-is", "claws-clan"]);
/** Whether the unit is at a Custom level, where our own allowances hold. */
export const customLevel = (ruleset: Ruleset, level: RulesLevel | undefined): boolean => ruleset.game === "classic" && fanMadeOpen("fan-made", ruleset, level);
export const customLends = (id: string, ruleset: Ruleset, level: RulesLevel | undefined): boolean => CUSTOM_ITEMS.has(id) && customLevel(ruleset, level);

/** Whether a row tagged with `games` (absent: Classic only) is on the game's list. */
export const listed = (games: readonly GameId[] | undefined, ruleset: Ruleset): boolean => (games ?? DEFAULT_GAMES).includes(ruleset.game);

/** Whether the ruleset's edition lists the catalog row: always, unless the edition keeps a list of its own. */
export const rowListed = (id: string, ruleset: Ruleset): boolean => ruleset.equipment === undefined || ruleset.equipment.has(id);

/** The printed page of the edition's book whose list offers the row, or undefined where the edition has no list or does not list the row. */
export const listedPage = (id: string, ruleset: Ruleset): number | undefined => ruleset.equipment?.get(id)?.page;

/** The list that offers an equipment row (by catalog id) or a part (`kind:key`) to the ruleset's edition: its level, book and printed page. Undefined where the edition keeps no list or does not list it. */
export const listedLevel = (kind: "equipment" | "part", key: string, ruleset: Ruleset): ListedBy | undefined => {
  const list = kind === "equipment" ? ruleset.equipment : ruleset.parts;
  // An edition that keeps lists reaches what an older edition lists and it lacks at Licensed non-canon, with the older book and page.
  return list?.get(key) ?? ruleset.apocrypha?.get(key)?.listed;
};

/** Whether a record of the edition may have the catalog row at all: the edition lists it, and a row only some editions print (`onlyEditions`) names this one.
 * Every place that offers or accepts catalog rows asks this, not `rowListed` alone. */
export const rowOffered = (row: { id: string; onlyEditions?: readonly string[]; rulesLevel?: RulesLevel }, editionId: string | undefined, level?: RulesLevel): boolean => {
  const ruleset = rulesetOf(editionId);
  // What an older edition listed and this one dropped is offered at Licensed non-canon (plan 1998, task 5), cited to the older book: the row's own `onlyEditions` names that older edition, so the apocryphal offer stands before it.
  if (apocryphalAt(row.id, editionId, level) !== undefined) return true;
  return (rowListed(row.id, ruleset) || customLends(row.id, ruleset, level) || listsOpen(ruleset, level) || fanMadeOpen(row.rulesLevel, ruleset, level)) && onlyEditionsAllow(row.onlyEditions, editionId);
};

/** Whether a Clan 'Mech takes Star League Inner Sphere technology as its own: yes, unless the edition's book keeps each base to its own equipment (Master Rules, Revised p. 115). */
export const lendsStarLeague = (ruleset: Ruleset): boolean => ruleset.rules?.starLeagueLending !== false;

/** Whether a record's rules level asks anything of what the game lists: not where the edition's book marks no levels. */
export const asksLevels = (ruleset: Ruleset): boolean => ruleset.rules?.levels !== false;

/** Whether a unit copied from one edition to another takes the lowest level of the target that accepts what it carries, not the level it had: the source marked no levels, or either edition
 * gives its levels by list (its levels are not the other edition's, and a level above the target's ladder means nothing there). */
export const levelReread = (source: Ruleset, target: Ruleset): boolean =>
  asksLevels(target) && (!asksLevels(source) || source.rules?.levels === "by-list" || target.rules?.levels === "by-list");

/** The level a record at `level` is read at under the ruleset: the ladder's first where it is below it (a record saved before the edition gave levels, or one that came from a ladder with lower levels). */
export const readLevel = (level: RulesLevel, ruleset: Ruleset): RulesLevel => {
  const first = ruleset.levels[0];
  return first !== undefined && rank(level) < rank(first) ? first : level;
};

/** The level of the ladder a stored level stands for, for an edition that gives its levels by list: the level itself where the ladder has it, else the next one up (a level the edition
 * has no name for needs more than the one below it), else the top. Any other ruleset reads a level as it is. */
export const onLadder = (level: RulesLevel, ruleset: Ruleset): RulesLevel =>
  ruleset.rules?.levels !== "by-list" || ruleset.levels.includes(level) ? level : (ruleset.levels.find((candidate) => rank(candidate) >= rank(level)) ?? ruleset.levels[ruleset.levels.length - 1] ?? level);

/** Whether the equipment picker offers "Show everything", which lifts the tech base and the item dates (never the edition's list, the unit type or the level). Not where there is
 * nothing for it to lift: Gothic has neither, and an edition with a list of its own, no levels and no dates (Master Rules, Revised) keeps each base to its own equipment, so lifting
 * the tech base would only show items its check then refuses. */
export const showEverythingOffered = (ruleset: Ruleset): boolean => ruleset.game !== "gothic" && !(ruleset.equipment !== undefined && !ruleset.dated);

/** Whether the ruleset names any eras, so that a unit has a year and an era to pick: Classic and Gothic do, the older Classic editions do not. */
export const namesEras = (ruleset: Ruleset): boolean => ruleset.eras.length > 0;

/** The fixed infantry and battle armor entries an edition offers instead of construction, or undefined where those families are built. */
export const listedUnits = (ruleset: Ruleset): EditionUnits | undefined => ruleset.rules?.units;

/** Whether an edition builds a unit type (a 'Mech type, or a family such as vehicle, protomech, aero or infantry): the one answer for every reader (the new-unit form, the unit-type check, the type
 * choices, a type's level and the copy to another edition). An edition that keeps a list of its own (`Edition.ownUnitTypes`) builds what that list marks ready; any other edition builds every
 * family the tool has, and so does an edition the tool does not know (it reads as Classic). */
export function buildsUnitType(editionId: string | undefined, unitType: string): boolean {
  const edition = ALL_EDITIONS.find((e) => e.id === editionId) ?? ALL_EDITIONS.find((e) => e.id === DEFAULT_EDITION);
  return edition?.ownUnitTypes !== true || edition.unitTypes.some((u) => u.id === unitType && u.ready);
}

/** Whether the new-unit form offers a unit type (the 'Mech types and the other families: vehicle, support-vehicle, aero, protomech, battlearmor, infantry) under an edition: the one answer, `buildsUnitType`. */
export const familyOffered = (editionId: string | undefined, unitType: string): boolean => buildsUnitType(editionId, unitType);

/** Whether the ruleset's edition has the chassis part, body type or construction option: always, unless the edition keeps a list of its own. */
export const partListed = (kind: string, key: string, ruleset: Ruleset): boolean => ruleset.parts === undefined || ruleset.parts.has(`${kind}:${key}`);

/** The books whose rules the lists of an edition build from (the Master Rules book and Maximum Tech): a finding cited to one of them is cited to a book the edition plays. A book named only for the weight of a row it takes from the catalog (`weightFrom`) is not one. */
export const listedBooks = (ruleset: Ruleset): ReadonlySet<string> =>
  new Set([...(ruleset.equipment?.values() ?? []), ...(ruleset.parts?.values() ?? [])].filter((by) => by.weightFrom !== true).map((by) => by.book));

/** The Level Three rules a record builds by (plan 1998, task 8): its edition's own at that level and above; for an edition with none, the part of the older book's rules the walk's `option:` and `engine:` keys reach at `level`, the older book's cite on each. Only the three dropped keys are held: the armless 'Mech, the additional crew and the low-tech internal combustion engine. */
function synthesizedLevelThree(ruleset: Ruleset): EditionLevelThree | undefined {
  const apo = ruleset.apocrypha;
  if (apo === undefined) return undefined;
  const dropped = [...apo.keys()].filter((key) => key === "option:armless" || key === "engine:ice-low-tech" || key.startsWith("additional-crew"));
  if (dropped.length === 0) return undefined;
  const sourceKey = dropped.find((key) => key === "option:armless") ?? dropped.find((key) => key === "engine:ice-low-tech") ?? dropped[0];
  const source = sourceKey === undefined ? undefined : apo.get(sourceKey);
  const three = source === undefined ? undefined : rulesetOf(source.from).rules?.levelThree;
  if (three === undefined) return undefined;
  const listed = (key: string) => apo.get(key)?.listed;
  const armless = listed("option:armless");
  const ice = listed("engine:ice-low-tech");
  return {
    ...three,
    level: "licensed-noncanon",
    book: armless?.book ?? ice?.book ?? three.book,
    options: {
      ...three.options,
      veryLight: { ...three.options.veryLight, tons: [] },
      armless: { page: armless?.page ?? three.options.armless.page },
      ice: { ...three.options.ice, page: ice?.page ?? three.options.ice.page },
    },
    apocryphal: dropped,
  };
}

/** The Level Three rules an edition has at any level: its own, or the older book's three dropped keys (see `levelThreeFor`). For the level items, which must name an option's level even when the record is below it. */
export const levelThreeRules = (ruleset: Ruleset): EditionLevelThree | undefined => ruleset.rules?.levelThree ?? synthesizedLevelThree(ruleset);

/** The Level Three rules a record of `level` builds by: `levelThreeRules` only where its level reaches the book's list, so a record below Licensed non-canon gets none and the level check names what it asks for. */
export function levelThreeFor(ruleset: Ruleset, level: RulesLevel | undefined): EditionLevelThree | undefined {
  if (level === undefined) return undefined;
  const rules = levelThreeRules(ruleset);
  return rules !== undefined && rank(readLevel(level, ruleset)) >= rank(rules.level) ? rules : undefined;
}

/** Whether a unit at `level` is built under Maximum Tech's rules as well as the Master Rules book's: the edition has the book (`EditionRules.levelThree`), or an older book's keys the walk reaches at that level. */
export const atLevelThree = (ruleset: Ruleset, level: RulesLevel | undefined): boolean => levelThreeFor(ruleset, level) !== undefined;

/** Whether a unit at `level` reaches the level of the list that offers an equipment row (`equipment`) or a part (`kind:key`), for an edition that gives levels by list, and in any edition for an item its list names at Licensed non-canon (White Wolf Magazine's); always otherwise, or where no level is asked. */
export const reachesListed = (kind: "equipment" | "part", key: string, ruleset: Ruleset, level: RulesLevel | undefined): boolean => {
  const listed = listedLevel(kind, key, ruleset);
  const by = ruleset.rules?.levels === "by-list" || listed?.level === "licensed-noncanon" ? listed : undefined;
  return by === undefined || level === undefined || rank(readLevel(level, ruleset)) >= rank(by.level);
};

/** Whether a unit at `level` may have the tech base: the ruleset names it, or its lists are lifted at the level, or a book it lists names it (Maximum Tech's Mixed technology) at a level the unit reaches. With no level: whether
 * any level below the one the lists lift at offers it. */
export function techBaseOffered(ruleset: Ruleset, techBase: string, level?: RulesLevel): boolean {
  if (ruleset.techBases.some((base) => base === techBase)) return true;
  if (level !== undefined && listsOpen(ruleset, level)) return true;
  const by = listedLevel("part", `techBase:${techBase}`, ruleset);
  return by !== undefined && (level === undefined || rank(level) >= rank(by.level));
}

/** The part twin of `rowOffered`: the edition lists the part (or its lists are lifted at `level`), and a part only some editions print (`onlyEditions`) names this one. */
export const partOffered = (kind: string, key: string, editionId: string | undefined, level?: RulesLevel): boolean => {
  const ruleset = rulesetOf(editionId);
  const only = partFacts(kind, key)?.onlyEditions;
  // The part twin of the apocryphal offer: an older book's option, body or engine, at Licensed non-canon.
  if (apocryphalAt(`${kind}:${key}`, editionId, level) !== undefined) return true;
  // A Fan-made part or body (the hexapod) goes to every edition at the Fan-made level (owner ruling 13, 2026-12-03).
  const rowLevel = kind === "configuration" ? (Object.hasOwn(SHEET.configurations, key) ? (SHEET.configurations as Record<string, { rulesLevel: RulesLevel }>)[key]?.rulesLevel : undefined) : partFacts(kind, key)?.rulesLevel;
  return (partListed(kind, key, ruleset) || listsOpen(ruleset, level) || fanMadeOpen(rowLevel, ruleset, level)) && onlyEditionsAllow(only, editionId);
};

/** Whether a row may be offered in the game to a unit at `level`: it is on the game's list, or the lists are open at that level. */
export const inGame = (games: readonly GameId[] | undefined, ruleset: Ruleset, level: RulesLevel | undefined, rowLevel?: RulesLevel): boolean => listed(games, ruleset) || listsOpen(ruleset, level) || fanMadeOpen(rowLevel, ruleset, level);

// What each edition lacks that an older one had (plan 1998, task 4): the walk of data/apocryphal.ts over the current editions and each older edition, newest first. Gothic is another game and is not in it.
const NO_APOCRYPHA: ReadonlyMap<string, Apocryphal> = new Map();
/** What an edition lacks that an older edition lists, or nothing. */
export const apocryphalIn = (editionId: string | undefined): ReadonlyMap<string, Apocryphal> => rulesetOf(editionId).apocrypha ?? NO_APOCRYPHA;
/** The apocryphal entry for a key, where a unit at `level` reaches it (Licensed non-canon or above). */
export const apocryphalAt = (key: string, editionId: string | undefined, level: RulesLevel | undefined): Apocryphal | undefined =>
  level !== undefined && rank(level) >= rank("licensed-noncanon") ? apocryphalIn(editionId).get(key) : undefined;

/** A BattleMech's weights in the edition, as `weight:N`: the range the book prints (`EditionRules.tonnage`, else the BattleMech range of MECH_TYPES) at the first level of the ladder, on the construction page, and Level Three's
 * very light tonnages where the edition lists them (Maximum Tech p. 64) at its level. */
export function mechWeights(ruleset: Ruleset): ReadonlyMap<string, ListedBy> {
  const out = new Map<string, ListedBy>();
  const rules = ruleset.rules;
  if (rules === undefined) return out;
  const mech = MECH_TYPES.find((row) => row.id === "mech")?.tonnage;
  const range = rules.tonnage ?? (mech === undefined ? undefined : { min: mech.min, max: mech.max, step: mech.step, page: rules.constructionPage });
  const level = ruleset.levels[0] ?? "standard";
  if (range !== undefined) for (let tons = range.min; tons <= range.max; tons += range.step) out.set(`weight:${String(tons)}`, { level, book: rules.book, page: range.page });
  const three = rules.levelThree;
  if (three !== undefined) for (const tons of three.options.veryLight.tons) out.set(`weight:${String(tons)}`, { level: three.level, book: three.book, page: three.options.veryLight.page });
  return out;
}

/** The ids of the catalog rows only some editions print: the rounds of the Master Rules book and Maximum Tech rows that name an edition. Read from the data, not the lazy catalog. */
const EDITION_ONLY_IDS: ReadonlySet<string> = new Set(
  [...MASTER_RULES_REVISED_ONLY_ROWS, ...MAXIMUM_TECH_REVISED_ROWS].flatMap((group) => group.items.filter((item) => (item.onlyEditions ?? group.defaults.onlyEditions) !== undefined).map((item) => item.id)),
);

/** Whether the current books print a key an older edition lists: a catalog row or part not limited to an older edition, a weight of 20 to 100 tons in fives, a unit type, and any key `CURRENT_EDITION_PRINTS` names. */
const currentBooksPrint = (key: string): boolean => {
  if (CURRENT_EDITION_PRINTS.has(key)) return true;
  switch (kindOf(key)) {
    case "equipment":
      return !EDITION_ONLY_IDS.has(key);
    case "weight": {
      const tons = Number(key.slice("weight:".length));
      return tons >= 20 && tons <= 100 && tons % 5 === 0;
    }
    case "unitType":
      // The families the current editions' tool builds. A key naming any other family is one the current books dropped, so the walk offers it
      // at Licensed non-canon with the older book's page (owner ruling 12): the Rules of Warfare's one-page fighter is one such.
      return CURRENT_FAMILIES.includes(key.slice("unitType:".length));
    case "part": {
      const [kind = "", name = ""] = key.split(":");
      if (kind === "configuration" || kind === "protomech" || kind === "techBase") return true;
      const facts = partFacts(kind, name);
      return facts !== undefined && facts.onlyEditions === undefined;
    }
    default:
      return false; // options, suits and platoons: only what CURRENT_EDITION_PRINTS names
  }
};

/** Every unit family the tool builds under the current editions (rules/unit-families.test.ts): a book that lists a family outside these prints no such
 * type, and the walk marks it apocryphal for the current editions. */
const CURRENT_FAMILIES: readonly string[] = [
  "mech", "omnimech", "industrialmech", "primitive-mech", "vehicle", "support-vehicle", "aero", "small-craft", "protomech", "battlearmor", "infantry",
];

const printedOf = (book: string): string | undefined => (Object.hasOwn(BOOKS, book) ? BOOKS[book]?.printed : undefined);
const playBookDate = (editionId: string, books: readonly { role: string; title: string }[]): string => {
  const title = books.find((book) => book.role === "play")?.title;
  const printed = title === undefined ? undefined : printedOf(title);
  if (printed === undefined) throw new Error(`${editionId}: its play book has no printed date in BOOKS`);
  return printed;
};

/** The steps of the walk, newest first: the current editions (they list nothing and print what the catalog holds) and each older edition that keeps lists of its own, with everything it lists (the `option:very-light` key stands
 * for the weights, which are keys of their own). */
const APOCRYPHAL_STEPS: readonly WalkStep[] = [
  ...EDITIONS.map((edition): WalkStep => ({ edition: edition.id, printed: playBookDate(edition.id, edition.books), listed: new Map(), prints: currentBooksPrint })),
  ...LEGACY_EDITIONS.flatMap((edition): WalkStep[] => {
    const ruleset = EDITION_RULESETS[edition.id];
    if (ruleset === undefined) return [];
    const listed = new Map<string, ListedBy>([...(ruleset.equipment ?? []), ...(ruleset.parts ?? []), ...mechWeights(ruleset)]);
    listed.delete("option:very-light");
    for (const unit of edition.unitTypes) {
      const page = ruleset.rules?.typePages[unit.id];
      if (unit.ready && page !== undefined && ruleset.rules !== undefined) listed.set(`unitType:${unit.id}`, { level: ruleset.levels[0] ?? "standard", book: ruleset.rules.book, page });
    }
    // A book with no Land-Air 'Mech rules (its `lam` check is off) does not take the body of an older book's LAM: the configuration check names the book.
    const off = new Set(ruleset.rules?.checksOff ?? []);
    return [{ edition: edition.id, printed: playBookDate(edition.id, edition.books), listed, ...(off.has("lam") ? { lacks: (key: string) => key === "configuration:lam" } : {}) }];
  }),
];
/** The walk as data, so a test can run it for any edition. */
export const APOCRYPHAL_WALK: readonly WalkStep[] = APOCRYPHAL_STEPS;
/** The weights an older book builds at its first level and this edition does not build at its own: the Fourth Edition's 10- and 15-ton 'Mechs
 * (r.p40) under the 1998 book and Revised, whose Level Three lists the same two weights as Maximum Tech's very light 'Mechs (p. 64), so the walk
 * never marks them apocryphal. Each is offered at Licensed non-canon from the newest older book that builds it, with that book's page (owner
 * ruling 12). An edition that builds every such weight at its first level gains nothing. */
function withOlderWeights(editionId: string, ruleset: Ruleset, walked: ReadonlyMap<string, Apocryphal>): ReadonlyMap<string, Apocryphal> {
  const out = new Map(walked);
  const firstLevel = (one: Ruleset): RulesLevel => one.levels[0] ?? "standard";
  const own = mechWeights(ruleset);
  const date = (id: string): string => {
    const edition = LEGACY_EDITIONS.find((row) => row.id === id);
    return edition === undefined ? "" : playBookDate(id, edition.books);
  };
  // The older books with a weight range of their own, newest first, so the first that builds a weight is the one it comes from.
  const older = Object.entries(EDITION_RULESETS)
    .filter(([id, other]) => id !== editionId && other.rules?.tonnage !== undefined && date(id) < date(editionId))
    .sort(([a], [b]) => date(b).localeCompare(date(a)));
  const taken = new Set<string>();
  for (const [id, other] of older) {
    for (const [key, by] of mechWeights(other)) {
      if (taken.has(key) || by.level !== firstLevel(other) || own.get(key)?.level === firstLevel(ruleset)) continue;
      // The book that builds the weight is its source, whatever the walk found for the key (a Level Three list's very light 'Mech).
      taken.add(key);
      out.set(key, { key, kind: "weight", from: id, listed: { level: "licensed-noncanon", book: by.book, page: by.page } });
    }
  }
  return out;
}

CLASSIC.apocrypha = apocryphalWalk(APOCRYPHAL_STEPS, DEFAULT_EDITION, printedOf);
// Every older edition takes its walk and the older books' weights, so one declared later (its diff in EDITION_RULESETS) needs no line of its own here.
for (const [editionId, ruleset] of Object.entries(EDITION_RULESETS)) ruleset.apocrypha = withOlderWeights(editionId, ruleset, apocryphalWalk(APOCRYPHAL_STEPS, editionId, printedOf));
