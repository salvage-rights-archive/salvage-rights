// The editions the tool knows. An edition names the books it follows: which one the play rules come from and which one the
// construction rules and equipment tables come from. Plain data; nothing here runs.
import { MECH_TYPES } from "./chassis";
import type { EditionDiff } from "./edition-diff";
import { COMPENDIUM_1990 as COMPENDIUM_1990_DIFF } from "./compendium-1990";
import { MANUAL_1987 as MANUAL_1987_DIFF } from "./manual-1987";
import { BATTLEDROIDS as BATTLEDROIDS_DIFF } from "./battledroids";
import { SECOND_EDITION as SECOND_EDITION_DIFF } from "./second-edition";
import { FOURTH_EDITION as FOURTH_EDITION_DIFF } from "./fourth-edition";
import { MASTER_RULES_1998 as MASTER_RULES_1998_DIFF } from "./master-rules-1998";
import { RULES_OF_WARFARE as RULES_OF_WARFARE_DIFF } from "./rules-of-warfare";
import { THIRD_EDITION as THIRD_EDITION_DIFF } from "./third-edition";
import type { GameId } from "./rulesets";
import { BATTLETECHNOLOGY_NEW_BOOKS, BATTLETECHNOLOGY_NEW_ISSUES } from "./battletechnology-16-21";
import { PLEIADES_AC12, PLEIADES_AMMO_FEED, PLEIADES_GRAB_BAG, PLEIADES_IMPROVED, PLEIADES_PERSONAL_ECM } from "./pleiades-mechworks";

export interface Edition {
  id: string;
  /** The game the edition belongs to (data/rulesets.ts): it decides what a record built under it is offered. */
  game: GameId;
  name: string;
  /** The books the edition follows: which one the play rules come from, which one the construction rules come from, and the second book its vehicles
   * and infantry come from (CityTech, 1986). */
  books: { role: "play" | "construction" | "companion"; title: string; printing: string; errata?: string }[];
  /** The edition this one is declared against (data/edition-diff.ts), when it has one: its play pages are mapped through that edition. */
  base?: string;
  unitTypes: { id: string; name: string; ready: boolean }[];
  /** Set where `unitTypes` is the whole answer to "does this edition build it": an older edition or a game whose books build a few families. Absent: the edition builds every family the tool has,
   * ready or not, and `unitTypes` only names the 'Mech types and families the new-unit form lists. */
  ownUnitTypes?: true;
  /** Set once the edition's own Battle Value system is built: the ids of the unit types whose figure it works out, which is called "BV1". Any other unit type under the edition,
   * and every unit type under an edition without it, shows the TechManual's figure, "BV2". */
  battleValue?: readonly string[];
  /** Set where the book prints no Battle Value of any kind (BattleTech, Fourth Edition, 1996, which balances a battle by agreed tonnage): the edition answers no label
   * at all, and no screen prints a figure or a stand-in for one under it. */
  noBattleValue?: true;
}

/** An edition declared as another with differences (data/edition-diff.ts): the base's books become this book, the unit types it
 * names are dropped, and the types it builds stay not ready until the rules are. One book is both the play and the construction
 * book, as Master Rules is. */
export function deriveEdition(base: Edition, diff: EditionDiff): Edition {
  // The same guard as `deriveRuleset`'s: the edition and its ruleset are derived in two places, and both must take the base the diff names.
  if (base.id !== diff.base) throw new Error(`${diff.edition} is declared against ${diff.base}, not ${base.id}`);
  const dropped = new Set(diff.unitTypes?.minus ?? []);
  const kept = diff.unitTypes?.only === undefined ? undefined : new Set(diff.unitTypes.only);
  const notReady = new Set(diff.notReady ?? []);
  const unitTypes = [
    ...base.unitTypes
      .filter((unit) => !dropped.has(unit.id) && (kept === undefined || kept.has(unit.id)))
      .map((unit) => ({ ...unit, ready: !notReady.has(unit.id) })),
    // A family the base has none of, which this book builds: the Rules of Warfare's own fighter system (p. 70).
    ...(diff.newUnitTypes ?? []).map(({ id, name }) => ({ id, name, ready: !notReady.has(id) })),
  ];
  const ready = new Set(unitTypes.filter((unit) => unit.ready).map((unit) => unit.id));
  return {
    id: diff.edition,
    game: base.game,
    base: diff.base,
    name: diff.name,
    books:
      diff.books === undefined
        ? (["play", "construction"] as const).map((role) => ({ role, title: diff.book, printing: diff.printing, ...(diff.errata === undefined ? {} : { errata: diff.errata }) }))
        : diff.books.map((row) => ({ ...row })),
    unitTypes,
    ownUnitTypes: true,
    // A Battle Value system is built one unit type at a time: an edition names the types whose figure it works out and no others. A book that prints no figure
    // at all (the Fourth Edition) has no system, whatever its base's.
    ...(diff.noBattleValue === true || base.battleValue === undefined || ready.size === 0 ? {} : { battleValue: base.battleValue.filter((id) => ready.has(id)) }),
    ...(diff.noBattleValue === true ? { noBattleValue: true as const } : {}),
  };
}

// The 'Mech types (BattleMech, IndustrialMech, OmniMech) come from MECH_TYPES in data/chassis.ts, which also holds their rules; the
// other unit families wait here until their rules are built.
const UNIT_TYPES: Edition["unitTypes"] = [
  ...MECH_TYPES.map(({ id, label, ready }) => ({ id, name: label, ready })),
  { id: "vehicle", name: "Vehicle", ready: true },
  { id: "protomech", name: "ProtoMech", ready: false },
  { id: "infantry", name: "Infantry", ready: true },
];

