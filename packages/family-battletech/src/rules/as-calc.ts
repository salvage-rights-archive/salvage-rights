// A battlefield calculator: a rule that needs the map or the players' judgment (artillery, buildings, air attacks, cargo), written as the
// answers it asks for and a pure function that turns them into a few lines. One page draws every calculator (ui/as/AsBattlefieldPage.tsx),
// so a rule added here needs no screen of its own. Nothing here rolls dice: a "roll" field holds a 2D6 result the player typed or the page rolled.

/** Every answer as text, by field id, exactly as the form holds it. */
export type CalcValues = Readonly<Record<string, string>>;

export interface CalcField {
  id: string;
  label: string;
  /** "roll" is a 2D6 result and "die" a 1D6 result; both may be left empty. */
  kind: "number" | "select" | "check" | "roll" | "die";
  /** The answer it starts with; a check is "1" or "". */
  value: string;
  min?: number;
  max?: number;
  step?: number;
  options?: readonly (readonly [string, string])[];
  /** Shown only when this is true of the other answers. */
  when?: (v: CalcValues) => boolean;
}

export type CalcGroup = "attacks" | "terrain" | "artillery" | "air" | "space" | "operations";

export interface Calculator {
  id: string;
  title: string;
  group: CalcGroup;
  /** The book and page. */
  cite: string;
  hint?: string;
  fields: readonly CalcField[];
  /** The result in our words, one line each. Never empty. */
  run: (v: CalcValues) => string[];
}

export const CALC_GROUPS: readonly { id: CalcGroup; name: string; about: string }[] = [
  { id: "attacks", name: "Attack options", about: "Munitions, special armor, long ranges, targeting systems and electrical weapons." },
  { id: "terrain", name: "Terrain and buildings", about: "Movement costs, bogging down, skidding, buildings, fire, smoke and minefields." },
  { id: "artillery", name: "Artillery and support", about: "Artillery on and off the board, counter-battery fire and Battlefield Support." },
  { id: "air", name: "Aerospace", about: "Air-to-air, air-to-ground and ground-to-air attacks, bombs, landings and capital weapons." },
  { id: "space", name: "Space combat", about: "The Companion's Capital Radar Map: movement, engagements, missiles, orbital fire, docking and jumps." },
  { id: "operations", name: "Operations", about: "Sensors, electronic warfare, drops, cargo, drones, infantry, boarding and command abilities." },
];

/** A whole or decimal number from an answer; `fallback` when it is empty or not a number. */
export const num = (v: CalcValues, id: string, fallback = 0): number => {
  const n = Number.parseFloat(v[id] ?? "");
  return Number.isFinite(n) ? n : fallback;
};

/** A dice answer, or undefined while it is empty or not a possible total. */
export const rolled = (v: CalcValues, id: string, dice: 1 | 2 = 2): number | undefined => {
  const n = Number.parseInt(v[id] ?? "", 10);
  return Number.isInteger(n) && n >= dice && n <= dice * 6 ? n : undefined;
};

export const on = (v: CalcValues, id: string): boolean => v[id] === "1";

/** The answers a calculator starts with. */
export const defaults = (calc: Calculator): Record<string, string> => Object.fromEntries(calc.fields.map((f) => [f.id, f.value]));

export const signed = (n: number): string => (n >= 0 ? `+${String(n)}` : String(n));

/** Terms added up, with the words for each one that counts. */
export function sum(terms: readonly (readonly [string, number])[]): { total: number; words: string } {
  const used = terms.filter(([, n]) => n !== 0);
  return { total: terms.reduce((a, [, n]) => a + n, 0), words: used.map(([label, n], i) => (i === 0 ? `${label} ${String(n)}` : `${label} ${signed(n)}`)).join(", ") };
}

/** "Target Number 7 (Skill 4, Medium range +2, jumped +1)." */
export const targetLine = (terms: readonly (readonly [string, number])[], name = "Target Number"): string => {
  const { total, words } = sum(terms);
  return `${name} ${String(total)} (${words}).`;
};

// Field builders, so a calculator reads as its questions.
export const number = (id: string, label: string, value: number, min = 0, max = 99, when?: CalcField["when"]): CalcField => ({ id, label, kind: "number", value: String(value), min, max, ...(when ? { when } : {}) });
export const decimal = (id: string, label: string, value: number, min: number, max: number, step: number): CalcField => ({ id, label, kind: "number", value: String(value), min, max, step });
export const check = (id: string, label: string, when?: CalcField["when"]): CalcField => ({ id, label, kind: "check", value: "", ...(when ? { when } : {}) });
export const choice = (id: string, label: string, options: CalcField["options"] & object, when?: CalcField["when"]): CalcField => ({ id, label, kind: "select", value: options[0]?.[0] ?? "", options, ...(when ? { when } : {}) });
export const roll2 = (id: string, label: string, when?: CalcField["when"]): CalcField => ({ id, label, kind: "roll", value: "", ...(when ? { when } : {}) });
export const roll1 = (id: string, label: string, when?: CalcField["when"]): CalcField => ({ id, label, kind: "die", value: "", ...(when ? { when } : {}) });
