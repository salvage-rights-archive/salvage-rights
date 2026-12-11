// A step where any number of options of a list are taken: inborn abilities, advantages.
import { chooseWithin, toggleOption } from "../picks";
import OptionRow from "./OptionRow";
import Within from "./Within";
import { offered } from "./common";
import type { StepProps } from "./common";

export default function OptionsStep({ built, step, edit }: StepProps<"options">) {
  const taken = built.picked[step.id] ?? [];
  const options = built.module.options.filter((o) => o.group === step.group && offered(built, o, taken.includes(o.id)));
  return (
    <ul className="rpg-options" aria-label={step.title}>
      {options.map((option) => (
        <OptionRow key={option.id} built={built} option={option} type="checkbox" name={step.id} checked={taken.includes(option.id)} onChange={(on) => { edit((c) => { toggleOption(c, step.id, option.id, on); }); }}>
          <Within built={built} option={option} edit={edit} onChoose={(id, value) => { edit((c) => { chooseWithin(c, step.id, id, value); }); }} />
        </OptionRow>
      ))}
    </ul>
  );
}
