// A step where points are spent on numbers: attributes, skills (with their subskills under them) or the points there are to spend.
// A level the character gets free is the lowest the field goes; a level fixed by a package cannot be changed here.
import type { Built } from "../../../rpg/engine/build";
import type { SkillDef } from "../../../rpg/engine/module";
import Stepper from "../Stepper";
import { setValue } from "../picks";
import { citeText, errorOn, priceText } from "./common";
import type { Edit, StepProps } from "./common";

/** What the picks on one stat have cost, from the budget's ledger. */
function costOf(built: Built, stat: string, currency: string): number {
  const lines = built.budgets.find((b) => b.currency === currency)?.lines ?? [];
  return lines.reduce((sum, line) => {
    const pick = line.pickIndex === undefined ? undefined : built.character.build[line.pickIndex];
    return pick?.kind === "set" && pick.stat === stat ? sum + line.amount : sum;
  }, 0);
}

function Allotment({ built, step, edit }: StepProps<"point-buy">) {
  return (
    <>
      {built.procedure.budgets.map((def) => {
        const budget = built.budgets.find((b) => b.currency === def.currency);
        if (!budget) return null;
        return (
          <Stepper
            key={def.currency}
            id={`field-budget-${def.currency}`}
            label={`${def.name} to spend`}
            value={budget.available}
            min={0}
            max={9999}
            hint={`${def.amount !== undefined ? `The book gives ${String(def.amount)}.` : ""}${def.min !== undefined && def.max !== undefined ? ` A character may end with ${String(def.min)} to ${String(def.max)} where a unit shares them out.` : ""} ${citeText(def.cite)}`.trim()}
            error={errorOn(built, `budget-${def.currency}`)}
            onChange={(next) => { edit((c) => { setValue(c, step.id, `budget:${def.currency}`, next === def.amount ? undefined : next); }, `budget-${def.currency}`); }}
          />
        );
      })}
    </>
  );
}

function Attributes({ built, step, edit }: StepProps<"point-buy">) {
  return (
    <div className="rpg-stats">
      {built.module.attributes.map((def) => {
        const stat = `attr:${def.id}`;
        const state = built.attributes[def.id];
        // What the player buys is the base; a race's change (an add grant) comes on top and is shown, not bought.
        const added = (state?.sources ?? []).filter((s) => s.mode === "add").reduce((sum, s) => sum + s.amount, 0);
        const value = (state?.created ?? def.default) - added;
        const top = Math.max(def.max, (state?.max ?? def.max) - added);
        const cost = costOf(built, stat, step.currency);
        const figures = built.derived.filter((d) => d.id === `save-${def.id}` || d.id === `target-${def.id}`).map((d) => `${d.label} ${String(d.value)}`);
        const hint = [
          cost === 0 ? "Costs nothing." : `${cost < 0 ? "Gives" : "Costs"} ${String(Math.abs(cost))} ${step.currency}.`,
          added !== 0 ? `The score is ${String(state?.score ?? value)}: ${String(added > 0 ? "+" : "")}${String(added)} from the character's race.` : "",
          state?.minFrom ? `A ${state.minFrom} needs ${String(state.min)} or more.` : "",
          ...figures.map((f) => `${f}.`),
        ].filter(Boolean).join(" ");
        return <Stepper key={def.id} id={`field-${"attr-"}${def.id}`} label={def.label} value={value} min={def.min} max={top} hint={hint} error={errorOn(built, `attr-${def.id}`)} onChange={(next) => { edit((c) => { setValue(c, step.id, stat, next === def.default ? undefined : next); }, stat); }} />;
      })}
    </div>
  );
}

function Skill({ built, def, stepId, currency, edit }: { built: Built; def: SkillDef; stepId: string; currency: string; edit: Edit }) {
  const stat = `skill:${def.id}`;
  const state = built.skills[def.id];
  const free = Math.max(0, ...(state?.sources ?? []).filter((s) => s.mode === "floor").map((s) => s.amount));
  const level = state?.created ?? 0;
  const barred = state?.barred;
  const own = built.character.build.find((p) => p.kind === "set" && p.stat === stat);
  const boughtOverBar = barred !== undefined && own?.kind === "set" && own.value > barred.amount;
  const cost = costOf(built, stat, currency);
  const line = built.lines.find((l) => l.key === def.id);
  const target = line?.resolution.kind === "target" && level > 0 ? `Roll ${String(line.resolution.target)}+.` : "";
  const hint = [def.links.map((a) => built.module.attributes.find((x) => x.id === a)?.abbr ?? a).join("/"), barred ? `Fixed by ${barred.label}.` : free > 0 ? `${String(free)} free.` : "", cost !== 0 ? `${priceText(cost, currency)}.` : "", target].filter(Boolean).join(" ");
  return (
    <>
      <Stepper
        id={`field-skill-${def.id}`}
        label={def.name}
        value={level}
        min={free}
        max={built.module.scale.levels.max}
        disabled={barred !== undefined}
        hint={hint}
        error={errorOn(built, `skill-${def.id}`)}
        onChange={(next) => { edit((c) => { setValue(c, stepId, stat, next <= free ? undefined : next); }, stat); }}
      />
      {boughtOverBar && (
        <button type="button" className="bt-button bt-button--secondary" onClick={() => { edit((c) => { setValue(c, stepId, stat, undefined); }); }}>
          {`Take back the levels bought in ${def.name}`}
        </button>
      )}
    </>
  );
}

function Skills({ built, step, edit }: StepProps<"point-buy">) {
  const all = built.module.skills;
  return (
    <ul className="rpg-skills" aria-label={step.title}>
      {all
        .filter((s) => s.parent === undefined)
        .map((def) => {
          // Subskills show under a skill that is held (or when one already has a level).
          const subs = all.filter((s) => s.parent === def.id);
          const open = (built.skills[def.id]?.created ?? 0) > 0 || subs.some((s) => (built.skills[s.id]?.created ?? 0) > 0);
          return (
            <li key={def.id}>
              <Skill built={built} def={def} stepId={step.id} currency={step.currency} edit={edit} />
              {open && subs.length > 0 && (
                <ul aria-label={`${def.name} subskills`} className="rpg-skills__subs">
                  {subs.map((sub) => (
                    <li key={sub.id}>
                      <Skill built={built} def={sub} stepId={step.id} currency={step.currency} edit={edit} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
    </ul>
  );
}

export default function PointBuyStep(props: StepProps<"point-buy">) {
  if (props.step.stats.includes("budget:")) return <Allotment {...props} />;
  return (
    <>
      {props.step.stats.includes("attr:") && <Attributes {...props} />}
      {props.step.stats.includes("skill:") && (
        <div id="field-skills" tabIndex={-1}>
          <Skills {...props} />
        </div>
      )}
    </>
  );
}
