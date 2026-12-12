// What every optional rule has in common, whether it is switched on for one design (data/alternative-rules.ts) or for a table's play
// (maps/play-options-registry.ts): an id, the words for a checkbox, where it is printed, and how it stands in an edition. The two
// kinds keep their own lists and their own effects; this file holds the shared shape and the one question both ask, "is it canon here?".
import type { RulesLevel } from "./chassis";
import { magazineEditionsOf } from "./battletechnology-designs";

export interface OptionalRule {
  /** The key a record or a board saves. */
  id: string;
  /** The checkbox's words. */
  label: string;
  /** What the rule changes, for the hint beside the checkbox. */
  note: string;
  /** The level the rule carries where an edition's own book does not print it. */
  level: RulesLevel;
  /** The book that prints it and the printed page. */
  book: string;
  page: number;
}

/** How a rule stands in an edition: canon where a FASA-era book printed in or after the rule's year is the edition's play book, Licensed non-canon where a later book is. */
export type RuleStanding = "canon" | "licensed-noncanon";

/** The standing of a rule printed in `year` in the edition, or undefined where the edition's book came before the rule, so the rule is not offered there. Owner ruling 2026-12-11. */
export function standingInEdition(year: number, editionId: string | undefined): RuleStanding | undefined {
  if (editionId === undefined) return undefined;
  const split = magazineEditionsOf(year);
  if (split.canon.includes(editionId)) return "canon";
  if (split.apocryphal.includes(editionId)) return "licensed-noncanon";
  return undefined;
}
