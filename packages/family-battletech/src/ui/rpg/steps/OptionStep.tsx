// A step where one option of a list is taken: a class, a skill package, a handedness, a vehicle.
import { useId } from "react";
import { applyTemplate, setOption } from "../picks";
import OptionRow from "./OptionRow";
import Within from "./Within";
import { offered } from "./common";
import type { StepProps } from "./common";

export default function OptionStep({ built, step, edit }: StepProps<"option">) {
  const group = useId();
  const taken = built.picked[step.id] ?? [];
  const options = built.module.options.filter((o) => o.group === step.group && offered(built, o, taken.includes(o.id)));
  const optional = step.default === undefined && !step.required;
  return (
    <ul className="rpg-options" aria-label={step.title}>
      {optional && (
        <li className="rpg-option">
          <label className="bt-check">
            <input type="radio" name={group} checked={taken.length === 0} onChange={() => { edit((c) => { setOption(c, step.id, undefined); }); }} />
            <strong>None</strong>
          </label>
        </li>
      )}
      {options.map((option) => (
        <OptionRow key={option.id} built={built} option={option} type="radio" name={group} checked={taken.includes(option.id)} onChange={() => {
          edit((c) => {
            setOption(c, step.id, option.id);
            if (option.template) applyTemplate(c, option.template);
          });
        }}>
          <Within
            built={built}
            option={option}
            edit={edit}
            onChoose={(id, value) => {
              edit((c) => {
                const have = c.build.find((p) => p.kind === "option" && p.step === step.id);
                setOption(c, step.id, option.id, { ...(have?.kind === "option" ? have.choose : {}), [id]: value });
              });
            }}
          />
        </OptionRow>
      ))}
    </ul>
  );
}
