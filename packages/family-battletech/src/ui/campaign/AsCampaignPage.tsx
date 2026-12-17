// One Alpha Strike campaign (Alpha Strike Companion pp. 168-179): choose who goes into the next scenario, play it on the Alpha Strike table or
// on your own, put in how it ended, then repair, heal, salvage and replace. Everything is saved as you go, and every step can be undone.
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AFFILIATIONS } from "../../data/as-campaign";
import { closeCampaign, exhausted, fieldForce, finishRecovery, grounded, manHoursADay, skillNow, techSupport } from "../../rules/as-campaign";
import type { AsCampaign } from "../../rules/as-campaign";
import type { TableState } from "../../rules/as-table";
import type { AsUnit } from "../../rules/as-unit";
import { openAsStorage } from "../as/storage";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import AfterScenario from "./AfterScenario";
import CampaignUnits from "./CampaignUnits";
import { rollNow } from "./dice";
import { AS_CAMPAIGNS } from "./routes";
import { downloadAsCampaign, openAsCampaignStorage } from "./storage";
import type { AsCampaignStorage } from "./storage";
import UpgradePanel from "./UpgradePanel";
import "./campaign.scss";

const MAX_UNDO = 30;

type Loaded = { state: "loading" } | { state: "failed" } | { state: "missing"; text: string } | { state: "ready"; storage: AsCampaignStorage; campaign: AsCampaign; roster: AsUnit[]; table?: TableState };

export default function AsCampaignPage() {
  const id = useSearchParams()[0].get("id") ?? "";
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openAsCampaignStorage();
        const entry = id ? await storage.get(id) : undefined;
        const roster = (await (await openAsStorage()).list()).flatMap((e) => (e.unit ? [e.unit] : []));
        const table = entry?.campaign ? await storage.table(entry.campaign) : undefined;
        if (!live) return;
        setLoaded(entry?.campaign ? { state: "ready", storage, campaign: entry.campaign, roster, table } : { state: "missing", text: entry?.unreadable ?? "That campaign is not saved on this device." });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Campaign key={loaded.campaign.id} storage={loaded.storage} initial={loaded.campaign} roster={loaded.roster} table={loaded.table} />;
  return (
    <div className="sr-page">
      <h1>Campaign</h1>
      {loaded.state === "loading" ? <p role="status">Loading.</p> : <p role="alert">{loaded.state === "failed" ? STORAGE_READ_FAILED : loaded.text}</p>}
      <p>
        <Link to={AS_CAMPAIGNS}>Back to your Alpha Strike campaigns</Link>
      </p>
    </div>
  );
}

