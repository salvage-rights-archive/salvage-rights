// Rules levels: the order they come in, which level an item belongs to, and the lowest level that accepts everything a
// 'Mech uses. Pure functions over the tables in data/chassis.ts and the catalog; nothing here throws on what it does not
// know (an unknown part or an unmatched mount simply asks nothing of the level).
import { INTRODUCTORY_PARTS, ARMOR, FRANKENMECH, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINK_RULES, HEAT_SINKS, MIXED_TECHNOLOGY, PATCHWORK_ARMOR, RULES_LEVELS, STRUCTURE_TYPES, SUPERHEAVY } from "../data/chassis";
import type { PartFacts, RulesLevel, RulesLevelRow, Span } from "../data/chassis";
import { HEAVIER_STRUCTURE_CITE } from "../data/heavier-structure";
import { CLASSIC, apocryphalIn, buildsUnitType, fanMadeOpen, inGame, levelThreeRules, listed, listedLevel, listsOpen, partListed, partOffered, rowListed, rulesetOf, techBaseOffered } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";
import { alternativeRulesUsed } from "../data/alternative-rules";
import { magazineRuleBook, magazineRuleLevel, magazineRulesUsed } from "../data/battletechnology-rules";
import type { Catalog, EquipmentRow } from "./catalog";
import { armorTypesUsed, configurationOf, mechTypeOf, patchworkActive, superheavyOf } from "./mech";
import type { LocationCode, MechRecord } from "./mech";
import { clanInTime, datesText, eraOfRecord, erasOfYear, partPrototype, partSpans, phaseIn, rowPhase, superheavyDates, superheavyPhase, windowOf } from "./time";
import { marked } from "./time";
import type { Outside, Phase, When } from "./time";

export const LEVEL_ORDER: RulesLevel[] = RULES_LEVELS.map((row) => row.id);
export const DEFAULT_LEVEL: RulesLevel = "standard";
/** The year whose technology is Introductory: the Succession Wars as the 3025 Technical Readout and Total Warfare (p.275) call it. */
export const INTRODUCTORY_YEAR = 3025;

const rank = (level: RulesLevel) => LEVEL_ORDER.indexOf(level);

/** True when `a` includes everything `b` does: a unit at `a` may use an item at `b`. */
export function levelAtLeast(a: RulesLevel, b: RulesLevel): boolean {
  return rank(a) >= rank(b);
}

/** Whether the record is a FrankenMech, the optional rule of Campaign Operations (printed p.213) that lets a 'Mech be pieced together from
 * donor parts: the record says so itself. */
export const isFrankenMech = (record: Pick<MechRecord, "frankenmech">): boolean => record.frankenmech !== undefined;

/** Whether the editor should offer the FrankenMech option: the record's level reaches the option's (Advanced), and it is not an OmniMech (which
 * cannot be one, p.213). A record that already is one keeps the option shown. Hide, do not mark. */
export const frankenMechOffered = (record: Pick<MechRecord, "frankenmech" | "rulesLevel" | "unitType" | "omni"> & { editionId?: string }): boolean =>
  isFrankenMech(record) ||
  (record.omni === undefined && record.unitType !== "omnimech" && record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, FRANKENMECH.rulesLevel) && inGame(undefined, rulesetOf(record.editionId), record.rulesLevel) && partListed("option", "frankenmech", rulesetOf(record.editionId))); // a Classic option: in another game only where it lifts its lists, and not in an older edition whose book lacks it

const PROTOTYPE_DOUBLES = ["double-prototype", "double-recovered"];

/** Whether two heat sink types may share a 'Mech. An Inner Sphere double with a Clan double: on a mixed technology record (that is itself an
 * Advanced option, so the level check asks for Advanced). Any other pairing: only on a FrankenMech, or at Fan-made level or higher (owner's
 * rulings of 2026-11-25). The same type twice is no mix. The standard rule is one type per 'Mech (TechManual p.53). */
export function heatSinkMixAllowed(record: Pick<MechRecord, "frankenmech" | "techBase" | "rulesLevel">, mainType: string, extraType: string): boolean {
  if (mainType === extraType) return false;
  // A prototype double may be combined with single sinks, marked apart on the sheet (IO:AE p.65; the recovered kind has the same rules, p.97).
  if (PROTOTYPE_DOUBLES.includes(mainType) ? extraType === "single" : mainType === "single" && PROTOTYPE_DOUBLES.includes(extraType)) return true;
  const [first, second] = HEAT_SINK_RULES.mixable;
  const anyMix = isFrankenMech(record) || (record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, "fan-made"));
  if ((mainType === first && extraType === second) || (mainType === second && extraType === first)) return record.techBase === "mixed" || anyMix;
  return anyMix;
}

