// An edition declared as the differences from its next-newer neighbour (plan 1998, task 1). The edition's own file holds only the keys it drops, the keys it adds, a page map and the rule fields that
// differ; every figure it shares is read from the base and every cite is mapped to the page of its own book. Pure functions over plain data: nothing here reads the catalog or a ruleset at run time.
import type { RulesLevel } from "./chassis";
import type { EditionRules } from "./master-rules";
import type { PlatoonEntry, SuitEntry } from "./master-rules-units";
import type { ListedBy, Ruleset } from "./rulesets";

export type DeepPartial<T> = { [K in keyof T]?: NonNullable<T[K]> extends readonly unknown[] ? T[K] : NonNullable<T[K]> extends object ? DeepPartial<NonNullable<T[K]>> : T[K] };

export interface ListDiff {
  /** Keys the base lists and this edition does not. */
  minus?: readonly string[];
  /** Instead of `minus`, for an edition that keeps a small part of the base's list: only these keys are kept. Never with `minus`. */
  only?: readonly string[];
  /** Keys this edition lists and the base does not, each with its printed page, and the book's title where that page is printed in another book than
   * the edition's own (CityTech's Weapons Table, its three autocannon, p. 34), and its level where that is not the ordinary one. */
  plus?: readonly (readonly [key: string, page: number, book?: string, level?: RulesLevel])[];
}

export interface PageMap {
  /** Base printed page to this book's printed page, or "absent" where the book has nothing on it. */
  map: Readonly<Record<number, number | "absent">>;
  /** A list key ("srm-6-is", "suit:sloth") or a data key ("bv1.INERT_AMMO", "play:damage-transfer"): its own page where the map's would be wrong. */
  byKey?: Readonly<Record<string, number | "absent">>;
  /** A dotted path in EditionRules ("vehicle.checkPages.type", "munitionFills.2"): its own page, "absent" to take the key (or the array item) out, or "own"
   * for a subtree whose pages are this book's own rather than the base's carried over (an edition's fixed units, printed on its own pages). */
  byPath?: Readonly<Record<string, number | "absent" | "own">>;
}

export interface EditionDiff {
  edition: string;
  base: string;
  name: string;
  book: string;
  printing: string;
  errata?: string;
  /** The edition's books, where it has more than the one play and construction book (BattleTech, Second Edition with CityTech, 1986). Absent: one book
   * for play and construction, as Master Rules is. */
  books?: readonly { role: "play" | "construction" | "companion"; title: string; printing: string; errata?: string }[];
  pages?: PageMap;
  equipment?: ListDiff;
  parts?: ListDiff;
  unitTypes?: ListDiff;
  /** Unit types the edition builds that its base does not list at all, by id and the name the new-unit form shows: the Rules of Warfare's own
   * one-page fighter (p. 70), where the base's books have no such family. */
  newUnitTypes?: readonly { id: string; name: string }[];
  /** The edition's second book, the one its Level Three material comes from (Maximum Tech, 1999 against Maximum Tech, Revised): declared
   * against the base's second book, whose pages, rows, parts and rules it carries under its own title. Absent: the edition has no second book. */
  levelThree?: CompanionDiff;
  /** Unit types declared but not built yet (ready: false); the field goes once it is empty. */
  notReady?: readonly string[];
  /** Set where the book prints no Battle Value of any kind (BattleTech, Fourth Edition, 1996): the edition answers no label and shows no figure, whatever its base's system. */
  noBattleValue?: true;
  /** The ruleset's own fields that differ (its ladder, and what an edition calls a level). */
  ruleset?: { levels?: readonly RulesLevel[]; levelLabels?: Partial<Record<RulesLevel, string>> };
  /** The tech bases the book builds, where it builds fewer than its base's: the Fourth Edition's 3025 technology is Inner Sphere alone (r.p4). */
  techBases?: readonly Ruleset["techBases"][number][];
  rules?: DeepPartial<EditionRules>;
  /** The fixed infantry and battle armor entries this edition prints on another page than the map gives them, by entry id, each holding only what differs.
   * Merged after the pages are mapped, so an entry's pages here are the pages of this edition's book. */
  unitOverlays?: Readonly<Record<string, Partial<SuitEntry | PlatoonEntry>>>;
  /** Dotted paths of base subtrees this edition does not have ("levelThree", "protomech", "cost.levelThree"). */
  drop?: readonly string[];
  bv1?: { tagMinus?: readonly string[] };
}