// What a unit can be built under: the book its play rules come from, plus its construction book. Both editions build from
// TechManual (the Core Rulebook has no construction rules), so they differ only in play: the weapon Type column, and the
// pages the play figures are cited from (PLAY_RULES below). Total Warfare / TechManual stays the default: it is the pair the
// tool was built on and the one every saved record and earlier citation names, and no figure the tool keeps differs between
// the two play books except the Type column, so the choice costs nothing. The Core Rulebook is the newer book (see BOOKS).
const TECHMANUAL = { role: "construction", title: "TechManual", printing: "corrected sixth printing", errata: "v8.0 (22 August 2024)" } as const;
/** The current rules: both editions built with the TechManual. A player without the Core Rulebook yet plays Total Warfare, so both count as current. */
export const CURRENT_EDITIONS: readonly string[] = ["total-warfare", "bcr-tm"];
/** The editions whose play book lets the Extended LRM carry Artemis IV and fire Artemis IV missiles: the Core Rulebook lists the Artemis IV FCS among the launcher's fire controls (printed p. 186,
 * the FCS p. 197), and its errata v0.2 (p. 5) allows Artemis IV missiles. TechManual (p. 207) and Tactical Operations: Advanced Units and Equipment (p. 139) leave the Extended LRM out, as Total Warfare does. */
export const ARTEMIS_ON_ELRM: readonly string[] = ["bcr-tm"];

export const EDITIONS: Edition[] = [
  {
    id: "total-warfare",
    game: "classic",
    name: "Total Warfare / TechManual",
    books: [{ role: "play", title: "Total Warfare", printing: "corrected eleventh printing" }, TECHMANUAL],
    unitTypes: UNIT_TYPES,
  },
  {
    id: "bcr-tm",
    game: "classic",
    name: "Core Rulebook (BCR) / TechManual",
    books: [{ role: "play", title: "BattleTech Core Rulebook", printing: "2026, first printing", errata: "v0.2 (3 November 2026)" }, TECHMANUAL],
    unitTypes: UNIT_TYPES,
  },
];

// BattleTech: Gothic is a game of its own (gothic-design s.1): its edition is kept out of EDITIONS, which stays the list the Classic
// pages offer, so nothing of Gothic shows in Classic. Its play book is the box rulebook; construction and Battle Value go to
// TechManual, as the rulebook sends them (p. 6). BattleMechs only.
export const GOTHIC_EDITIONS: Edition[] = [
  {
    id: "gothic",
    game: "gothic",
    name: "BattleTech: Gothic / TechManual",
    books: [{ role: "play", title: "BattleTech: Gothic", printing: "2025 box set rulebook" }, TECHMANUAL],
    unitTypes: UNIT_TYPES.filter((u) => u.id === "mech"),
    ownUnitTypes: true,
  },
];
// The older Classic editions, newest first. Each keeps its own book's figures and that book's errata; none borrows a later book's.
// BattleTech Master Rules, Revised Edition is one book for both play and construction. It builds BattleMechs (biped and four-legged),
// OmniMechs, vehicles and ProtoMechs (printed pp. 82, 115-129) and lists infantry and battle armor; it has no IndustrialMechs. A type is
// marked ready when its rules are built for this edition, and an edition is offered once one is (`offeredEditions`). Built so far: the
// BattleMech and the OmniMech, the combat vehicle and the ProtoMech (each with its own construction, cost and Battle Value 1, and its screens).
const MASTER_RULES_REVISED_BOOK = "BattleTech Master Rules, Revised Edition";
const MASTER_RULES_REVISED_EDITION: Edition = {
  id: "master-rules-revised",
  game: "classic",
  name: "Master Rules, Revised",
  books: (["play", "construction"] as const).map((role) => ({ role, title: MASTER_RULES_REVISED_BOOK, printing: "FanPro 35000", errata: "1 October 2004" })),
  battleValue: ["mech", "omnimech", "vehicle", "protomech", "infantry", "battlearmor"],
  unitTypes: [
    ...UNIT_TYPES.filter((u) => ["mech", "omnimech", "vehicle", "protomech", "infantry"].includes(u.id)).map((u) => ({ ...u, ready: u.id === "mech" || u.id === "omnimech" || u.id === "vehicle" || u.id === "protomech" || u.id === "infantry" })),
    // Battle armor is a unit type of this edition alone (its book lists the suits, pp. 63-71); the shared list is as it was.
    { id: "battlearmor", name: "Battle armor", ready: true },
  ],
  ownUnitTypes: true,
};
const MASTER_RULES_1998_EDITION = deriveEdition(MASTER_RULES_REVISED_EDITION, MASTER_RULES_1998_DIFF);
// Newest first: the 1998 book, the Fourth Edition (1996) and the Compendium (1995). The Rules of Warfare builds the BattleMech alone so far, so its
// other unit types wait for their slices (plan rules-of-warfare).
// The picker names the Compendium by its short title (owner ruling 37); a finding still cites the book's full title.
const RULES_OF_WARFARE_EDITION: Edition = { ...deriveEdition(MASTER_RULES_1998_EDITION, RULES_OF_WARFARE_DIFF), name: "Rules of Warfare (1995)" };
// BattleTech, Third Edition (1992): the 1995 book's next older neighbour, one book for play and construction (plan third-edition).
const THIRD_EDITION_EDITION: Edition = deriveEdition(RULES_OF_WARFARE_EDITION, THIRD_EDITION_DIFF);
// The BattleTech Compendium (FASA 1640, 1990): the Third Edition's next older neighbour, one book for play and construction (plan
// compendium-1990).
const COMPENDIUM_1990_EDITION: Edition = deriveEdition(THIRD_EDITION_EDITION, COMPENDIUM_1990_DIFF);
// The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987): the Compendium's next older neighbour, one book for play and construction
// (plan manual-1987).
const MANUAL_1987_EDITION: Edition = deriveEdition(COMPENDIUM_1990_EDITION, MANUAL_1987_DIFF);
// BattleTech, Second Edition (FASA 1604, 1985), with CityTech (FASA 1608, 1986) as its second book (plan second-edition).
const SECOND_EDITION_EDITION: Edition = deriveEdition(MANUAL_1987_EDITION, SECOND_EDITION_DIFF);
// Battledroids (FASA 1604, 1984): the Second Edition's next older neighbour, one book for play and construction (plan battledroids).
const BATTLEDROIDS_EDITION: Edition = deriveEdition(SECOND_EDITION_EDITION, BATTLEDROIDS_DIFF);
export const LEGACY_EDITIONS: Edition[] = [
  MASTER_RULES_REVISED_EDITION,
  MASTER_RULES_1998_EDITION,
  deriveEdition(MASTER_RULES_1998_EDITION, FOURTH_EDITION_DIFF),
  RULES_OF_WARFARE_EDITION,
  // BattleTech, Third Edition (1992): the Compendium's next older neighbour, one book for play and construction (plan third-edition).
  THIRD_EDITION_EDITION,
  // The BattleTech Compendium (FASA 1640, 1990): the Third Edition's next older neighbour, one book for play and construction (plan
  // compendium-1990).
  COMPENDIUM_1990_EDITION,
  // The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987): the Compendium's next older neighbour, one book for play and
  // construction (plan manual-1987).
  MANUAL_1987_EDITION,
  // BattleTech, Second Edition (FASA 1604, 1985): the Manual's next older neighbour, with CityTech (FASA 1608, 1986) as its second book (plan
  // second-edition).
  SECOND_EDITION_EDITION,
  // Battledroids (FASA 1604, 1984): the Second Edition's next older neighbour, one book for play and construction (plan battledroids).
  BATTLEDROIDS_EDITION,
];
/** The Classic editions a player can pick: the current ones, and each older one that has a unit type ready, the newest rules first and then
 * down by the publication of their books (the `BOOKS` dates, so the picker's order follows the books and not the order of the list here).
 * The Core Rulebook is the newer play book, so it comes before Total Warfare. */