/** Whether the editor should offer extra heat sink groups at all: some pairing could be allowed (mixed technology, Fan-made or higher, a FrankenMech). */
export const heatSinkMixPossible = (record: Pick<MechRecord, "frankenmech" | "techBase" | "rulesLevel">): boolean =>
  record.techBase === "mixed" || isFrankenMech(record) || (record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, "fan-made"));

/** Where a record's time falls against the mixed technology option's dates (data/chassis.ts MIXED_TECHNOLOGY): in production, in its
 * prototype years (the Clan prototype year counts, as a mixed record draws on both bases), or before either. No year or era is no limit. */
export const mixedPhase = (when: When): Phase | null => rowPhase(MIXED_TECHNOLOGY, "mixed", windowOf(when));

/** Where a record's time falls against the patchwork armor option's dates (data/chassis.ts PATCHWORK_ARMOR): in production, or in its prototype
 * years (a prototype since before spaceflight, so no earlier year rules it out). No year or era is no limit. */
export const patchworkPhase = (when: When): Phase | null => rowPhase(PATCHWORK_ARMOR, "inner-sphere", windowOf(when));

/** Whether the editor should offer patchwork armor: the record's level reaches the option's at its time (Advanced from production in 3075,
 * Experimental before), and it is not an OmniMech, whose armor is fixed with the base chassis. A record that already has it keeps it shown.
 * Hide, do not mark. */
export function patchworkOffered(record: Pick<MechRecord, "patchwork" | "chassis" | "rulesLevel" | "unitType" | "omni" | "year" | "era"> & { editionId?: string }): boolean {
  if (patchworkActive(record)) return true;
  if (record.omni !== undefined || record.unitType === "omnimech" || record.rulesLevel === undefined) return false;
  const phase = patchworkPhase(record);
  const ruleset = rulesetOf(record.editionId);
  // Where the edition gives levels by list, the level the option needs is the one of the list that names it (Maximum Tech p. 75: Level Three).
  const needed = ruleset.rules?.levels === "by-list" ? listedPartLevel("option", "patchwork", ruleset) : levelIn(PATCHWORK_ARMOR.rulesLevel, phase);
  return phase !== null && levelAtLeast(record.rulesLevel, needed) && inGame(undefined, ruleset, record.rulesLevel) && partOffered("option", "patchwork", record.editionId, record.rulesLevel);
}

/** The tech bases a unit at `level` and in `when` may choose, the ones that do not fit hidden: at Introductory only Inner Sphere (3025
 * technology); Clan only once the Clan Sub-Eras begin (2800, IO:AE p.17); Mixed (an Advanced option, Experimental in its prototype years) only from its prototype year and at the level its phase
 * needs; and only the tech bases the game of `when`'s edition offers, unless it lifts its lists at that level. The current choice is
 * kept so a selector never blanks. */
export function techBaseChoices(level: RulesLevel | undefined, current: string, when: When): [string, string][] {
  const all: [string, string][] = [["inner-sphere", "Inner Sphere"], ["clan", "Clan"], ["mixed", "Mixed"]];
  const at = level ?? DEFAULT_LEVEL;
  const phase = mixedPhase(when);
  // Where the edition gives levels by list, the level Mixed technology needs is the one the list that names it gives (Maximum Tech p. 57: Level Three).
  const mixedLevel = (): RulesLevel => (rulesetOf(when.editionId).rules?.levels === "by-list" ? listedPartLevel("techBase", "mixed", rulesetOf(when.editionId)) : levelIn(MIXED_TECHNOLOGY.rulesLevel, phase));
  const mixedFits = phase !== null && levelAtLeast(at, mixedLevel());
  const clanFits = levelAtLeast(at, DEFAULT_LEVEL) && clanInTime(when);
  const ruleset = rulesetOf(when.editionId);
  const offered = (value: string) => listsOpen(ruleset, at) || techBaseOffered(ruleset, value, at);
  // A year in two eras (an Inner Sphere era and a Clan sub-era): the era picked decides the base, a Clan era offering Clan and an Inner Sphere
  // era Inner Sphere, and Mixed by its own dates in both.
  const inYear = erasOfYear(when.year, ruleset);
  // With no year the era the record names still decides (hide, do not mark): the Star League in Exile leaves Clan out whatever the year.
  const named = [...ruleset.eras, ...(ruleset.subEras ?? [])].find((era) => era.id === when.era);
  const picked = inYear.length > 1 ? inYear.find((era) => era.id === when.era) : when.year === null ? named : undefined;
  const eraFits = (value: string) => picked?.techBases === undefined || value === "mixed" || picked.techBases.some((base) => base === value);
  // In the Succession Wars years the Clan and Inner Sphere technology bases do not cross (IO:AE p.9), so Mixed is hidden there, whichever era is picked.
  const noMixed = inYear.length > 0 ? inYear.every((era) => era.noMixed === true) : picked?.noMixed === true;
  const normal = (value: string) => eraFits(value) && !(value === "mixed" && noMixed) && (value === "inner-sphere" || (value === "clan" ? clanFits : mixedFits));
  // Unlimited offers every base the game offers; a base that would normally be hidden carries the reason.
  const outside = (value: string): Outside | undefined => {
    if (at !== "unlimited" || normal(value)) return undefined;
    if (value === "clan") return clanFits ? "outside era" : "not yet introduced";
    return noMixed || !eraFits(value) ? "outside era" : "not yet introduced";
  };
  return all.filter(([value]) => value === current || (offered(value) && (at === "unlimited" || normal(value)))).map(([value, label]): [string, string] => [value, marked(label, outside(value))]);
}

