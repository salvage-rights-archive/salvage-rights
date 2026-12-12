// Alternative rules: a rule an earlier book printed and later books changed, which a player may switch on for one design (owner, 2026-12-09).
// Such a rule is apocryphal in the later editions (owner ruling 2026-12-02): it is offered there at Licensed non-canon, with the earlier book
// and page as its source. An edition whose own book prints the rule sets it in its rules (`EditionRules`), builds every unit by it and offers
// no choice. A design that switches none on computes exactly as it did before this file existed. Plain data and small lookups.
import { RULES_LEVELS } from "./chassis";
import type { RulesLevel } from "./chassis";
import type { EditionRules } from "./master-rules";
import type { Ruleset } from "./rulesets";
import type { OptionalRule } from "./optional-rules";

/** An alternative rule is an optional rule (data/optional-rules.ts) a player switches on for one design. `level` is the level a unit needs to use it in an edition whose book does not print it,
 * and `book` and `page` name the newest earlier book that prints it: the source the choice and the sheet name. */
export interface AlternativeRule extends OptionalRule {
  /** The key a record saves (`MechRecord.alternativeRules`). */
  id: string;
  /** The short form the record sheet prints. */
  short: string;
  /** The books that print it, oldest first, in words. */
  printedIn: string;
  /** The unit families it applies to. */
  units: readonly string[];
  /** Where an edition's own book prints the rule: the page from its rules. Undefined: the book does not print it, and the rule is an alternative there. */
  printed: (rules: EditionRules | undefined) => { page: number } | undefined;
}

/**
 * Rear torso armor with its own maximum. Battledroids (1984, p. 25), BattleTech Second Edition (1985, p. 40) and The BattleTech Manual (1987,
 * p. 80) divide the armor among eleven locations, each of at most twice the internal structure boxes of its location, and say only that
 * front and rear armor are allocated apart; none of the three prints a limit on front and rear together, so a torso's rear may carry as much as
 * its front. The BattleTech Compendium (1990, corrected second printing, p. 113) is the first to print that the front and rear of a torso
 * together may not pass twice its structure, and every later book keeps that (Third Edition p. 43). All pages read on the page.
 */
export const REAR_ARMOR_OWN_MAXIMUM = "rear-armor-own-maximum";

export const ALTERNATIVE_RULES: readonly AlternativeRule[] = [
  {
    id: REAR_ARMOR_OWN_MAXIMUM,
    label: "Rear torso armor up to the front's maximum",
    short: "rear torso armor up to the front's maximum",
    note: "Each torso's rear armor has its own maximum, twice the internal structure, the same as its front, where the later books give front and rear one maximum between them. Armor weight, points per ton and cost are unchanged.",
    level: "licensed-noncanon",
    book: "The BattleTech Manual: The Rules of Warfare",
    page: 80,
    printedIn: "Battledroids (1984), BattleTech Second Edition (1985) and The BattleTech Manual (1987)",
    units: ["mech"],
    printed: (rules) => rules?.rearArmorOwnMaximum,
  },
];

const rank = (level: RulesLevel) => RULES_LEVELS.findIndex((row) => row.id === level);

export const alternativeRule = (id: string): AlternativeRule | undefined => ALTERNATIVE_RULES.find((rule) => rule.id === id);

/** The alternative rules an edition offers a unit family: the ones its own book does not print. Every edition older than the last book that prints a rule prints it too, so "does not print it" is
 * "came after it". Classic only: Gothic is another game, with no older editions behind it. */
export const alternativeRulesOf = (ruleset: Ruleset, unit = "mech"): AlternativeRule[] =>
  ruleset.game !== "classic" ? [] : ALTERNATIVE_RULES.filter((rule) => rule.units.includes(unit) && rule.printed(ruleset.rules) === undefined && ruleset.levels.includes(rule.level));

/** Whether a unit at `level` reaches an alternative rule's level. */
export const reachesAlternativeRule = (rule: AlternativeRule, level: RulesLevel | undefined): boolean => level !== undefined && rank(level) >= rank(rule.level);

/** The alternative rules a record has switched on that its edition offers, whatever its level (the level check speaks of a level too low). An id the tool does not know is kept on the record and read as nothing. */
export const alternativeRulesUsed = (ruleset: Ruleset, record: { alternativeRules?: readonly string[] }, unit = "mech"): AlternativeRule[] =>
  record.alternativeRules === undefined || record.alternativeRules.length === 0 ? [] : alternativeRulesOf(ruleset, unit).filter((rule) => record.alternativeRules?.includes(rule.id) === true);

/** Whether a rule holds for a record: its edition's book prints it, or the record switched it on as an alternative rule and is built at a level that reaches it. */
export function ruleInForce(id: string, ruleset: Ruleset, record: { alternativeRules?: readonly string[]; rulesLevel?: RulesLevel }, unit = "mech"): boolean {
  const rule = alternativeRule(id);
  if (rule === undefined || !rule.units.includes(unit)) return false;
  if (rule.printed(ruleset.rules) !== undefined) return true;
  return alternativeRulesUsed(ruleset, record, unit).includes(rule) && reachesAlternativeRule(rule, record.rulesLevel);
}

/** The book and page a rule in force rests on: the edition's own where it prints the rule, else the earlier book. */
export function ruleCite(id: string, ruleset: Ruleset): { book: string; page: number } | undefined {
  const rule = alternativeRule(id);
  if (rule === undefined) return undefined;
  const own = rule.printed(ruleset.rules);
  return own !== undefined && ruleset.rules !== undefined ? { book: ruleset.rules.book, page: own.page } : { book: rule.book, page: rule.page };
}
