/** Every Classic scenario the app holds. Content slices add their issue's file here. */
import type { Scenario } from "../types";
import { BT_0102_SCENARIOS } from "./bt-0102";
import { STARDATE_SCENARIOS } from "./stardate";

export const SCENARIOS: readonly Scenario[] = [...BT_0102_SCENARIOS, ...STARDATE_SCENARIOS];

export const scenarioById = (id: string): Scenario | undefined => SCENARIOS.find((scenario) => scenario.id === id);
