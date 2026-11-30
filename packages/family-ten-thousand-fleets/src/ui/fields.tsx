// Small labelled form fields. Each takes a string or number and reports only valid values upward, so a page can hold a
// half-typed number without writing it into the design.
import { useId } from "react";
import type { ReactNode } from "react";

interface BaseProps {
  readonly label: string;
  readonly id?: string;
  readonly hint?: string;
  readonly className?: string;
}

function Wrapper({
  id,
  label,
  hint,
  className,
  children,
}: BaseProps & {
  children: (id: string, hintId: string | undefined) => ReactNode;
}) {
  const auto = useId();
  const fieldId = id ?? auto;
  const hintId = hint === undefined ? undefined : `${fieldId}-hint`;
  return (
    <div
      className={`tkf-field${className === undefined ? "" : ` ${className}`}`}
    >
      <label htmlFor={fieldId}>{label}</label>
      {children(fieldId, hintId)}
      {hint !== undefined && (
        <p className="tkf-hint" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  id,
  hint,
  className,
  placeholder,
}: BaseProps & {
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly placeholder?: string;
}) {
  return (
    <Wrapper label={label} id={id} hint={hint} className={className}>
      {(fieldId, hintId) => (
        <input
          id={fieldId}
          value={value}
          placeholder={placeholder}
          aria-describedby={hintId}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </Wrapper>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  id,
  hint,
  className,
  min = 0,
  max,
  step = 1,
}: BaseProps & {
  readonly value: number;
  readonly onChange: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly step?: number;
}) {
  return (
    <Wrapper label={label} id={id} hint={hint} className={className}>
      {(fieldId, hintId) => (
        <input
          id={fieldId}
          type="number"
          inputMode="numeric"
          value={Number.isFinite(value) ? value : 0}
          min={min}
          max={max}
          step={step}
          aria-describedby={hintId}
          onChange={(event) => {
            const next = event.target.valueAsNumber;
            if (Number.isFinite(next)) onChange(next);
          }}
        />
      )}
    </Wrapper>
  );
}

interface SelectOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  groups,
  onChange,
  id,
  hint,
  className,
}: BaseProps & {
  readonly value: T;
  readonly options?: readonly SelectOption<T>[];
  readonly groups?: readonly {
    readonly label: string;
    readonly options: readonly SelectOption<T>[];
  }[];
  readonly onChange: (value: T) => void;
}) {
  const flat: readonly SelectOption<T>[] =
    groups === undefined
      ? (options ?? [])
      : groups.flatMap((group) => group.options);
  const option = (entry: SelectOption<T>) => (
    <option key={entry.value} value={entry.value}>
      {entry.label}
    </option>
  );
  return (
    <Wrapper label={label} id={id} hint={hint} className={className}>
      {(fieldId, hintId) => (
        <select
          id={fieldId}
          value={value}
          aria-describedby={hintId}
          onChange={(event) => {
            const next = flat.find(
              (entry) => entry.value === event.target.value,
            );
            if (next) onChange(next.value);
          }}
        >
          {groups === undefined
            ? flat.map(option)
            : groups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.options.map(option)}
                </optgroup>
              ))}
        </select>
      )}
    </Wrapper>
  );
}
