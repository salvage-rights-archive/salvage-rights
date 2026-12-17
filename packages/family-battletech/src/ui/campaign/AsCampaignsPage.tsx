// The player's Alpha Strike campaigns: the list, a new campaign from a saved force, and a campaign file in and out.
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AFFILIATIONS } from "../../data/as-campaign";
import type { AffiliationId } from "../../data/as-campaign";
import { companionCite } from "../../data/as-companion";
import { affiliationProblems, campaignable, newCampaign, techSupport } from "../../rules/as-campaign";
import type { AsForce } from "../../rules/as-force";
import type { AsUnit } from "../../rules/as-unit";
import { openAsStorage, planForceImport } from "../as/storage";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadJson } from "../storage";
import { CAMPAIGN_HOME, asCampaignHref } from "./routes";
import { downloadAsCampaign, openAsCampaignStorage, readAsCampaignFile } from "./storage";
import type { AsCampaignEntry, AsCampaignStorage } from "./storage";
import "./campaign.scss";

const MAX_IMPORT_BYTES = 1024 * 1024 * 8;
const STAGES = { ready: "ready for the next scenario", battle: "a scenario is being fought", recovery: "in recovery" } as const;

export default function AsCampaignsPage() {
  const [storage, setStorage] = useState<AsCampaignStorage>();
  const [entries, setEntries] = useState<AsCampaignEntry[]>([]);
  const [forces, setForces] = useState<AsForce[]>([]);
  const [roster, setRoster] = useState<AsUnit[]>([]);
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const keepRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const say = (text: string) => {
    setProblem("");
    setStatus(text);
  };
  const fail = (text: string) => {
    setStatus("");
    setProblem(text);
  };

  useEffect(() => {
    void (async () => {
      try {
        const s = await openAsCampaignStorage();
        const a = await openAsStorage();
        const list = await s.list();
        // The forces campaigns set up for their own scenarios are not forces to start one from.
        setForces((await a.listForces()).flatMap((e) => (e.force && !e.id.startsWith("campaign-") ? [e.force] : [])));
        setRoster((await a.list()).flatMap((e) => (e.unit ? [e.unit] : [])));
        setEntries(list);
        setStorage(s);
      } catch {
        fail(STORAGE_READ_FAILED);
      }
    })();
  }, []);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    try {
      await storage.remove(id);
      setEntries(await storage.list());
      say("Deleted.");
      headingRef.current?.focus();
    } catch {
      fail(STORAGE_WRITE_FAILED);
    }
  };

  const exportRaw = async (id: string) => {
    try {
      downloadJson("campaign.raw.json", (await storage?.raw(id)) ?? null);
      say("Export started.");
    } catch {
      fail("We could not read that campaign to export it.");
    }
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen || !storage) return;
    say("");
    if (chosen.size > MAX_IMPORT_BYTES) {
      fail("That file is too large to be a campaign file.");
      input.value = "";
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(await chosen.text());
    } catch {
      parsed = undefined;
    }
    input.value = "";
    const result = readAsCampaignFile(parsed);
    if (!result.ok) {
      fail(result.message);
      return;
    }
    try {
      const a = await openAsStorage();
      const plan = planForceImport(result.units, roster);
      for (const unit of plan.add) await a.save(unit);
      const taken = entries.some((e) => e.id === result.campaign.id);
      await storage.save(taken ? { ...result.campaign, id: crypto.randomUUID(), name: `${result.campaign.name} (imported)` } : result.campaign);
      setRoster((await a.list()).flatMap((e) => (e.unit ? [e.unit] : [])));
      setEntries(await storage.list());
      const kept = plan.conflicts.length;
      say(`Campaign imported.${taken ? " You have it already, so this one is saved beside yours." : ""}${kept > 0 ? ` ${String(kept)} of your own units with the same id ${kept === 1 ? "was" : "were"} kept as ${kept === 1 ? "it is" : "they are"}.` : ""}`);
    } catch {
      fail(STORAGE_WRITE_FAILED);
    }
  };

  const cancel = () => {
    setConfirming(undefined);
    openerRef.current?.focus();
  };
  const ask = (target: { id: string; name: string }, opener: HTMLElement) => {
    openerRef.current = opener;
    setConfirming(target);
  };

  return (
    <div className="sr-page">
      <Link className="bt-back" to={CAMPAIGN_HOME}>
        <span aria-hidden="true">&larr; </span>Campaign play
      </Link>
      <h1 ref={headingRef} tabIndex={-1}>
        Alpha Strike campaigns
      </h1>
      <p>{`Support points and man-hours keep your force in the field between scenarios (${companionCite("168-179")}, with its errata v1.6). Your campaigns stay on this device; export them to keep a backup.`}</p>
      {storage && !storage.persistent && <p className="bt-warning">This browser is not letting us save. Your campaigns last until you close this tab.</p>}
      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>

      <section className="bt-section" aria-labelledby="camp-list">
        <h2 id="camp-list">Your campaigns</h2>
        {storage && entries.length === 0 ? (
          <p>No campaigns yet.</p>
        ) : (
          <ul className="bt-list">
            {entries.map(({ id, campaign, unreadable }) => (
              <li key={id} className="bt-row">
                <span className="bt-row__text">
                  {campaign ? campaign.name : `This saved campaign cannot be read. ${unreadable ?? ""}`}
                  {campaign && <span className="bt-row__credit">{`${String(campaign.scenario)} ${campaign.scenario === 1 ? "scenario" : "scenarios"} fought, ${String(campaign.units.length)} ${campaign.units.length === 1 ? "unit" : "units"}, ${String(campaign.sp)} SP, ${STAGES[campaign.stage]}`}</span>}
                </span>
                <span className="bt-row__actions">
                  {campaign ? (
                    <>
                      <Link className="bt-button" aria-label={`Open ${campaign.name}`} to={asCampaignHref(id)}>
                        Open
                      </Link>
                      <button type="button" className="bt-button bt-button--secondary" aria-label={`Export ${campaign.name}`} onClick={() => { downloadAsCampaign(campaign, roster); say("Export started."); }}>
                        Export
                      </button>
                    </>
                  ) : (
                    <button type="button" className="bt-button bt-button--secondary" onClick={() => void exportRaw(id)}>
                      Export raw
                    </button>
                  )}
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${campaign?.name ?? "this campaign"}`} onClick={(event) => { ask({ id, name: campaign?.name ?? "this campaign" }, event.currentTarget); }}>
                    Delete
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
        {confirming && (
          <div
            className="bt-confirm"
            role="group"
            aria-label="Confirm delete"
            onKeyDown={(event) => {
              if (event.key === "Escape") cancel();
            }}
          >
            <p>{`Delete ${confirming.name}? This cannot be undone. Export it first if you want to keep it.`}</p>
            <span className="bt-row__actions">
              <button type="button" className="bt-button" onClick={() => void remove(confirming.id)}>
                Delete
              </button>
              <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={cancel}>
                Keep
              </button>
            </span>
          </div>
        )}
        <div className="bt-field">
          <label htmlFor="camp-file">Import a campaign file</label>
          <input id="camp-file" type="file" accept="application/json,.json" disabled={!storage} onChange={(event) => void upload(event)} />
        </div>
      </section>

      {storage && <NewAsCampaign storage={storage} forces={forces} roster={roster} onProblem={fail} />}
    </div>
  );
}

function NewAsCampaign({ storage, forces, roster, onProblem }: { storage: AsCampaignStorage; forces: AsForce[]; roster: AsUnit[]; onProblem: (text: string) => void }) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [forceId, setForceId] = useState(forces[0]?.id ?? "");
  const [affiliations, setAffiliations] = useState<AffiliationId[]>(["inner-sphere"]);
  const [defensive, setDefensive] = useState(false);
  const [home, setHome] = useState(false);
  const [quirks, setQuirks] = useState(true);

  if (forces.length === 0) {
    return (
      <section className="bt-section" aria-labelledby="camp-new">
        <h2 id="camp-new">Start a campaign</h2>
        <p>
          A campaign starts from a saved Alpha Strike force. <Link to="/battletech/alpha-strike/home">Build a force first.</Link>
        </p>
      </section>
    );
  }

  const force = forces.find((f) => f.id === forceId) ?? forces[0];
  const made = force ? newCampaign({ id: "preview", name, affiliations, defensive, home, quirks }, force, roster, () => "x") : undefined;
  const left = force && made ? force.members.length - made.units.length : 0;
  const buildings = force ? force.members.filter((m) => roster.some((u) => u.id === m.unitId && !campaignable(u))).length : 0;
  const problems = affiliationProblems(affiliations, force?.year);

  const start = async () => {
    if (!force) return;
    const campaign = newCampaign({ id: crypto.randomUUID(), name: name.trim() || `${force.name.trim() || "Force"} campaign`, affiliations, defensive, home, quirks }, force, roster, () => crypto.randomUUID());
    try {
      await storage.save(campaign);
      await navigate(asCampaignHref(campaign.id));
    } catch {
      onProblem(STORAGE_WRITE_FAILED);
    }
  };

  return (
    <section className="bt-section" aria-labelledby="camp-new">
      <h2 id="camp-new">Start a campaign</h2>
      <div className="bt-field">
        <label htmlFor="camp-name">Name</label>
        <input id="camp-name" value={name} maxLength={80} onChange={(event) => { setName(event.target.value); }} />
      </div>
      <div className="bt-field">
        <label htmlFor="camp-force">Force</label>
        <select id="camp-force" value={force?.id ?? ""} onChange={(event) => { setForceId(event.target.value); }}>
          {forces.map((f) => (
            <option key={f.id} value={f.id}>
              {`${f.name.trim() || "Unnamed force"} (${String(f.members.length)} ${f.members.length === 1 ? "unit" : "units"})`}
            </option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend>Affiliation</legend>
        <p className="bt-hint">Choose all that fit; their multipliers of the starting support work together. Choose none for a campaign outside the factions.</p>
        {AFFILIATIONS.map((a) => (
          <label key={a.id} className="bt-check" htmlFor={`camp-aff-${a.id}`}>
            <input id={`camp-aff-${a.id}`} type="checkbox" checked={affiliations.includes(a.id)} onChange={(event) => { setAffiliations(event.target.checked ? [...affiliations, a.id] : affiliations.filter((x) => x !== a.id)); }} /> {`${a.name} (x${String(a.times)})`}
          </label>
        ))}
        {problems.length > 0 && (
          <ul className="bt-warning">
            {problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </fieldset>
      <label className="bt-check" htmlFor="camp-defensive">
        <input id="camp-defensive" type="checkbox" checked={defensive} onChange={(event) => { setDefensive(event.target.checked); }} /> We are the defenders
      </label>
      <label className="bt-check" htmlFor="camp-home">
        <input id="camp-home" type="checkbox" checked={home} onChange={(event) => { setHome(event.target.checked); }} /> We fight on our home territory
      </label>
      <label className="bt-check" htmlFor="camp-quirks">
        <input id="camp-quirks" type="checkbox" checked={quirks} onChange={(event) => { setQuirks(event.target.checked); }} /> Design quirks count, in the scenarios and in repairs
      </label>
      {made && (
        <p role="status">
          {`${String(made.units.length)} ${made.units.length === 1 ? "unit" : "units"}, ${String(made.sp)} SP to start with, ${techSupport(made.support).name} technicians (target ${String(techSupport(made.support).target)}), ${String(8 * made.startUnits)} man-hours a day.`}
          {left > 0 && ` ${String(left)} ${left === 1 ? "unit is" : "units are"} left out: ${buildings > 0 ? "a building has no place in a campaign" : "it is no longer saved on this device"}.`}
        </p>
      )}
      <button type="button" className="bt-button" disabled={!made || made.units.length === 0} onClick={() => void start()}>
        Start the campaign
      </button>
    </section>
  );
}
