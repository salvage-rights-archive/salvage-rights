// What the ProtoMech screens say of the book a ProtoMech is built under, where its edition has a ProtoMech book of its own (Master Rules, Revised): the book's name as a sentence has it, and the pages of
// the rules the screens cite. Every figure is data on the edition's ruleset (data/master-rules.ts); an edition with no ProtoMech book of its own (the current editions) has none here, and the screens keep
// the words and pages they had (TechManual's).
import { ALL_EDITIONS, bookName } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { PROTO_DEFENSIVE } from "../../data/bv1";
import { protoBookOf } from "../../rules/protomech/edition";

export interface ProtoBook {
  /** The book as a sentence names it: "BattleTech Master Rules, Revised Edition (FanPro)". */
  name: string;
  /** The page of the ProtoMech chapter's start: weight, tech base and the structure table. */
  chassisPage: number;
  /** The page of the cost table, and of the price list. */
  costPage: number;
  pricePage: number;
  /** The pages the ProtoMech Battle Value is worked on: the vehicle method, with the ProtoMech changes. */
  bvPages: string;
}

/** The ProtoMech book of the edition, or undefined where the edition builds ProtoMechs under TechManual. */
export function protoBookUi(editionId: string): ProtoBook | undefined {
  const book = protoBookOf(editionId);
  const rules = rulesetOf(editionId).rules;
  const costPage = rules?.cost.tables.protomech;
  if (book === undefined || rules === undefined || costPage === undefined) return undefined;
  return { name: bookName(book.name), chassisPage: book.rules.pages.chassis, costPage, pricePage: rules.cost.pricePage, bvPages: `pp. ${String(PROTO_DEFENSIVE.vehiclePage)}-${String(PROTO_DEFENSIVE.page)}` };
}

/** "The book, p. 124": a page of the book as the screens print a cite. */
export const pageOf = (book: ProtoBook, page: number): string => `${book.name}, p. ${String(page)}`;

/** The book as the sheet names it with its printing, "BattleTech Master Rules, Revised Edition (FanPro 35000)", or undefined where the edition builds ProtoMechs under TechManual (the sheet keeps its words). */
export function protoSheetBook(editionId: string): string | undefined {
  const book = protoBookOf(editionId);
  if (book === undefined) return undefined;
  const printing = ALL_EDITIONS.find((e) => e.id === editionId)?.books.find((b) => b.role === "play")?.printing;
  return printing === undefined ? book.name : `${book.name} (${printing})`;
}