/** The level's row (label, description, cite), with the label the game shows where it has its own (Gothic's "Unofficial"). */
export function levelRow(level: RulesLevel, ruleset: Ruleset = CLASSIC): RulesLevelRow {
  const row = RULES_LEVELS[rank(level)] ?? RULES_LEVELS[rank(DEFAULT_LEVEL)] as RulesLevelRow;
  const label = ruleset.levelLabels?.[row.id];
  const text = ruleset.levelText?.[row.id];
  return label === undefined && text === undefined ? row : { ...row, ...(label === undefined ? {} : { label }), ...(text === undefined ? {} : text) };
}

/** What a thing asks of the level in a game: its own level when the game lists it; where it does not, at least the level from which the
 * game lifts its lists, cited to the game's list page. In a game that never lifts its lists (Classic) another game's thing keeps its own
 * level; the availability check reports it instead. */
function asListed(item: LevelItem, member: boolean, ruleset: Ruleset): LevelItem {
  if (member || ruleset.openAt === undefined || levelAtLeast(item.level, ruleset.openAt)) return item;
  return { ...item, level: ruleset.openAt, ...(ruleset.listCite ? { cite: ruleset.listCite } : {}) };
}

/** A level's name as a sentence uses it with the word level after it: "Standard level", but "Level Two" and "Level Three" are named as they stand. */
export const levelWords = (label: string): string => (label.startsWith("Level ") ? label : `${label} level`);

/** The book and printed page of the list that offers an item to an edition that gives its levels by list, as the cite of its level; nothing where the edition does not or no list names it. */
const citeOfList = (kind: "equipment" | "part", key: string, ruleset: Ruleset): { book: string; page: number } | undefined => {
  // A list the edition keeps, or the older book's list the walk reaches at Licensed non-canon (plan 1998, task 8): the option's page is cited either way.
  const found = listedLevel(kind, key, ruleset);
  return found === undefined ? undefined : { book: found.book, page: found.page };
};

/** The level a table row states for itself; a row that says nothing is Standard. */
export function levelOf(row: { rulesLevel?: RulesLevel }): RulesLevel {
  return row.rulesLevel ?? DEFAULT_LEVEL;
}

/**
 * The level an equipment row belongs to. A row that states a level has it. A row that does not is Standard, or Introductory
 * when it is Inner Sphere equipment on sale in 3025: one of its availability spans covers that year. That covers every
 * TechManual weapon, heat sink, jump jet and the like the book dates to or before 3025 and still sold then; it misses items
 * the book dates only for a later reintroduction (they are Standard, correctly) and cannot see an item a 3025 force
 * fielded that the book gives no date for (its `availability` is the book's, so none is guessed). The 3025 cut-off is Total Warfare p.275; applying it to the TechManual dates is our inference (see INTRODUCTORY_PARTS in data/chassis.ts).
 */
export function equipmentLevel(row: EquipmentRow): RulesLevel {
  if (row.levelListed === true) return levelOf(row); // an edition that gives levels by list has set it: the list that offers the row, not the table the book it comes from prints
  const stated = levelOf(row);
  if (stated !== DEFAULT_LEVEL) return stated;
  const inSale = row.techBase === "inner-sphere" && row.availability.some((s) => s.from <= INTRODUCTORY_YEAR && (s.to === undefined || s.to >= INTRODUCTORY_YEAR));
  return inSale ? "introductory" : DEFAULT_LEVEL;
}