/** A second book declared against the base edition's second book: its title and printing, the map of the base's printed pages to its own, and what
 * it lists or rules differently. Its Level Three rules, rows and parts are the base's, carried to this book (its pages mapped, its cites renamed). */
export interface CompanionDiff {
  book: string;
  printing?: string;
  /** The base companion's printed page to this book's. The identity where the two printings number every page alike (Maximum Tech, 1999). */
  pages?: PageMap;
  /** The rows of the base companion's list this book does not print, and those only it prints, each with its page, at the base companion's level. */
  equipment?: ListDiff;
  parts?: ListDiff;
  /** What differs of the companion's Level Three rules, merged before its pages are mapped, so its numbers are the base companion's pages. */
  rules?: DeepPartial<NonNullable<EditionRules["levelThree"]>>;
  vehicle?: DeepPartial<NonNullable<NonNullable<EditionRules["vehicle"]>["levelThree"]>>;
  cost?: DeepPartial<NonNullable<NonNullable<EditionRules["cost"]>["levelThree"]>>;
}

const has = (record: object | undefined, key: string | number): boolean => record !== undefined && Object.hasOwn(record, key);

/** The page a base page becomes: the path's own entry, else the key's, else the map's. "absent": the book has none. undefined: nothing says (the caller throws, naming what it was mapping). With no map at all
 * the page is its own (an edition with no base to map from). */
export function mapPage(pages: PageMap | undefined, basePage: number, at?: { key?: string; path?: string }): number | "absent" | undefined {
  if (pages === undefined) return basePage;
  if (at?.path !== undefined && has(pages.byPath, at.path)) {
    const page = pages.byPath?.[at.path];
    // "own" names a subtree the walk leaves alone; it is no page answer for one number inside it.
    if (page !== "own") return page;
  }
  if (at?.key !== undefined && has(pages.byKey, at.key)) return pages.byKey?.[at.key];
  return has(pages.map, basePage) ? pages.map[basePage] : undefined;
}

/** The base's own listings (never another book's, such as Maximum Tech's) carried to this edition: each at its level, with `diff.book` and the mapped page; then `minus` or `only` applied, then `plus` added at the
 * ordinary level. `only` and `minus` together throw. A key named by `minus` or `only` that the base does not list throws too, so a mistyped id cannot pass for a difference. */
export function deriveList(base: ReadonlyMap<string, ListedBy>, list: ListDiff | undefined, diff: Pick<EditionDiff, "book" | "pages">, baseBook: string, ordinary: RulesLevel): Map<string, ListedBy> {
  if (list?.only !== undefined && list.minus !== undefined) throw new Error(`A list names \`only\` (${list.only.slice(0, 3).join(", ")}...) and \`minus\` (${list.minus.slice(0, 3).join(", ")}...) together; an edition uses one of them.`);
  for (const key of [...(list?.minus ?? []), ...(list?.only ?? [])]) if (!base.has(key)) throw new Error(`${key}: named by \`minus\` or \`only\`, but the base does not list it`);
  const drop = new Set(list?.minus);
  const keep = list?.only === undefined ? undefined : new Set(list.only);
  const out = new Map<string, ListedBy>();
  for (const [key, by] of base) {
    if (by.book !== baseBook || drop.has(key) || (keep !== undefined && !keep.has(key))) continue;
    const page = mapPage(diff.pages, by.page, { key });
    if (page === "absent") continue;
    if (page === undefined) throw new Error(`${key}: base page ${String(by.page)} has no page in the map of ${diff.book}`);
    out.set(key, { level: by.level, book: diff.book, page });
  }
  for (const [key, page, book, level] of list?.plus ?? []) out.set(key, { level: level ?? ordinary, book: book ?? diff.book, page });
  return out;
}

