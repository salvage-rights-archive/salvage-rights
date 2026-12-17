import { useState } from "react";
import { AS_BASIC_KILL_VP, AS_KILL_SCORING_CITE, AS_UNIT_TYPES } from "../../data/alpha-strike";
import { scoreTable, withScore } from "../../rules/as-table";
import type { EnemyKill, KillMethod, TableScore, TableState } from "../../rules/as-table";
import type { AsCard } from "../../rules/as-unit";

const SCORED_TYPES = AS_UNIT_TYPES.filter((t) => AS_BASIC_KILL_VP[t.code] !== undefined);
const typeName = (code: string): string => AS_UNIT_TYPES.find((t) => t.code === code)?.name ?? code;

/**
 * Kill scoring (ASCE p. 127): basic kills by unit type, or each unit's base PV. Our destroyed units score for the enemy on their own;
 * the enemy units we destroyed are entered here. A unit that withdrew gives nothing; one that destroyed itself gives half.
 */
export default function AsScore({ table, cards, names, change }: { table: TableState; cards: readonly AsCard[]; names: readonly string[]; change: (next: TableState) => void }) {
  const score: TableScore = table.score ?? { method: "basic", kills: [] };
  const [type, setType] = useState("BM");
  const [pvText, setPvText] = useState("");
  const [self, setSelf] = useState(false);
  const summary = scoreTable(table, cards);
  const save = (next: Partial<TableScore>): void => { change(withScore(table, { ...score, ...next })); };
  const pv = Number.parseInt(pvText, 10);
  const pvOk = score.method === "basic" || (Number.isInteger(pv) && pv >= 0);
  const add = (): void => {
    const kill: EnemyKill = { type, pv: score.method === "pv" ? pv : 0, ...(self ? { self: true } : {}) };
    save({ kills: [...score.kills, kill] });
    setPvText("");
    setSelf(false);
  };
  const selfSet = new Set(score.selfDestroyed ?? []);
  const toggleSelf = (index: number, on: boolean): void => {
    const next = new Set(selfSet);
    if (on) next.add(index);
    else next.delete(index);
    save({ selfDestroyed: [...next].sort((a, b) => a - b) });
  };

  return (
    <section className="bt-section" aria-labelledby="as-score-title">
      <h2 id="as-score-title">{`Kill scoring (${AS_KILL_SCORING_CITE})`}</h2>
      <p>
        <label htmlFor="as-score-method">Method</label>{" "}
        <select id="as-score-method" value={score.method} onChange={(e) => { save({ method: e.target.value as KillMethod }); }}>
          <option value="basic">Basic kills (VP by unit type)</option>
          <option value="pv">Point Value kills (base PV, no Skill)</option>
        </select>
      </p>
      <p aria-live="polite">
        <strong>{`You: ${String(summary.ours)} VP. They: ${String(summary.theirs)} VP.`}</strong> Add any Victory Points the scenario itself awards.
      </p>
      {summary.losses.length > 0 && (
        <>
          <h3>Your units destroyed</h3>
          <ul>
            {summary.losses.map((l) => (
              <li key={l.index}>
                {`${names[l.index] ?? "A unit"}: ${String(l.vp)} VP to them. `}
                <label className="bt-check">
                  <input type="checkbox" checked={selfSet.has(l.index)} onChange={(e) => { toggleSelf(l.index, e.target.checked); }} /> It destroyed itself (half)
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      <h3>Enemy units you destroyed</h3>
      {score.kills.length === 0 ? (
        <p>None entered yet.</p>
      ) : (
        <ul>
          {score.kills.map((k, i) => (
            <li key={i}>
              {`${typeName(k.type)}${score.method === "pv" ? `, PV ${String(k.pv)}` : ""}${k.self ? ", destroyed itself" : ""}. `}
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { save({ kills: score.kills.filter((_, j) => j !== i) }); }}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="bt-row__actions">
        <label htmlFor="as-score-type">Type</label>{" "}
        <select id="as-score-type" value={type} onChange={(e) => { setType(e.target.value); }}>
          {SCORED_TYPES.map((t) => (
            <option key={t.code} value={t.code}>
              {`${t.name} (${String(AS_BASIC_KILL_VP[t.code] ?? 0)} VP)`}
            </option>
          ))}
        </select>{" "}
        {score.method === "pv" && (
          <>
            <label htmlFor="as-score-pv">Base PV</label>{" "}
            <input id="as-score-pv" type="number" min={0} value={pvText} onChange={(e) => { setPvText(e.target.value); }} />{" "}
          </>
        )}
        <label className="bt-check">
          <input type="checkbox" checked={self} onChange={(e) => { setSelf(e.target.checked); }} /> It destroyed itself
        </label>{" "}
        <button type="button" className="bt-button" disabled={!pvOk} onClick={add}>
          Add the kill
        </button>
      </p>
      <p className="bt-hint">A unit that withdraws from the field gives the other side nothing; one that is crippled before it gets away and whose crew bail out may be counted as a kill.</p>
    </section>
  );
}