function Campaign({ storage, initial, roster, table: initialTable }: { storage: AsCampaignStorage; initial: AsCampaign; roster: AsUnit[]; table?: TableState }) {
  const [c, setCampaign] = useState(initial);
  const [table, setTable] = useState(initialTable);
  const [undo, setUndo] = useState<AsCampaign[]>([]);
  const [problem, setProblem] = useState("");
  const [typed, setTyped] = useState("");
  const [confirming, setConfirming] = useState(false);
  const stageRef = useRef<HTMLHeadingElement>(null);
  const stageSeen = useRef(c.stage);

  useEffect(() => {
    if (stageSeen.current === c.stage) return;
    stageSeen.current = c.stage;
    stageRef.current?.focus();
  }, [c.stage]);

  const keep = (next: AsCampaign) => {
    setCampaign(next);
    storage.save(next).then(
      () => { setProblem(""); },
      () => { setProblem(STORAGE_WRITE_FAILED); },
    );
  };
  const change = (next: AsCampaign) => {
    if (next === c) return;
    setUndo((past) => [...past.slice(-(MAX_UNDO - 1)), c]);
    keep(next);
  };
  const undoLast = () => {
    const previous = undo[undo.length - 1];
    if (!previous) return;
    setUndo(undo.slice(0, -1));
    keep(previous);
  };
  /** The next 2D6: the player's own rolls first, then the app's. Call `done` once the step is made, so used rolls leave the field. */
  const dice = () => rollNow(typed);

  const start = async (ids: string[]) => {
    const made = fieldForce(c, ids, roster);
    try {
      await storage.field(made.force, made.table);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    setTable(made.table);
    change(made.campaign);
  };

  const support = techSupport(c.support);
  const latest = c.log.filter((l) => l.scenario === c.log[c.log.length - 1]?.scenario).slice(-12).reverse();

  return (
    <div className="sr-page">
      <Link className="bt-back" to={AS_CAMPAIGNS}>
        <span aria-hidden="true">&larr; </span>Alpha Strike campaigns
      </Link>
      <h1>{c.name}</h1>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      <dl className="camp-facts">
        {(
          [
            ["Support points", String(c.sp)],
            ["Scenarios fought", String(c.scenario)],
            ["Technicians", `${support.name}, target ${String(support.target)}`],
            ["Man-hours", c.stage === "recovery" ? `${String(c.hours)} left` : `${String(manHoursADay(c))} a day`],
            ["Affiliation", AFFILIATIONS.filter((a) => c.affiliations.includes(a.id)).map((a) => a.name).join(", ") || "none"],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="bt-row__actions">
        <button type="button" className="bt-button bt-button--secondary" disabled={undo.length === 0} onClick={undoLast}>
          Undo
        </button>
        <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadAsCampaign(c, roster); }}>
          Export
        </button>
      </p>
      {c.stage === "recovery" && exhausted(c) && <p className="bt-warning">No support points are left and there is nothing to scrap: the campaign is over (Alpha Strike Companion, p. 179).</p>}

      {c.stage !== "ready" && (
        <div className="bt-field">
          <label htmlFor="camp-rolls">Your own 2D6 rolls, in order (leave it empty to let the app roll)</label>
          <input id="camp-rolls" inputMode="numeric" value={typed} placeholder="7, 9, 4" onChange={(event) => { setTyped(event.target.value); }} />
        </div>
      )}

      <h2 ref={stageRef} tabIndex={-1}>
        {c.stage === "ready" ? `Scenario ${String(c.scenario + 1)}: who goes in` : c.stage === "battle" ? `Scenario ${String(c.scenario + 1)} is being fought` : c.closing ? "The campaign's last recovery" : `Recovery after scenario ${String(c.scenario)}`}
      </h2>

      {c.stage === "ready" && <Deploy key={c.scenario} c={c} onStart={(ids) => void start(ids)} />}
      {c.stage === "battle" && <AfterScenario key={c.scenario} c={c} table={table} roster={roster} dice={dice} onRedeploy={() => void storage.table(c).then(setTable)} onEnd={(next, left) => { change(next); setTyped(left); }} />}
      {c.stage === "recovery" && (
        <>
          <p>{`${String(c.days)} ${c.days === 1 ? "day" : "days"} until the next mission. Pay for what you want done, then end the recovery; what is left undone can wait for the next one.`}</p>
          <CampaignUnits c={c} change={change} dice={dice} setTyped={setTyped} />
          {c.upgrade ? <UpgradePanel c={c} roster={roster} change={change} /> : <p className="bt-hint">This pause is too short for replacements and training: 14 days give them to the winner of the initiative, or to a defender at home, and 21 days to both sides (p. 171).</p>}
          <p>
            <button type="button" className="bt-button" onClick={() => { change(finishRecovery(c)); }}>
              {c.closing ? "Take new support and begin the next campaign" : "End the recovery"}
            </button>
          </p>
        </>
      )}
      {c.stage !== "recovery" && (
        <section className="bt-section" aria-labelledby="camp-standing">
          <h2 id="camp-standing">The force</h2>
          <CampaignUnits c={c} change={change} dice={dice} setTyped={setTyped} />
        </section>
      )}

      <section className="bt-section camp-log" aria-labelledby="camp-log">
        <h2 id="camp-log">The record</h2>
        <div role="log" aria-label="Latest entries">
          <ul>
            {latest.map((l, i) => (
              <li key={`${String(c.log.length - i)}`}>{`${l.text}${l.cite ? ` (${l.cite})` : ""}`}</li>
            ))}
          </ul>
        </div>
        <details>
          <summary>{`All ${String(c.log.length)} entries`}</summary>
          <ol>
            {c.log.map((l, i) => (
              <li key={String(i)}>{l.text}</li>
            ))}
          </ol>
        </details>
      </section>

      {c.stage !== "battle" && !c.closing && (
        <section className="bt-section" aria-labelledby="camp-close">
          <h2 id="camp-close">End the campaign</h2>
          <p>The force gets 30 days to repair and heal, then takes new starting support and is ready for another campaign (p. 171).</p>
          {confirming ? (
            <div className="bt-confirm" role="group" aria-label="Confirm the end of the campaign">
              <p>End this campaign now?</p>
              <span className="bt-row__actions">
                <button type="button" className="bt-button" onClick={() => { setConfirming(false); change(closeCampaign(c)); }}>
                  End it
                </button>
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirming(false); }}>
                  Go on
                </button>
              </span>
            </div>
          ) : (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirming(true); }}>
              End the campaign
            </button>
          )}
        </section>
      )}
    </div>
  );
}

function Deploy({ c, onStart }: { c: AsCampaign; onStart: (ids: string[]) => void }) {
  const able = c.units.filter((u) => grounded(u) === null);
  const [out, setOut] = useState<string[]>([]);
  const going = able.filter((u) => !out.includes(u.id));
  return (
    <>
      <p>The units you send go onto an Alpha Strike table with the damage they still carry. Those left here cost three times as much to train afterwards.</p>
      {able.length === 0 && <p>No unit can fight. Repair, crew or refuel one after a recovery, or end the campaign.</p>}
      <fieldset>
        <legend>Units in the scenario</legend>
        {c.units.map((u) => {
          const why = grounded(u);
          return (
            <label key={u.id} className="bt-check" htmlFor={`camp-go-${u.id}`}>
              <input id={`camp-go-${u.id}`} type="checkbox" disabled={why !== null} checked={why === null && !out.includes(u.id)} onChange={(event) => { setOut(event.target.checked ? out.filter((x) => x !== u.id) : [...out, u.id]); }} />{" "}
              {`${u.name}${u.crew ? `, Skill ${String(skillNow(u.crew))}` : ""}${why ? `: stays, ${why}` : ""}`}
            </label>
          );
        })}
      </fieldset>
      <p>
        <button type="button" className="bt-button" disabled={going.length === 0} onClick={() => { onStart(going.map((u) => u.id)); }}>
          Start the scenario
        </button>
      </p>
    </>
  );
}