type Plain = Record<string, unknown>;
const isPlain = (value: unknown): value is Plain => typeof value === "object" && value !== null && !Array.isArray(value);
const clone = <T>(value: T): T => structuredClone(value);
/** A key whose number (or numbers) are printed pages: `page`, `*Page`, `pages`, `*Pages`, and a cost table's `tables`. */
const isPageKey = (key: string): boolean => key === "page" || key === "pages" || key === "tables" || key.endsWith("Page") || key.endsWith("Pages");
/** An object that only cites a page of a book (`{ book, page }`): the cite of another book stays as it is. */
const isCite = (value: Plain): boolean => Object.keys(value).every((key) => key === "book" || key === "page" || key === "pages");

interface Walk {
  diff: Pick<EditionDiff, "book" | "pages">;
  baseBook: string;
  /** Numbers set by `byPath`: the walk leaves them as they are. */
  settled: Map<object, Set<string>>;
}

const mapNumber = (value: number, path: string, walk: Walk): number | "absent" => {
  const page = mapPage(walk.diff.pages, value, { path });
  if (page === undefined) throw new Error(`${path}: base page ${String(value)} has no page in the map of ${walk.diff.book}`);
  return page;
};

/** Maps the page numbers a page-named key holds: a number, a list of them, or a record of them. Returns "absent" for a single page the book lacks. */
function mapPages(value: unknown, path: string, walk: Walk): unknown {
  if (typeof value === "number") return mapNumber(value, path, walk);
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const [i, item] of value.entries()) {
      const next = typeof item === "number" ? mapNumber(item, `${path}.${String(i)}`, walk) : walkValue(item, `${path}.${String(i)}`, walk);
      if (next !== "absent") out.push(next);
    }
    return out;
  }
  if (isPlain(value)) {
    for (const [key, entry] of Object.entries(value)) {
      if (walk.settled.get(value)?.has(key)) continue;
      const next = typeof entry === "number" ? mapNumber(entry, `${path}.${key}`, walk) : mapPages(entry, `${path}.${key}`, walk);
      if (next === "absent") delete value[key];
      else value[key] = next;
    }
    return value;
  }
  return value;
}

function walkValue(value: unknown, path: string, walk: Walk): unknown {
  if (Array.isArray(value)) {
    const out: unknown[] = [];
    for (const [i, item] of value.entries()) {
      const hadPage = isPlain(item) && has(item, "page");
      const next = walkValue(item, `${path}.${String(i)}`, walk);
      // An entry whose own page the book lacks is an entry the book lacks.
      if (!(hadPage && isPlain(next) && !has(next, "page"))) out.push(next);
    }
    return out;
  }
  if (!isPlain(value)) return value;
  // A block borrowed from an older book (the Land-Air 'Mech): its pages are that book's own, so the walk leaves it.
  if (typeof value.borrowedFrom === "string") return value;
  if (typeof value.book === "string" && value.book !== walk.baseBook) {
    if (isCite(value)) return value;
    throw new Error(`${path}: a subtree of ${value.book}, not of ${walk.baseBook}; drop it or give it a map of its own`);
  }
  for (const [key, entry] of Object.entries(value)) {
    const at = path === "" ? key : `${path}.${key}`;
    if (walk.settled.get(value)?.has(key)) continue;
    if (isPageKey(key) && (typeof entry === "number" || Array.isArray(entry) || isPlain(entry))) {
      const next = mapPages(entry, at, walk);
      if (next === "absent") delete value[key];
      else value[key] = next;
    } else value[key] = walkValue(entry, at, walk);
  }
  return value;
}

const segmentsOf = (path: string): string[] => path.split(".");

