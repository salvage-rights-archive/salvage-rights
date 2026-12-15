import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { AS_FORCE_CITES, AS_SKILL_NAMES, SKILLS } from "../../data/alpha-strike";
import { clampSkill, duplicateForce, forceTotals, groupsOf, inPlay, playLevel } from "../../rules/as-force";
import { levelAtLeast } from "../../rules/levels";
import type { AsForce, PlayFilter } from "../../rules/as-force";
import { asOfficialMark } from "../../rules/as-mul";
import { isUnofficialUnit } from "../../rules/as-print";
import { unitTitle } from "../../rules/as-unit";
import { GlossSwitch, SpecialLinks } from "./AsSpecials";
import type { AsUnit } from "../../rules/as-unit";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { CommandSection, MemberAbilities, PilotAbilitiesNote } from "./AsAbilities";
import { GroupsSection } from "./AsGroups";
import { forceHref, limitWords, printForceHref } from "./AsForces";
import { downloadForce, openAsStorage } from "./storage";
import type { AsStorage } from "./storage";

const HOME = "/battletech/alpha-strike/home";

type Loaded =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "ready"; storage: AsStorage; force: AsForce; roster: AsUnit[]; filter: PlayFilter };

export default function AsForcePage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openAsStorage();
        const entry = id ? await storage.getForce(id) : undefined;
        const roster = (await storage.list()).flatMap((e) => (e.unit ? [e.unit] : []));
        const filter = await storage.getFilter();
        if (!live) return;
        if (!entry) setLoaded({ state: "missing" });
        else if (!entry.force) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", storage, force: entry.force, roster, filter });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <ForceEditor key={loaded.force.id} initial={loaded.force} roster={loaded.roster} filter={loaded.filter} storage={loaded.storage} />;
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Alpha Strike force</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That force is not saved on this device." : `This saved force cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={HOME}>
          Back to Alpha Strike
        </Link>
      </p>
    </div>
  );
}

