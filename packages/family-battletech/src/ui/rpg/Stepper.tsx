// A whole number with a button to lower it and one to raise it. Typing is held until it reads as a number inside the limits, so a
// half-typed "1" on the way to "10" is not lost. A field with a rules error is marked invalid and names the message.
import { useId, useState } from "react";

export interface StepperProps {
  /** The id findings point at: "field-attr-dex". */
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  /** Words under the field: the cost, the target. */
  hint?: string | undefined;
  /** The rules errors on this field, if any. */
  error?: string | undefined;
}

export default function Stepper({ id, label, value, min, max, onChange, disabled = false, hint, error }: StepperProps) {
  const hintId = useId();
  const errorId = useId();
  const [typed, setTyped] = useState<{ from: number; text: string }>();
  const text = typed && typed.from === value ? typed.text : String(value);
  const describedBy = [hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ");
  return (
    <div className="rpg-stepper">
      <label htmlFor={id}>{label}</label>
      <span className="rpg-stepper__control">
        <button type="button" className="bt-button bt-button--secondary" disabled={disabled || value <= min} aria-label={`Lower ${label}`} onClick={() => { onChange(value - 1); }}>
          −
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={min}
          max={max}
          value={text}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          {...(describedBy ? { "aria-describedby": describedBy } : {})}
          onChange={(event) => {
            const next = event.target.value;
            const n = Number(next);
            if (next.trim() !== "" && Number.isInteger(n) && n >= min && n <= max) {
              setTyped({ from: n, text: next });
              onChange(n);
            } else setTyped({ from: value, text: next });
          }}
          onBlur={() => { setTyped(undefined); }}
        />
        <button type="button" className="bt-button bt-button--secondary" disabled={disabled || value >= max} aria-label={`Raise ${label}`} onClick={() => { onChange(value + 1); }}>
          +
        </button>
      </span>
      {hint && (
        <span id={hintId} className="bt-hint rpg-stepper__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="bt-problem rpg-stepper__hint">
          {error}
        </span>
      )}
    </div>
  );
}
