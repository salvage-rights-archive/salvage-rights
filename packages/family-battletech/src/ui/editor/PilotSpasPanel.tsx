// A Classic pilot's special pilot abilities (Campaign Operations pp. 71-82): the ones the pilot has, the ones the unit type may add, and what the
// rules say of the lot against the pilot's Skill Rating. Optional rules, so every choice is open and the findings only advise.
import { useId, useState } from "react";
import { coSpaById } from "../../data/co-spas";
import type { CoSpa, CoUnit, PilotSpa } from "../../data/co-spas";
import { checkPilotSpas, skillRatingOf, spaCost, spaLimitOf, spaPointsOf, spasFor } from "../../rules/co-spas";

export interface PilotSpasPanelProps {
  gunnery: number;
  piloting: number;
  unit: CoUnit;
  spas: PilotSpa[];
  onChange: (next: PilotSpa[]) => void;
}

const points = (n: number) => `${String(n)} ${n === 1 ? "point" : "points"}`;
const costText = (spa: CoSpa) => (typeof spa.cost === "number" ? points(spa.cost) : `${String(spa.cost[0])}-${String(spa.cost[1])} points`);

export default function PilotSpasPanel({ gunnery, piloting, unit, spas, onChange }: PilotSpasPanelProps) {
  const addId = useId();
  const [adding, setAdding] = useState("");
  const rating = skillRatingOf(gunnery, piloting);
  const limit = spaLimitOf(rating);
  const found = checkPilotSpas({ spas, gunnery, piloting, unit });
  const taken = new Set(spas.map((s) => s.id));
  const offered = spasFor(unit).filter((s) => !taken.has(s.id));
  const change = (index: number, patch: Partial<PilotSpa>) => {
    onChange(spas.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };
  const drop = (index: number) => {
    onChange(spas.filter((_, i) => i !== index));
  };
  const add = () => {
    const def = coSpaById(adding);
    if (!def) return;
    onChange([...spas, def.choice?.kind === "points" && typeof def.cost !== "number" ? { id: def.id, points: def.cost[0] } : { id: def.id }]);
    setAdding("");
  };
  return (
    <section className="bt-spas" aria-labelledby="bt-spas-title" data-testid="pilot-spas">
      <h3 id="bt-spas-title">Pilot abilities</h3>
      <p className="bt-hint">
        {`Campaign Operations, p. 71. Gunnery ${String(gunnery)}, Piloting ${String(piloting)} is a ${rating} pilot: ${limit.count === 0 ? "no abilities" : `up to ${String(limit.count)} ${limit.count === 1 ? "ability" : "abilities"} and ${points(limit.points)}`}. Optional rules: agree them with your group.`}
      </p>
      {spas.length > 0 && (
        <>
          <p className="bt-spas__total" role="status">{`${String(spas.length)} ${spas.length === 1 ? "ability" : "abilities"}, ${points(spaPointsOf(spas))}`}</p>
          <ul className="bt-quirks__chosen" aria-label="Chosen pilot abilities">
            {spas.map((entry, index) => {
              const def = coSpaById(entry.id);
              const name = def?.name ?? entry.id;
              const range = def?.choice?.kind === "points" && typeof def.cost !== "number" ? def.cost : undefined;
              return (
                <li key={`${entry.id}-${String(index)}`} data-spa={entry.id}>
                  <div>
                    <strong>{name}</strong>
                    {def ? ` (${points(spaCost(def, entry))}, p. ${String(def.page)})` : " (not known to this version)"}
                    {def && <span className="bt-hint">{` ${def.summary}`}</span>}
                    {range && (
                      <div className="bt-field">
                        <label htmlFor={`spa-points-${String(index)}`}>{`${name} points`}</label>
                        <select id={`spa-points-${String(index)}`} value={entry.points ?? range[0]} onChange={(event) => { change(index, { points: Number(event.target.value) }); }}>
                          {Array.from({ length: range[1] - range[0] + 1 }, (_, n) => range[0] + n).map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    )}
                    {def?.choice && def.choice.kind !== "points" && (
                      <div className="bt-field">
                        <label htmlFor={`spa-choice-${String(index)}`}>{`${name}: ${def.choice.text}`}</label>
                        {def.choice.options ? (
                          <select id={`spa-choice-${String(index)}`} value={entry.choice ?? ""} onChange={(event) => { change(index, { choice: event.target.value }); }}>
                            <option value="">Choose</option>
                            {def.choice.options.map((o) => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        ) : (
                          <input id={`spa-choice-${String(index)}`} type="text" maxLength={60} value={entry.choice ?? ""} onChange={(event) => { change(index, { choice: event.target.value }); }} />
                        )}
                      </div>
                    )}
                  </div>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${name}`} onClick={() => { drop(index); }}>
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <div className="bt-field">
        <label htmlFor={addId}>Add an ability</label>
        <select id={addId} value={adding} onChange={(event) => { setAdding(event.target.value); }}>
          <option value="">Choose an ability</option>
          {offered.map((s) => (
            <option key={s.id} value={s.id}>{`${s.name} (${costText(s)}, p. ${String(s.page)})`}</option>
          ))}
        </select>
      </div>
      <button type="button" className="bt-button bt-button--secondary" disabled={adding === ""} onClick={add}>
        Add ability
      </button>
      {found.length > 0 && (
        <ul className="bt-spas__found" aria-label="What the rules say of these abilities">
          {found.map((f, i) => (
            <li key={i} data-level={f.level}>
              {`${f.level === "warning" ? "Warning: " : "Note: "}${f.message}`}
              {f.cite ? ` (${f.cite.book} p. ${String(f.cite.page)})` : ""}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
