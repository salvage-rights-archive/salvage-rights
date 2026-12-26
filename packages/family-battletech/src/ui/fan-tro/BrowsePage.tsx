// A long list browsed by type, by source or by creator: groups, kinds and a search over all of them. Every choice is in the address, so Back returns to
// it and a link can be shared. The Fan units, the Fan equipment and the Personnel gear are such lists.
import { useId, useMemo } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { clampPage, filterRows, searchWords, useAddressSearch } from "@salvage-rights/shared";
import type { ListRow } from "@salvage-rights/shared";
import { useWide } from "../frame/useWide";
import "../classic.scss";
import "./fan-tro.scss";

const ROWS_SHOWN = 10;
const NAMES_SHOWN = 24;
const number = (n: number): string => n.toLocaleString("en-US");

/** A thing of the list, with what the three ways to browse sort it by. */
export interface BrowseRow extends ListRow {
  /** Its one home among the groups. */
  readonly kind: string;
  readonly makers: readonly string[];
  readonly designers: readonly string[];
  /** The middle column: its mass, or what it takes to carry. */
  readonly figure: string;
  /** The last column, left out on a phone. */
  readonly by: string;
}
export interface BrowseGroup {
  readonly name: string;
  readonly kinds: readonly string[];
}
/** One more picker beside the search box. */
export interface BrowseFilter<Row extends BrowseRow> {
  readonly param: string;
  readonly label: string;
  readonly all: string;
  readonly options: readonly { readonly value: string; readonly name: string }[];
  readonly of: (row: Row) => string;
  /** The one kind that has it. Absent: every kind. */
  readonly kind?: string;
}
interface Props<Row extends BrowseRow> {
  readonly title: string;
  readonly rows: readonly Row[];
  readonly groups: readonly BrowseGroup[];
  readonly noun: readonly [one: string, many: string];
  readonly searchLabel: string;
  readonly filter: BrowseFilter<Row>;
  readonly page: string;
  /** The browse modes it has. Absent: all three. */
  readonly modes?: readonly Mode[];
  readonly toOf?: (row: Row, words: readonly string[]) => string | undefined;
  /** Under the search box: that more rows are on their way, or why they are not. */
  readonly loading?: ReactNode;
  readonly about: ReactNode;
}

type Mode = "type" | "source" | "creator";
const MODES: readonly { readonly id: Mode; readonly name: string }[] = [
  { id: "type", name: "By type" },
  { id: "source", name: "By source" },
  { id: "creator", name: "By creator" },
];
/** Who each list of names is of: the address's word for a name, and the names a row is under. */
const NAMES = {
  source: { param: "maker", one: "source", many: "sources", of: (row: BrowseRow) => row.makers },
  creator: { param: "creator", one: "creator", many: "creators", of: (row: BrowseRow) => row.designers },
} as const;

/** How many rows each value has. */
function tally<T>(rows: readonly BrowseRow[], valuesOf: (row: BrowseRow) => readonly T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const row of rows) for (const value of valuesOf(row)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}
interface Choice {
  readonly value: string;
  readonly name: string;
  readonly count?: number;
}
/** One choice of a few: a row of buttons where there is room for it, else a picker. */
function Choices({ label, choices, chosen, onChoose, buttons, minor = false, all }: { label: string; choices: readonly Choice[]; chosen: string; onChoose: (value: string) => void; buttons: boolean; minor?: boolean; all?: string }) {
  if (!buttons) return <Picker label={label} choices={choices} chosen={chosen} onChoose={onChoose} all={all} />;
  return (
    <div role="group" aria-label={label} className={minor ? "ft-choices ft-choices--minor" : "ft-choices"}>
      {choices.map(({ value, name, count }) => (
        <button key={value} type="button" aria-pressed={value === chosen} onClick={() => { onChoose(value === chosen && all !== undefined ? "" : value); }}>
          {name}
          {count !== undefined && <span> {number(count)}</span>}
        </button>
      ))}
    </div>
  );
}
function Picker({ label, choices, chosen, onChoose, all }: { label: string; choices: readonly Choice[]; chosen: string; onChoose: (value: string) => void; all?: string | undefined }) {
  const id = useId();
  return (
    <div className="sr-list__filter">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={chosen} onChange={(event) => { onChoose(event.target.value); }}>
        {(all !== undefined || chosen === "") && <option value="">{all ?? "All"}</option>}
        {choices.map(({ value, name, count }) => (
          <option key={value} value={value}>
            {count === undefined ? name : `${name} (${number(count)})`}
          </option>
        ))}
      </select>
    </div>
  );
}

