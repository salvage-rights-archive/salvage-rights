// The optional rules a Classic table may switch on (maps/play-options-registry.ts): one checkbox for each option the edition offers, off until a player switches it on. A rule that is on is fully
// automated on the board (hit numbers, ranges, movement, heat), so the panel only chooses; the board applies. An option canon in the edition says so; one from a later book than the rule is marked
// Licensed non-canon, and never carries an OFFICIAL badge. An option has figures to set (a world's gravity, a switch), and its tables of figures open under it. A new option needs no change here.
import { playOptionsFor } from "../../maps/play-options-registry";
import { resolveSettings, scopeOf, withOption, withScope, withSetting, type PlayOption, type PlayOptionSelection, type PlayOptionSetting, type PlayScope } from "../../maps/play-options";
import type { BoardUnit } from "../../maps/units";

const fieldId = (option: PlayOption, part = ""): string => `play-option-${option.id}${part === "" ? "" : `-${part}`}`;

/** The standing line for an option in the edition: "Canon" with the book, or "Licensed non-canon". */
export function standingLine(option: PlayOption, standing: "canon" | "licensed-noncanon" | "fan-made"): string {
  const source = `${option.book}${option.variant === undefined ? "" : `, variant ${option.variant}`}, p. ${String(option.page)}, ${String(option.year)}`;
  if (standing === "fan-made") return `Fan-made house rule of the Salvage Rights Archive Team, never OFFICIAL. Built on ${source}.`;
  return standing === "canon" ? `Canon in this edition. ${source}.` : `Licensed non-canon: this edition's book came after the rule. ${source}.`;
}

function SettingField({ option, setting, value, onChange }: { option: PlayOption; setting: PlayOptionSetting; value: number; onChange: (value: number) => void }) {
  const id = fieldId(option, setting.id);
  if (setting.toggle === true) {
    return (
      <p>
        <label className="bt-check" htmlFor={id}>
          <input id={id} type="checkbox" checked={value >= 0.5} onChange={(event) => onChange(event.target.checked ? 1 : 0)} aria-describedby={setting.hint === undefined ? undefined : `${id}-hint`} />
          {setting.label}
        </label>
        {setting.hint !== undefined && (
          <span className="bt-hint" id={`${id}-hint`}>
            {` ${setting.hint}`}
          </span>
        )}
      </p>
    );
  }
  if (setting.choices !== undefined) {
    return (
      <p>
        <label htmlFor={id}>{setting.label}</label>{" "}
        <select id={id} value={Math.round(value)} aria-describedby={setting.hint === undefined ? undefined : `${id}-hint`} onChange={(event) => onChange(Number(event.target.value))}>
          {setting.choices.map((choice, index) => (
            <option key={choice} value={index}>
              {choice}
            </option>
          ))}
        </select>
        {setting.hint !== undefined && (
          <span className="bt-hint" id={`${id}-hint`}>
            {` ${setting.hint}`}
          </span>
        )}
      </p>
    );
  }
  return (
    <p>
      <label htmlFor={id}>{`${setting.label}${setting.unit === undefined ? "" : ` (${setting.unit})`}`}</label>{" "}
      <input
        id={id}
        type="number"
        min={setting.min}
        max={setting.max}
        step={setting.step}
        value={value}
        aria-describedby={setting.hint === undefined ? undefined : `${id}-hint`}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isFinite(next)) onChange(next);
        }}
      />
      {setting.hint !== undefined && (
        <span className="bt-hint" id={`${id}-hint`}>
          {` ${setting.hint}`}
        </span>
      )}
    </p>
  );
}

