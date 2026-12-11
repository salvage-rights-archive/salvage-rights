// What a taken option asks for: a choice inside it (which skill), and any roll it needs to be admitted.
import { useId } from "react";
import type { Built } from "../../../rpg/engine/build";
import type { OptionDef } from "../../../rpg/engine/module";
import { d6 } from "../../../rpg/engine/dice";
import { statLabel } from "../../../rpg/engine/state";
import DiceEntry from "../DiceEntry";
import { setRoll } from "../picks";
import type { Edit } from "./common";

/** "mechanical" reads as the skill's name; a value that names no skill reads as it is. */
const choiceName = (built: Built, value: string): string => statLabel(built.module, `skill:${value}`);

function Choice({ label, value, options, built, empty, names, onChange }: { label: string; value: string; options: string[]; built: Built; empty: boolean; names?: Record<string, string>; onChange: (next: string) => void }) {
  const id = useId();
  return (
    <div className="bt-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => { onChange(event.target.value); }}>
        {empty && <option value="">Not chosen yet</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {names?.[o] ?? choiceName(built, o)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Within({ built, option, edit, onChoose }: { built: Built; option: OptionDef; edit: Edit; onChoose: (id: string, value: string) => void }) {
  const rolls = (option.requires ?? []).flatMap((r) => ("roll" in r ? [r] : []));
  if ((option.choose ?? []).length === 0 && rolls.length === 0) return null;
  return (
    <div className="rpg-option__within">
      {(option.choose ?? []).map((c) => (
        <Choice key={c.id} label={`${option.name}: ${c.label}`} built={built} options={c.options} empty={c.optional === true} {...(c.names ? { names: c.names } : {})} value={built.chosen[`${option.id}.${c.id}`] ?? ""} onChange={(value) => { onChoose(c.id, value); }} />
      ))}
      {rolls.map((r) => {
        const pick = built.character.build.find((p) => p.kind === "roll" && p.step === r.roll);
        return <DiceEntry key={r.roll} id={`field-step-${r.roll}`} label={`${option.name} entry roll`} spec={r.dice ?? d6(2)} dice={pick?.kind === "roll" ? pick.dice : []} onChange={(dice) => { edit((c) => { setRoll(c, r.roll, r.roll, dice); }, r.roll); }} />;
      })}
    </div>
  );
}
