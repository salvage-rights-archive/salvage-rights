// The model chooser of a chassis entry: one select, so that an entry shows the buttons of one model at a time.
import { useId } from "react";
import "../classic.scss";
import "./fan-tro.scss";

export interface ModelOption {
  readonly id: string;
  readonly label: string;
}

interface Props {
  chassis: string;
  /** What the choices are called: "model", "configuration" or "mode". */
  word?: string;
  options: readonly ModelOption[];
  value: string;
  onChange: (id: string) => void;
}

export default function ModelPicker({ chassis, word = "model", options, value, onChange }: Props) {
  const id = useId();
  return (
    <div className="bt-field ft-model">
      <label htmlFor={id}>{`${chassis} ${word}`}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
