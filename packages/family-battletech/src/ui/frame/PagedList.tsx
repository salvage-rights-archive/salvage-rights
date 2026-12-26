// A long list on a page of its own part, ten rows at a time, with a search where there are more than two pages. Every row stays mounted, so a choice made in
// a row is kept while another page is shown.
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { clampPage, searchWords } from "@salvage-rights/shared";

export interface PagedItem {
  readonly key: string;
  /** What the search looks in. */
  readonly text: string;
  readonly node: ReactNode;
}
interface Props {
  readonly items: readonly PagedItem[];
  readonly noun: readonly [one: string, many: string];
  readonly size?: number;
  /** The section the list belongs to, where a page has several lists of the same things: its search and its pages are named for it. */
  readonly of?: string | undefined;
  readonly className?: string;
  /** The list's own class of row. */
  readonly rowClassName?: string;
  /** The row a link leads to: the list opens on the page that has it. */
  readonly open?: string | undefined;
}

export function PagedList({ items, noun, of, size = 10, className = "bt-list", rowClassName, open }: Props) {
  const id = useId();
  const pageOf = (key: string | undefined): number => Math.floor(Math.max(0, items.findIndex((item) => item.key === key)) / size) + 1;
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState(() => pageOf(open));
  const [opened, setOpened] = useState(open);
  if (open !== opened) {
    setOpened(open);
    setQuery("");
    setAsked(pageOf(open));
  }
  const many = of === undefined ? noun[1] : `${noun[1]}: ${of}`;
  const words = searchWords(query);
  const found = items.filter((item) => words.every((word) => item.text.toLowerCase().includes(word)));
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = clampPage(String(asked), pages);
  const shown = new Set(found.slice((page - 1) * size, page * size).map((item) => item.key));
  return (
    <>
      {items.length > size * 2 && (
        <div className="bt-field">
          <label htmlFor={id}>{`Search the ${many}`}</label>
          <input
            id={id}
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setAsked(1);
            }}
          />
        </div>
      )}
      <ul className={className}>
        {items.map((item) => (
          <li key={item.key} className={rowClassName} hidden={!shown.has(item.key)}>
            {item.node}
          </li>
        ))}
      </ul>
      {items.length > size && (
        <div className="bt-paged">
          <p role="status">{`${String(found.length)} ${found.length === 1 ? noun[0] : noun[1]}.${pages > 1 ? ` Page ${String(page)} of ${String(pages)}.` : ""}`}</p>
          {pages > 1 && (
            <nav className="sr-pager" aria-label={`Pages of the ${many}`}>
              <button type="button" className="sr-button sr-button--secondary" aria-label="Previous page" disabled={page === 1} onClick={() => { setAsked(page - 1); }}>
                Previous
              </button>
              <button type="button" className="sr-button" aria-label="Next page" disabled={page === pages} onClick={() => { setAsked(page + 1); }}>
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
