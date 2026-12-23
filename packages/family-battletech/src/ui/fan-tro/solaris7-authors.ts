// Solaris7's people in one place: each author's forum bay from the later site and the armories they kept on the old one, merged by name. Every entry,
// and every work in it, says which of the two it came from. A design built from a page of the old site that names no armory we have is filed with its
// designer, who may have nothing else here. The armory and bay pages of earlier versions now open the author's page.
import { familyState } from "../../data/fan-tro-wiring";
import type { WiringState } from "../../data/fan-tro-wiring";
import { SOLARIS7_SUPPORT } from "../../data/solaris7-support";
import { SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import type { Solaris7UnitRow } from "../../data/solaris7-units";
import { SOLARIS7_SERVED } from "../../data/solaris7-mordel";
import type { MordelRef } from "../../data/solaris7-mordel";
import { SOLARIS7_WEAPON_BUILT } from "../../data/solaris7-weapon-figures";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import type { ArmoryRow, ArmoryType } from "../../data/solaris7-armories";
import { NUTS_AND_BOLTS, SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7BayRow } from "../../data/solaris7-bays";
import { bayHref, worksWords } from "./archaeology";
import { armoriesState, armoryBuilt, armoryCount, armoryHref, builtWords, armoryOwner, armoryState, armoryTypes } from "./armories";
import { SOURCE_WORDS } from "./SourceMark";
import type { Solaris7Source } from "./SourceMark";

export interface Solaris7Author {
  readonly name: string;
  /** The author's forum bay, where they have one. */
  readonly bay?: Solaris7BayRow;
  /** The armories they kept on the old site, largest first. */
  readonly armories: readonly ArmoryRow[];
  /** Their designs built from pages of the old site that name no armory we have: an Omni counts once. */
  readonly loose: readonly LooseDesign[];
}

/** A built design that is on no saved armory list. */
export interface LooseDesign {
  readonly type: ArmoryType;
  readonly card: boolean;
}

/** Names compared ignoring case, spaces and punctuation. */
export const plainName = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/** The built designs with no armory, whose bay does not hold them either, by their designer's name ("" where the page names none). */
export const isLoose = (row: Solaris7UnitRow): boolean => row[5].length === 0 && !/^solaris7-bay-(?!article-|forum-)/.test(row[0]); // those of an article or the old forum stand in no bay
const OMNI_OF = new Map<string, string>(SOLARIS7_OMNIS.flatMap((row) => row[2].map((id) => [id, row[0]] as const)));
function looseDesigns(): Map<string, { name: string; designs: Map<string, LooseDesign> }> {
  const byName = new Map<string, { name: string; designs: Map<string, LooseDesign> }>();
  const add = (rows: readonly Solaris7UnitRow[], typeOf: (row: Solaris7UnitRow) => ArmoryType) => {
    for (const row of rows.filter(isLoose)) {
      const key = plainName(row[4]);
      const entry = byName.get(key) ?? { name: row[4], designs: new Map<string, LooseDesign>() };
      const design = OMNI_OF.get(row[0]) ?? row[0];
      entry.designs.set(design, { type: typeOf(row), card: row[6] === 1 && entry.designs.get(design)?.card !== false });
      byName.set(key, entry);
    }
  };
  // What Mordel holds counts with the rest: its import brings the unit.
  const served = (...types: MordelRef["unitType"][]) => SOLARIS7_SERVED.filter((one) => types.includes(one.ref.unitType)).map((one) => one.row);
  add([...SOLARIS7_UNITS, ...served("bm", "im")], () => "BattleMech");
  add([...SOLARIS7_VEHICLES, ...SOLARIS7_SUPPORT.map((one) => one.row), ...served("cv")], () => "Vehicle");
  add(SOLARIS7_FIGHTERS, (row) => (/fighter$/.test(row[7] ?? "fighter") ? "Fighter" : "Ship"));
  add(SOLARIS7_SUITS, () => "Battle armor");
  add([...SOLARIS7_PROTOS, ...served("pm")], () => "ProtoMech");
  return byName;
}
const LOOSE = looseDesigns();

/** The old site's designs whose pages name no designer: a page of their own, beside the contest catalog. */
export const UNNAMED_DESIGNER = "Designs with no name on them";
export const SOLARIS7_UNNAMED: Solaris7Author = { name: UNNAMED_DESIGNER, armories: [], loose: [...(LOOSE.get("")?.designs.values() ?? [])] };

function merge(): Solaris7Author[] {
  const byName = new Map<string, { name: string; bay?: Solaris7BayRow; armories: ArmoryRow[]; loose: LooseDesign[] }>();
  for (const bay of SOLARIS7_BAYS) {
    if (bay.author === NUTS_AND_BOLTS) continue;
    byName.set(plainName(bay.author), { name: bay.author, bay, armories: [], loose: [] });
  }
  for (const row of SOLARIS7_ARMORIES) {
    const owner = armoryOwner(row);
    const key = plainName(owner) || `armory:${row[0]}`;
    const entry = byName.get(key) ?? { name: owner || row[1], armories: [], loose: [] };
    entry.armories.push(row);
    byName.set(key, entry);
  }
  for (const [key, { name, designs }] of LOOSE) {
    if (key === "") continue;
    const entry = byName.get(key) ?? { name, armories: [], loose: [] };
    entry.loose.push(...designs.values());
    byName.set(key, entry);
  }
  const size = (author: Solaris7Author) => (author.bay?.works ?? 0) + author.armories.reduce((sum, row) => sum + armoryCount(row), 0) + author.loose.length;
  return [...byName.values()]
    .map((entry) => ({ ...entry, armories: [...entry.armories].sort((a, b) => armoryCount(b) - armoryCount(a)) }))
    .sort((a, b) => size(b) - size(a) || a.name.localeCompare(b.name));
}

/** Every author, with a bay, an armory, a built design or any of them, most content first. The anonymous contest catalog and the unnamed designs are not authors. */
export const SOLARIS7_AUTHORS: readonly Solaris7Author[] = merge();

export const authorByName = (name: string | null): Solaris7Author | undefined =>
  name === null ? undefined : name === UNNAMED_DESIGNER ? SOLARIS7_UNNAMED : SOLARIS7_AUTHORS.find((author) => author.name === name) ?? SOLARIS7_AUTHORS.find((author) => plainName(author.name) === plainName(name));
/** The author who kept an armory. */
export const authorOfArmory = (key: string | null): Solaris7Author | undefined => SOLARIS7_AUTHORS.find((author) => author.armories.some((row) => row[0] === key));
/** An author's page: the old bay address, so links saved before the merge still open it. */
export const authorHref = (name: string): string => bayHref(name);
export const armoryAnchor = (key: string): string => `armory-${key}`;
/** Where an old armory lives now: its section on its author's page (the armory page only sends you there). */
export function armoryAuthorHref(key: string): string {
  const author = authorOfArmory(key);
  return author === undefined ? armoryHref(key) : `${authorHref(author.name)}#${armoryAnchor(key)}`;
}

/** The year an armory's page was saved. */
export const armoryYear = (row: ArmoryRow): string => row[4].slice(0, 4);

/** Where an author's content came from: the new site's bay, the old site's armories, or both. */
export const authorSources = (author: Solaris7Author): Solaris7Source[] => [
  ...(author.bay !== undefined ? (["new-site"] as const) : []),
  ...(author.armories.length > 0 || author.loose.length > 0 ? (["old-armory"] as const) : []),
];

export const authorDesigns = (author: Solaris7Author): number => author.armories.reduce((sum, row) => sum + armoryCount(row), 0);

/** How many designs of an author's armory lists are built. */
export const authorDesignsBuilt = (author: Solaris7Author): number => author.armories.reduce((sum, row) => sum + armoryBuilt(row)[0], 0);

/** "New site: 25 works, 3 built · Old armory: 5 armories, 102 designs, 12 built · 8 more designs built". */
export function authorMeta(author: Solaris7Author): string {
  const parts: string[] = [];
  if (author.bay !== undefined) parts.push(`${SOURCE_WORDS["new-site"]}: ${worksWords(author.bay)}`);
  if (author.armories.length > 0) {
    const designs = authorDesigns(author);
    const armories = author.armories.length === 1 ? "1 armory" : `${String(author.armories.length)} armories`;
    parts.push(`${SOURCE_WORDS["old-armory"]}: ${armories}, ${String(designs)} ${designs === 1 ? "design" : "designs"}, ${builtWords(authorDesignsBuilt(author), designs)}`);
  }
  const { length: loose } = author.loose;
  if (loose > 0) parts.push(parts.length > 0 ? `${String(loose)} more ${loose === 1 ? "design" : "designs"} built` : `${SOURCE_WORDS["old-armory"]}: ${String(loose)} ${loose === 1 ? "design" : "designs"} built`);
  return parts.join(" · ");
}

/** The kinds an author's tile is found under: the bay's kinds and the armories' design types. */
export const authorKinds = (author: Solaris7Author): string[] => [
  ...new Set([...(author.bay?.kinds.map(([kind]) => kind) ?? []), ...author.armories.flatMap((row) => armoryTypes(row).map(([type]) => type)), ...author.loose.map((one) => one.type)]),
];

export const authorState = (author: Solaris7Author): WiringState =>
  familyState([...(author.bay !== undefined ? [author.bay.state] : []), ...author.armories.map(armoryState), ...author.loose.map((one) => (one.card ? "all" : "some"))]);

/** The whole site's mark: the bays, the armories, the designs of neither, and the custom weapons. */
export const solaris7State = (): WiringState =>
  familyState([...SOLARIS7_BAYS.map((bay) => bay.state), armoriesState(), ...[SOLARIS7_UNNAMED, ...SOLARIS7_AUTHORS].flatMap((author) => author.loose.map((one): WiringState => (one.card ? "all" : "some"))), SOLARIS7_WEAPON_BUILT > 0 ? "some" : "none"]);
/** Every built design of no saved list. */
export const SOLARIS7_LOOSE_COUNT = [SOLARIS7_UNNAMED, ...SOLARIS7_AUTHORS].reduce((sum, author) => sum + author.loose.length, 0);

/** The kinds the authors' filter offers: the armory types first, then the bays' kinds. */
export const AUTHOR_KINDS: readonly string[] = [...new Set([...ARMORY_TYPES, ...SOLARIS7_AUTHORS.flatMap(authorKinds)])];
