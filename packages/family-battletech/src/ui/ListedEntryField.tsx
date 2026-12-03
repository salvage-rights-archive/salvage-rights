// The picker of a fixed book entry, shared by the infantry and battle armor editors and the new-unit form under an edition that offers entries instead of construction
// (BattleTech Master Rules, Revised Edition pp. 61-71): one labelled select, its choices in groups (a platoon's motive, a suit's tech base). An entry the saved unit holds
// that the choices lack stays on offer, labelled "(as saved)", so the field never blanks what the record holds.
import { Field } from "./aero/fields";

export interface EntryGroup {
  label: string;
  options: { value: string; label: string }[];
}

export default function ListedEntryField({ id, label, hint, value, groups, onChange }: { id: string; label: string; hint?: string; value: string; groups: EntryGroup[]; onChange: (value: string) => void }) {
  const known = groups.some((g) => g.options.some((o) => o.value === value));
  return (
    <Field id={id} label={label} hint={hint}>
      {(describedBy) => (
        <select
          id={id}
          value={value}
          aria-describedby={describedBy}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        >
          {value === "" && <option value="">Choose one</option>}
          {value !== "" && !known && <option value={value}>{`${value} (as saved)`}</option>}
          {groups.map((group) => (
            <optgroup key={group.label} label={group.label}>
              {group.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </Field>
  );
}
