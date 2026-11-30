// The print page: the roster and one record sheet per unit, on paper. It uses the same SheetView as the screen, so a
// correction to the sheet reaches both.
import { Link } from "react-router";
import { formationsOf, forceRequisition } from "../data/formations";
import { SheetView } from "./SheetView";
import { tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

export default function PrintPage() {
  const { units, force, problem } = useLibrary();
  const inForce = force?.unitIds ?? [];
  const chosen =
    inForce.length > 0
      ? units.filter((unit) => inForce.includes(unit.id))
      : units;
  const formations = formationsOf(chosen.map((unit) => unit.design));

  return (
    <div className="sr-page tkf tkf-print">
      <h1>Print the force</h1>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      <div className="tkf-actions tkf-noprint">
        <button
          type="button"
          className="tkf-button"
          onClick={() => {
            window.print();
          }}
        >
          Print
        </button>
        <Link className="tkf-button tkf-button--quiet" to={tkfHref("force")}>
          Back to the force
        </Link>
      </div>

      {chosen.length === 0 ? (
        <p>
          No units to print.{" "}
          <Link to={tkfHref("builder")}>Build one first.</Link>
        </p>
      ) : (
        <>
          <section className="tkf-section" aria-labelledby="tkf-roster">
            <h2 id="tkf-roster">Roster</h2>
            <p className="tkf-hint">
              {force?.name ?? "My force"} · Requisition{" "}
              {String(forceRequisition(chosen.map((unit) => unit.design)))} ·{" "}
              {String(chosen.length)} units
            </p>
            <ul className="tkf-list tkf-list--print">
              {formations.map((formation) => (
                <li key={formation.id} className="tkf-list__row">
                  <span>
                    <strong>{formation.name}</strong>{" "}
                    {!formation.complete && (
                      <span className="tkf-badge">Under strength</span>
                    )}
                  </span>
                  <span className="tkf-hint">
                    {formation.units.map((unit) => unit.name).join(", ")} ·{" "}
                    {String(formation.requisition)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {chosen.map((unit) => (
            <div key={unit.id} className="tkf-print__sheet">
              <SheetView saved={unit} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}