/** The parent and the last key a dotted path names; throws where the path leads nowhere. */
function locate(root: Plain, path: string, what: string): { parent: Plain | unknown[]; key: string } {
  const segments = segmentsOf(path);
  let at: unknown = root;
  for (const segment of segments.slice(0, -1)) {
    at = Array.isArray(at) ? at[Number(segment)] : isPlain(at) && has(at, segment) ? at[segment] : undefined;
    if (at === undefined || typeof at !== "object" || at === null) throw new Error(`${what} "${path}" resolves to nothing`);
  }
  const key = segments[segments.length - 1] ?? "";
  const found = Array.isArray(at) ? Number(key) < at.length : isPlain(at) && has(at, key) && at[key] !== undefined;
  if (!found) throw new Error(`${what} "${path}" resolves to nothing`);
  return { parent: at as Plain | unknown[], key };
}

function merge(target: Plain, patch: Plain): void {
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    const there = target[key];
    if (isPlain(value) && isPlain(there)) merge(there, value);
    else target[key] = clone(value);
  }
}

/** The base's second book carried to this edition's: each of its three subtrees (`levelThree`, `vehicle.levelThree`, `cost.levelThree`) takes the
 * diff's changes for it, has its pages mapped through the companion map and takes this book's title, and is then left out of the main walk. */
function applyCompanion(root: Plain, base: EditionRules, diff: EditionDiff, settled: Map<object, Set<string>>): void {
  const companion = diff.levelThree;
  if (companion === undefined) return;
  const from = base.levelThree?.book;
  if (from === undefined) throw new Error(`levelThree: ${diff.base} has no second book to derive from`);
  const paths = [["levelThree", companion.rules], ["vehicle.levelThree", companion.vehicle], ["cost.levelThree", companion.cost]] as const;
  for (const [path, patch] of paths) {
    const { parent, key } = locate(root, path, "levelThree");
    if (Array.isArray(parent)) throw new Error(`levelThree "${path}": the second book's rules are an object`);
    const subtree = parent[key];
    if (!isPlain(subtree)) throw new Error(`levelThree "${path}": not an object`);
    if (patch !== undefined) merge(subtree, patch as Plain);
    walkValue(subtree, path, { diff: { book: companion.book, pages: companion.pages }, baseBook: from, settled: new Map() });
    subtree.book = companion.book;
    settled.set(parent, (settled.get(parent) ?? new Set<string>()).add(key));
  }
}

/** The fixed entries (units) an edition lists: each is a part of the edition's list (`suit:id`, `platoon:id`), so an entry whose part `parts.minus` takes
 * out is not in this edition's book. */
function dropUnitEntries(root: Plain, minus: readonly string[]): void {
  const units = root.units;
  if (!isPlain(units) || minus.length === 0) return;
  const gone = new Set(minus);
  for (const [list, prefix] of [["suits", "suit:"], ["platoons", "platoon:"]] as const) {
    const block = units[list];
    if (!isPlain(block) || !Array.isArray(block.entries)) continue;
    block.entries = block.entries.filter((entry: unknown) => !(isPlain(entry) && typeof entry.id === "string" && gone.has(`${prefix}${entry.id}`)));
  }
}

/** `diff.unitOverlays` merged into the entries it names (the pages and notes this edition's book prints differently). Throws on an entry the edition has none of. */
function applyUnitOverlays(root: Plain, overlays: Readonly<Record<string, Partial<SuitEntry | PlatoonEntry>>> | undefined): void {
  if (overlays === undefined) return;
  const units = root.units;
  if (!isPlain(units)) throw new Error("unitOverlays: the edition lists no fixed entries (units) to overlay");
  const entries: Plain[] = [];
  for (const list of ["suits", "platoons"]) {
    const block = units[list];
    if (isPlain(block) && Array.isArray(block.entries)) entries.push(...block.entries.filter(isPlain));
  }
  for (const [id, patch] of Object.entries(overlays)) {
    const entry = entries.find((candidate) => candidate.id === id);
    if (entry === undefined) throw new Error(`unitOverlays: no entry "${id}" in ${String(root.book)}`);
    merge(entry, patch as Plain);
  }
}

