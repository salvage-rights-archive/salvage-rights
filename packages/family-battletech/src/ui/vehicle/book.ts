// What the vehicle screens say of the book a vehicle is built under, where its edition has a vehicle book of its own (Master Rules, Revised): the book's name as a sentence has it, and the pages of
// the rules the screens cite. Every figure is data on the edition's ruleset (data/master-rules.ts); an edition with no vehicle book of its own (the current editions) has none here, and the
// screens keep the words and pages they had (TechManual's).
import { bookName } from "../../data/editions";
import { rulesetOf } from "../../data/rulesets";
import { costRulesOf } from "../../rules/cost";

export interface VehicleBook {
  /** The book as findings cite it, and as a sentence names it: "BattleTech Master Rules, Revised Edition (FanPro)". */
  name: string;
  /** The page of the Vehicle Table and the choice of type (the page a finding about the type cites). */
  typePage: number;
  /** The page of the OmniVehicle rules, where the book has them (the Rules of Warfare has none). */
  omniPage?: number;
  /** The page of the cost table, and whether an OmniVehicle's cost has a factor. */
  costPage: number;
  omniCostFactor?: boolean;
}

/** The vehicle book of the edition, or undefined where the edition builds vehicles under TechManual. */
export function vehicleBookOf(editionId: string): VehicleBook | undefined {
  const rules = rulesetOf(editionId).rules;
  const vehicle = rules?.vehicle;
  if (rules === undefined || vehicle === undefined) return undefined;
  return {
    name: bookName(rules.book),
    typePage: vehicle.checkPages["type"] ?? vehicle.omni?.page ?? rules.constructionPage,
    ...(vehicle.omni === undefined ? {} : { omniPage: vehicle.omni.page, omniCostFactor: vehicle.omni.costFactor }),
    // The cost table's page: the edition's own, or the book it borrows its cost tables from (the Compendium's are the 1998 Master Rules' until task 6).
    costPage: costRulesOf(editionId)?.cost.tables.vehicle ?? vehicle.checkPages["type"] ?? rules.constructionPage,
  };
}

/** "The book, p. 127": a page of the book as the screens print a cite. */
export const pageOf = (book: VehicleBook, page: number): string => `${book.name}, p. ${String(page)}`;

/** The lines under the figures: what has no Battle Value and what has no price. Under BV1 an item with no figure is named for the book's tables, and an item the book gives no value of its own is said not to be an error. */
export function figureNotes(bv: { unvalued: string[]; noBv?: string[] | undefined; levelThreeNote?: string | undefined } | undefined, cost: { unpriced: { name: string; why: string }[] }, label: string, own: boolean): string[] {
  const notes: string[] = [];
  const oneBv = label === "BV1";
  if (bv?.levelThreeNote !== undefined) notes.push(bv.levelThreeNote);
  if (bv !== undefined && bv.unvalued.length > 0) notes.push(oneBv ? `Not counted, no ${label} figure in the book's tables: ${bv.unvalued.join(", ")}.` : `Not counted, no printed Battle Value: ${bv.unvalued.join(", ")}.`);
  if (bv?.noBv !== undefined && bv.noBv.length > 0) notes.push(`No ${label} of its own, and counted as nothing: ${bv.noBv.join(", ")}.`);
  if (cost.unpriced.length > 0) {
    const list = cost.unpriced.map((u) => `${u.name} (${u.why})`).join("; ");
    notes.push(own ? `Not priced, so the cost leaves ${cost.unpriced.length === 1 ? "it" : "them"} out: ${list}.` : `Not priced: ${list}.`);
  }
  return notes;
}
