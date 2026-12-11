// The dice of a roll: the player types what they rolled at the table, or presses the button to have the app roll. The roll is kept only
// once every die is filled in, so the rules never read half a roll. Either way the record holds the same thing.
import { useState } from "react";
import { diceText, roll } from "../../rpg/engine/dice";
import type { Dice } from "../../rpg/engine/dice";

export default function DiceEntry({ id, label, spec, dice, onChange }: { id: string; label: string; spec: Dice; dice: number[]; onChange: (dice: number[]) => void }) {
  const kept = dice.join(",");
  const [typed, setTyped] = useState<{ from: string; values: string[] }>();
  const values = typed && typed.from === kept ? typed.values : Array.from({ length: spec.count }, (_, i) => (dice[i] === undefined ? "" : String(dice[i])));
  const enter = (index: number, text: string) => {
    const next = values.map((v, i) => (i === index ? text : v));
    const numbers = next.map(Number);
    const whole = next.every((v) => v.trim() !== "") && numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= spec.sides);
    if (whole) {
      setTyped({ from: numbers.join(","), values: next });
      onChange(numbers);
    } else if (next.every((v) => v.trim() === "")) {
      setTyped({ from: "", values: next });
      onChange([]);
    } else setTyped({ from: kept, values: next });
  };
  return (
    <fieldset className="rpg-dice">
      <legend>{`${label} (${diceText(spec)})`}</legend>
      {values.map((v, i) => (
        <input
          key={i}
          id={i === 0 ? id : undefined}
          type="number"
          inputMode="numeric"
          min={1}
          max={spec.sides}
          value={v}
          aria-label={`${label}, die ${String(i + 1)}`}
          onChange={(event) => { enter(i, event.target.value); }}
        />
      ))}
      <button type="button" className="bt-button bt-button--secondary" onClick={() => { setTyped(undefined); onChange(roll(spec, Math.random).dice); }}>
        Roll for me
      </button>
    </fieldset>
  );
}