/** The edition's rules from the base's: `diff.drop` taken out, `diff.rules` deep-merged (arrays replace), every page field mapped (a number under a key `page`, `*Page`, `pages`, `*Pages` or `tables`, and the
 * `{ book, page }` of the base book), `byPath` applied ("absent" removes the key or the array item), and the second book carried where the diff declares one. `book` and `name` come from the diff. Throws on a page with
 * no map entry, a `byPath` or `drop` that resolves to nothing, and a remaining subtree of another book (Maximum Tech's `levelThree` without a `levelThree` companion declaration). */
export function deriveRules(base: EditionRules, diff: EditionDiff): EditionRules {
  const root = clone(base) as unknown as Plain;
  for (const path of diff.drop ?? []) {
    const { parent, key } = locate(root, path, "drop");
    if (Array.isArray(parent)) parent.splice(Number(key), 1);
    else delete parent[key];
  }
  const settled = new Map<object, Set<string>>();
  const removals: { parent: unknown[]; index: number }[] = [];
  // The patch is merged before `byPath` is applied, so a path may name a subtree the patch adds (a rule field the base has not, such as the
  // Fourth Edition's tonnage). The patch's own page numbers are base pages too (a reason or a cite it writes in the base book's pages), so it
  // is merged before the walk maps every page key.
  if (diff.rules !== undefined) merge(root, diff.rules as Plain);
  for (const [path, page] of Object.entries(diff.pages?.byPath ?? {})) {
    const { parent, key } = locate(root, path, "byPath");
    if (page === "absent") {
      if (Array.isArray(parent)) removals.push({ parent, index: Number(key) });
      else delete parent[key];
    } else if (page === "own") {
      // A subtree whose pages are this book's own, not the base's pages carried over (an edition's fixed units): the walk leaves it as it is.
      const value = Array.isArray(parent) ? parent[Number(key)] : parent[key];
      if (typeof value !== "object" || value === null) throw new Error(`byPath "${path}": "own" names a subtree, and this is not one`);
      settled.set(parent, (settled.get(parent) ?? new Set<string>()).add(key));
    } else {
      if (Array.isArray(parent)) throw new Error(`byPath "${path}": a page cannot be set on an array item; map the item's own page field`);
      parent[key] = page;
      settled.set(parent, (settled.get(parent) ?? new Set<string>()).add(key));
    }
  }
  // Highest index first, so an earlier removal does not move a later one.
  for (const { parent, index } of removals.sort((a, b) => b.index - a.index)) parent.splice(index, 1);
  applyCompanion(root, base, diff, settled);
  walkValue(root, "", { diff, baseBook: base.book, settled });
  dropUnitEntries(root, diff.parts?.minus ?? []);
  applyUnitOverlays(root, diff.unitOverlays);
  root.book = diff.book;
  root.name = diff.name;
  return root as unknown as EditionRules;
}

function equal(a: unknown, b: unknown): boolean {
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, i) => equal(item, b[i]));
  if (isPlain(a) && isPlain(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => has(b, key) && equal(a[key], b[key]));
  }
  return a === b;
}

/** The patch's leaf paths whose value deep-equals the base's: an edition holds only what differs. Arrays are leaves. */
export function repeatsBase<T extends object>(base: T, patch: DeepPartial<T>): string[] {
  const found: string[] = [];
  const visit = (there: unknown, patched: Plain, path: string): void => {
    for (const [key, value] of Object.entries(patched)) {
      const at = path === "" ? key : `${path}.${key}`;
      const mine = isPlain(there) && has(there, key) ? there[key] : undefined;
      if (isPlain(value)) visit(mine, value, at);
      else if (mine !== undefined && equal(mine, value)) found.push(at);
    }
  };
  visit(base, patch as Plain, "");
  return found;
}

/** A ruleset declared against another: `base` is the ruleset of the edition `diff.base` names. Lists, rules, the ladder and the words of each level are derived from it; the base edition, the page map and the
 * rest of the ruleset are carried. A level the new ladder lacks has no label or text; a text citing another book than the one of the base is an error. */