export const offeredEditions = (): Edition[] => {
  const date = (edition: Edition) => latestDate(edition.books[0]?.title ?? "") ?? "";
  return [...EDITIONS, ...LEGACY_EDITIONS.filter((e) => e.unitTypes.some((u) => u.ready))].sort((a, b) => date(b).localeCompare(date(a)));
};
/** Every edition of every game, for lookups by id. */
export const ALL_EDITIONS: Edition[] = [...EDITIONS, ...LEGACY_EDITIONS, ...GOTHIC_EDITIONS];

export const DEFAULT_EDITION = "total-warfare";

// Edition ids that earlier versions saved, and the edition they are read as now: the 2026 Core Rulebook, once a play-only
// note, is the play book of bcr-tm.
const RENAMED_EDITIONS: Record<string, string> = { "core-2026": "bcr-tm" };

/** The edition a saved id means today: an id from an earlier version is mapped, any other is kept as it is. */
export function currentEditionId(id: string): string {
  return Object.hasOwn(RENAMED_EDITIONS, id) ? (RENAMED_EDITIONS[id] ?? id) : id;
}

/** An edition's name as screens and the record sheet show it; an id the tool does not know shows as it is. */
export function editionName(id: string): string {
  return ALL_EDITIONS.find((e) => e.id === currentEditionId(id))?.name ?? id;
}

/** What a unit's Battle Value is called: "BV1" for a unit type the edition's own system is built for (`Edition.battleValue`), "BV2" (the TechManual system) for every
 * other unit type and under any other edition, including an id the tool does not know. A caller that names no unit type gets "BV1" only when every unit type the
 * edition lists is built. Nothing at all where the book prints no Battle Value (`Edition.noBattleValue`, the Fourth Edition): no label, and no fallback to BV2, since
 * a figure under that edition would be a stand-in for one it does not print. */
export function bvLabel(editionId: string | undefined, unitType?: string): "BV1" | "BV2" | undefined {
  const edition = ALL_EDITIONS.find((e) => e.id === editionId);
  if (edition?.noBattleValue === true) return undefined;
  const built = edition?.battleValue;
  if (!edition || !built) return "BV2";
  return (unitType === undefined ? edition.unitTypes.every((u) => built.includes(u.id)) : built.includes(unitType)) ? "BV1" : "BV2";
}

/** The label spelled out, for the first use on a page: `BV2 (Battle Value 2)`; nothing where the book prints no Battle Value. */
export function bvSpelled(editionId: string | undefined, unitType?: string): string | undefined {
  const label = bvLabel(editionId, unitType);
  return label === undefined ? undefined : `${label} (Battle Value ${label.slice(2)})`;
}

/** What a screen that always prints a figure calls it, for the unit families a book without Battle Value never builds: the label, or the words "Battle Value". */
export function bvWord(editionId: string | undefined, unitType?: string): string {
  return bvLabel(editionId, unitType) ?? "Battle Value";
}

/** One hint line for a list of saved units of one type that show the bare label: each label the units use, said once in plain words. An edition that prints
 * no label contributes nothing; a list of only such units has no hint at all. */
export function bvHint(editionIds: readonly (string | undefined)[], unitType?: string): string {
  const labels = [...new Set(editionIds.map((id) => bvLabel(id, unitType)).filter((label): label is "BV1" | "BV2" => label !== undefined))].sort();
  return labels.map((label) => `${label} is Battle Value ${label.slice(2)}, ${label === "BV2" ? "the TechManual system" : "the system of this edition's own book"}.`).join(" ");
}

/** The play rules the tool encodes and the printed page of each in each edition's play book (Total Warfare, corrected eleventh
 * printing; Core Rulebook, first printing; Master Rules, Revised, FanPro 35000, read against its extract by the number printed on
 * each page). `differs` says how Total Warfare and the Core Rulebook differ where it bears on what the tool keeps; their values are
 * the same unless a row's own `editions` override says otherwise. Master Rules, Revised has figures of its own (its own catalog
 * rows) and a page for every rule here: its target movement bands are in the Attack Modifiers Table (p. 33; the text that sends the
 * reader to it is on p. 30), its physical weapons are the hatchet and the sword (p. 41), and its damage transfer is the
 * "Transferring Damage" rule (p. 35). The BattleTech Compendium's pages are its own, read on the page images: its heat scale is the sheet's
 * p. 140 and the text's p. 35, and its damage transfer is a diagram on the sheet with no page of its own, so that row leaves it off. */
