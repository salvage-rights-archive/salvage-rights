// One option of a list, as a radio button or a check box, with what it costs, what it gives, what it needs and the page.
import { useId } from "react";
import type { ReactNode } from "react";
import type { Built } from "../../../rpg/engine/build";
import type { OptionDef } from "../../../rpg/engine/module";
import { citeText, grantsText, optionPrice, requirementText } from "./common";

export default function OptionRow({ built, option, type, name, checked, onChange, children }: { built: Built; option: OptionDef; type: "radio" | "checkbox"; name: string; checked: boolean; onChange: (checked: boolean) => void; /** What is chosen inside the option, shown while it is taken. */ children?: ReactNode }) {
  const about = useId();
  const price = optionPrice(option);
  const needs = (option.requires ?? []).filter((r) => !("flag" in r)).map((r) => requirementText(built, r));
  const lines = [option.effect, grantsText(built.module, option), ...needs, checked ? option.slip : undefined].filter((x): x is string => x !== undefined && x !== "");
  return (
    <li className="rpg-option" data-option={option.id}>
      <label className="bt-check">
        <input type={type} name={name} checked={checked} aria-describedby={about} onChange={(event) => { onChange(event.target.checked); }} />
        <span>
          <strong>{option.name}</strong>
          {price && ` (${price})`}
        </span>
      </label>
      <div id={about} className="rpg-option__about">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <p className="bt-hint">{citeText(option.cite)}</p>
      </div>
      {checked && children}
    </li>
  );
}
