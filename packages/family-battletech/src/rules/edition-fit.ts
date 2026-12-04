// The three small pieces of "copy to another edition" that every family's copy and the shared Omni core need, kept apart from the 'Mech's copy module (rules/copy-edition.ts, which
// reads the whole 'Mech stack) so that the core loads nothing of the 'Mech: the name of a copy, a unit's year, era and level as its edition reads them, and what a copy does not carry
// of the source's own claims. rules/copy-edition.ts re-exports all three, so callers that import them from there are unchanged.
import type { RulesLevel } from "../data/chassis";
import { asksLevels, namesEras, onLadder, rulesetOf } from "../data/rulesets";
import type { Ruleset } from "../data/rulesets";

/** A name with "(copy)" after it: on its own where the name is empty or blank, so a name read with a space between its parts never shows a doubled or a trailing space. */
export const copyName = (name: string): string => (name.trim() === "" ? "(copy)" : `${name.trim()} (copy)`);

type Dated = { year?: number | null; era?: string; rulesLevel?: RulesLevel };
/** A record of any family that is built under an edition: it has the edition's id and the fields the edition may leave off (a 'Mech, an OmniMech chassis with its configurations, a vehicle). */
type Fittable = Dated & { editionId: string; configurations?: Dated[] };

function fitOne(unit: Dated, ruleset: Ruleset, whole: boolean): void {
  if (!namesEras(ruleset)) {
    if (unit.year !== undefined) unit.year = null;
    delete unit.era;
  }
  if (!asksLevels(ruleset) && (whole || unit.rulesLevel !== undefined)) unit.rulesLevel = "standard";
  else if (unit.rulesLevel !== undefined) unit.rulesLevel = onLadder(unit.rulesLevel, ruleset); // an edition whose levels come by list keeps a level its ladder has; any other level reads as the next one up
}

/** A unit's year, era and level as its own edition reads them: where the edition names no eras it has no year and no era, and where the edition asks no levels it is Standard, and where it gives levels by list a level its ladder lacks is read as the next one up. A unit
 * the edition does not change is left as it is. An OmniMech chassis is read the same, each configuration with it. It changes the unit it is given and returns it. The copy to another
 * edition, every import and a new unit all pass through here, so no unit under such an edition carries a year, an era or a level it has no use for. */
export function fitToEdition<T extends Fittable>(unit: T): T {
  const ruleset = rulesetOf(unit.editionId);
  fitOne(unit, ruleset, true);
  for (const configuration of unit.configurations ?? []) fitOne(configuration, ruleset, false);
  return unit;
}

/** What the copy does not carry of the source's own claims: the OFFICIAL mark is the player's statement about that design and does not follow a copy, and the import baseline (what
 * "changed since import" compares with) is the design as imported, which the copy no longer is. The source's own figures stay. */
export function unclaim(unit: { official?: unknown; source?: { baseline?: unknown } }): void {
  delete unit.official;
  if (unit.source) delete unit.source.baseline;
}