export const PLAY_RULES: { id: string; what: string; pages: Record<string, string>; differs?: string }[] = [
  { id: "weapons", what: "weapon figures", pages: { "total-warfare": "303-304", "bcr-tm": "248-252", "master-rules-revised": "121-123", "fourth-edition": "45", "third-edition": "44", "rules-of-warfare": "104-106", "compendium-1990": "115-116", "manual-1987": "87", "second-edition": "27", battledroids: "20" }, differs: "heat, damage, range and ammunition per ton are equal; the Type column differs on 29 rows (their bcr-tm overrides); the cluster size in the damage column is not kept (Core Rulebook errata v0.2, p. 252, moves it from 5 to 6 on the ATM rows)" },
  { id: "movement-heat", what: "movement heat", pages: { "total-warfare": "159", "bcr-tm": "102", "master-rules-revised": "47", "fourth-edition": "12 and 32", "third-edition": "20", "rules-of-warfare": "53", "compendium-1990": "35", "manual-1987": "29", "second-edition": "9", battledroids: "12" }, differs: "no heat for attempting to stand in the Core Rulebook (+1 per attempt in Total Warfare); the tool does not model it" },
  { id: "heat-effects", what: "heat effects", pages: { "total-warfare": "159-160", "bcr-tm": "103", "master-rules-revised": "47-48", "fourth-edition": "32-33", "third-edition": "20-22", "rules-of-warfare": "53-55", "compendium-1990": "35 and 140", "manual-1987": "29 and 90", "second-edition": "9 and 27", battledroids: "12-13" } },
  { id: "target-movement", what: "target movement modifier", pages: { "total-warfare": "117", "bcr-tm": "68", "master-rules-revised": "33", "fourth-edition": "22", "third-edition": "16", "rules-of-warfare": "37", "compendium-1990": "25", "second-edition": "12", battledroids: "5 and 9" }, differs: "bands equal; the Core Rulebook also puts a combat-dropped unit in the 7-9 hex band" },
  // A play table read on each edition's own book: each edition is given its own book's page and prints under no other edition (the Fourth Edition's, the Third Edition's and the Rules of Warfare's consciousness rolls).
  // The base to-hit numbers by range: the 1985 book's attack table of p. 12, which carries the target movement modifier beside them, and its text of
  // p. 20. No other edition here is given this row: their figures are read on their own attack tables.
  { id: "base-to-hit", what: "base to-hit", pages: { "second-edition": "12 and 20", battledroids: "5 and 9" } },
  { id: "consciousness", what: "consciousness rolls", pages: { "fourth-edition": "10", "third-edition": "23", "rules-of-warfare": "17", "compendium-1990": "12", "manual-1987": "10", "second-edition": "25", battledroids: "19" } },
  { id: "hit-location", what: "hit location", pages: { "fourth-edition": "23", "compendium-1990": "27", "manual-1987": "22", "second-edition": "13", battledroids: "11" } },
  { id: "missile-hits", what: "missile hits", pages: { "fourth-edition": "21", "manual-1987": "21", "second-edition": "21", battledroids: "10" } },
  { id: "piloting", what: "piloting skill rolls", pages: { "fourth-edition": "14", "compendium-1990": "18", "manual-1987": "15", "second-edition": "7, 17 and 30", battledroids: "14-15" } },
  { id: "masc", what: "MASC", pages: { "total-warfare": "137", "bcr-tm": "204", "master-rules-revised": "145", "rules-of-warfare": "119", "compendium-1990": "120" }, differs: "speed equal (twice Walking MP); failure follows Escalating Failure (Core Rulebook p. 180), not Total Warfare's leg criticals" },
  { id: "tsm", what: "triple-strength myomer", pages: { "total-warfare": "143", "bcr-tm": "205", "master-rules-revised": "148", "rules-of-warfare": "121-122", "compendium-1990": "122" } },
  { id: "stealth-armor", what: "stealth armor", pages: { "total-warfare": "142", "bcr-tm": "202", "master-rules-revised": "147" } },
  { id: "physical-weapons", what: "physical weapons", pages: { "total-warfare": "146", "bcr-tm": "81", "master-rules-revised": "41", "third-edition": "30", "rules-of-warfare": "117", "compendium-1990": "30-34", "manual-1987": "25-28", "second-edition": "30-34", battledroids: "11-12" } },
  { id: "damage-transfer", what: "damage transfer", pages: { "total-warfare": "123", "bcr-tm": "89", "master-rules-revised": "35", "rules-of-warfare": "41" } },
  // The Rules of Warfare prints average skills and a Random MechWarrior Skills Table of its own (pp. 15-17), the Third Edition the optional
  // table of its p. 24, and The BattleTech Compendium the average skills and improvement of its p. 11: no other book here has the row.
  { id: "skills", what: "MechWarrior skills", pages: { "third-edition": "24", "rules-of-warfare": "15-17", "compendium-1990": "11", "manual-1987": "10", "second-edition": "3", battledroids: "22" } },
];

/** Maps a page of the edition's base book to this edition's book, by the page map of the lineage. Set by data/rulesets.ts once
 * `bookPage` is defined, so this module does not import it at run time (the two modules would then load each other). */
type PlayPageMapper = (editionId: string, page: number, key?: string) => number | undefined;
let mapPlayPage: PlayPageMapper | undefined;
export function registerPlayPageMapper(mapper: PlayPageMapper): void {
  mapPlayPage = mapper;
}

/** A play rule's page in an edition: its own entry, or its base edition's page carried down the page map. A range maps both ends;
 * a page the book lacks (`play:stealth-armor`) maps to nothing and the rule is left out. */
function playPage(editionId: string, rule: (typeof PLAY_RULES)[number]): string | undefined {
  const own = rule.pages[editionId];
  if (own !== undefined) return own;
  const edition = ALL_EDITIONS.find((e) => e.id === editionId);
  if (edition?.base === undefined || mapPlayPage === undefined) return undefined;
  const base = playPage(edition.base, rule);
  if (base === undefined) return undefined;
  const one = (part: string): number | undefined => {
    const page = Number(part);
    return Number.isInteger(page) ? mapPlayPage?.(edition.id, page, `play:${rule.id}`) : undefined;
  };
  const [first, last] = base.split("-");
  const mappedFirst = first === undefined ? undefined : one(first);
  if (mappedFirst === undefined) return undefined;
  if (last === undefined) return String(mappedFirst);
  const mappedLast = one(last);
  return mappedLast === undefined ? undefined : `${String(mappedFirst)}-${String(mappedLast)}`;
}

