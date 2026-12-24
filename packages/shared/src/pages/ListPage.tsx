// A list page: search, filters, a screenful of rows and page buttons. The words, the filters and the page are in the address, so Back returns to the same
// place and a link can be shared. A row opens its entry; the entry's back link is told where the reader was (EntryPage).
import { useId, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { clampPage, filterRows, searchWords } from "./list-state";
import type { BackLink, ListFilter, ListRow } from "./list-state";
import { About, Back, useStartAtTop } from "./PageTop";
import type { FromList } from "./PageTop";

export const PHONE_ROWS = 8;
export const WIDE_ROWS = 12;
const WIDE = "(min-width: 48rem)";

function watchWidth(changed: () => void): () => void {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => {
    query.removeEventListener("change", changed);
  };
}
const rowsPerPage = (): number => (typeof window.matchMedia !== "function" || window.matchMedia(WIDE).matches ? WIDE_ROWS : PHONE_ROWS);

interface Props {
  readonly back: BackLink;
  readonly title: string;
  readonly line: string;
  readonly about?: ReactNode;
  readonly searchLabel: string;
  /** What the rows are, one and many: ["unit", "units"]. */
  readonly noun: readonly [one: string, many: string];
  readonly rows: readonly ListRow[];
  readonly filters?: readonly ListFilter[];
  /** A row's address where it depends on the words searched for, such as the model they name. */
  readonly toOf?: (row: ListRow, words: readonly string[]) => string | undefined;
  /** Above the rows: that more are loading, or why they are not here. */
  readonly status?: ReactNode;
  /** Beside the filters: links to pages that go with the list. */
  readonly actions?: ReactNode;
}

function Row({ row, to, from }: { row: ListRow; to: string | undefined; from: FromList }) {
  const text = (
    <>
      <span className="sr-row__name">
        {row.name}
        {row.mark}
      </span>{" "}
      <span className="sr-row__meta">{row.meta}</span>
    </>
  );
  if (to !== undefined) {
    return (
      <Link className="sr-row" to={to} state={from}>
        {text}
      </Link>
    );
  }
  if (row.href !== undefined) {
    return (
      <a className="sr-row" href={row.href} target="_blank" rel="noreferrer">
        {text}
      </a>
    );
  }
  return <div className="sr-row">{text}</div>;
}

export function ListPage({ back, title, line, about, searchLabel, noun, rows, filters = [], toOf, status, actions }: Props) {
  useStartAtTop();
  const id = useId();
  const { pathname, search } = useLocation();
  const [params, setParams] = useSearchParams();
  const size = useSyncExternalStore(watchWidth, rowsPerPage);

  const query = params.get("q") ?? "";
  const words = searchWords(query);
  // A choice the filter does not have (an old link) filters nothing.
  const chosen = Object.fromEntries(
    filters.map((filter) => {
      const value = params.get(filter.id) ?? "";
      return [filter.id, filter.options.some((option) => option.value === value) ? value : ""];
    }),
  );
  const found = filterRows(rows, words, chosen);
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = clampPage(params.get("p"), pages);
  const shown = found.slice((page - 1) * size, page * size);

  const set = (changes: Readonly<Record<string, string>>) => {
    setParams(
      (now) => {
        const next = new URLSearchParams(now);
        for (const [key, value] of Object.entries(changes)) {
          if (value === "") next.delete(key);
          else next.set(key, value);
        }
        return next;
      },
      { replace: true },
    );
  };
  const turn = (to: number) => {
    set({ p: to === 1 ? "" : String(to) });
  };
  const count = `${found.length.toLocaleString("en-US")} ${found.length === 1 ? noun[0] : noun[1]}`;

  return (
    <div className="sr-page sr-listpage">
      <Back {...back} />
      <h1>{title}</h1>
      <p className="sr-launcher__line">{line}</p>
      <div className="sr-list__controls">
        <div className="sr-list__search">
          <label htmlFor={`${id}q`}>{searchLabel}</label>
          <input
            id={`${id}q`}
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              set({ q: event.target.value, p: "" });
            }}
          />
        </div>
        {filters.map((filter) => (
          <div key={filter.id} className="sr-list__filter">
            <label htmlFor={`${id}${filter.id}`}>{filter.label}</label>
            <select
              id={`${id}${filter.id}`}
              value={chosen[filter.id]}
              onChange={(event) => {
                set({ [filter.id]: event.target.value, p: "" });
              }}
            >
              <option value="">{filter.all}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ))}
        {actions !== undefined && <div className="sr-list__actions">{actions}</div>}
      </div>
      {status}
      <p role="status" className="sr-list__count">
        {found.length === 0 ? `No ${noun[0]} matches.` : pages === 1 ? `${count}.` : `${count}. Page ${String(page)} of ${String(pages)}.`}
      </p>
      {shown.length > 0 && (
        <ul className="sr-rows" aria-label={title}>
          {shown.map((row) => (
            <li key={row.id}>
              <Row row={row} to={toOf?.(row, words) ?? row.to} from={{ from: `${pathname}${search}`, label: title }} />
              {row.also !== undefined && (
                <a className="sr-row__also" href={row.also.href} target="_blank" rel="noreferrer" aria-label={`${row.also.label}: ${row.also.about}`}>
                  {row.also.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="sr-pager" aria-label="Pages of the list">
          <button type="button" className="sr-button" aria-label="Previous page" disabled={page === 1} onClick={() => { turn(page - 1); }}>
            Previous
          </button>
          <button type="button" className="sr-button" aria-label="Next page" disabled={page === pages} onClick={() => { turn(page + 1); }}>
            Next
          </button>
        </nav>
      )}
      {about !== undefined && <About>{about}</About>}
    </div>
  );
}
