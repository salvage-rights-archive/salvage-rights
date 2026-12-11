// A step where each column of a table is given a level: the MechWarrior Second Edition priorities. The table the levels are read from is shown
// under the choices, so what a level gives is on the page.
import { useId } from "react";
import type { Built } from "../../../rpg/engine/build";
import { setPriority } from "../picks";
import { errorOn } from "./common";
import type { StepProps } from "./common";

const COLUMN_NAMES: Record<string, string> = { race: "Race", attributes: "Attributes", skills: "Skills", advantages: "Advantages", vehicle: "Vehicle" };
const columnName = (id: string): string => COLUMN_NAMES[id] ?? `${id.charAt(0).toUpperCase()}${id.slice(1)}`;

/** A cell of the table in words: a number as it is, a name as the option it is. */
function cellText(built: Built, column: string, value: number | string | undefined): string {
  if (value === undefined) return "";
  if (typeof value === "number") return String(value);
  return built.module.options.find((o) => o.group === column && o.id === value)?.name ?? value;
}

export default function PriorityStep({ built, step, edit }: StepProps<"priority">) {
  const base = useId();
  const table = built.module.tables[step.table];
  const rows = [...(table?.rows ?? [])].sort((a, b) => a.from - b.from);
  const columns = Object.keys(rows[0]?.data ?? {});
  const given = Object.values(built.priorities).reduce((a, b) => a + b, 0);
  const flexible = built.flags.has("priorities:flexible");
  const error = errorOn(built, `step-${step.id}`);
  return (
    <>
      <p>
        {flexible
          ? `Give each column a level; together they may add up to ${String(step.flexiblePool ?? 10)}.`
          : "Give each column a different level, from 0 to 4."}{" "}
        <strong>{`${String(given)} given out.`}</strong>
      </p>
      {error && (
        <p className="bt-problem" role="alert">
          {error}
        </p>
      )}
      <div className="rpg-stats">
        {columns.map((column) => {
          const id = `${base}-${column}`;
          const level = built.priorities[column];
          const cell = rows.find((r) => r.from === level)?.data?.[column];
          return (
            <div key={column} className="bt-field">
              <label htmlFor={id}>{columnName(column)}</label>
              <select
                id={id}
                value={level === undefined ? "" : String(level)}
                onChange={(event) => {
                  const next = event.target.value;
                  edit((c) => { setPriority(c, step.id, column, next === "" ? undefined : Number(next)); }, `priority-${column}`);
                }}
              >
                <option value="">Not given yet</option>
                {rows.map((r) => (
                  <option key={r.from} value={String(r.from)}>
                    {`${String(r.from)}: ${cellText(built, column, r.data?.[column])}`}
                  </option>
                ))}
              </select>
              {level !== undefined && <span className="bt-hint">{`Priority ${String(level)} gives ${cellText(built, column, cell)}.`}</span>}
            </div>
          );
        })}
      </div>
      <div className="rpg-priority-scroll" tabIndex={0} role="region" aria-label="Priority table">
      <table className="rpg-priority-table">
        <caption>The table the levels are read from</caption>
        <thead>
          <tr>
            <th scope="col">Priority</th>
            {columns.map((column) => (
              <th key={column} scope="col">
                {columnName(column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.from}>
              <th scope="row">{r.from}</th>
              {columns.map((column) => (
                <td key={column}>{cellText(built, column, r.data?.[column])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
