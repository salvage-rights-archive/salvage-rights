// Environmental conditions for Alpha Strike play (ASCE pp. 58, 61-64, errata v7.02): what darkness, weather, wind, gravity, temperature and
// interference do to an attack and to a unit's Move. One `Environment` is kept on the table or the Aces game and copied onto each unit's
// play state, where Move, the attack numbers and the End Phase read it. Pure; dice are passed in by the caller.
import { AS_UNIT_TYPES, asceCite } from "../data/alpha-strike";
import type { AsCard } from "./as-unit";

export type Darkness = "dusk" | "night" | "moonless" | "pitch";
export type Weather = "rain" | "torrential" | "snow" | "sleet" | "blizzard" | "fog" | "sand";
export type Temperature = "cold" | "hot";
export type WindForce = 1 | 2 | 3 | 4;

export interface Environment {
  light?: Darkness;
  weather?: Weather;
  wind?: WindForce;
  /** The world's gravity in G; absent is 1. */
  gravity?: number;
  temperature?: Temperature;
  /** Electromagnetic interference over the whole table. */
  emi?: boolean;
  /** The strength (2D6) of this turn's earthquake. */
  quake?: number;
}

interface Row<T> {
  id: T;
  label: string;
  value: number;
}

export const DARKNESS_ROWS: readonly Row<Darkness>[] = [
  { id: "dusk", label: "Dusk or dawn", value: 1 },
  { id: "night", label: "Night", value: 2 },
  { id: "moonless", label: "Moonless night", value: 3 },
  { id: "pitch", label: "Pitch black", value: 4 },
];
export const WEATHER_ROWS: readonly Row<Weather>[] = [
  { id: "rain", label: "Rain", value: 1 },
  { id: "torrential", label: "Torrential rain", value: 2 },
  { id: "snow", label: "Snow", value: 1 },
  { id: "sleet", label: "Sleet", value: 1 },
  { id: "blizzard", label: "Blizzard", value: 2 },
  { id: "fog", label: "Heavy fog", value: 1 },
  { id: "sand", label: "Blowing sand", value: 2 },
];
export const WIND_ROWS: readonly Row<WindForce>[] = [
  { id: 1, label: "Force 1, light gale", value: 0 },
  { id: 2, label: "Force 2, moderate gale", value: 0 },
  { id: 3, label: "Force 3, strong gale", value: 1 },
  { id: 4, label: "Force 4, storm", value: 2 },
];
export const ENVIRONMENT_CITE = asceCite("58, 61-64");

/** The conditions an Environmental Specialist may pick one of (ASCE p. 95). */
export const SPECIALIST_CONDITIONS = [
  { id: "light", label: "Darkness" },
  { id: "weather", label: "Rain, snow, fog or sand" },
  { id: "wind", label: "Wind" },
  { id: "gravity", label: "High or low gravity" },
  { id: "temperature", label: "Extreme temperature" },
  { id: "emi", label: "Electromagnetic interference" },
  { id: "quake", label: "Earthquakes" },
] as const;
type SpecialistCondition = (typeof SPECIALIST_CONDITIONS)[number]["id"];
const specialist = (spas: readonly string[] | undefined, condition: SpecialistCondition): boolean => spas?.includes(`environmental-specialist:${condition}`) === true;

/** One term of a Target Number, as the attack rules list it. */
export interface TermPart {
  id: string;
  label: string;
  value: number;
  cite: string;
}

type Facts = { type: string; specials: readonly { code: string }[] };
const has = (card: Facts, code: string): boolean => card.specials.some((s) => s.code === code);
const isAerospace = (type: string): boolean => AS_UNIT_TYPES.some((t) => t.code === type && t.aerospace);

/**
 * The Target Number terms the conditions add to one attack. Darkness does not count for a BattleMech, a unit with a searchlight, an
 * aerospace unit, a Nightwalker, or against a target a light shows up; interference does not count for conventional infantry (pp. 58, 62).
 */
export function environmentParts(env: Environment | undefined, attacker: Facts, opts: { targetLit?: boolean; physical?: boolean; spas?: readonly string[] } = {}): TermPart[] {
  if (env === undefined) return [];
  const terms: (TermPart & { of: SpecialistCondition })[] = [];
  const parts = { push: (of: SpecialistCondition, part: TermPart) => { terms.push({ ...part, of }); } };
  const dark = DARKNESS_ROWS.find((r) => r.id === env.light);
  if (dark && opts.targetLit !== true && opts.spas?.includes("terrain-master-nightwalker") !== true && attacker.type !== "BM" && !has(attacker, "SRCH") && !isAerospace(attacker.type)) parts.push("light", { id: "darkness", label: dark.label, value: dark.value, cite: asceCite("58, 62") });
  const weather = WEATHER_ROWS.find((r) => r.id === env.weather);
  if (weather) parts.push("weather", { id: "weather", label: weather.label, value: weather.value, cite: asceCite(58) });
  const wind = WIND_ROWS.find((r) => r.id === env.wind);
  if (wind && wind.value > 0) parts.push("wind", { id: "wind", label: `Wind force ${String(wind.id)}`, value: wind.value, cite: asceCite(64) });
  if (env.emi === true && opts.physical !== true && attacker.type !== "CI") parts.push("emi", { id: "emi", label: "Electromagnetic interference", value: 2, cite: asceCite(62) });
  if (env.quake !== undefined && env.quake >= 2) parts.push("quake", { id: "quake", label: `Earthquake, strength ${String(env.quake)}`, value: Math.floor(env.quake / 2), cite: asceCite(62) });
  // An Environmental Specialist takes 1 off every term of the chosen condition, to 0 (p. 95).
  return terms.flatMap(({ of, ...part }) => (!specialist(opts.spas, of) ? [part] : part.value <= 1 ? [] : [{ ...part, label: `${part.label} (Environmental Specialist)`, value: part.value - 1 }]));
}

