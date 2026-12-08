// The books that build fighters under a system of their own rather than AeroTech's, shown in the AeroTech home's Editions section and built on the
// fighter page: the Rules of Warfare's one-page system (pp. 70-75, plan rules-of-warfare task 9). The card reads its classes and page from the
// edition's own `fighter` rules (data/rules-of-warfare.ts), so the book's table is printed once.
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
  /** The book and page as the builder and a finding cite them. */
  cite: string;
  /** Light, Medium and Heavy: the fuselage's armor points, the tons of weapons and equipment, and the bombs. */
  classes: readonly { id: "light" | "medium" | "heavy"; name: string; armor: number; tons: number; bombs: number }[];
}

const CARDS = [{ id: "rules-of-warfare", name: "Rules of Warfare (1995)" }] as const;

export const AERO_FIGHTER_EDITIONS: readonly AeroFighterEdition[] = CARDS.flatMap((card) => {
  const ruleset = rulesetOf(card.id);
  const fighter = ruleset.rules?.fighter;
  if (fighter === undefined) return [];
  // The book the findings cite, never the game's name.
  const book = ruleset.rules?.book ?? ruleset.name;
  return [
    {
      id: card.id,
      name: card.name,
      book,
      page: fighter.page,
      cite: `${book}, p. ${String(fighter.page)}`,
      classes: fighter.classes,
    },
  ];
});
