// Which editions offer Sampson Mechanized Industries' designs, by when their pages were published. A page that prints its own date (its "Last Updated" line: the
// Halifax page, 16 September 1996, and the history page, 7 February 1997) is dated by it; every other page by the Wayback Machine's first capture of it
// (December 1998 to February 1999), the latest day it can have been put up. A design is offered by the book of its game that was in force then (the newest one printed by that year) and by every book printed
// after it, as the rules a reader of the page could build it under and every later one; never by a book its page came after the end of. They are custom designs:
// a book that lacks one of their items still offers them, at Fan-made level, and its check (and the design's slips) say what it lacks.
import { SAMPSON_DATES, SAMPSON_INDEX } from "./archaeology-sampson";
import { AERO_EDITIONS } from "./aero";
import { BOOKS, offeredEditions } from "./editions";

/** An edition as the date rule reads it: its id and its books. */
interface DatedEdition {
  id: string;
  books: readonly { role: string; title: string }[];
}

const ENTRY_IDS = new Set(SAMPSON_INDEX.map((design) => design.id));
const slug = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The design entry a 'Mech or vehicle spec is built for: the Avenger series and the Paranoia are one entry each, the rest by model or by name. */
export function sampsonEntryOf(spec: { name: string; model: string }): string | undefined {
  if (spec.name.startsWith("Avenger ")) return "avg";
  if (spec.name.startsWith("Paranoia")) return "paranoia";
  const byModel = slug(spec.model);
  if (byModel !== "" && ENTRY_IDS.has(byModel)) return byModel;
  const byName = slug(spec.name);
  return ENTRY_IDS.has(byName) ? byName : undefined;
}

/** When a design entry's page was published: the page, the day it prints of itself or else the day of its first capture, and that day's year. */
export function sampsonPublished(entry: string | undefined): { page: string; when: string; printed: boolean; year: number } | undefined {
  const page = SAMPSON_INDEX.find((design) => design.id === entry)?.page;
  const dates = page === undefined ? undefined : SAMPSON_DATES[page];
  if (page === undefined || dates === undefined) return undefined;
  const [archivedWhen, printedWhen] = dates;
  const when = printedWhen ?? archivedWhen;
  return { page, when, printed: printedWhen !== undefined, year: Number(when.slice(-4)) };
}

/** The date a book was printed (the BOOKS table), or "" for a book the table does not know. */
const printedOf = (edition: DatedEdition): string => {
  const title = (edition.books.find((book) => book.role === "play") ?? edition.books[0])?.title ?? "";
  return Object.hasOwn(BOOKS, title) ? (BOOKS[title]?.printed ?? "") : "";
};

/** The editions among `among` in force in `year` or published after it: the newest book printed by the end of that year, and every book printed after it. */
export function editionsFrom(year: number, among: readonly DatedEdition[]): string[] {
  const dated = among.map((edition) => ({ id: edition.id, printed: printedOf(edition) })).filter((one) => one.printed !== "");
  const inForce = dated.filter((one) => Number(one.printed.slice(0, 4)) <= year).reduce((newest, one) => (one.printed > newest ? one.printed : newest), "");
  return dated.filter((one) => one.printed >= inForce).map((one) => one.id);
}

/** The Classic editions a design published in `year` is offered by. */
export const sampsonClassicEditions = (year: number): string[] => editionsFrom(year, offeredEditions());

/** The AeroTech editions a design published in `year` is offered by. */
export const sampsonAeroEditions = (year: number): string[] => editionsFrom(year, AERO_EDITIONS);