/** The first level past the published ones. An item made at it or above (Licensed non-canon, Fan-made, Unlimited) keeps its own level in its
 * prototype years, since Experimental is below it: a Fan-made prototype is Fan-made (owner ruling of 2026-12-21). */
export const PAST_PUBLISHED: RulesLevel = "licensed-noncanon";

/** The level an item needs in a phase. In production it is its own. In its prototype phase it is Experimental (IO:AE printed p.27: prototype
 * items "must be considered Experimental-level items"), unless the books print the item at a lower level for those years (`prototypeLevel`),
 * and never below the item's own level where that is past the published ones (`PAST_PUBLISHED`). */
export function levelIn(level: RulesLevel, phase: Phase | null, prototypeLevel?: RulesLevel): RulesLevel {
  if (phase !== "prototype") return level;
  const prototype = prototypeLevel ?? "experimental";
  return levelAtLeast(level, PAST_PUBLISHED) && !levelAtLeast(prototype, level) ? level : prototype;
}

/** What every unit family's rules check says of an item the design's time catches in its prototype years (owner ruling of 2026-12-09; IO:AE printed p.27):
 * the item, the year (or era), its printed dates (`datesText`) and the level that makes the design. */
export function prototypeNote(name: string, when: When, dates: string, prototypeLevel?: RulesLevel): { message: string; cite: { book: string; page: number }; prototype: PrototypeMark } {
  const time = when.year !== null ? String(when.year) : `the ${eraOfRecord(when)?.name ?? "chosen"} era`;
  const level = levelIn(DEFAULT_LEVEL, "prototype", prototypeLevel);
  const what = `${name} is a prototype in ${time} (${dates.toLowerCase()})`;
  return { message: `${what}; it needs ${levelRow(level, rulesetOf(when.editionId)).label} rules.`, cite: { book: "Interstellar Operations: Alternate Eras", page: 27 }, prototype: { level, what } };
}

/** What a finding about an item in its prototype years carries: the level the item needs, and the sentence up to what follows from it. */
export interface PrototypeMark {
  level: RulesLevel;
  what: string;
}

/** A design set below what its prototype items need is raised to it (owner ruling of 2026-12-09): the checks are run at that level, so none of them
 * complains of the level, and each prototype note says the design was raised (`raisedTo`). `set` is the level the design is set to; none asks for none.
 * The stored record is not changed. */
export function raiseForPrototypes<R extends { editionId: string; rulesLevel?: RulesLevel }, F extends { message: string; prototype?: PrototypeMark; raisedTo?: RulesLevel }>(record: R, set: RulesLevel | undefined, run: (record: R) => F[]): F[] {
  const found = run(record);
  if (set === undefined) return found;
  const ruleset = rulesetOf(record.editionId);
  const need = found.reduce<RulesLevel>((high, f) => (f.prototype && !levelAtLeast(high, f.prototype.level) ? f.prototype.level : high), set);
  if (need === set || !ruleset.levels.includes(need)) return found;
  const raised = `, so the design is raised from ${levelRow(set, ruleset).label} to ${levelRow(need, ruleset).label} rules.`;
  return run({ ...record, rulesLevel: need }).map((f) => (f.prototype ? { ...f, message: `${f.prototype.what}${raised}`, raisedTo: need } : f));
}

/** The level a design is rated at: the one it is set to, or the one its findings say it was raised to. */
export const ratedLevel = (set: RulesLevel, findings: { raisedTo?: RulesLevel }[]): RulesLevel => findings.find((f) => f.raisedTo !== undefined)?.raisedTo ?? set;

/** One thing a 'Mech uses that asks something of the rules level. */
export interface LevelItem {
  /** Set where the edition keeps its levels by list and no list names the thing: the availability check says so already, so the level check leaves it out. */
  unlisted?: true;
  what: "equipment" | "configuration" | "structure" | "armor" | "engine" | "gyro" | "cockpit" | "heat sink" | "tech base" | "type" | "option";
  name: string;
  level: RulesLevel;
  /** Set when the record's time falls in the item's prototype phase: its two dates in words ("Prototype 2854, production 2856"). `level` is then the prototype's. */
  prototype?: string;
  cite?: { book: string; page: number };
  where: { field?: string; mountId?: string; location?: LocationCode };
}