function ForceEditor({ initial, roster, filter, storage }: { initial: AsForce; roster: AsUnit[]; filter: PlayFilter; storage: AsStorage }) {
  const navigate = useNavigate();
  // Every change is saved as it is made, so there is no unsaved state to guard.
  const [force, setForce] = useState(initial);
  const [yearText, setYearText] = useState(initial.year === undefined ? "" : String(initial.year));
  const [limitText, setLimitText] = useState(initial.pvLimit === undefined ? "" : String(initial.pvLimit));
  const [choice, setChoice] = useState("");
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const [confirming, setConfirming] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const membersRef = useRef<HTMLHeadingElement>(null);
  const groupsRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  const byId = new Map(roster.map((u) => [u.id, u]));
  const totals = forceTotals(force, byId);
  const over = totals.room !== undefined && totals.room < 0;
  const groups = groupsOf(force);
  // Groups, formations and officers belong to force building (Standard and up); a force that already uses them keeps them in view.
  const building = levelAtLeast(playLevel(filter), "standard");
  const limitBad = limitText.trim() !== "" && !/^\d+$/.test(limitText.trim());

  const change = async (next: AsForce, message = "Saved.") => {
    setForce(next);
    try {
      await storage.saveForce(next);
      setProblem("");
      setStatus(message);
    } catch {
      setStatus("");
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  const setMember = (index: number, patch: Partial<AsForce["members"][number]>) =>
    change({ ...force, members: force.members.map((m, i) => (i === index ? { ...m, ...patch } : m)) });

  const add = () => {
    const unit = byId.get(choice);
    if (!unit) return;
    void change({ ...force, members: [...force.members, { unitId: unit.id, skill: clampSkill(unit.skill) }] }, `Added ${unitTitle(unit) || "a unit"}.`);
  };

  const remove = (index: number) => {
    const unit = totals.lines[index]?.unit;
    const name = (unit && unitTitle(unit)) || "the unit";
    void change({ ...force, members: force.members.filter((_, i) => i !== index) }, `Removed ${name}.`);
    membersRef.current?.focus();
  };

  const copy = async () => {
    const next = duplicateForce(force, crypto.randomUUID());
    try {
      await storage.saveForce(next);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    await navigate(forceHref(next.id));
  };

  const deleteForce = async () => {
    try {
      await storage.removeForce(force.id);
    } catch {
      setConfirming(false);
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(HOME);
  };

  return (
    <div className="sr-page as-force">
      <header className="as-unit__header">
        <p>
          <Link className="bt-back" to={HOME}>
            Back to Alpha Strike
          </Link>
        </p>
        <h1>{force.name.trim() || "Unnamed force"}</h1>
        <div className="bt-actions">
          <Link className="bt-button" to={`/battletech/alpha-strike/table?force=${encodeURIComponent(force.id)}`}>
            Play at the table
          </Link>
          <Link className="bt-button bt-button--secondary" to={printForceHref(force.id)}>
            Print
          </Link>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadForce(force, roster); setStatus("Export started."); }}>
            Export
          </button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => void copy()}>
            Duplicate
          </button>
          <button type="button" ref={deleteRef} className="bt-button bt-button--secondary" onClick={() => { setConfirming(true); }}>
            Delete
          </button>
        </div>
      </header>
      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      {confirming && (
        <div
          className="bt-confirm"
          role="group"
          aria-label="Confirm delete"
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setConfirming(false);
              deleteRef.current?.focus();
            }
          }}
        >
          <p>{`Delete ${force.name.trim() || "this force"}? The units stay in your roster. This cannot be undone.`}</p>
          <span className="bt-actions">
            <button type="button" className="bt-button" onClick={() => void deleteForce()}>
              Delete
            </button>
            <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={() => { setConfirming(false); deleteRef.current?.focus(); }}>
              Keep
            </button>
          </span>
        </div>
      )}

      <section className="bt-section" aria-labelledby="as-force-details">
        <h2 id="as-force-details">The force</h2>
        <div className="bt-field">
          <label htmlFor="as-force-name">Name</label>
          <input id="as-force-name" value={force.name} onChange={(e) => void change({ ...force, name: e.target.value })} />
        </div>
        <div className="bt-field">
          <label htmlFor="as-force-limit">PV limit</label>
          <input
            id="as-force-limit"
            inputMode="numeric"
            value={limitText}
            aria-invalid={limitBad ? true : undefined}
            aria-describedby="as-force-limit-note"
            onChange={(e) => {
              const text = e.target.value;
              setLimitText(text);
              const trimmed = text.trim();
              if (trimmed === "") void change({ ...force, pvLimit: undefined });
              else if (/^\d+$/.test(trimmed)) void change({ ...force, pvLimit: Number(trimmed) });
            }}
          />
          <p id="as-force-limit-note" className={`as-field-note ${limitBad ? "bt-problem" : "bt-hint"}`}>
            {limitBad ? "Write the limit as a whole number, or leave it blank for none." : "The total the players agree on before they build forces (about 400 for a company-sized game). Blank means no limit."}
          </p>
        </div>
        <div className="bt-field">
          <label htmlFor="as-force-faction">Faction (optional)</label>
          <input id="as-force-faction" value={force.faction ?? ""} aria-describedby="as-force-faction-note" onChange={(e) => void change({ ...force, faction: e.target.value === "" ? undefined : e.target.value })} />
          <p id="as-force-faction-note" className="as-field-note bt-hint">A formation printed for one faction, such as a House Marik Hammer Lance, is checked against this. Blank means it is not checked.</p>
        </div>
        <div className="bt-field">
          <label htmlFor="as-force-year">Year (optional)</label>
          <input
            id="as-force-year"
            inputMode="numeric"
            value={yearText}
            aria-describedby="as-force-year-note"
            onChange={(e) => {
              const text = e.target.value;
              setYearText(text);
              const trimmed = text.trim();
              if (trimmed === "") void change({ ...force, year: undefined });
              else if (/^\d{4}$/.test(trimmed)) void change({ ...force, year: Number(trimmed) });
            }}
          />
          <p id="as-force-year-note" className="as-field-note bt-hint">Four digits. A formation printed for a later setting is checked against it. Blank means it is not checked.</p>
        </div>
        <div className="as-totals" role="region" aria-label="Totals" aria-live="polite">
          <p className="as-totals__main">
            <strong className={over ? "as-over" : undefined}>{limitWords(totals.total, totals.room)}</strong>
          </p>
          <p>{`${String(totals.count)} ${totals.count === 1 ? "unit" : "units"}${totals.missing > 0 ? `, and ${String(totals.missing)} no longer in your roster (counted as nothing)` : ""}.`}</p>
        </div>
        <p className="bt-hint">{`Each unit's PV is adjusted for its pilot's Skill (Alpha Strike: Commander's Edition, p. ${String(AS_FORCE_CITES.skill.page)}); force building is on pp. ${AS_FORCE_CITES.steps.pages.join("-")}. If a source gives Piloting and Gunnery skills but no Alpha Strike Skill, use their average rounded down (errata v7.02).`}</p>
      </section>

      <section className="bt-section" aria-labelledby="as-force-members">
        <h2 id="as-force-members" ref={membersRef} tabIndex={-1}>
          Units in this force
        </h2>
        {force.members.length === 0 ? (
          <p>No units yet. Add one from your roster below.</p>
        ) : (
          <>
            {totals.lines.some((l) => l.unit && l.unit.card.specials.length > 0) && <GlossSwitch id="as-force-gloss" />}
            <ul className="bt-list">
              {totals.lines.map((line, index) => {
                const name = line.unit ? unitTitle(line.unit) || "Unnamed unit" : "";
                return (
                  <li key={index} className="bt-row as-member">
                    {line.unit ? (
                      <>
                        <span className="bt-row__text as-member__name">
                          <strong>{name}</strong>
                          {` ${line.unit.card.type}, base PV ${String(line.base)}`}
                          {isUnofficialUnit(line.unit) && <span className="bt-tag">UNOFFICIAL</span>}
                          <span className="bt-row__credit">{asOfficialMark(line.unit).text}</span>
                        </span>
                        <span className="as-member__pv">{`PV ${String(line.adjusted)}`}</span>
                        <div className="bt-field">
                          <label htmlFor={`as-skill-${String(index)}`}>Skill</label>
                          <select id={`as-skill-${String(index)}`} value={clampSkill(line.member.skill)} onChange={(e) => void setMember(index, { skill: Number(e.target.value) })}>
                            {SKILLS.map((s) => (
                              <option key={s} value={s}>{`${String(s)}, ${AS_SKILL_NAMES[s] ?? ""}`}</option>
                            ))}
                          </select>
                        </div>
                        <div className="bt-field">
                          <label htmlFor={`as-pilot-${String(index)}`}>Pilot</label>
                          <input id={`as-pilot-${String(index)}`} value={line.member.pilot ?? ""} onChange={(e) => void setMember(index, { pilot: e.target.value })} />
                        </div>
                      </>
                    ) : (
                      <span className="bt-row__text as-member__name">This unit is no longer in your roster.</span>
                    )}
                    {line.unit && (groups.length > 0 || building || line.member.officer !== undefined) && (
                      <div className="as-member__more">
                        {(groups.length > 0 || line.member.group !== undefined) && (
                          <div className="bt-field">
                            <label htmlFor={`as-group-${String(index)}`}>Group</label>
                            <select id={`as-group-${String(index)}`} aria-label={`Group for ${name || "this unit"}`} value={groups.some((g) => g.id === line.member.group) ? line.member.group : ""} onChange={(e) => void setMember(index, { group: e.target.value || undefined })}>
                              <option value="">No group</option>
                              {groups.map((g) => (
                                <option key={g.id} value={g.id}>{g.name.trim() || "Unnamed group"}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        {(building || line.member.officer !== undefined) && (
                          <div className="bt-field">
                            <label htmlFor={`as-officer-${String(index)}`}>Officer</label>
                            <select id={`as-officer-${String(index)}`} aria-label={`Officer for ${name || "this unit"}`} value={line.member.officer ?? ""} onChange={(e) => void setMember(index, { officer: e.target.value === "commander" || e.target.value === "key" ? e.target.value : undefined })}>
                              <option value="">Not an officer</option>
                              <option value="commander">Force commander</option>
                              <option value="key">Key officer</option>
                            </select>
                          </div>
                        )}
                      </div>
                    )}
                    <button type="button" className="bt-button bt-button--secondary" aria-label={name ? `Remove ${name}` : "Remove this unit"} onClick={() => { remove(index); }}>
                      Remove
                    </button>
                    {line.unit && (building || (line.member.spas?.length ?? 0) > 0) && (
                      <MemberAbilities member={line.member} unit={line.unit} index={index} setMember={(patch) => { void setMember(index, patch); }} />
                    )}
                    {line.unit && line.unit.card.specials.length > 0 && (
                      <div className="as-member__specials">
                        <strong>Specials</strong>
                        <SpecialLinks specials={line.unit.card.specials} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {(building || groups.length > 0) && <GroupsSection force={force} totals={totals} change={change} headingRef={groupsRef} />}

      {(building || force.members.some((m) => (m.spas?.length ?? 0) > 0)) && <PilotAbilitiesNote force={force} totals={totals} />}
      {(building || (force.commands?.length ?? 0) > 0) && <CommandSection force={force} totals={totals} change={change} />}

      <section className="bt-section" aria-labelledby="as-force-add">
        <h2 id="as-force-add">Add from your roster</h2>
        {roster.length === 0 ? (
          <p>
            Your roster is empty. <Link to={HOME}>Add units on the Alpha Strike page</Link> first.
          </p>
        ) : (
          <div className="bt-field">
            <label htmlFor="as-force-unit">Unit</label>
            <select id="as-force-unit" value={choice} onChange={(e) => { setChoice(e.target.value); }}>
              <option value="">Choose a unit</option>
              {roster.filter((u) => inPlay(u, filter)).map((u) => (
                <option key={u.id} value={u.id}>{`${unitTitle(u) || "Unnamed unit"} (PV ${String(u.card.pv)})`}</option>
              ))}
            </select>
            <button type="button" className="bt-button" disabled={choice === ""} onClick={add}>
              Add to force
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
