/**
 * The play-option ids a scenario's special rules name.
 *
 * Another branch (play-options) is building the registry of play options. Until the two meet, this file is the stub:
 * the ids our scenarios use, with a short label for each. When the registry lands, `isKnownPlayOption` is pointed at it
 * and the ids here are reconciled with its own; nothing else in the scenario code names this list.
 */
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
};

/** Whether an id names a play option this build knows. Swap the body for the registry's lookup when the branches meet. */
export const isKnownPlayOption = (id: string): boolean => Object.hasOwn(SCENARIO_PLAY_OPTION_IDS, id);
