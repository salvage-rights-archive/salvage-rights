import { useState } from "react";
import { Link } from "react-router";
import { AS_SCAS } from "../../data/as-abilities";
import { AS_AUGMENTATIONS, AS_COMPANION_OPTIONS, AS_QUIRKS } from "../../data/as-companion";
import type { CompanionNote } from "../../data/as-companion";
import { AS_SCA_INFO } from "../../data/as-sca-info";
import { offersOptional } from "../../rules/as-aids";
import { calculatorsFor } from "../../rules/as-battlefield";
import { CALC_GROUPS, defaults } from "../../rules/as-calc";
import type { CalcField, Calculator } from "../../rules/as-calc";
import { playLevel } from "../../rules/as-force";
import AsPlayFilter from "./AsPlayFilter";
import { usePlaySettings } from "./playSettings";

const rollDie = () => 1 + Math.floor(Math.random() * 6);

/** One answer of a calculator. A dice answer has a button that rolls it. */
function Field({ calc, field, value, set }: { calc: Calculator; field: CalcField; value: string; set: (value: string) => void }) {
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

/** A closed list of rules that need no sum, each with its page in the Companion. */
function Notes({ title, list, extra }: { title: string; list: readonly CompanionNote[]; extra?: (note: CompanionNote) => string }) {
  return (
    <details>
      <summary>{title}</summary>
      <ul>
        {list.map((n) => (
          <li key={n.id}>
            <strong>{`${n.name}${extra ? extra(n) : ""}, p. ${String(n.page)}`}</strong>
            {`: ${n.text}`}
          </li>
        ))}
      </ul>
    </details>
  );
}

const QUIRK_COST = new Map(AS_QUIRKS.map((q) => [q.id, typeof q.cost === "number" && q.cost > 0 ? `+${String(q.cost)}` : String(q.cost)]));

/** One calculator, closed until it is wanted. */
function CalculatorCard({ calc }: { calc: Calculator }) {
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
          <p className="bt-hint">{calc.cite}</p>
        </div>
      )}
    </details>
  );
}

/**
 * The Alpha Strike rules that need the table itself: terrain, buildings, artillery, aircraft and the operations around a battle. Each is a
 * calculator from rules/as-battlefield.ts. The play setting decides whether the optional ones show. Nothing here is saved.
 */
export default function AsBattlefieldPage() {
  const { filter } = usePlaySettings();
  const optional = offersOptional(playLevel(filter));
  const calculators = calculatorsFor(optional);
  return (
    <div className="sr-page">
      <h1>Alpha Strike battlefield rules</h1>
      <p>
        <Link to="/battletech/alpha-strike/home">Back to the Alpha Strike page</Link>
        {" | "}
        <Link to="/battletech/alpha-strike/aids">To-hit calculator and tables</Link>
      </p>
      <p>Open a rule, answer what it asks from your table, and read the result. The dice are yours to roll, or press Roll.</p>
      <section className="bt-section" aria-labelledby="as-battlefield-rules">
        <h2 id="as-battlefield-rules">Play setting</h2>
        <p className="bt-hint">{`The same setting as on the Alpha Strike page. ${optional ? "The optional rules show." : "The optional rules show from Advanced up."}`}</p>
        <AsPlayFilter rulesOnly />
      </section>
      {CALC_GROUPS.map((group) => {
        const list = calculators.filter((c) => c.group === group.id);
        return list.length === 0 ? null : (
          <section key={group.id} className="bt-section" aria-labelledby={`as-battlefield-${group.id}`}>
            <h2 id={`as-battlefield-${group.id}`}>{group.name}</h2>
            <p className="bt-hint">{group.about}</p>
            {list.map((calc) => <CalculatorCard key={calc.id} calc={calc} />)}
          </section>
        );
      })}
      {optional && (
        <section className="bt-section" aria-labelledby="as-battlefield-companion">
          <h2 id="as-battlefield-companion">Design quirks and other options</h2>
          <p className="bt-hint">From the Alpha Strike Companion, with its errata v1.6, in our words. Every unit of a model has the same quirks. Balance a good quirk with bad ones worth as many points or more. The quirks that change a roll are also under Attack options.</p>
          <Notes title="Good design quirks" list={AS_QUIRKS.filter((q) => q.bad !== true)} extra={(n) => ` (${QUIRK_COST.get(n.id) ?? ""})`} />
          <Notes title="Bad design quirks" list={AS_QUIRKS.filter((q) => q.bad === true)} extra={(n) => ` (${QUIRK_COST.get(n.id) ?? ""})`} />
          <Notes title="Augmented warriors" list={AS_AUGMENTATIONS} />
          <Notes title="Other options and unit types" list={AS_COMPANION_OPTIONS} />
        </section>
      )}
      <section className="bt-section" aria-labelledby="as-battlefield-commands">
        <h2 id="as-battlefield-commands">Special command abilities</h2>
        <p className="bt-hint">What each ability of a force does, in our words, with its page in the Commander's Edition. Choose them on the force's own page.</p>
        <details>
          <summary>Show the abilities</summary>
          <ul>
            {AS_SCAS.map((s) => (
              <li key={s.id}>
                <strong>{`${s.name}, p. ${String(s.page)}`}</strong>
                {`: ${AS_SCA_INFO[s.id] ?? ""}`}
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
