// Which editions hold a magazine's content as canon and which as apocryphal, by the year of the issue. Apart from the designs (data/battletechnology-designs.ts), so that the table
// server's bundle, which asks this for the optional rules, does not carry them.
import { FASA_LICENCE_ENDED } from "./battletechnology-books";
import { BOOKS, EDITIONS, LEGACY_EDITIONS, offeredEditions } from "./editions";

/** An edition as the year split reads it: its id and its books (the Classic and the AeroTech editions both have them). */
export interface PrintedEdition {
  id: string;
  books: readonly { role: string; title: string }[];
}

/** The Classic editions the build offers. */
const offeredClassic = (): PrintedEdition[] => {
  const offered = new Set(offeredEditions().map((edition) => edition.id));
  return [...EDITIONS, ...LEGACY_EDITIONS].filter((edition) => offered.has(edition.id));
};

/** Where a design of the given year is canon (the FASA-era books printed in or after it) and where it is apocryphal (every later book), by edition id. The editions looked at are the Classic ones
 * unless the caller names another family's (the AeroTech editions, data/battletechnology-aero.ts), so the owner's one ruling serves every family. */
export function magazineEditionsOf(year: number, among: readonly PrintedEdition[] = offeredClassic()): { canon: string[]; apocryphal: string[] } {
  const canon: string[] = [];
  const apocryphal: string[] = [];
  for (const edition of among) {
    const title = edition.books.find((book) => book.role === "play")?.title ?? "";
    const printed = Object.hasOwn(BOOKS, title) ? Number(BOOKS[title]?.printed.slice(0, 4)) : undefined;
    if (printed === undefined || printed < year) continue;
    (printed <= FASA_LICENCE_ENDED ? canon : apocryphal).push(edition.id);
  }
  return { canon, apocryphal };
}
