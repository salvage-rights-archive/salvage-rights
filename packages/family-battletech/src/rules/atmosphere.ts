// Atmosphere and rotor flight, for Classic and Alpha Strike play: the canon pressure rules and the team's thin-air floor
// (docs/house-rule-thin-atmosphere.md). Pure: the Classic board (maps/options/atmosphere.ts) and the Alpha Strike play state
// (rules/as-play.ts) both read their numbers here, so the two games rule the same way.
//
// Canon: Alpha Strike: Commander's Edition (atmosphere): VTOL, WiGE and hover units cannot operate in vacuum or trace
// atmosphere; in thin atmosphere they take -4" Move, in high pressure +2". Tactical Operations: Advanced Rules, Atmospheric
// Pressure (Density), p. 52 onwards: trace counts as vacuum; thin: -2 Cruising MP, Flanking MP the new cruise x 1.5 rounded
// down; high: +1 Cruising MP.
// Team rule: a VTOL left with fewer than 3 Cruising MP (6") by the atmosphere cannot take off, and one in the air lands at
// once. A fan-made tandem rotor halves the thin-air loss of a VTOL: -1 Cruising MP, -2".
import type { AsCard, AsMove } from "./as-unit";

export type Atmosphere = "vacuum" | "trace" | "thin" | "standard" | "high";

/** The pressures in the order the pickers show them, with our words for each. */
export const ATMOSPHERES: readonly { id: Atmosphere; label: string }[] = [
  { id: "standard", label: "Standard" },
  { id: "thin", label: "Thin (about 3,000 to 8,000 m on a standard world)" },
  { id: "trace", label: "Trace (above about 8,000 m for rotors)" },
  { id: "vacuum", label: "Vacuum" },
  { id: "high", label: "High pressure" },
];

export const isAtmosphere = (value: unknown): value is Atmosphere => ATMOSPHERES.some((one) => one.id === value);

/** The Alpha Strike ability our conversion writes for a fan-made tandem rotor. It is our identifier, not a printed code. */
export const TANDEM_ROTOR_CODE = "TNDM";

/** The fewest Cruising MP a VTOL may have after the atmosphere and still fly (team rule). */
export const LIFT_FLOOR_MP = 3;
export const LIFT_FLOOR_INCHES = 6;

export const ATMOSPHERE_CITE = {
  classic: "Tactical Operations: Advanced Rules p. 52; team thin-air rule",
  alphaStrike: "Alpha Strike: Commander's Edition (atmosphere); team thin-air rule",
} as const;

export type LiftKind = "vtol" | "wige" | "hover";

/** The kind of air-borne motive a Classic motive name is, or null for one the atmosphere does not touch. */
export function liftKindOfMotive(motive: string | undefined): LiftKind | null {
  return motive === "vtol" || motive === "wige" || motive === "hover" ? motive : null;
}

/** The kind of air-borne motive an Alpha Strike move letter is ("v", "g", "h"), or null. */
export function liftKindOfMode(mode: string): LiftKind | null {
  const letter = mode.toLowerCase();
  return letter === "v" ? "vtol" : letter === "g" ? "wige" : letter === "h" ? "hover" : null;
}

const KIND_WORD: Record<LiftKind, string> = { vtol: "A VTOL", wige: "A WiGE", hover: "A hovercraft" };

/** The Classic effect on one unit: its Cruising MP in this air, whether flank rounds down, and why it cannot move at all, if so. */
export interface ClassicAtmosphereEffect {
  cruise: number;
  /** Thin air rounds Flanking MP down (TO:AR); otherwise the usual rounding up. */
  flankRoundsDown: boolean;
  grounded: string | null;
}

/** The Cruising MP a unit of this motive has in this air, from the Cruising MP it has now. */
export function classicAtmosphere(motive: string | undefined, cruise: number, tandem: boolean, atmosphere: Atmosphere): ClassicAtmosphereEffect {
  const kind = liftKindOfMotive(motive);
  if (kind === null || atmosphere === "standard") return { cruise, flankRoundsDown: false, grounded: null };
  if (atmosphere === "vacuum" || atmosphere === "trace") {
    return { cruise: 0, flankRoundsDown: false, grounded: `${KIND_WORD[kind]} cannot operate in ${atmosphere === "vacuum" ? "vacuum" : "a trace atmosphere"} (${ATMOSPHERE_CITE.classic}).` };
  }
  if (atmosphere === "high") return { cruise: cruise + 1, flankRoundsDown: false, grounded: null };
  const loss = kind === "vtol" && tandem ? 1 : 2;
  const left = Math.max(0, cruise - loss);
  if (kind === "vtol" && left < LIFT_FLOOR_MP) {
    return { cruise: 0, flankRoundsDown: true, grounded: `In thin air this VTOL would have ${String(left)} Cruising MP, fewer than ${String(LIFT_FLOOR_MP)}: it cannot take off, and one in the air lands at once (team thin-air rule).` };
  }
  return { cruise: left, flankRoundsDown: true, grounded: null };
}

/** The inches one Alpha Strike move entry gains or loses in this air, and whether that grounds it. */
export function asAtmosphereInches(mode: string, inches: number, tandem: boolean, atmosphere: Atmosphere | undefined): { inches: number; grounded: string | null } {
  const kind = liftKindOfMode(mode);
  if (kind === null || atmosphere === undefined || atmosphere === "standard") return { inches, grounded: null };
  if (atmosphere === "vacuum" || atmosphere === "trace") {
    return { inches: 0, grounded: `${KIND_WORD[kind]} cannot operate in ${atmosphere === "vacuum" ? "vacuum" : "a trace atmosphere"}; the book has one caught there destroyed (${ATMOSPHERE_CITE.alphaStrike}).` };
  }
  if (atmosphere === "high") return { inches: inches + 2, grounded: null };
  const left = Math.max(0, inches - (kind === "vtol" && tandem ? 2 : 4));
  if (kind === "vtol" && left < LIFT_FLOOR_INCHES) {
    return { inches: 0, grounded: `In thin air this VTOL would have ${String(left)}" of Move, under ${String(LIFT_FLOOR_INCHES)}": it cannot take off, and one in the air lands at once (team thin-air rule).` };
  }
  return { inches: left, grounded: null };
}

/** Whether an Alpha Strike card carries the fan-made tandem rotor. */
export const hasTandemRotor = (card: Pick<AsCard, "specials">): boolean => card.specials.some((special) => special.code === TANDEM_ROTOR_CODE);

/** Why a card cannot move in this air, or null: the first grounded move mode's reason. */
export function asAtmosphereProblem(card: Pick<AsCard, "move" | "specials">, atmosphere: Atmosphere | undefined): string | null {
  const tandem = hasTandemRotor(card);
  for (const move of card.move as readonly AsMove[]) {
    const { grounded } = asAtmosphereInches(move.mode, move.inches, tandem, atmosphere);
    if (grounded !== null) return grounded;
  }
  return null;
}
