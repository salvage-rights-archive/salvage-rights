// The labelled fields the AeroTech editor and home share: a number typed into a text box (what is typed is shown as typed, only a valid
// number reaches the record), a text box and a select. The same look as the Classic editor's, written here so this editor does not load
// that one.
import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { EraCaption, eraCaptionId } from "../eraCaption";

export const fieldId = (path: string): string => `field-${path.replace(/[^A-Za-z0-9]+/g, "-")}`;

export function Field({ id, label, hint, className, live, children }: { id: string; label: string; hint?: string; className?: string; /** The hint changes with what is typed and is announced politely. */ live?: boolean; children: (describedBy: string | undefined) => ReactNode }) {
  return (
    <div className={className ? `bt-field ${className}` : "bt-field"}>
      <label htmlFor={id}>{label}</label>
      {children(hint ? `${id}-hint` : undefined)}
      {hint && (
        <span id={`${id}-hint`} className="bt-hint" {...(live ? { "aria-live": "polite" as const } : {})}>
          {hint}
        </span>
      )}
    </div>
  );
}

export function NumberField({
  id,
  label,
  value,
  onValid,
  allowEmpty = false,
  hint,
  name,
  min,
  max,
  disabled,
  live,
}: {
  id: string;
  label: string;
  /** The accessible name, when the visible label is a short form of it. */
  name?: string;
  value: number | null;
  onValid: (value: number | null) => void;
  allowEmpty?: boolean;
  /** Shown beside the field; replaced by "Enter a number." while what is typed is not one. */
  hint?: string;
  /** Numbers below this are not taken. */
  min?: number;
  /** Numbers above this are not taken. */
  max?: number;
  /** Read-only: a part fixed elsewhere, shown here as it is. */
  disabled?: boolean;
  /** The hint changes with what is typed and is announced politely. */
  live?: boolean;
}) {
  const [draft, setDraft] = useState<string>();
  const parse = (text: string): number | null | undefined => {
    const trimmed = text.trim();
    if (trimmed === "") return allowEmpty ? null : undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) && (min === undefined || n >= min) && (max === undefined || n <= max) ? n : undefined;
  };
  const parsed = draft === undefined ? undefined : parse(draft);
  const invalid = draft !== undefined && parsed === undefined;
  // A draft that no longer matches the record (after Undo, say) gives way to the record's value.
  const shown = draft !== undefined && (invalid || parsed === value) ? draft : value === null ? "" : String(value);
  return (
    <Field id={id} label={label} live={live} hint={invalid ? (max !== undefined && min !== undefined ? `Enter a number from ${String(min)} to ${String(max)}.` : max !== undefined ? `Enter a number of ${String(max)} or less.` : min === undefined || min <= 0 ? "Enter a number." : `Enter a number of ${String(min)} or more.`) : hint}>
      {(describedBy) => (
        <input
          id={id}
          aria-label={name}
          type="text"
          inputMode="decimal"
          value={shown}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            const next = parse(text);
            if (next !== undefined) onValid(next);
          }}
          onBlur={() => {
            if (!invalid) setDraft(undefined);
          }}
        />
      )}
    </Field>
  );
}

export function TextField({ id, label, value, onChange, hint, name, disabled }: { id: string; label: string; value: string; onChange: (value: string) => void; hint?: string; name?: string; disabled?: boolean }) {
  return (
    <Field id={id} label={label} hint={hint}>
      {(describedBy) => (
        <input
          id={id}
          aria-label={name}
          type="text"
          value={value}
          disabled={disabled}
          aria-describedby={describedBy}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </Field>
  );
}

/** A select over choices; a value the choices lack stays on offer, labelled `(as saved)`, so a record never blanks a field it holds. */
export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  hint,
  className,
  caption,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  /** `full`, where given, is the whole text of a choice shown short: its title and accessible name. */
  options: { value: string; label: string; disabled?: boolean; full?: string }[];
  onChange: (value: string) => void;
  hint?: string;
  className?: string;
  /** The whole text of the era chosen, under an Era select that shows it short; the select's description. */
  caption?: string;
  /** Read-only: a part fixed elsewhere, shown here as it is. */
  disabled?: boolean;
}) {
  const known = options.some((option) => option.value === value);
  const longest = Math.max(...options.map((option) => option.label.length), known ? 0 : `${value} (as saved)`.length);
  return (
    <Field id={id} label={label} hint={hint} className={className}>
      {(describedBy) => (
        <>
          <select
            id={id}
            value={value}
            disabled={disabled}
            title={options.find((option) => option.value === value)?.full}
            style={{ "--bt-select-min": `${String(longest + 4)}ch` } as CSSProperties}
            aria-describedby={[describedBy, caption ? eraCaptionId(id) : undefined].filter(Boolean).join(" ") || undefined}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled} title={option.full}>
                {option.label}
              </option>
            ))}
            {!known && <option value={value}>{`${value === "" ? "none" : value} (as saved)`}</option>}
          </select>
          <EraCaption id={id} text={caption} />
        </>
      )}
    </Field>
  );
}
