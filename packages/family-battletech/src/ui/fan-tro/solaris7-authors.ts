// Solaris7's people in one place: each author's forum bay from the later site and the armories they kept on the old one, merged by name. Every entry,
// and every work in it, says which of the two it came from. The armory and bay pages of earlier versions now open the author's page.
import { familyState } from "../../data/fan-tro-wiring";
import type { WiringState } from "../../data/fan-tro-wiring";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import type { ArmoryRow } from "../../data/solaris7-armories";
import { NUTS_AND_BOLTS, SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7BayRow } from "../../data/solaris7-bays";
import { bayHref } from "./archaeology";
import { armoryCount, armoryHref, armoryOwner, armoryState, armoryTypes } from "./armories";
import { SOURCE_WORDS } from "./SourceMark";
import type { Solaris7Source } from "./SourceMark";

export interface Solaris7Author {
  readonly name: string;
  /** The author's forum bay, where they have one. */
  readonly bay?: Solaris7BayRow;
  /** The armories they kept on the old site, largest first. */
  readonly armories: readonly ArmoryRow[];
}

/** Names compared ignoring case, spaces and punctuation. */
export const plainName = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

function merge(): Solaris7Author[] {
  const byName = new Map<string, { name: string; bay?: Solaris7BayRow; armories: ArmoryRow[] }>();
  for (const bay of SOLARIS7_BAYS) {
    if (bay.author === NUTS_AND_BOLTS) continue;
    byName.set(plainName(bay.author), { name: bay.author, bay, armories: [] });
  }
  for (const row of SOLARIS7_ARMORIES) {
    const owner = armoryOwner(row);
    const key = plainName(owner) || `armory:${row[0]}`;
    const entry = byName.get(key) ?? { name: owner || row[1], armories: [] };
    entry.armories.push(row);
    byName.set(key, entry);
  }
  const size = (author: Solaris7Author) => (author.bay?.works ?? 0) + author.armories.reduce((sum, row) => sum + armoryCount(row), 0);
  return [...byName.values()]
    .map((entry) => ({ ...entry, armories: [...entry.armories].sort((a, b) => armoryCount(b) - armoryCount(a)) }))
    .sort((a, b) => size(b) - size(a) || a.name.localeCompare(b.name));
}

/** Every author, bay or armory or both, most content first. The anonymous contest catalog is not an author. */
export const SOLARIS7_AUTHORS: readonly Solaris7Author[] = merge();

export const authorByName = (name: string | null): Solaris7Author | undefined =>
  name === null ? undefined : SOLARIS7_AUTHORS.find((author) => author.name === name) ?? SOLARIS7_AUTHORS.find((author) => plainName(author.name) === plainName(name));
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
  ...(author.armories.length > 0 ? (["old-armory"] as const) : []),
];

export const authorDesigns = (author: Solaris7Author): number => author.armories.reduce((sum, row) => sum + armoryCount(row), 0);

/** "New site: 25 works · Old armory: 5 armories, 102 designs". */
export function authorMeta(author: Solaris7Author): string {
  const parts: string[] = [];
  if (author.bay !== undefined) parts.push(`${SOURCE_WORDS["new-site"]}: ${String(author.bay.works)} ${author.bay.works === 1 ? "work" : "works"}`);
  if (author.armories.length > 0) {
    const designs = authorDesigns(author);
    const armories = author.armories.length === 1 ? "1 armory" : `${String(author.armories.length)} armories`;
    parts.push(`${SOURCE_WORDS["old-armory"]}: ${armories}, ${String(designs)} ${designs === 1 ? "design" : "designs"}`);
  }
  return parts.join(" · ");
}

/** The kinds an author's tile is found under: the bay's kinds and the armories' design types. */
export const authorKinds = (author: Solaris7Author): string[] => [
  ...new Set([...(author.bay?.kinds.map(([kind]) => kind) ?? []), ...author.armories.flatMap((row) => armoryTypes(row).map(([type]) => type))]),
];

export const authorState = (author: Solaris7Author): WiringState =>
  familyState([...(author.bay !== undefined ? [author.bay.state] : []), ...author.armories.map(armoryState)]);

/** The kinds the authors' filter offers: the armory types first, then the bays' kinds. */
export const AUTHOR_KINDS: readonly string[] = [...new Set([...ARMORY_TYPES, ...SOLARIS7_AUTHORS.flatMap(authorKinds)])];