export function deriveRuleset(base: Ruleset, diff: EditionDiff): Ruleset {
  // The diff names its base, and data/editions.ts and data/rulesets.ts each pass one in: a base the diff does not name is refused here.
  if (base.edition !== diff.base) throw new Error(`${diff.edition} is declared against ${diff.base}, not ${base.edition ?? "an edition with no id"}`);
  if (base.rules === undefined) throw new Error(`${diff.base}: the base has no rules to derive from`);
  const baseBook = base.rules.book;
  const levels = diff.ruleset?.levels === undefined ? [...base.levels] : [...diff.ruleset.levels];
  const companion = diff.levelThree;
  const companionBase = base.rules.levelThree?.book;
  const mapCite = (cite: { book: string; page: number }, what: string): { book: string; page: number } | undefined => {
    // A level's own words may be the second book's (Level Three is Maximum Tech's): its page goes through the companion's map.
    if (companion !== undefined && companionBase !== undefined && cite.book === companionBase) {
      const page = mapPage(companion.pages, cite.page, { key: what });
      if (page === undefined) throw new Error(`${what}: base page ${String(cite.page)} has no page in the map of ${companion.book}`);
      return page === "absent" ? undefined : { book: companion.book, page };
    }
    if (cite.book !== baseBook) throw new Error(`${what}: cites ${cite.book}, not ${baseBook}; drop the level or give it a text of its own`);
    const page = mapPage(diff.pages, cite.page, { key: what });
    if (page === undefined) throw new Error(`${what}: base page ${String(cite.page)} has no page in the map of ${diff.book}`);
    return page === "absent" ? undefined : { book: diff.book, page };
  };
  const levelText: NonNullable<Ruleset["levelText"]> = {};
  for (const level of levels) {
    const text = base.levelText?.[level];
    const cite = text === undefined ? undefined : mapCite(text.cite, `levelText.${level}`);
    if (text !== undefined && cite !== undefined) levelText[level] = { description: text.description, cite };
  }
  const levelLabels: NonNullable<Ruleset["levelLabels"]> = {
    ...Object.fromEntries(Object.entries(base.levelLabels ?? {}).filter(([level]) => levels.includes(level as RulesLevel))),
    ...diff.ruleset?.levelLabels,
  };
  const listCite = base.listCite === undefined || base.listCite.book !== baseBook ? undefined : mapCite(base.listCite, "listCite");
  const equipment = deriveList(base.equipment ?? new Map(), diff.equipment, diff, baseBook, "standard");
  const parts = deriveList(base.parts ?? new Map(), diff.parts, diff, baseBook, "standard");
  // The second book's own rows and parts, at its level, under its title (Maximum Tech, 1999); the rows whose weight comes from the catalog row's book keep that book's cite.
  if (companion !== undefined && companionBase !== undefined) {
    const level = base.rules.levelThree?.level ?? "experimental";
    const carry = (into: Map<string, ListedBy>, from: ReadonlyMap<string, ListedBy>, list: ListDiff | undefined): void => {
      for (const [key, by] of deriveList(from, list, { book: companion.book, pages: companion.pages }, companionBase, level)) if (!into.has(key)) into.set(key, by);
      for (const [key, by] of from) if (by.weightFrom === true && by.level === level && !into.has(key)) into.set(key, by);
    };
    carry(equipment, base.equipment ?? new Map(), companion.equipment);
    carry(parts, base.parts ?? new Map(), companion.parts);
  }
  const rules = deriveRules(base.rules, diff);
  return {
    ...base,
    edition: diff.edition,
    base: diff.base,
    pageMap: diff.pages,
    levels,
    // A book that prints no price and borrows none (BattleTech, Second Edition) shows no cost at all, as it shows no Battle Value.
    cost: rules.cost !== undefined || rules.costBorrowed !== undefined,
    levelLabels,
    levelText,
    ...(diff.techBases === undefined ? {} : { techBases: [...diff.techBases] }),
    listCite,
    equipment,
    parts,
    rules,
    // What the older book leaves out of the BV1 note A (data/bv1.ts `bv1Book`); a later derivation still reads the newest declaration's list.
    bv1: diff.bv1 === undefined ? base.bv1 : { ...base.bv1, ...diff.bv1 },
  };
}
