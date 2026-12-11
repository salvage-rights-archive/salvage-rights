// The character builder: the edition's steps in order, one at a time, with the points left, the rules check, Undo, Redo and Save. Two
// pages every edition has stand beside its steps: who the character is, and advancement after creation. Nothing worked out is stored;
// each change is a pick, and everything shown is built from the picks.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import { build } from "../../rpg/engine/build";
import type { Built } from "../../rpg/engine/build";
import { stepApplies } from "../../rpg/engine/state";
import type { StepDef } from "../../rpg/engine/module";
import ListedFindings from "../ListedFindings";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import AdvancePanel from "./AdvancePanel";
import CharacterLoader from "./CharacterLoader";
import type { LoadedCharacter } from "./CharacterLoader";
import IdentityPanel from "./IdentityPanel";
import { characterSheetHref, rpgBookHref } from "./routes";
import { characterName, downloadCharacter } from "./storage";
import StepView from "./steps/StepView";
import { citeText } from "./steps/common";

const IDENTITY = "identity";
const ADVANCE = "advance";

/** The page of the builder that holds the control a finding names. */
function pageOfField(field: string, steps: StepDef[]): string | undefined {
  const pointBuy = (prefix: string) => steps.find((s) => s.kind === "point-buy" && s.stats.includes(prefix))?.id;
  if (field.startsWith("attr-")) return pointBuy("attr:");
  if (field.startsWith("skill")) return pointBuy("skill:");
  if (field.startsWith("budget-")) return pointBuy("budget:") ?? ADVANCE;
  if (field.startsWith("step-")) {
    const id = field.slice(5);
    return steps.some((s) => s.id === id) ? id : undefined;
  }
  if (field.startsWith("adv-") || field.startsWith("pool-") || field === "xp-total") return ADVANCE;
  return undefined;
}

function BudgetStrip({ built }: { built: Built }) {
  // The creation budgets always; one that fills in play (cp turned from xp) once there is something in it.
  const shown = built.budgets.filter((b) => built.procedure.budgets.some((d) => d.currency === b.currency) || b.available !== 0 || b.spent !== 0);
  return (
    <div className="rpg-budgets" role="group" aria-label="Points">
      {shown.map((b) => (
        <p key={b.currency} data-budget={b.currency} className={b.left < 0 ? "rpg-budget rpg-budget--over" : "rpg-budget"}>
          <strong>{b.name}</strong>
          {` ${String(b.available)} to spend, ${String(b.spent)} spent, `}
          <strong>{b.left < 0 ? `${String(-b.left)} over` : `${String(b.left)} left`}</strong>
        </p>
      ))}
    </div>
  );
}

function Builder({ character, module, storage }: LoadedCharacter) {
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, problem, blocker, draft } = useRecordHistory(character, (c) => storage.save({ ...c, dataVersion: module.dataVersion }));
  const built = useMemo(() => build(record, module), [record, module]);
  const steps = built.procedure.steps.filter((s) => stepApplies(s, built.flags));
  const pages = [{ id: IDENTITY, title: "Name and notes" }, ...steps.map((s) => ({ id: s.id, title: s.title })), { id: ADVANCE, title: "Advancement" }];
  // `n` makes going to the same page again move focus again.
  const [at, setAt] = useState({ page: IDENTITY, focus: "", n: 0 });
  // A step can stop applying (a change of class takes its 'Mech roll away); the page then falls back to the first.
  const index = Math.max(0, pages.findIndex((p) => p.id === at.page));
  const current = pages[index] ?? { id: IDENTITY, title: "Name and notes" };
  const step = steps.find((s) => s.id === current.id);
  const go = (page: string, focus = `field-step-${page}`) => {
    setAt((a) => ({ page, focus, n: a.n + 1 }));
  };
  useEffect(() => {
    if (at.focus === "") return;
    const target = document.getElementById(at.focus) ?? document.getElementById(`field-step-${at.page}`);
    target?.focus();
  }, [at]);
  const choose = (field: string) => {
    const page = pageOfField(field, steps);
    if (page !== undefined) go(page, `field-${field}`);
  };
  const edition = RPG_EDITIONS.find((e) => e.id === record.edition);
  const findings = built.findings.map((f) => ({ ...f, cite: f.cite ? citeText(f.cite) : undefined }));
  const previous = pages[index - 1];
  const next = pages[index + 1];
  return (
    <div className="sr-page rpg-builder" onBlur={endGroup}>
      <p>
        <Link className="bt-back" to={rpgBookHref(record.edition)}>
          <span aria-hidden="true">&larr; </span>
          {edition?.title ?? "MechWarrior RPG"}
        </Link>
      </p>
      <h1 tabIndex={-1}>{characterName(record)}</h1>
      <div className="bt-actions">
        <button type="button" className="bt-button" onClick={() => void save()}>
          Save
        </button>
        <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>
          Undo
        </button>
        <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>
          Redo
        </button>
        <Link className="bt-button bt-button--secondary" to={characterSheetHref(record.edition, record.id)}>
          Record sheet
        </Link>
        <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadCharacter(record); }}>
          Save to a file
        </button>
      </div>
      <DraftOffer draft={draft} noun="character" />
      <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      {dirty && <p className="bt-hint">You have changes that are not saved.</p>}
      <BudgetStrip built={built} />

      <div className="rpg-builder__body">
        <nav className="rpg-steps" aria-label="Steps">
          <ol>
            {pages.map((p) => (
              <li key={p.id}>
                <button type="button" aria-current={p.id === current.id ? "step" : undefined} onClick={() => { go(p.id); }}>
                  {p.title}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="bt-field rpg-steps-select">
          <label htmlFor="rpg-step-select">Step</label>
          <select id="rpg-step-select" value={current.id} onChange={(event) => { go(event.target.value, ""); }}>
            {pages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <section className="bt-panel rpg-step" aria-labelledby={`field-step-${current.id}`}>
          <h2 id={`field-step-${current.id}`} tabIndex={-1}>
            {current.title}
          </h2>
          {step?.cite && <p className="bt-hint">{citeText(step.cite)}</p>}
          {current.id === IDENTITY && <IdentityPanel built={built} edit={edit} />}
          {current.id === ADVANCE && <AdvancePanel built={built} edit={edit} />}
          {step && <StepView key={step.id} built={built} step={step} edit={edit} />}
          <p className="bt-actions rpg-step__move">
            {previous && (
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { go(previous.id); }}>{`Back: ${previous.title}`}</button>
            )}
            {next && (
              <button type="button" className="bt-button" onClick={() => { go(next.id); }}>{`Next: ${next.title}`}</button>
            )}
          </p>
        </section>
      </div>

      <ListedFindings id="rpg-findings" findings={findings} onChoose={choose} />
      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}

export default function CharacterBuilderPage() {
  return <CharacterLoader>{(loaded) => <Builder key={loaded.character.id} {...loaded} />}</CharacterLoader>;
}