/** Inches left in this gravity: the Move divided by the G rating, rounded normally, at least 1 (p. 62). */
export const gravityInches = (inches: number, gravity: number | undefined): number =>
  gravity === undefined || gravity <= 0 || gravity === 1 || inches <= 0 ? inches : Math.max(1, Math.round(inches / gravity));

/** What the wind takes from infantry: conventional infantry and battle armor only (pp. 63-64). `most` is a ceiling on the Move. */
function windLoss(env: Environment, card: AsCard, mode: string): { loss: number; most?: number } {
  const wind = env.wind ?? 0;
  if (card.type === "BA") return { loss: wind >= 3 ? 2 : 0 };
  if (card.type !== "CI") return { loss: 0 };
  if (wind === 4) return { loss: 0, most: 2 };
  if (wind === 3) return { loss: 4 };
  if (wind === 2) return { loss: mode === "f" || mode === "j" ? 2 : 0 };
  if (wind === 1) return { loss: mode === "f" ? 2 : 0 };
  return { loss: 0 };
}

/**
 * One Move entry in these conditions. Infantry the wind would stop may still move 2", or attack, but not both: `either` says so (pp. 63-64).
 * Aerospace units use Thrust and are left alone. An Environmental Specialist gets 2" of what the chosen condition takes back (p. 95).
 */
export function environmentInches(env: Environment | undefined, card: AsCard, mode: string, inches: number, spas: readonly string[] = []): { inches: number; either: boolean } {
  if (env === undefined || inches <= 0 || isAerospace(card.type)) return { inches, either: false };
  const pulled = gravityInches(inches, env.gravity);
  let v = specialist(spas, "gravity") && pulled < inches ? Math.min(inches, pulled + 2) : pulled;
  const heatless = AS_UNIT_TYPES.find((t) => t.code === card.type)?.heat !== true;
  if (env.temperature === "hot" && heatless && card.type !== "CI" && card.type !== "BA" && !specialist(spas, "temperature")) v = Math.max(0, v - 2);
  const gusts = windLoss(env, card, mode);
  const most = gusts.most;
  const loss = specialist(spas, "wind") ? Math.max(0, gusts.loss - 2) : gusts.loss;
  if (loss > 0 && v - loss <= 0) return { inches: 2, either: true };
  return { inches: Math.min(v - loss, most ?? Number.POSITIVE_INFINITY), either: false };
}

/** Reminders for one unit in these conditions, in our words: what the numbers alone do not show. */
export function environmentNotes(env: Environment | undefined, card: AsCard): string[] {
  if (env === undefined) return [];
  const notes: string[] = [];
  const infantry = card.type === "CI" || card.type === "BA";
  if (card.type === "CI" && env.wind === 4) notes.push("Storm winds: it moves at most 2\" and makes no attack; caught outside, it takes 1 damage each End Phase until it is sheltered (p. 64).");
  else if (infantry && card.move.some((m) => environmentInches(env, card, m.mode, m.inches).either)) notes.push("The wind would stop it: it may move 2\" or attack this turn, not both (pp. 63-64).");
  if (env.gravity !== undefined && env.gravity < 1 && !infantry && !isAerospace(card.type)) notes.push("Low gravity: using more than its normal Move for a third turn in a row is an MP Hit (p. 62).");
  if (env.temperature !== undefined && card.type === "CI") notes.push(`Extreme ${env.temperature === "cold" ? "cold" : "heat"}: conventional infantry take 1 damage every fifth turn (pp. 62-63).`);
  if (env.emi === true && ["BH", "LPRB", "PRB"].some((c) => has(card, c))) notes.push("Interference: its probe does not work (p. 62).");
  if (env.emi === true && ["AECM", "ECM", "LECM"].some((c) => has(card, c))) notes.push("Interference: its ECM radius is doubled (p. 62).");
  return notes;
}

/** Why a unit may not be in vacuum or trace air at all, or null: it is destroyed at once (p. 61). */
export function vacuumProblem(card: AsCard): string | null {
  if (has(card, "EE")) return "It has an engine that needs air (EE): exposed to vacuum, the unit is destroyed (p. 61).";
  const sealed = isAerospace(card.type) || card.type === "BM" || card.type === "PM" || has(card, "SOA") || has(card, "SEAL");
  return sealed ? null : "Not sealed (no SOA or SEAL): exposed to vacuum, the unit is destroyed (p. 61).";
}

/** An environment with nothing set is no environment. */
export function cleanEnvironment(env: Environment): Environment | undefined {
  const out: Environment = {};
  if (env.light !== undefined) out.light = env.light;
  if (env.weather !== undefined) out.weather = env.weather;
  if (env.wind !== undefined) out.wind = env.wind;
  if (env.gravity !== undefined && env.gravity > 0 && env.gravity !== 1) out.gravity = env.gravity;
  if (env.temperature !== undefined) out.temperature = env.temperature;
  if (env.emi === true) out.emi = true;
  if (env.quake !== undefined) out.quake = env.quake;
  return Object.keys(out).length === 0 ? undefined : out;
}