const own = (table: object, key: string) => Object.hasOwn(table, key);
const firstFrom = (spans: Span[] | undefined): number | undefined => (spans === undefined || spans.length === 0 ? undefined : Math.min(...spans.map((s) => s.from)));
/** What a phase adds to a level item: the level in that phase and, in the prototype phase, the dates. */
const inPhase = (level: RulesLevel, phase: Phase | null, prototype: number | undefined, spans: Span[] | undefined, prototypeLevel?: RulesLevel) =>
  phase === "prototype" ? { level: levelIn(level, phase, prototypeLevel), prototype: datesText(prototype, firstFrom(spans)) } : { level };
/** The level the lists of an edition that gives its levels by list put a part or option at (`kind:key`): the level of the book that lists it, and where none does the level its lists open at. */
export const listedPartLevel = (kind: string, key: string, ruleset: Ruleset): RulesLevel => listedLevel("part", `${kind}:${key}`, ruleset)?.level ?? ruleset.openAt ?? DEFAULT_LEVEL;

/** A part's level: the level its row states when above Standard (hardened armor is Advanced, say), else Introductory for the
 * 3025 parts, else Standard. */
export const partLevel = (table: keyof typeof INTRODUCTORY_PARTS, key: string, row?: { rulesLevel?: RulesLevel }, ruleset?: Ruleset): RulesLevel => {
  // An edition that gives levels by list asks the list: the level of the book that lists the part, and where none does the level its lists open at.
  if (ruleset?.rules?.levels === "by-list" && ruleset.parts !== undefined) return listedPartLevel(table, key, ruleset);
  const stated = row ? levelOf(row) : DEFAULT_LEVEL;
  if (stated !== DEFAULT_LEVEL) return stated;
  return INTRODUCTORY_PARTS[table].includes(key) ? "introductory" : DEFAULT_LEVEL;
};

/** The page a part's level note points to. A part rated other than Standard is rated where its own rules are printed, not on the page of the plain parts' table: the row's
 * `levelCite`, else its rules page, else its own page. A Standard part keeps the table's page. */
export const partLevelCite = (row: PartFacts | undefined, table: { book: string; page: number }): { book: string; page: number } =>
  row?.rulesLevel === undefined || row.rulesLevel === DEFAULT_LEVEL ? table : (row.levelCite ?? row.rulesCite ?? row.cite ?? table);