function Pager({ page, pages, turn }: { page: number; pages: number; turn: (to: number) => void }) {
  if (pages < 2) return null;
  return (
    <nav className="sr-pager" aria-label="Pages of the list">
      <button type="button" className="sr-button sr-button--secondary" aria-label="Previous page" disabled={page === 1} onClick={() => { turn(page - 1); }}>
        Previous
      </button>
      <button type="button" className="sr-button" aria-label="Next page" disabled={page === pages} onClick={() => { turn(page + 1); }}>
        Next
      </button>
    </nav>
  );
}

export default function BrowsePage<Row extends BrowseRow>({ title, rows, groups, noun, searchLabel, filter, page: home, modes = ["type", "source", "creator"], toOf, loading, about }: Props<Row>) {
  const id = useId();
  const { pathname, search } = useLocation();
  const { params, text, set } = useAddressSearch();
  const wide = useWide();

  const nameCounts = useMemo(
    () => ({
      source: [...tally(rows, NAMES.source.of)].sort(([a, m], [b, n]) => n - m || a.localeCompare(b, "en")),
      creator: [...tally(rows, NAMES.creator.of)].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })),
    }),
    [rows],
  );
  /** A kind with nothing in it has no button. */
  const there = useMemo(() => {
    const kindsThere = new Set(rows.map((row) => row.kind));
    return groups.map(({ name, kinds }) => ({ name, kinds: kinds.filter((kind) => kindsThere.has(kind)) })).filter(({ kinds }) => kinds.length > 0);
  }, [rows, groups]);

  const query = params.get("q") ?? "";
  const words = searchWords(query);
  const by = params.get("by");
  const mode: Mode = params.has("creator") || by === "creator" ? "creator" : params.has("maker") || by === "source" ? "source" : "type";

  // Every choice below that the page does not have (an old link) is no choice.
  const who = mode === "type" ? "" : (nameCounts[mode].find(([name]) => name === params.get(NAMES[mode].param))?.[0] ?? "");
  const picking = mode !== "type" && who === "";
  const type = params.get("type") ?? "";
  const listed = rows.filter((row) => (picking || mode === "type" || NAMES[mode].of(row).includes(who)) && (type === "" || (row.values?.["type"]?.includes(type) ?? false)));
  const matching = filterRows(listed, picking ? [] : words, {});

  const kinds = tally(matching, (row) => [row.kind]);
  const askedKind = there.flatMap((group) => group.kinds).find((kind) => kind === params.get("kind"));
  const askedGroup = there.find(({ name }) => name === (askedKind === undefined ? params.get("group") : there.find((one) => one.kinds.includes(askedKind))?.name));
  // Words are looked for in every group until one is chosen. Without either, the list opens on its first kind.
  const start = mode === "type" && words.length === 0 && type === "" ? there[0] : undefined;
  const group = askedGroup ?? start;
  const kind = askedKind ?? (words.length === 0 && mode === "type" ? group?.kinds[0] : undefined);
  const filtering = !picking && (filter.kind === undefined || filter.kind === kind);
  const only = filtering ? (filter.options.find((one) => one.value === params.get(filter.param))?.value ?? "") : "";

  const inGroup = matching.filter((row) => (kind === undefined ? group === undefined || group.kinds.includes(row.kind) : row.kind === kind));
  const found = only === "" ? inGroup : inGroup.filter((row) => filter.of(row) === only);
  const names = picking ? nameCounts[mode].filter(([name]) => words.every((word) => name.toLowerCase().includes(word))) : [];

  const [size, total] = picking ? [wide ? NAMES_SHOWN : ROWS_SHOWN, names.length] : [ROWS_SHOWN, found.length];
  const pages = Math.max(1, Math.ceil(total / size));
  const page = clampPage(params.get("p"), pages);
  const turn = (to: number) => { set({ p: to === 1 ? "" : String(to) }); };
  const from = (page - 1) * size;

  const countOf = (kindsOfGroup: readonly string[]): number => kindsOfGroup.reduce((sum, one) => sum + (kinds.get(one) ?? 0), 0);
  const kindChoices = (group?.kinds ?? there.flatMap((one) => one.kinds)).filter((one) => mode === "type" ? group !== undefined : kinds.has(one)).map((one) => ({ value: one, name: one, count: kinds.get(one) ?? 0 }));

  const told = (one: string, many: string): string => `${number(total)} ${total === 1 ? one : many}.${pages > 1 ? ` Page ${String(page)} of ${number(pages)}.` : ""}`;
  const status = picking ? (total === 0 ? `No ${NAMES[mode].one} matches.` : told(NAMES[mode].one, NAMES[mode].many)) : total === 0 ? `No ${noun[0]} matches.` : told(...noun);

  let list: ReactNode = null;
  if (picking) {
    const { param, many } = NAMES[mode];
    list = (
      <ul className="ft-names" aria-label={`All ${many}`}>
        {names.slice(from, from + size).map(([name, count]) => (
          <li key={name}>
            <Link to={`${home}?${param}=${encodeURIComponent(name)}`}>
              <span>{name}</span> <span>{number(count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  } else if (total > 0) {
    list = (
      <ul className="ft-listing" aria-label={title}>
        {found.slice(from, from + size).map((row) => (
          <li key={row.id}>
            <Link className="ft-listed" to={toOf?.(row, words) ?? row.to ?? home} state={{ from: `${pathname}${search}`, label: title }}>
              <span className="ft-listed__name">
                <span className="sr-row__name">{row.name}</span>
                {row.mark}
              </span>{" "}
              <span className="ft-listed__mass">
                {row.figure}
                {kind === undefined && <span className="ft-listed__kind">, {row.kind}</span>}
              </span>{" "}
              <span className="ft-listed__by">{row.by}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="sr-page sr-listpage ft-browse">
      <div className="ft-browse__top">
        <h1>{title}</h1>
        <Choices
          label="Browse"
          buttons
          choices={MODES.filter((one) => modes.includes(one.id)).map((one) => ({ value: one.id, name: one.name }))}
          chosen={mode}
          onChoose={(to) => { set({ by: to === "type" ? "" : to, maker: "", creator: "", type: "", group: "", kind: "", [filter.param]: "", q: "", p: "" }); }}
        />
      </div>
      {mode === "type" && (
        <div className={wide ? "ft-browse__groups" : "ft-browse__pickers"}>
          {there.length > 1 && (
            <Choices
              label="Group"
              buttons={wide}
              choices={there.map(({ name, kinds: own }) => ({ value: name, name, count: countOf(own) }))}
              chosen={group?.name ?? ""}
              {...(words.length > 0 ? { all: "All groups" } : {})}
              onChoose={(to) => { set({ group: to, kind: "", [filter.param]: "", p: "" }); }}
            />
          )}
          {group !== undefined && (
            <Choices
              label="Kind"
              buttons={wide}
              minor
              choices={kindChoices}
              chosen={kind ?? ""}
              {...(words.length > 0 ? { all: "All kinds" } : {})}
              onChoose={(to) => { set({ group: group.name, kind: to, [filter.param]: "", p: "" }); }}
            />
          )}
        </div>
      )}
      <div className="ft-browse__panel">
        <div className="sr-list__controls ft-browse__controls">
          <div className="sr-list__search">
            <label htmlFor={id}>{picking ? `Search the ${NAMES[mode].many}` : searchLabel}</label>
            {/* Words are looked for in every group: a choice made before is let go. */}
            <input id={id} type="search" autoComplete="off" value={text} onChange={(event) => { set({ q: event.target.value, p: "", ...(mode === "type" ? { group: "", kind: "", [filter.param]: "" } : {}) }); }} />
          </div>
          {mode !== "type" && !picking && (
            <>
              <Picker label={mode === "source" ? "Source" : "Creator"} all={`All ${NAMES[mode].many}`} choices={nameCounts[mode].map(([name, count]) => ({ value: name, name, count }))} chosen={who} onChoose={(to) => { set({ [NAMES[mode].param]: to, by: mode, type: "", kind: "", [filter.param]: "", q: "", p: "" }); }} />
              <Picker label="Kind" all="All kinds" choices={kindChoices} chosen={kind ?? ""} onChoose={(to) => { set({ kind: to, [filter.param]: "", p: "" }); }} />
            </>
          )}
          {filtering && <Picker label={filter.label} all={filter.all} choices={filter.options} chosen={only} onChoose={(to) => { set({ [filter.param]: to, p: "" }); }} />}
        </div>
        {loading}
        {list}
        <div className="ft-browse__foot">
          <p role="status">{status}</p>
          <Pager page={page} pages={pages} turn={turn} />
        </div>
      </div>
      <details className="sr-about">
        <summary>About this list</summary>
        <div className="sr-about__body">
          {about}
        </div>
      </details>
    </div>
  );
}