/** A citation line for the edition's play book: its title and each play rule's page, as `Core Rulebook: movement heat p. 102; ...`. */
export function playCites(id: string): string {
  const edition = ALL_EDITIONS.find((e) => e.id === currentEditionId(id));
  const play = edition?.books.find((b) => b.role === "play");
  if (!edition || !play) return "";
  const parts = PLAY_RULES.flatMap((rule) => {
    const page = playPage(edition.id, rule);
    return page === undefined ? [] : [`${rule.what} p. ${page}`];
  });
  return parts.length === 0 ? `${bookName(play.title)}.` : `${bookName(play.title)}: ${parts.join("; ")}.`;
}

/** Every book and printing the tool cites, with when each was published and when its errata is dated; ISO dates, a month where only
 * the month is known. `approx` marks a printing dated from the library copy's creation date, because the book prints only a year.
 * A conflict between two books goes to the one whose latest of the two dates is later (`newer`); a book cited at an older printing
 * than the library holds is listed at the newer one, the tool's page numbers being equal in both. */
export interface BookDates {
  printing: string;
  printed: string;
  approx?: true;
  errata?: string;
  errataDated?: string;
}
export const BOOKS: Record<string, BookDates> = {
  // Pleiades Mechworks: one book per r/NormalBattletech post by u/PleiadesMechworks, dated by the post. CC BY-NC 4.0; see
  // NOTICE.md in this package's src/data folder and THIRD_PARTY.md at the repository root.
  [PLEIADES_IMPROVED]: { printing: "r/NormalBattletech post", printed: "2026-09" },
  [PLEIADES_AC12]: { printing: "r/NormalBattletech post", printed: "2026-07" },
  [PLEIADES_GRAB_BAG]: { printing: "r/NormalBattletech post", printed: "2026-12" },
  [PLEIADES_PERSONAL_ECM]: { printing: "r/NormalBattletech post", printed: "2026-03" },
  [PLEIADES_AMMO_FEED]: { printing: "r/NormalBattletech post", printed: "2026-02" },
  "Total Warfare": { printing: "corrected eleventh printing", printed: "2024-11", approx: true, errata: "v11.01", errataDated: "2023-09-17" },
  TechManual: { printing: "corrected sixth printing", printed: "2022-02", errata: "v8.0", errataDated: "2024-08-22" },
  "TechManual Battle Value v4.1": { printing: "v4.1 replacement pages", printed: "2021-06-06", errata: "v8.0 (the TechManual's)", errataDated: "2024-08-22" },
  "Tactical Operations: Advanced Units and Equipment": { printing: "corrected seventh printing", printed: "2024-06", approx: true, errata: "v7.0", errataDated: "2023-09-23" },
  "Interstellar Operations: Alternate Eras": { printing: "third corrected printing", printed: "2023-01", approx: true, errata: "v3.01", errataDated: "2023-01-17" },
  // Read for the Master Rules work: the corrected sixth printing is dated by its library copy (2022-10), the 3058 Upgrade by its CGL copyright year (2011).
  // Its compiled errata (v7.0, dated 23 September 2023) covers the printings through the seventh; the library holds the sixth printing's copy.
  "Tactical Operations: Advanced Rules": { printing: "corrected sixth printing", printed: "2022-10", approx: true, errata: "v7.0", errataDated: "2023-09-23" },
  "Technical Readout: 3058 Upgrade": { printing: "CGL corrected second printing", printed: "2011-01", approx: true },
  // The credits page (printed p. 4) reads "Version 1.0 (May 2005), based on the 1st printing (2005) published by FanPro LLC". It is not in PUBLISHERS: a row there would change existing cite strings.
  "Maximum Tech, Revised": { printing: "FanPro 35013, PDF version 1.0", printed: "2005-05" },
  "BattleTech Core Rulebook": { printing: "first printing", printed: "2026-05", approx: true, errata: "v0.2", errataDated: "2026-11-03" },
  "Campaign Operations": { printing: "corrected fourth printing", printed: "2023-01", approx: true, errata: "v5.0", errataDated: "2024-08-22" },
  "Quick-Strike: Introductory 'Mech Cards": { printing: "2012 cards", printed: "2012-01", approx: true },
  "BattleTech Quick-Start Rules": { printing: "2021 rules", printed: "2021-01", approx: true },
  "Alpha Strike Companion": { printing: "first and only printing", printed: "2014-01", approx: true, errata: "v1.6", errataDated: "2022-12-06" },
  // BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed). The masthead dates are in-universe (3027-3028); the real dating is the copyright year, so the month is a placeholder (approx).
  // Issue 0101 gives its subscription rates "in effect from July 1, 1987"; the later issues print only their year.
  "BattleTechnology Issue 0101": { printing: "Pacific Rim Publishing, 1987", printed: "1987-07", approx: true },
  "BattleTechnology Issue 0102": { printing: "Pacific Rim Publishing, 1987", printed: "1987-10", approx: true },
  "BattleTechnology Issue 0201": { printing: "Pacific Rim Publishing, 1988", printed: "1988-02", approx: true },
  "BattleTechnology Issue 0202": { printing: "Pacific Rim Publishing, 1988", printed: "1988-04", approx: true },
  "BattleTechnology Issue 0203": { printing: "Pacific Rim Publishing, 1988", printed: "1988-06", approx: true },
  "BattleTechnology Issue 0204": { printing: "Pacific Rim Publishing, 1988", printed: "1988-09", approx: true },
  // Issues 07 to 11 (owner ruling 2026-12-11: 07 to 10 are 1988, 11 is 1989); the masthead dates are in-universe, so the months are placeholders.
  "BattleTechnology Issue 07": { printing: "Pacific Rim Publishing, 1988", printed: "1988-10", approx: true },
  "BattleTechnology Issue 08": { printing: "Pacific Rim Publishing, 1988", printed: "1988-11", approx: true },
  "BattleTechnology Issue 09": { printing: "Pacific Rim Publishing, 1988", printed: "1988-12", approx: true },
  "BattleTechnology Issue 10": { printing: "Pacific Rim Publishing, 1988", printed: "1988-12", approx: true },
  "BattleTechnology Issue 11": { printing: "Pacific Rim Publishing, 1989", printed: "1989-01", approx: true },
  // Issues 12 to 15 (12 and 13 are 1990, 14 and 15 are 1991); the months are placeholders.
  "BattleTechnology Issue 12": { printing: "Pacific Rim Publishing, 1990", printed: "1990-02", approx: true },
  "BattleTechnology Issue 13": { printing: "Pacific Rim Publishing, 1990", printed: "1990-12", approx: true },
  "BattleTechnology Issue 14": { printing: "Pacific Rim Publishing, 1991", printed: "1991-05", approx: true },
  "BattleTechnology Issue 15": { printing: "Pacific Rim Publishing, 1991", printed: "1991-08", approx: true },
  ...BATTLETECHNOLOGY_NEW_BOOKS,
  // The AeroTech line. Each of these prints only a year, so the month is a placeholder (approx).
  AeroTech: { printing: "FASA 1609", printed: "1986-01", approx: true },
  BattleSpace: { printing: "FASA 1680", printed: "1993-01", approx: true },
  "AeroTech 2": { printing: "FASA 1718, 2000 printing", printed: "2000-01", approx: true, errata: "v1.2", errataDated: "2003-01-11" },
  "AeroTech 2: Revised Edition": { printing: "FanPro 35011", printed: "2004-01", approx: true },
  "AeroTech 2: Record Sheets": { printing: "FanPro 10973", printed: "2002-01", approx: true },
  "Strategic Operations: Advanced Aerospace Rules": { printing: "third printing", printed: "2021-01", approx: true, errata: "v5.0", errataDated: "2024-11-15" },
  // The Revised Edition prints only a year, so the month is a placeholder; its errata sheet is dated 10/01/2004, read as 1 October.
  "BattleTech Master Rules, Revised Edition": { printing: "FanPro 35000", printed: "2004-01", approx: true, errata: "1 October 2004", errataDated: "2004-10-01" },
  // The 1998 book prints Copyright 1998 and no month; FASA's errata for its printings is dated 1 October 2000 (plan Q16).
  "BattleTech Master Rules": { printing: "FASA 1707", printed: "1998-01", approx: true, errata: "FASA printings, 1 October 2000", errataDated: "2000-10-01" },
  // The Fourth Edition prints FASA 1604 and its copyright year 1996, with no month.
  "BattleTech (Fourth Edition)": { printing: "FASA 1604, 1996", printed: "1996-01", approx: true },
  // The Third Edition prints only its copyright year (1992) on its title page; the month is a placeholder.
  "BattleTech (Third Edition)": { printing: "FASA 1604, 1992", printed: "1992-01", approx: true },
  // The Compendium prints its copyright year (1990) and "Corrected Second Printing" (p. 3), with no month.
  "The BattleTech Compendium": { printing: "FASA 1640, Corrected Second Printing", printed: "1990-01", approx: true },
  // The Manual prints its copyright year (1987) and no month.
  "The BattleTech Manual: The Rules of Warfare": { printing: "FASA 1626", printed: "1987-01", approx: true },
  // The 1985 cover prints only "BattleTech" and no printing number; the app's title names the box so a citation cannot be read as the current rules.
  "BattleTech (Second Edition)": { printing: "FASA 1604", printed: "1985-01", approx: true },
  // The 1984 box prints its product number and its copyright year, and no printing number.
  Battledroids: { printing: "FASA 1604", printed: "1984-01", approx: true },
  // The backs of the 1984 TCI kit boxes print a one-sided FASA copyright (1984) and no printing number; their four-legged droid and its three rules are cited as page 1.
  "TCI Battledroids kit backs": { printing: "1984 box backs", printed: "1984-01", approx: true },
  // CityTech's cover prints its product number, "1608", and its copyright year 1986; no printing number is printed.
  CityTech: { printing: "FASA 1608", printed: "1986-01", approx: true },
  // The Compendium's third printing is dated September 1995 on its credits page; CityTech, Second Edition prints only its year, so its date
  // is the library copy's (1994-01) and the Compendium is the newer of the two books.
  "BattleTech Compendium: The Rules of Warfare": { printing: "FASA 1691, third printing September 1995", printed: "1995-09" },
  "CityTech, Second Edition": { printing: "FASA 1608, corrected second printing", printed: "1994-01", approx: true },
  // A scenario book: it prints only its copyright year (2020), so the month is a placeholder. Cited for the Ram Plate alone.
  "Operational Turning Points: Hanseatic Crusade": { printing: "CGL 35TP025", printed: "2020-01", approx: true },
  // The role-playing books and the house handbook, cited for infantry weapons, the infantry TAG and the SLDF armor kit. The month is a placeholder.
  "A Time of War": { printing: "corrected second printing", printed: "2015-01", approx: true, errata: "v4.0", errataDated: "2024-11-17" },
  "A Time of War Companion": { printing: "first and only printing", printed: "2012-01", approx: true, errata: "v1.1", errataDated: "2021-06-06" },
  "Handbook: House Liao": { printing: "2011 printing", printed: "2011-01", approx: true },
  // BattleTech: Gothic, dated from the library copies' creation dates (rulebook and sheets 2025-11-29, Primer 2025-03-24). Gothic values
  // apply only inside Gothic, so these dates never decide a conflict with a Classic book (conflict 33).
  "BattleTech: Gothic": { printing: "2025 box set rulebook", printed: "2025-11", approx: true },
  "BattleTech: Gothic Deluxe Record Sheets": { printing: "2025", printed: "2025-11", approx: true },
  "BattleTech: Gothic Primer": { printing: "2025 spreads", printed: "2025-03", approx: true },
};