/** Everything the record uses that has a level, one entry per part and one per distinct equipment row. */
export function levelItems(record: MechRecord, catalog: Catalog): LevelItem[] {
  const items: LevelItem[] = [];
  const chassis = record.chassis;
  const type = mechTypeOf(record);
  const window = windowOf(record);
  // The record's game: what it does not list asks for the level at which the game lifts its lists (Gothic: Unlimited).
  const ruleset = rulesetOf(record.editionId);
  // A type whose rules carry a `typePages` entry is listed by the book even before the edition is offered (the 1998 'Mech in Task 9).
  const typeListed = buildsUnitType(record.editionId, type.id) || ruleset.rules?.typePages[type.id] !== undefined;
  // The dates come with the phase: a prototype asks for Experimental rules, whatever level its book prints it at (IO:AE printed p.27).
  const typePhase = rowPhase(type, record.techBase, window);
  // A BattleMech is the unit the lowest level is built on, so only the other types ask something of the level, and a BattleMech only as a prototype.
  if (type.id !== "mech" || typePhase === "prototype" || !typeListed) {
    const prototype = record.techBase === "clan" ? (type.clanPrototypeYear ?? type.prototypeYear) : type.prototypeYear;
    items.push(asListed({ what: "type", name: type.label, ...inPhase(type.rulesLevel, typePhase, prototype, record.techBase === "clan" ? (type.clanAvailability ?? type.availability) : type.availability), cite: type.cite, where: { field: "unitType" } }, typeListed, ruleset));
  }
  if (isFrankenMech(record)) items.push(asListed({ what: "option", name: "FrankenMech", level: FRANKENMECH.rulesLevel, cite: FRANKENMECH.levelCite, where: { field: "frankenmech" } }, listed(undefined, ruleset), ruleset));
  // A superheavy 'Mech is an Advanced option (IO:AE printed p.153), Experimental in its prototype years.
  if (superheavyOf(record)) {
    const phase = superheavyPhase(record);
    const dates = superheavyDates(record);
    items.push(asListed({ what: "option", name: "Superheavy 'Mech", ...inPhase(SUPERHEAVY.rulesLevel, phase, dates.prototypeYear, dates.availability), cite: SUPERHEAVY.levelCite, where: { field: "tons" } }, listed(undefined, ruleset), ruleset));
  }
  // A book that marks no levels (`levels: false`) asks none for what its own list names: a magazine's body, or an artillery piece another book calls Advanced.
  const booksOwn = (list: ReadonlyMap<string, { level: RulesLevel }> | undefined, key: string): boolean => ruleset.rules?.levels === false && list?.get(key)?.level === DEFAULT_LEVEL;
  const config = configurationOf(record.configuration);
  if (config) {
    // An edition that gives levels by list asks its list for the body, and an unlisted body is for the configuration check to say (not a second error in another game's levels).
    // A Fan-made body (the hexapod) is at its own level in every edition, listed or not (owner ruling 13, 2026-12-03).
    const byList = ruleset.rules?.levels === "by-list" && config.rulesLevel !== "fan-made";
    const level = byList ? listedPartLevel("configuration", record.configuration, ruleset) : config.rulesLevel === DEFAULT_LEVEL ? partLevel("configuration", record.configuration) : booksOwn(ruleset.parts, `configuration:${record.configuration}`) ? DEFAULT_LEVEL : config.rulesLevel;
    const bodyUnlisted = byList && listedLevel("part", `configuration:${record.configuration}`, ruleset) === undefined ? { unlisted: true as const } : {};
    const phase = byList ? null : rowPhase(config, record.techBase, window);
    const prototype = record.techBase === "clan" ? (config.clanPrototypeYear ?? config.prototypeYear) : config.prototypeYear;
    items.push(asListed({ what: "configuration", name: config.name, ...inPhase(level, phase, prototype, record.techBase === "clan" ? (config.clanAvailability ?? config.availability) : config.availability), cite: byList ? (citeOfList("part", `configuration:${record.configuration}`, ruleset) ?? config.levelCite) : config.levelCite, where: { field: "configuration" }, ...bodyUnlisted }, listed(config.games, ruleset), ruleset));
  }
  const baseListed = techBaseOffered(ruleset, record.techBase);
  // Where levels come by list and the edition has no rules for a base, the unit-type check says so already.
  const baseUnlisted = ruleset.rules?.levels === "by-list" && !baseListed ? { unlisted: true as const } : {};
  if (record.techBase === "clan") items.push(asListed({ what: "tech base", name: "Clan technology", level: DEFAULT_LEVEL, where: { field: "techBase" }, ...baseUnlisted }, baseListed, ruleset));
  if (record.techBase === "mixed") {
    // Mixed technology is an Advanced option (TO:AUE p.189), Experimental in its prototype years; the book's dates carry a "~", so they print with one.
    const phase = mixedPhase(record);
    const dates = `Prototype ~${MIXED_TECHNOLOGY.clanPrototypeYear}, production ~${MIXED_TECHNOLOGY.availability[0]?.from ?? ""}`;
    items.push(asListed({ what: "tech base", name: "Mixed technology", level: ruleset.rules?.levels === "by-list" ? listedPartLevel("techBase", "mixed", ruleset) : levelIn(MIXED_TECHNOLOGY.rulesLevel, phase), ...(phase === "prototype" ? { prototype: dates } : {}), cite: citeOfList("part", "techBase:mixed", ruleset) ?? MIXED_TECHNOLOGY.cite, where: { field: "techBase" }, ...baseUnlisted }, baseListed, ruleset));
  }
  /** A part's level item: its level, raised to the prototype's while the record's time is in the part's prototype phase, and to the game's
   * open level where the game does not list it. */
  const partItem = (what: LevelItem["what"], part: PartFacts & { name: string }, level: RulesLevel, cite: LevelItem["cite"], field: string, unlisted = false): LevelItem => {
    const spans = partSpans(part, record.techBase);
    const prototype = partPrototype(part, record.techBase);
    return asListed({ what, name: part.name, ...inPhase(level, phaseIn(spans, prototype, window), prototype, spans, part.prototypeLevel), cite, where: { field }, ...(unlisted ? { unlisted: true as const } : {}) }, listed(part.games, ruleset), ruleset);
  };
  /** Where the edition keeps its levels by list: the book and page of the list that offers the part, as the cite of its level. */
  const by = (kind: string, key: string): { book: string; page: number } | undefined => {
    if (ruleset.rules?.levels !== "by-list") return undefined;
    const found = listedLevel("part", `${kind}:${key}`, ruleset);
    return found === undefined ? undefined : { book: found.book, page: found.page };
  };
  const part = (what: LevelItem["what"], table: { cite: { book: string; page: number }; types: Record<string, PartFacts & { name: string }> }, key: string, field: string, kind: keyof typeof INTRODUCTORY_PARTS) => {
    const row = own(table.types, key) ? table.types[key] : undefined;
    if (row) items.push(partItem(what, row, partLevel(kind, key, row, ruleset), by(kind, key) ?? partLevelCite(row, table.cite), field, ruleset.rules?.levels === "by-list" && !partListed(kind, key, ruleset)));
  };
  part("engine", ENGINE_TYPES, chassis.engine.type, "chassis.engine", "engine");
  part("gyro", GYROS, chassis.gyro, "chassis.gyro", "gyro");
  part("structure", STRUCTURE_TYPES, chassis.structure, "chassis.structure", "structure");
  part("armor", ARMOR, chassis.armorType, "chassis.armorType", "armor");
  if (patchworkActive(record)) {
    // Patchwork armor is an Advanced option (TO:AUE p.189), Experimental before its production year (IO:AE p.45); each type it brings has its own level.
    const phase = patchworkPhase(record);
    const byList = ruleset.rules?.levels === "by-list";
    items.push(asListed({ what: "option", name: "Patchwork armor", level: byList ? listedPartLevel("option", "patchwork", ruleset) : levelIn(PATCHWORK_ARMOR.rulesLevel, phase), ...(phase === "prototype" ? { prototype: `Production ${String(PATCHWORK_ARMOR.availability[0]?.from ?? "")}` } : {}), cite: citeOfList("part", "option:patchwork", ruleset) ?? PATCHWORK_ARMOR.cite, where: { field: "patchwork" }, ...(byList && !partListed("option", "patchwork", ruleset) ? { unlisted: true as const } : {}) }, listed(undefined, ruleset) && partListed("option", "patchwork", ruleset), ruleset));
    for (const type of armorTypesUsed(record)) if (type !== chassis.armorType) part("armor", ARMOR, type, "patchwork", "armor");
  }
  // An alternative rule the record switched on (data/alternative-rules.ts): a rule of an earlier book, at Licensed non-canon, cited to that book.
  for (const rule of alternativeRulesUsed(ruleset, record)) items.push({ what: "option", name: `Alternative rule: ${rule.short}`, level: rule.level, cite: { book: rule.book, page: rule.page }, where: { field: "alternativeRules" } });
  // An optional rule of the BattleTechnology magazine (data/battletechnology-rules.ts): canon at Experimental in the FASA-era books printed in or after its issue, Licensed non-canon elsewhere.
  for (const rule of magazineRulesUsed(ruleset, record)) items.push({ what: "option", name: `Optional rule: ${rule.short}`, level: magazineRuleLevel(rule, ruleset), cite: { book: magazineRuleBook(rule), page: rule.page }, where: { field: "alternativeRules" } });
  // The team's own house rule (docs/house-rule-reverse-omnimech.md): Fan-made wherever it is used.
  if ((record.powerPacks?.length ?? 0) > 0) items.push({ what: "option", name: "Reverse OmniMech power packs", level: "fan-made", cite: { book: "Reverse OmniMech, an idea by Pleiades Mechworks; house rule written by the Salvage Rights Archive Team", page: 1 }, where: { field: "powerPacks" } });
  // Coalition's Heavier Internal Structure (data/heavier-structure.ts): Fan-made wherever it is used.
  if (record.heavierStructure !== undefined) items.push({ what: "option", name: "Heavier Internal Structure", level: "fan-made", cite: HEAVIER_STRUCTURE_CITE, where: { field: "heavierStructure" } });
  // The Level Three construction options of Maximum Tech (pp. 62-65), each the level of the book that lists it. Its very light 'Mechs (p. 64) are the
  // 10 and 15 tons the Fourth Edition builds too, so the weight is read here before the walk's Licensed non-canon offer below.
  const options = levelThreeRules(ruleset)?.options;
  const veryLight = type.id === "mech" && options?.veryLight.tons.includes(record.tons) === true;
  // A weight an older book allowed and this one dropped (plan 1998, task 6): a level item at Licensed non-canon, from that book's list. Where this book's
  // own Level Three lists the same weight as a very light 'Mech, that lower offer is the one the player reaches, and the walk's adds no second finding.
  const apoWeight = type.id === "mech" && !veryLight ? apocryphalIn(record.editionId).get(`weight:${String(record.tons)}`) : undefined;
  if (apoWeight !== undefined) items.push({ what: "option", name: `${String(record.tons)}-ton BattleMech`, level: "licensed-noncanon", cite: { book: apoWeight.listed.book, page: apoWeight.listed.page }, where: { field: "tons" } });
  if (options !== undefined) {
    const used: [key: string, name: string, field: string][] = [];
    if (veryLight) used.push(["very-light", "Very light 'Mech", "tons"]);
    if (record.levelThree?.utility === true) used.push(["utility", "Utility 'Mech", "levelThree"]);
    if (record.levelThree?.armless === true) used.push(["armless", "Armless 'Mech", "levelThree"]);
    if (record.levelThree?.limits === true) used.push(["limits", "Critical space limits", "levelThree"]);
    if (record.levelThree?.fractional === true) used.push(["fractional", "Fractional accounting", "levelThree"]);
    if (record.levelThree?.armored?.engine === true || record.levelThree?.armored?.cockpit === true) used.push(["armored", "Armored components", "levelThree"]);
    for (const [key, name, field] of used) items.push(asListed({ what: "option", name, level: listedPartLevel("option", key, ruleset), cite: citeOfList("part", `option:${key}`, ruleset), where: { field } }, partListed("option", key, ruleset), ruleset));
  }
  part("heat sink", HEAT_SINKS, chassis.heatSinks.type, "chassis.heatSinks", "heatSink");
  for (const group of chassis.heatSinks.extra ?? []) part("heat sink", HEAT_SINKS, group.type, "chassis.heatSinks", "heatSink");
  const cockpit = own(COCKPITS.types, chassis.cockpit) ? COCKPITS.types[chassis.cockpit] : undefined;
  if (cockpit) {
    // A cockpit that belongs to a body type takes that body type's level (the tripod's is Advanced with the tripod).
    const owner = cockpit.only === undefined ? undefined : configurationOf(cockpit.only);
    const level = owner && owner.rulesLevel !== DEFAULT_LEVEL ? owner.rulesLevel : partLevel("cockpit", chassis.cockpit, cockpit, ruleset);
    items.push(partItem("cockpit", cockpit, level, by("cockpit", chassis.cockpit) ?? cockpit.cite ?? COCKPITS.cite, "chassis.cockpit", ruleset.rules?.levels === "by-list" && !partListed("cockpit", chassis.cockpit, ruleset)));
  }
  const seen = new Set<string>();
  for (const mount of record.mounts) {
    if (mount.part || mount.equipmentId === null || seen.has(mount.equipmentId)) continue;
    const row = catalog.rowFor(mount.equipmentId, record.editionId);
    if (!row) continue;
    seen.add(row.id);
    items.push(asListed({ what: "equipment", name: row.name, ...inPhase(booksOwn(ruleset.equipment, row.id) ? DEFAULT_LEVEL : equipmentLevel(row), phaseIn(row.availability, row.prototypeYear, window), row.prototypeYear, row.availability, row.prototypeLevel), cite: row.levelCite ?? row.cite, where: { mountId: mount.id }, ...(ruleset.rules?.levels === "by-list" && !rowListed(row.id, ruleset) ? { unlisted: true as const } : {}) }, (listed(row.games, ruleset) && rowListed(row.id, ruleset)) || fanMadeOpen(row.rulesLevel, ruleset, record.rulesLevel), ruleset));
  }
  return items;
}

