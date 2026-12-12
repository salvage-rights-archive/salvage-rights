/**
 * Where a scenario is canon, by the owner's ruling of 2026-12-11: the same canon-by-year logic as the magazine's designs
 * (`magazineEditionsFor` in data/battletechnology-designs.ts). A scenario printed in a year is canon in every FASA-era
 * Classic edition printed in or after that year, apocryphal (Licensed non-canon) in every later edition, and not offered
 * in an edition printed before it.
 */
import { magazineEditionsOf } from "../data/battletechnology-designs";
import type { Scenario } from "./types";

export type Availability = "canon" | "apocryphal" | "not-offered";

export function scenarioEditions(scenario: Pick<Scenario, "source">): { canon: string[]; apocryphal: string[] } {
  return magazineEditionsOf(scenario.source.year);
}

/** How an edition treats the scenario. */
export function availabilityIn(scenario: Pick<Scenario, "source">, editionId: string): Availability {
  const { canon, apocryphal } = scenarioEditions(scenario);
  if (canon.includes(editionId)) return "canon";
  return apocryphal.includes(editionId) ? "apocryphal" : "not-offered";
}
