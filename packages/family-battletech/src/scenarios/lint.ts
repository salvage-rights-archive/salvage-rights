/**
 * The data lint for scenarios. Findings are advice, never refusals (nothing throws on a scenario it does not understand).
 *
 * Two levels. An ERROR is a fault in the scenario's own data (a unit named in a victory test that is not in a roster, a
 * hex off the map). UNRESOLVED is not a fault: a roster names a design the app does not hold. It is the list a content
 * slice works from, so `unresolvedReport` gathers every one across scenarios, once per design.
 */
import { TERRAIN } from "../maps/format";
import { issueYear } from "../data/battletechnology-designs";
import { findDesign } from "./designs";
import { isKnownPlayOption } from "./play-option-ids";
import { paintedMap } from "./loader";
import type { Condition, Scenario } from "./types";

export interface Finding {
  scenario: string;
  level: "error" | "unresolved" | "advice";
  message: string;
}

const named = (condition: Condition): string[] => ("units" in condition && condition.units !== undefined ? condition.units : []);

export function lintScenario(scenario: Scenario): Finding[] {
  const out: Finding[] = [];
  const say = (level: Finding["level"], message: string): void => {
    out.push({ scenario: scenario.id, level, message });
  };
  if (scenario.source.issue !== undefined) {
    const year = issueYear(scenario.source.issue);
    if (year > 0 && year !== scenario.source.year) say("error", `The source year ${String(scenario.source.year)} is not the issue's ${String(year)}.`);
  }
  const map = paintedMap(scenario);
  const inside = (at: { column: number; row: number }): boolean => at.column >= 1 && at.column <= map.columns && at.row >= 1 && at.row <= map.rows;
  const keys = new Set<string>();
  scenario.sides.forEach((side, index) => {
    for (const entry of side.roster) {
      if (keys.has(entry.key)) say("error", `The roster key ${entry.key} is used twice.`);
      keys.add(entry.key);
      if ("chassis" in entry.design) {
        const hit = findDesign(entry.design);
        if (hit === null) say("unresolved", `${entry.key}: ${[entry.design.chassis, entry.design.model].filter((part) => part !== undefined).join(" ")} is not in the app.`);
      }
      if (entry.placement.kind === "hex") {
        const at = entry.placement.at;
        const hex = inside(at) ? map.hexes[(at.row - 1) * map.columns + (at.column - 1)] : undefined;
        if (hex === undefined) say("error", `${entry.key} starts off the map.`);
        else if (TERRAIN[hex.terrain].impassable) say("error", `${entry.key} starts on ground a 'Mech cannot enter.`);
      }
      if (entry.placement.kind === "hold" && entry.placement.reason === "reserve" && entry.placement.arrival === undefined) say("error", `${entry.key} is held in reserve with no arrival.`);
    }
    if (side.roster.length === 0) say("error", `Side ${String(index + 1)} has no units.`);
  });
  for (const step of scenario.map.paint ?? []) {
    for (const at of [...(step.hexes ?? []), ...(step.area === undefined ? [] : [step.area.from, step.area.to])]) {
      if (!inside(at)) say("error", `A paint step reaches off the map at column ${String(at.column)}, row ${String(at.row)}.`);
    }
  }
  for (const rule of scenario.rules) {
    if (!isKnownPlayOption(rule.option)) say("advice", `The play option ${rule.option} is not registered yet.`);
  }
  for (const tier of scenario.victory) {
    for (const condition of tier.all) {
      for (const key of named(condition)) if (!keys.has(key)) say("error", `Victory tier ${tier.label} names the unit ${key}, which no roster holds.`);
    }
  }
  if (scenario.victory.length === 0) say("advice", "The scenario has no victory tiers.");
  return out;
}

export interface UnresolvedDesign {
  chassis: string;
  model?: string;
  scenarios: string[];
}

/** Every design the scenarios name that the app lacks, once each, with the scenarios that need it. */
export function unresolvedReport(scenarios: readonly Scenario[]): UnresolvedDesign[] {
  const found = new Map<string, UnresolvedDesign>();
  for (const scenario of scenarios) {
    for (const side of scenario.sides) {
      for (const entry of side.roster) {
        if (!("chassis" in entry.design) || findDesign(entry.design) !== null) continue;
        const key = `${entry.design.chassis}|${entry.design.model ?? ""}`;
        const one = found.get(key) ?? { chassis: entry.design.chassis, ...(entry.design.model === undefined ? {} : { model: entry.design.model }), scenarios: [] };
        if (!one.scenarios.includes(scenario.id)) one.scenarios.push(scenario.id);
        found.set(key, one);
      }
    }
  }
  return [...found.values()].sort((a, b) => a.chassis.localeCompare(b.chassis));
}