/** The later of a book's printing and errata dates; undefined for a book not in BOOKS. */
export function latestDate(book: string): string | undefined {
  const dates = Object.hasOwn(BOOKS, book) ? BOOKS[book] : undefined;
  return dates && [dates.printed, dates.errataDated ?? ""].reduce((a, b) => (b > a ? b : a));
}

/** Of two books that disagree, the one whose latest printing or errata is later (the owner's rule: the last published, or the one
 * whose errata is newer wins); undefined on a tie, for the same book twice, or for a book the table does not know. */
export function newer(a: string, b: string): string | undefined {
  const da = latestDate(a);
  const db = latestDate(b);
  if (da === undefined || db === undefined || da === db) return undefined;
  return da > db ? a : b;
}
// Who published each book we cite. These games have had several publishers, so a citation names the one whose
// printing we read. A new book gets a row here. Tactical Operations: Advanced Units and Equipment is cited from its
// corrected seventh printing (2024); every page the app cites has the same printed number as in the sixth printing.
const PUBLISHERS: Record<string, string> = {
  "Total Warfare": "Catalyst Game Labs",
  "BattleTech Core Rulebook": "Catalyst Game Labs",
  TechManual: "Catalyst Game Labs",
  "Interstellar Operations: Alternate Eras": "Catalyst Game Labs",
  "Tactical Operations: Advanced Units and Equipment": "Catalyst Game Labs",
  "Campaign Operations": "Catalyst Game Labs",
  "Quick-Strike: Introductory 'Mech Cards": "Catalyst Game Labs",
  "BattleTech Quick-Start Rules": "Catalyst Game Labs",
  "Alpha Strike Companion": "Catalyst Game Labs",
  "BattleTech Master Rules, Revised Edition": "FanPro",
  "BattleTech Master Rules": "FASA",
  "BattleTech (Third Edition)": "FASA",
  "The BattleTech Compendium": "FASA",
  "The BattleTech Manual: The Rules of Warfare": "FASA",
  Battledroids: "FASA",
  "BattleTech (Second Edition)": "FASA",
  CityTech: "FASA",
  AeroTech: "FASA",
  BattleSpace: "FASA",
  "AeroTech 2": "FASA",
  "AeroTech 2: Revised Edition": "FanPro",
  "AeroTech 2: Record Sheets": "FanPro",
  "Strategic Operations: Advanced Aerospace Rules": "Catalyst Game Labs",
  "Operational Turning Points: Hanseatic Crusade": "Catalyst Game Labs",
  "A Time of War": "Catalyst Game Labs",
  "A Time of War Companion": "Catalyst Game Labs",
  "Handbook: House Liao": "Catalyst Game Labs",
  "BattleTech: Gothic": "Catalyst Game Labs",
  "BattleTechnology Issue 0101": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 0102": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 0201": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 0202": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 0203": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 0204": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 07": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 08": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 09": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 10": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 11": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 12": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 13": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 14": "Pacific Rim Publishing Company",
  "BattleTechnology Issue 15": "Pacific Rim Publishing Company",
  ...Object.fromEntries(BATTLETECHNOLOGY_NEW_ISSUES.map((issue) => [issue.title, "Pacific Rim Publishing Company"])),
  // The sheets print no page numbers: a cite to them gives the PDF page index (index 0 is the cover).
  "BattleTech: Gothic Deluxe Record Sheets": "Catalyst Game Labs",
  "BattleTech: Gothic Primer": "Catalyst Game Labs",
};

