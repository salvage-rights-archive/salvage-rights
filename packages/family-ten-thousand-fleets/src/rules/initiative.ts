// Initiative is side-based: each side rolls 2D6 and adds its best unit's quality. The winner acts first and
// may choose to pass the first action; ties keep the side that already had the initiative. A unit then
// activates, acts, and is marked done. This is deliberately lighter than a card engine while still giving
// quality a meaning beyond morale.
import { roll2D6, type Rng } from "./dice";
import { qualityMorale } from "./morale";
import type { Quality, Side } from "./types";

export interface InitiativeSide {
  readonly quality: Quality;
  readonly modifier?: number;
}

export interface InitiativeInput {
  readonly blue: InitiativeSide;
  readonly red: InitiativeSide;
  readonly current?: Side;
}

export interface InitiativeState {
  readonly blue: number;
  readonly red: number;
  readonly active: Side;
  readonly dieBlue: number;
  readonly dieRed: number;
}

export const initiativeFor = (
  input: InitiativeInput,
  rng: Rng,
): InitiativeState => {
  const dieBlue = roll2D6(rng);
  const dieRed = roll2D6(rng);
  const blue = dieBlue + qualityMorale(input.blue.quality) + (input.blue.modifier ?? 0);
  const red = dieRed + qualityMorale(input.red.quality) + (input.red.modifier ?? 0);
  const active =
    blue === red ? (input.current ?? "blue") : blue > red ? "blue" : "red";
  return { blue, red, active, dieBlue, dieRed };
};
