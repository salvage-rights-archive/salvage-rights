// One battlefield calculator as a closed card: its answers, its result lines and its cite. The Alpha Strike battlefield page lists them;
// another page may show one with an action that uses its answers (the Aces attack form ticks its terrain boxes from the sight calculator).
import { useState } from "react";
import { defaults } from "../../rules/as-calc";
import type { CalcField, CalcValues, Calculator } from "../../rules/as-calc";

/** A button under the result that hands the answers to the page. */
export interface CalculatorAction {
  label: string;
  run: (values: CalcValues) => void;
}

const rollDie = () => 1 + Math.floor(Math.random() * 6);

/** One answer of a calculator. A dice answer has a button that rolls it. */
export function Field({ calc, field, value, set }: { calc: Calculator; field: CalcField; value: string; set: (value: string) => void }) {
  const id = `bf-${calc.id}-${field.id}`;
  if (field.kind === "check") {
    return (
      <label className="as-aids__flag" htmlFor={id}>
        <input id={id} type="checkbox" checked={value === "1"} onChange={(event) => { set(event.target.checked ? "1" : ""); }} />
        {field.label}
      </label>
    );
  }
  if (field.kind === "select") {
    return (
      <div className="bt-field">
        <label htmlFor={id}>{field.label}</label>
        <select id={id} value={value} onChange={(event) => { set(event.target.value); }}>
          {(field.options ?? []).map(([option, text]) => (
            <option key={option} value={option}>
              {text}
            </option>
          ))}
        </select>
      </div>
    );
  }
  const dice = field.kind === "roll" ? 2 : field.kind === "die" ? 1 : 0;
  return (
    <div className="bt-field">
      <label htmlFor={id}>{field.label}</label>
      <input id={id} type="number" inputMode="numeric" min={dice || field.min} max={dice ? dice * 6 : field.max} step={field.step} value={value} onChange={(event) => { set(event.target.value); }} />
      {dice > 0 && (
        <button type="button" className="bt-button bt-button--secondary" aria-label={`Roll: ${field.label}`} onClick={() => { set(String(dice === 2 ? rollDie() + rollDie() : rollDie())); }}>
          Roll
        </button>
      )}
    </div>
  );
}

/** One calculator, closed until it is wanted. */
export default function CalculatorCard({ calc, action }: { calc: Calculator; action?: CalculatorAction }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>(() => defaults(calc));
  const fields = calc.fields.filter((f) => f.when === undefined || f.when(values));
  const set = (field: CalcField) => (value: string) => { setValues((was) => ({ ...was, [field.id]: value })); };
  return (
    <details className="as-battlefield__calc" onToggle={(event) => { setOpen(event.currentTarget.open); }}>
      <summary>{calc.title}</summary>
      {open && (
        <div role="group" aria-label={calc.title}>
          {calc.hint !== undefined && <p className="bt-hint">{calc.hint}</p>}
          <div className="as-aids__grid">
            {fields.filter((f) => f.kind !== "check").map((f) => <Field key={f.id} calc={calc} field={f} value={values[f.id] ?? ""} set={set(f)} />)}
          </div>
          {fields.filter((f) => f.kind === "check").map((f) => <Field key={f.id} calc={calc} field={f} value={values[f.id] ?? ""} set={set(f)} />)}
          <div role="status" aria-live="polite" className="as-aids__result">
            {calc.run(values).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          {action !== undefined && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { action.run(values); }}>
              {action.label}
            </button>
          )}
          <p className="bt-hint">{calc.cite}</p>
        </div>
      )}
    </details>
  );
}