/** A book's title with its publisher, as citations show it: `TechManual (Catalyst Game Labs)`. */
export function bookName(title: string): string {
  const publisher = PUBLISHERS[title];
  return publisher === undefined ? title : `${title} (${publisher})`;
}

/** The eras a unit can be built in. The first twelve are the Master Unit List's, which other tiles read by name (the list starts the Age of
 * War in 2005); the rest are the sub-eras Interstellar Operations: Alternate Eras (IO:AE) adds for campaigns set in Clan space, which overlap
 * the first twelve. A year belongs to every era whose span holds it, and the player picks which when it is more than one. The rules each era's
 * "Technology Base" and "Alternate Era Units and Equipment" paragraphs give are read against the page images (printed pages in `cite`). */
export interface EraRow {
  id: string;
  name: string;
  startYear: number;
  endYear?: number;
  /** The space the era's rules are for: Inner Sphere (with the Periphery), Clan space, or both. Absent: not stated. */
  space?: "inner-sphere" | "clan" | "both";
  /** The tech bases a unit in this era may be built with, apart from Mixed technology (a construction option with its own dates). In the Succession
   * Wars the two spaces do not cross: Clan technology stays in Clan space and Inner Sphere technology in the Inner Sphere (IO:AE p.9). Absent: not stated. */
  techBases?: ("inner-sphere" | "clan")[];
  /** Mixed technology is not used in this era: in the Succession Wars the Clan and Inner Sphere technology bases do not cross (IO:AE p.9). */
  noMixed?: true;
  /** The latest introduction date a unit or any of its equipment may have in this era, chassis types and armor included, for each tech base, where that is
   * earlier than the era's end (Clan Post-Reaving: Clan and Mixed 3085, Inner Sphere 3049). Absent: the era's own years limit it. */
  introCaps?: Partial<Record<"inner-sphere" | "clan" | "mixed", number>>;
  /** The book's other name for the era, shown with it in a choice (the Clans call the Civil War the Late Invasion Era). */
  alsoCalled?: string;
  /** The page that prints the era's name and years, and its rules where they are not the table's one source (Gothic's eras). */
  cite?: { book: string; page: number };
  checked?: "page" | "text";
}
const IO_AE = "Interstellar Operations: Alternate Eras";
const IS: EraRow["techBases"] = ["inner-sphere"];
const BOTH: EraRow["techBases"] = ["inner-sphere", "clan"];
export const ERAS: EraRow[] = [
  // Age of War: no Clan technology, nothing introduced after 2570 (p.12). The book's years start in 2300; the list's earlier start is kept.
  { id: "age-of-war", name: "Age of War", startYear: 2005, endYear: 2570, space: "inner-sphere", techBases: IS, cite: { book: IO_AE, page: 12 }, checked: "page" },
  // Age of the Star League: no Clan technology, nothing introduced after 2780 (p.13).
  { id: "star-league", name: "Star League", alsoCalled: "Age of the Star League", startYear: 2571, endYear: 2780, space: "inner-sphere", techBases: IS, cite: { book: IO_AE, page: 13 }, checked: "page" },
  // Early Succession Wars: Clan technology only among Clan factions, Inner Sphere technology open to both; Inner Sphere units introduced by 2900 (p.13).
  { id: "early-succession-war", name: "Early Succession War", startYear: 2781, endYear: 2900, space: "inner-sphere", techBases: IS, noMixed: true, cite: { book: IO_AE, page: 13 }, checked: "page" },
  // Late Succession Wars (2901-3049): the same split, introduced by 3049 (p.14). The list divides it in two at 3020.
  { id: "late-succession-war-lostech", name: "Late Succession War - LosTech", startYear: 2901, endYear: 3019, space: "inner-sphere", techBases: IS, noMixed: true, cite: { book: IO_AE, page: 14 }, checked: "page" },
  { id: "late-succession-war-renaissance", name: "Late Succession War - Renaissance", startYear: 3020, endYear: 3049, space: "inner-sphere", techBases: IS, noMixed: true, cite: { book: IO_AE, page: 14 }, checked: "page" },
  // Clan Invasion: both technology bases meet; Inner Sphere forces only the Inner Sphere base, Clan forces the Clan base; introduced by 3061 (p.18).
  { id: "clan-invasion", name: "Clan Invasion", startYear: 3050, endYear: 3061, space: "both", techBases: BOTH, cite: { book: IO_AE, page: 18 }, checked: "page" },
  // Civil War: the same, introduced by 3067 (p.20).
  { id: "civil-war", name: "Civil War", alsoCalled: "Late Invasion Era", startYear: 3062, endYear: 3067, space: "both", techBases: BOTH, cite: { book: IO_AE, page: 20 }, checked: "page" },
  // Jihad (the Clans know it as the Wars of Reaving): the bases stay separate, Mixed units are more common; introduced by 3085 (p.22).
  { id: "jihad", name: "Jihad", alsoCalled: "Wars of Reaving", startYear: 3068, endYear: 3085, space: "both", techBases: BOTH, cite: { book: IO_AE, page: 22 }, checked: "page" },
  // Dark Age, the Republic Age (3086-3130, the list divides it at 3101): Inner Sphere and Inner Sphere-resident Clan units introduced by 3130 (p.23).
  { id: "early-republic", name: "Early Republic", startYear: 3086, endYear: 3100, space: "inner-sphere", techBases: BOTH, cite: { book: IO_AE, page: 23 }, checked: "page" },
  { id: "late-republic", name: "Late Republic", startYear: 3101, endYear: 3130, space: "inner-sphere", techBases: BOTH, cite: { book: IO_AE, page: 23 }, checked: "page" },
  // Late Dark Age (3131-3150): introduced by 3150 (pp.23 and 24).
  { id: "dark-ages", name: "Dark Ages", alsoCalled: "Late Dark Age", startYear: 3131, endYear: 3150, space: "inner-sphere", techBases: BOTH, cite: { book: IO_AE, page: 23 }, checked: "page" },
  // The ilClan Era is outside the book (p.11): no rules.
  { id: "ilclan", name: "ilClan", startYear: 3151, cite: { book: IO_AE, page: 11 }, checked: "page" },
];
/** The sub-eras of campaigns set in Clan space, which overlap the eras above (IO:AE era table printed p.16, text pp.9, 17 and 24). Picking one decides
 * the tech base. They are not in `ERAS` (the Master Unit List's twelve, which other tiles read by name). */
