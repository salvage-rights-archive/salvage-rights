// How a scenario ended: read from the Alpha Strike table, or put in by hand for a game played without it. Sending it makes the crew and
// salvage rolls (Alpha Strike Companion pp. 171-174) and opens the recovery.
import { useState } from "react";
import { Link } from "react-router";
import { campaignForceId, campaignable, campaignUnit, cardNow, daysAgainstNobody, endScenario, initiativeTerms, OUTCOMES, reportOf, upgradeAllowed } from "../../rules/as-campaign";
import type { AsCampaign, EnemySalvage, Outcome, UnitEnd, UnitReport } from "../../rules/as-campaign";
import type { TableState } from "../../rules/as-table";
import { unitTitle } from "../../rules/as-unit";
import type { AsUnit } from "../../rules/as-unit";
import { rollDie } from "./dice";
import type { Dice } from "./dice";

const ENDS: readonly { id: UnitEnd; label: string }[] = [
  { id: "working", label: "Still working, or left the field" },
  { id: "fallen", label: "Crippled or abandoned on the field" },
  { id: "destroyed", label: "Destroyed" },
];

const FLAGS = [
  ["ammoHit", "Took an Ammo Hit"],
  ["fuelHit", "Took a Fuel Hit"],
  ["crashed", "Crashed, or was lost in the air"],
] as const;
const LAST_FLAGS = [
  ["area", "An area attack took the last of it (artillery, bombs, fire, orbital)"],
  ["drowned", "Lost underwater or in vacuum"],
] as const;

const whole = (text: string, max: number): number => Math.max(0, Math.min(max, Math.trunc(Number(text)) || 0));

interface Props {
  c: AsCampaign;
  table?: TableState;
  roster: AsUnit[];
  dice: () => Dice;
  onRedeploy: () => void;
  /** The campaign after the scenario, and the typed rolls that were not needed. */
  onEnd: (next: AsCampaign, left: string) => void;
}

export default function AfterScenario(props: Props) {
  // The table read again makes a new set of reports, so what it says now replaces what the fields held.
  return <Fields key={JSON.stringify(props.table?.units.map((u) => u.play)) ?? "none"} {...props} />;
}

