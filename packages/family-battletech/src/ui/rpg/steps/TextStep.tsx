// A step of written fields: free text the sheet and the rules check do not read, such as a skill's specialisation. Shown back as text only.
import { useId } from "react";
import { setText } from "../picks";
import type { StepProps } from "./common";

const MAX_TEXT = 2000;

export default function TextStep({ built, step, edit }: StepProps<"text">) {
  const base = useId();
  return (
    <>
      {step.fields.map((field) => (
        <div key={field.id} className="bt-field">
          <label htmlFor={`${base}-${field.id}`}>{field.label}</label>
          <textarea
            id={`${base}-${field.id}`}
            rows={4}
            maxLength={MAX_TEXT}
            value={built.texts[`${step.id}.${field.id}`] ?? ""}
            onChange={(event) => {
              const text = event.target.value;
              edit((c) => { setText(c, step.id, field.id, text); }, `text-${step.id}-${field.id}`);
            }}
          />
        </div>
      ))}
    </>
  );
}