export const CLAN_SUB_ERAS: EraRow[] = [
  // The Star League in Exile: 2786-2801 on the factions list (p.16); it may only use the Inner Sphere technology base (p.17). It is a faction, but it
  // changes what may be built, so it is an era choice here.
  { id: "star-league-in-exile", name: "Star League in Exile (faction, 2786-2801)", startYear: 2786, endYear: 2801, space: "clan", techBases: IS, noMixed: true, cite: { book: IO_AE, page: 17 }, checked: "page" },
  // Founding Years: all Clan factions may use either base, but Inner Sphere items only if built before 2781; introduced by 2840 (p.17).
  { id: "clan-founding-years", name: "Clan Founding Years", startYear: 2800, endYear: 2840, space: "clan", techBases: BOTH, noMixed: true, introCaps: { "inner-sphere": 2780 }, cite: { book: IO_AE, page: 17 }, checked: "page" },
  // Golden Years: the same, introduced by 3049 (p.17).
  { id: "clan-golden-years", name: "Clan Golden Years", startYear: 2841, endYear: 3049, space: "clan", techBases: BOTH, noMixed: true, introCaps: { "inner-sphere": 2780 }, cite: { book: IO_AE, page: 17 }, checked: "page" },
  // Post-Reaving: the Homeworld Clans use the Clan base (introduced by 3085), the Escorpion Imperio Mixed, every other power the Inner Sphere base (introduced by 3049) (p.24).
  { id: "clan-post-reaving", name: "Clan Post-Reaving", startYear: 3086, endYear: 3150, space: "clan", techBases: ["inner-sphere", "clan"], introCaps: { clan: 3085, mixed: 3085, "inner-sphere": 3049 }, cite: { book: IO_AE, page: 24 }, checked: "page" },
];
/** Era ids once offered as the book's umbrella eras. Each only repeated the rows it spans (same tech bases, Mixed rule, date caps and years), so a year in
 * one was always "in two eras". A saved record that still names one loads as it is and reads as naming no era: its year (and tech base) pick the finer era,
 * since an umbrella span has no single finer row to map to. Never offered, never in `SUB_ERAS`. */
export const RETIRED_ERA_IDS: readonly string[] = ["star-league-era", "succession-wars-era", "late-succession-wars", "clan-sub-eras", "dark-age-era", "republic-age"];
/** Every era a game can pick besides its main table: the Clan sub-eras. */
export const SUB_ERAS: EraRow[] = [...CLAN_SUB_ERAS];
/** An era as a choice reads: its name, and the book's other name for it. */
export const eraLabel = (era: Pick<EraRow, "name" | "alsoCalled">): string => (era.alsoCalled === undefined ? era.name : `${era.name} (${era.alsoCalled})`);