function Fields({ c, table, roster, dice, onRedeploy, onEnd }: Props) {
  const units = c.deployed.flatMap((id) => c.units.filter((u) => u.id === id));
  const [reports, setReports] = useState<Record<string, UnitReport>>(() => Object.fromEntries(units.map((u, i) => [u.id, reportOf(u, table?.units[i]?.play)])));
  const [outcome, setOutcome] = useState<Outcome>("victory");
  const [field, setField] = useState(true);
  const [days, setDays] = useState("7");
  const [won, setWon] = useState(true);
  const [rolled, setRolled] = useState("");
  const [enemies, setEnemies] = useState<(EnemySalvage & { key: string })[]>([]);
  const choices = roster.filter(campaignable);
  const [pick, setPick] = useState(choices[0]?.id ?? "");

  const set = (id: string, patch: Partial<UnitReport>) => {
    const now = reports[id];
    if (now) setReports({ ...reports, [id]: { ...now, ...patch } });
  };
  const terms = initiativeTerms(c, outcome);
  const bonus = terms.reduce((sum, t) => sum + t.value, 0);
  const dayCount = Math.max(0.5, Math.min(30, Number(days) || 0.5));
  const picked = choices.find((u) => u.id === pick) ?? choices[0];

  return (
    <>
      <p className="bt-row__actions">
        <Link className="bt-button" to={`/battletech/alpha-strike/table?force=${encodeURIComponent(campaignForceId(c))}`}>
          Open the scenario&apos;s table
        </Link>
        <button type="button" className="bt-button bt-button--secondary" onClick={onRedeploy}>
          Read the table again
        </button>
      </p>
      <p>When the battle is over, check how each unit ended. The fields start from the table; correct them if you played without it.</p>

      <section className="bt-section" aria-labelledby="camp-ended">
        <h3 id="camp-ended">How your units ended</h3>
        <ul className="camp-units">
          {units.map((u) => {
            const report = reports[u.id];
            return report ? <li key={u.id}><ReportFields id={u.id} name={u.name} armor={cardNow(u).armor} structure={cardNow(u).structure} report={report} set={(patch) => { set(u.id, patch); }} /></li> : null;
          })}
        </ul>
      </section>

      <section className="bt-section" aria-labelledby="camp-outcome">
        <h3 id="camp-outcome">The outcome</h3>
        <div className="bt-field">
          <label htmlFor="camp-result">Result</label>
          <select id="camp-result" value={outcome} onChange={(event) => { const next = event.target.value as Outcome; setOutcome(next); setField(next === "victory"); }}>
            {OUTCOMES.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <label className="bt-check" htmlFor="camp-field">
          <input id="camp-field" type="checkbox" checked={field} onChange={(event) => { setField(event.target.checked); }} /> We hold the field
        </label>
        <p className="bt-hint">{field ? "What lies on it, yours and theirs, is yours to recover." : "Your units left on it are lost with their crews."}</p>
      </section>

      {field && (
        <section className="bt-section" aria-labelledby="camp-enemy">
          <h3 id="camp-enemy">Enemy units left on the field</h3>
          {choices.length === 0 ? (
            <p>Save the enemy&apos;s cards in Alpha Strike to salvage them here.</p>
          ) : (
            <div className="bt-field">
              <label htmlFor="camp-enemy-pick">A saved unit</label>
              <select id="camp-enemy-pick" value={picked?.id ?? ""} onChange={(event) => { setPick(event.target.value); }}>
                {choices.map((u) => (
                  <option key={u.id} value={u.id}>
                    {unitTitle(u) || "Unnamed unit"}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  if (!picked) return;
                  const { damage } = campaignUnit("x", picked);
                  setEnemies([...enemies, { key: crypto.randomUUID(), unit: picked, report: { end: "destroyed", crewHits: 0, damage: { ...damage, armor: 0, structure: 0 } } }]);
                }}
              >
                Add it as salvage
              </button>
            </div>
          )}
          <ul className="camp-units">
            {enemies.map((e) => (
              <li key={e.key}>
                <ReportFields enemy id={e.key} name={unitTitle(e.unit)} armor={e.unit.card.armor} structure={e.unit.card.structure} report={e.report} set={(patch) => { setEnemies(enemies.map((x) => (x.key === e.key ? { ...x, report: { ...x.report, ...patch } } : x))); }} />
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Take it off: ${unitTitle(e.unit)}`} onClick={() => { setEnemies(enemies.filter((x) => x.key !== e.key)); }}>
                  Take it off
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bt-section" aria-labelledby="camp-time">
        <h3 id="camp-time">Time to the next mission</h3>
        <p>{`Campaign Initiative: each side rolls 2D6 and adds its modifiers; the higher side sets 0.5 to 30 days. Yours come to ${bonus >= 0 ? "+" : ""}${String(bonus)}${terms.length > 0 ? `: ${terms.map((t) => `${t.label} ${t.value > 0 ? "+" : ""}${String(t.value)}`).join(", ")}` : ""} (p. 172).`}</p>
        <p className="bt-row__actions">
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { const two = rollDie() + rollDie(); setRolled(`Your Campaign Initiative: ${String(two)} ${bonus < 0 ? "-" : "+"} ${String(Math.abs(bonus))} = ${String(two + bonus)}.`); }}>
            Roll for our side
          </button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { const r = daysAgainstNobody(rollDie); setDays(String(Math.min(30, r.days))); setWon(true); setRolled(`The dice ${r.dice.join(", ")} give ${String(r.days)} days${r.days > 30 ? ", and 30 is the most" : ""}.`); }}>
            Nobody plays the enemy: roll the days
          </button>
        </p>
        <p role="status">{rolled}</p>
        <div className="bt-field">
          <label htmlFor="camp-days">Days (0.5 to 30)</label>
          <input id="camp-days" type="number" min={0.5} max={30} step={0.5} value={days} onChange={(event) => { setDays(event.target.value); }} />
        </div>
        <label className="bt-check" htmlFor="camp-won">
          <input id="camp-won" type="checkbox" checked={won} onChange={(event) => { setWon(event.target.checked); }} /> We won the Campaign Initiative
        </label>
        <p className="bt-hint">{`${dayCount <= 1 ? "A day or less: destroyed units cannot be recovered. " : ""}${upgradeAllowed(dayCount, won, c.defensive && c.home) ? "Long enough for replacements and training." : "Too short for replacements and training."}`}</p>
      </section>

      <p>
        <button
          type="button"
          className="bt-button"
          onClick={() => {
            const used = dice();
            const next = endScenario(c, { outcome, field, days: dayCount, won, reports, enemies: field ? enemies : [] }, used.roll, () => crypto.randomUUID());
            onEnd(next, used.left());
          }}
        >
          End the scenario and roll for crews and salvage
        </button>
      </p>
    </>
  );
}

function ReportFields({ id, name, armor, structure, report, set, enemy }: { id: string; name: string; armor: number; structure: number; report: UnitReport; set: (patch: Partial<UnitReport>) => void; enemy?: boolean }) {
  const field = (key: string) => `camp-${key}-${id}`;
  return (
    <div role="group" aria-label={name}>
      <h4>{name}</h4>
      <div className="bt-field">
        <label htmlFor={field("end")}>It ended the scenario</label>
        <select id={field("end")} value={report.end} onChange={(event) => { const end = event.target.value as UnitEnd; set({ end, ...(end === "destroyed" ? { damage: { ...report.damage, armor: 0, structure: 0 } } : {}) }); }}>
          {ENDS.filter((e) => !enemy || e.id !== "working").map((e) => (
            <option key={e.id} value={e.id}>
              {e.label}
            </option>
          ))}
        </select>
      </div>
      <div className="camp-numbers">
        <div className="bt-field">
          <label htmlFor={field("armor")}>{`Armor left (of ${String(armor)})`}</label>
          <input id={field("armor")} type="number" min={0} max={armor} value={report.damage.armor} onChange={(event) => { set({ damage: { ...report.damage, armor: whole(event.target.value, armor) } }); }} />
        </div>
        <div className="bt-field">
          <label htmlFor={field("structure")}>{`Structure left (of ${String(structure)})`}</label>
          <input id={field("structure")} type="number" min={0} max={structure} value={report.damage.structure} onChange={(event) => { set({ damage: { ...report.damage, structure: whole(event.target.value, structure) } }); }} />
        </div>
        {!enemy && (
          <div className="bt-field">
            <label htmlFor={field("crew")}>Crew hits (stunned counts)</label>
            <input id={field("crew")} type="number" min={0} max={9} value={report.crewHits} onChange={(event) => { set({ crewHits: whole(event.target.value, 9) }); }} />
          </div>
        )}
      </div>
      {[...FLAGS, ...(report.end === "destroyed" ? LAST_FLAGS : [])].map(([key, label]) => (
        <label key={key} className="bt-check" htmlFor={field(key)}>
          <input id={field(key)} type="checkbox" checked={report[key] === true} onChange={(event) => { set({ [key]: event.target.checked }); }} /> {label}
        </label>
      ))}
    </div>
  );
}
