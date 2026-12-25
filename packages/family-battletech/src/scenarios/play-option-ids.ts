/**
 * The play-option ids a scenario's special rules name.
 *
 * A scenario may name an optional rule from the registry (maps/play-options-registry.ts), or one of the scenario-only
 * rules below, which the registry does not hold yet: each gets a short label here until it is built as a play option.
 * When one is built, its id moves to the registry and leaves this list.
 */
import { playOption } from "../maps/play-options-registry";

export const SCENARIO_PLAY_OPTION_IDS: Readonly<Record<string, string>> = {
  "scenario.hidden-setup": "Units are placed in secret and appear when they attack or are seen",
  "scenario.restricted-advance": "A unit may move only along a named route and slowly until it is attacked",
  "scenario.first-attack-facing": "On its first attack a unit must turn to face the attacker",
  "scenario.buildings-pre-damaged": "Buildings start damaged by a dice roll",
  "scenario.extra-heat": "Named weapons add heat when fired",
  "scenario.arrival-roll": "A unit enters on the first turn a die roll succeeds",
  "scenario.reinforcements": "Units enter from an edge on a named turn",
  "scenario.setup-distance": "A limit on how near a side's units may start to a named unit",
  "scenario.ammo-explosion-transfer": "An ammunition explosion damages the units it touches",
  "scenario.first-initiative": "A side holds the initiative in the first round",
  "scenario.guns-may-burst": "A gun may explode when it fires, more likely with each shot",
  "scenario.mines": "Charges in hexes noted in secret, set off by the side that laid them",
  "scenario.entrenchments": "Dug-in hexes that make one platoon harder to hit",
  "scenario.close-assault": "Infantry in a slow 'Mech's hex may attack chosen parts of it",
  "scenario.search-turns": "One-minute turns in which a 'Mech searches a building",
  "scenario.traps": "Hidden traps that go off when their hex is searched",
};

/** Whether an id names a play option this build knows: one in the registry, or a scenario-only rule listed above. */
export const isKnownPlayOption = (id: string): boolean => playOption(id) !== undefined || Object.hasOwn(SCENARIO_PLAY_OPTION_IDS, id);