/** Whom the rule applies to: the whole game, a side, or the units the table picks (one unit, a lance, a company). */
function ScopeField({ option, scope, units, sideNames, onChange }: { option: PlayOption; scope: PlayScope; units: readonly BoardUnit[]; sideNames: readonly [string, string]; onChange: (scope: PlayScope) => void }) {
  const id = fieldId(option, "scope");
  const value = scope.kind === "side" ? `side-${String(scope.side)}` : scope.kind;
  const designs = [...new Map(units.map((unit) => [unit.id, unit.name])).entries()];
  return (
    <div>
      <p>
        <label htmlFor={id}>Applies to</label>{" "}
        <select
          id={id}
          value={value}
          onChange={(event) => {
            const next = event.target.value;
            if (next === "game") onChange({ kind: "game" });
            else if (next === "side-0") onChange({ kind: "side", side: 0 });
            else if (next === "side-1") onChange({ kind: "side", side: 1 });
            else onChange({ kind: "units", ids: scope.kind === "units" ? scope.ids : [] });
          }}
        >
          <option value="game">The whole game</option>
          <option value="side-0">{`${sideNames[0]} only`}</option>
          <option value="side-1">{`${sideNames[1]} only`}</option>
          <option value="units">Chosen units</option>
        </select>
      </p>
      {scope.kind === "units" && (
        <fieldset>
          <legend>Units the rule applies to</legend>
          {designs.length === 0 && <p className="bt-hint">Put units on the board, then choose them here.</p>}
          {designs.map(([unitId, name]) => (
            <p key={unitId}>
              <label className="bt-check" htmlFor={`${id}-${unitId}`}>
                <input
                  id={`${id}-${unitId}`}
                  type="checkbox"
                  checked={scope.ids.includes(unitId)}
                  onChange={(event) => onChange({ kind: "units", ids: event.target.checked ? [...scope.ids, unitId] : scope.ids.filter((held) => held !== unitId) })}
                />
                {name}
              </label>
            </p>
          ))}
        </fieldset>
      )}
    </div>
  );
}

export default function PlayOptionsPanel({
  edition,
  selection,
  onChange,
  units = [],
  sideNames = ["Side 1", "Side 2"],
}: {
  /** The edition the board plays under; null while it is being read. */
  edition: string | null;
  selection: PlayOptionSelection;
  onChange: (next: PlayOptionSelection) => void;
  /** The units on the board, so a rule may be given to one unit or a chosen few. */
  units?: readonly BoardUnit[];
  sideNames?: readonly [string, string];
}) {
  const offered = playOptionsFor(edition ?? undefined);
  return (
    <section className="bt-section" aria-labelledby="map-options">
      <h2 id="map-options">Optional rules</h2>
      <p className="bt-hint">
        Rules the books print as options. Each is off until you switch it on, and one that is on changes the board by itself: the hit number, the reach of a weapon, movement and heat follow from it, and the
        shared table plays by the same rules on both devices. Only the rules this edition can use are listed.
      </p>
      {edition === null && <p role="status">Reading the edition this device plays under.</p>}
      {edition !== null && offered.length === 0 && <p role="status">This edition has no optional rules on the board yet.</p>}
      {offered.map(({ option, standing }) => {
        const on = selection.enabled.includes(option.id);
        const id = fieldId(option);
        const settings = resolveSettings(option, selection.settings[option.id]);
        return (
          <div key={option.id} className="bt-panel">
            <label className="bt-check" htmlFor={id}>
              <input id={id} type="checkbox" checked={on} aria-describedby={`${id}-hint`} onChange={(event) => onChange(withOption(selection, option.id, event.target.checked))} />
              {option.label}
            </label>
            {on &&
              (option.settings ?? []).map((setting) => (
                <SettingField key={setting.id} option={option} setting={setting} value={settings[setting.id] ?? setting.default} onChange={(value) => onChange(withSetting(selection, option.id, setting.id, value))} />
              ))}
            {on && <ScopeField option={option} scope={scopeOf(selection, option.id)} units={units} sideNames={sideNames} onChange={(scope) => onChange(withScope(selection, option.id, scope))} />}
            {on && option.notModelled !== undefined && <p className="bt-hint">{`Not played by the board: ${option.notModelled}`}</p>}
            <details>
              <summary>{`What ${option.variant ?? option.label} does`}</summary>
              <p className="bt-hint" id={`${id}-hint`}>
                {`${option.note} ${standingLine(option, standing)}`}
              </p>
              {option.tables.map((table) => (
                <table key={table.id} className="bt-table">
                  <caption>{`${table.caption} (${table.cite})`}</caption>
                  <thead>
                    <tr>
                      {table.columns.map((column) => (
                        <th key={column} scope="col">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, index) => (
                      <tr key={`${table.id}-${String(index)}`}>
                        {row.map((cell, at) => (at === 0 ? <th key={`${table.id}-${String(index)}-${String(at)}`} scope="row">{String(cell)}</th> : <td key={`${table.id}-${String(index)}-${String(at)}`}>{String(cell)}</td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ))}
            </details>
          </div>
        );
      })}
    </section>
  );
}
