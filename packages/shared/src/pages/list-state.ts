// What a list page works out from its rows and its address: the words searched for, the rows that match, and the page to show.
import type { ReactNode } from "react";

export interface BackLink {
  readonly to: string;
  readonly label: string;
}

export interface ListRow {
  readonly id: string;
  readonly name: string;
  /** The second line: type, tonnage, maker and so on. */
  readonly meta: string;
  /** Its page in the app. */
  readonly to?: string;
  /** Its page on the web, where the app only links to it. */
  readonly href?: string;
  /** A second link of the row, such as the same page translated. Its label is short; what it is for is said to screen readers. */
  readonly also?: { readonly label: string; readonly about: string; readonly href: string };
  readonly mark?: ReactNode;
  /** More words to find it by, in any case. The name and the second line are always searched. */
  readonly search?: string;
  /** What it is under each filter, by the filter's id. */
  readonly values?: Readonly<Record<string, readonly string[]>>;
}

export interface ListFilter {
  /** Its name in the address. */
  readonly id: string;
  readonly label: string;
  /** The choice that filters nothing: "All types". */
  readonly all: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}

export const searchWords = (query: string): string[] => query.toLowerCase().split(/\s+/).filter((word) => word !== "");

/** The rows that hold every word and are under every chosen filter. */
export function filterRows<T extends ListRow>(rows: readonly T[], words: readonly string[], chosen: Readonly<Record<string, string>>): T[] {
  const filters = Object.entries(chosen).filter(([, value]) => value !== "");
  return rows.filter((row) => {
    if (!filters.every(([id, value]) => row.values?.[id]?.includes(value) === true)) return false;
    if (words.length === 0) return true;
    const text = `${row.name} ${row.meta} ${row.search ?? ""}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/** The page an address asks for, from 1: the nearest there is, and the first where it asks for no number. */
export function clampPage(value: string | null, pages: number): number {
  const asked = Number(value ?? "1");
  return Number.isInteger(asked) ? Math.min(Math.max(asked, 1), Math.max(pages, 1)) : 1;
}

/** A filter's choices from the rows themselves, with how many each has, in the order given or by name. */
export function filterOptions(rows: readonly ListRow[], id: string, order?: readonly string[]): ListFilter["options"] {
  const counts = new Map<string, number>();
  for (const row of rows) for (const value of row.values?.[id] ?? []) counts.set(value, (counts.get(value) ?? 0) + 1);
  const place = (value: string): number => {
    const at = order?.indexOf(value) ?? -1;
    return at === -1 ? Number.MAX_SAFE_INTEGER : at;
  };
  return [...counts]
    .sort(([a], [b]) => place(a) - place(b) || a.localeCompare(b, "en", { numeric: true }))
    .map(([value, count]) => ({ value, label: `${value} (${count.toLocaleString("en-US")})` }));
}
