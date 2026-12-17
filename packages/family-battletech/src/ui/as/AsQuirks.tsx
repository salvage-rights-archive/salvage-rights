// Design quirks on an Alpha Strike unit (Alpha Strike Companion pp. 59-67): the editor on the unit's page, and the list the table and Aces
// show. The quirks are always part of the unit; whether they count is each game's own choice.
import { useState } from "react";
import { AS_QUIRKS, companionCite } from "../../data/as-companion";
import { quirkName, QUIRKS_WITH_VALUE } from "../../rules/as-quirks";
import type { AsUnitQuirk } from "../../rules/as-unit";

const rowOf = (id: string) => AS_QUIRKS.find((q) => q.id === id);
const costWords = (cost: number | string): string => (typeof cost === "number" ? `${cost > 0 ? "+" : ""}${String(cost)}` : cost);

/** The unit's quirks with their text and cost; `counting` says whether this game plays with them (absent: not in a game). */
export function QuirkList({ quirks, counting }: { quirks: readonly AsUnitQuirk[]; counting?: boolean }) {
  if (quirks.length === 0) return null;
  return (
    <div className="as-table__quirks">
      <h3>Design quirks</h3>
      {counting !== undefined && <p className="bt-hint">{counting ? "They count in this game." : "They do not count in this game."}</p>}
      <ul>
        {quirks.map((q) => {
          const row = rowOf(q.id);
          return <li key={q.id}>{`${quirkName(q)}${row ? `: ${row.text} (${companionCite(row.page)})` : ""}`}</li>;
        })}
      </ul>
    </div>
  );
}

/** Adds and removes a unit's quirks; a few are bought by the point. */
export function QuirkEditor({ quirks, change }: { quirks: readonly AsUnitQuirk[]; change: (next: AsUnitQuirk[]) => void }) {
  const [pick, setPick] = useState("");
  const taken = new Set(quirks.map((q) => q.id));
  const free = AS_QUIRKS.filter((q) => !taken.has(q.id));
  return (
    <fieldset className="as-wide as-quirks">
      <legend>Design quirks</legend>
      <p className="bt-hint">{`${companionCite("59-67")}. They stay with the unit and show wherever it is played. Each game decides whether they count. The PV on the card is not changed: the cost is for your own agreement.`}</p>
      {quirks.length > 0 && (
        <ul>
          {quirks.map((q) => {
            const row = rowOf(q.id);
            return (
              <li key={q.id}>
                <span>{row ? `${quirkName(q)} (cost ${costWords(row.cost)}, p. ${String(row.page)}): ${row.text}` : `${q.id} (not in our list)`}</span>{" "}
                {QUIRKS_WITH_VALUE.includes(q.id) && (
                  <span className="bt-field">
                    <label htmlFor={`as-quirk-value-${q.id}`}>{`${row?.name ?? q.id} points`}</label>
                    <input id={`as-quirk-value-${q.id}`} type="number" inputMode="numeric" min={1} max={9} value={q.value ?? 1} onChange={(e) => { const value = Math.min(9, Math.max(1, Number.parseInt(e.target.value, 10) || 1)); change(quirks.map((x) => (x.id === q.id ? { ...x, value } : x))); }} />
                  </span>
                )}{" "}
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${row?.name ?? q.id}`} onClick={() => { change(quirks.filter((x) => x.id !== q.id)); }}>
                  Remove
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="bt-field">
        <label htmlFor="as-quirk-add">Add a design quirk</label>
        <select id="as-quirk-add" value={pick} onChange={(e) => { setPick(e.target.value); }}>
          <option value="">Choose a quirk</option>
          <optgroup label="Helpful">
            {free.filter((q) => q.bad !== true).map((q) => (
              <option key={q.id} value={q.id}>{`${q.name} (${costWords(q.cost)})`}</option>
            ))}
          </optgroup>
          <optgroup label="Harmful">
            {free.filter((q) => q.bad === true).map((q) => (
              <option key={q.id} value={q.id}>{`${q.name} (${costWords(q.cost)})`}</option>
            ))}
          </optgroup>
        </select>
        <button type="button" className="bt-button" disabled={pick === ""} onClick={() => { change([...quirks, { id: pick, ...(QUIRKS_WITH_VALUE.includes(pick) ? { value: 1 } : {}) }]); setPick(""); }}>
          Add quirk
        </button>
      </div>
    </fieldset>
  );
}
