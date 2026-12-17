// The campaign's 2D6: the rolls the player typed first, in order, then the app's own.
const die = (): number => 1 + Math.floor(Math.random() * 6);

export const rollDie = die;

export interface Dice {
  roll: () => number;
  /** The typed rolls not used yet, as text for the field. */
  left: () => string;
}

export function rollNow(typed: string): Dice {
  const own = (typed.match(/\d+/g) ?? []).map(Number).filter((n) => n >= 2 && n <= 12);
  return { roll: () => own.shift() ?? die() + die(), left: () => own.join(", ") };
}