/** The lowest level that accepts everything the record uses, among the levels its game offers (the next one up where the game hides a
 * level). A bare standard 'Mech is Introductory. */
export function lowestLevelFor(record: MechRecord, catalog: Catalog): RulesLevel {
  let lowest: RulesLevel = LEVEL_ORDER[0] ?? DEFAULT_LEVEL;
  for (const item of levelItems(record, catalog)) if (!levelAtLeast(lowest, item.level)) lowest = item.level;
  const { levels } = rulesetOf(record.editionId);
  return levels.find((level) => levelAtLeast(level, lowest)) ?? levels[levels.length - 1] ?? lowest;
}

/** The record's own level, or for a record saved before levels existed the lowest that accepts what it uses. */
export function levelOfRecord(record: MechRecord, catalog: Catalog): RulesLevel {
  return record.rulesLevel !== undefined && LEVEL_ORDER.includes(record.rulesLevel) ? record.rulesLevel : lowestLevelFor(record, catalog);
}

/** The record with its level set, for a record read from storage, a file or an import that has none. Nothing else changes. */
export function withLevel(record: MechRecord, catalog: Catalog): MechRecord {
  return record.rulesLevel !== undefined && LEVEL_ORDER.includes(record.rulesLevel) ? record : { ...record, rulesLevel: lowestLevelFor(record, catalog) };
}
