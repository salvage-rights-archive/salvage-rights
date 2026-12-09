// The books that build fighters under a system of their own rather than AeroTech's, shown in the AeroTech home's Editions section and built on the
// fighter page: the Rules of Warfare's one-page system (pp. 70-75, plan rules-of-warfare task 9). The card reads its classes and page from the
// edition's own `fighter` rules (data/rules-of-warfare.ts), so the book's table is printed once.
import { LEGACY_EDITIONS } from "./editions";
import { rulesetOf } from "./rulesets";

export interface AeroFighterEdition {
  /** The ruleset edition the builder works under. */
  id: string;
  /** As the card titles it, beside AeroTech's editions. */
  name: string;
  /** The book the system is printed in. */
  book: string;
  /** The page its classes and their figures are printed on. */
  page: number;
  /** Light, Medium and Heavy: the fuselage's armor points, the tons of weapons and equipment, and the bombs. */
  classes: readonly { id: "light" | "medium" | "heavy"; name: string; armor: number; tons: number; bombs: number }[];
}

/** One card for each edition whose own rules print a fighter system (`rules.fighter`), named as the edition picker names it. */
export const AERO_FIGHTER_EDITIONS: readonly AeroFighterEdition[] = LEGACY_EDITIONS.flatMap((edition) => {
  const ruleset = rulesetOf(edition.id);
  const fighter = ruleset.rules?.fighter;
  if (fighter === undefined) return [];
  // The book the findings cite, never the game's name.
  const book = ruleset.rules?.book ?? ruleset.name;
  return [{ id: edition.id, name: edition.name, book, page: fighter.page, classes: fighter.classes }];
});
