// A transformable unit's modes, printed with its one record sheet (rules/transform-modes.ts): the other modes' figures,
// where damage lands in them, firing arcs, critical hits by mode and the change itself. A page of its own, as the Land-Air
// 'Mech's modes page is.
import type { Catalog } from "../../rules/catalog";
import type { MechRecord } from "../../rules/mech";
import { transformModes, vehicleModes } from "../../rules/transform-modes";
import type { ModeFigures, SheetTable } from "../../rules/transform-modes";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";

function Figures({ modes }: { modes: readonly ModeFigures[] }) {
  return (
    <>
      {modes.map((mode) => (
        <section key={mode.mode} aria-label={mode.mode} data-transform-mode={mode.mode}>
          <h3>{mode.mode}</h3>
          <table className="bt-table">
            <tbody>
              {mode.figures.map((figure) => (
                <tr key={figure.label}>
                  <th scope="row">{figure.label}</th>
                  <td>{figure.value}</td>
                  <td>{figure.how ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </>
  );
}

function Table({ table }: { table: SheetTable }) {
  return (
    <section aria-label={table.title} data-transform-table={table.title}>
      <h3>{table.title}</h3>
      <table className="bt-table">
        <thead>
          <tr>
            {table.head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={i}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {table.notes.map((note) => (
        <p key={note} className="bt-hint">
          {note}
        </p>
      ))}
    </section>
  );
}

const FOOT = "Not an official record sheet. Made with Salvage Rights, an unofficial fan project.";

/** The 'Mech record sheet's modes page, for a unit built as a 'Mech that changes into a vehicle or a shuttle. */
export default function TransformPage({ record, catalog, title }: { record: MechRecord; catalog: Catalog; title: string }) {
  const modes = transformModes(record, catalog);
  if (modes === undefined) return null;
  return (
    <section className="bt-lampage" aria-label={`${title}: transformable modes`} data-transform-page="">
      <h2>{`${title}: transformable modes`}</h2>
      <p className="bt-hint">{modes.source}</p>
      <Figures modes={modes.modes} />
      {modes.tables.map((table) => (
        <Table key={table.title} table={table} />
      ))}
      <section aria-label="Changing mode">
        <h3>Changing mode</h3>
        <ul>
          {modes.limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
      <p className="bt-quirkpage__source">{FOOT}</p>
    </section>
  );
}

/** The vehicle record sheet's modes page, for a vehicle with two modes on one sheet. */
export function VehicleModesPage({ record, title }: { record: VehicleRecord; title: string }) {
  const modes = vehicleModes(record);
  if (modes === undefined) return null;
  return (
    <section className="bt-lampage" aria-label={`${title}: other modes`} data-transform-page="">
      <h2>{`${title}: other modes`}</h2>
      <Figures modes={modes.modes} />
      <ul>
        {modes.notes.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <p className="bt-quirkpage__source">{FOOT}</p>
    </section>
  );
}
