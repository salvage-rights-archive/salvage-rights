// The force. Units go in from the library, the roster forms them in fours, and the Requisition total is the table's
// budget. A formation under strength is shown as incomplete, never refused.
import { useState } from "react";
import { Link } from "react-router";
import {
  formationsOf,
  forceRequisition,
  FORMATION_SIZE,
} from "../data/formations";
import { builderHref, playHref, printHref, sheetHref, tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

export default function ForcePage() {
  const { units, force, storage, reload, problem } = useLibrary();
  // The saved force is the starting point; once the player edits, their copy wins. No effect is needed to hydrate it.
  const [nameEdit, setNameEdit] = useState<string>();
  const [pickedEdit, setPickedEdit] = useState<readonly string[]>();
  const [status, setStatus] = useState("");
  const [saveProblem, setSaveProblem] = useState("");

  const name = nameEdit ?? force?.name ?? "My force";
  const picked = pickedEdit ?? force?.unitIds ?? [];

  const chosen = units.filter((unit) => picked.includes(unit.id));
  const designs = chosen.map((unit) => unit.design);
  const formations = formationsOf(designs);
  const total = forceRequisition(designs);

  const toggle = (id: string) => {
    setPickedEdit(
      picked.includes(id)
        ? picked.filter((entry) => entry !== id)
        : [...picked, id],
    );
  };

  const save = async () => {
    if (!storage) return;
    setSaveProblem("");
    try {
      await storage.saveForce({
        id: "current",
        name: name.trim() === "" ? "My force" : name.trim(),
        unitIds: picked,
      });
      await reload();
      setStatus("Force saved.");
    } catch {
      setSaveProblem("This browser did not let us save the force.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Force</h1>
      <p className="tkf-lead">
        Every four units make a formation: a squad of infantry, a flight of
        aircraft or spacecraft, a formation of anything else. Requisition is the
        force's price at the table.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      {units.length === 0 && (
        <p>
          No units saved yet. <Link to={builderHref()}>Build one first.</Link>
        </p>
      )}

      {units.length > 0 && (
        <>
          <section className="tkf-section" aria-labelledby="tkf-library">
            <h2 id="tkf-library">Library</h2>
            <ul className="tkf-list">
              {units.map((unit) => {
                const on = picked.includes(unit.id);
                return (
                  <li key={unit.id} className="tkf-list__row">
                    <label className="tkf-check">
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => {
                          toggle(unit.id);
                        }}
                      />
                      <span>
                        <strong>{unit.design.name}</strong>{" "}
                        <span className="tkf-hint">
                          {unit.design.class} · {unit.design.mass} t
                        </span>
                      </span>
                    </label>
                    <Link
                      className="tkf-button tkf-button--quiet tkf-noprint"
                      to={sheetHref(unit.id)}
                    >
                      Sheet
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="tkf-section" aria-labelledby="tkf-roster">
            <h2 id="tkf-roster">Roster</h2>
            <div className="tkf-grid tkf-noprint">
              <label className="tkf-field">
                <span>Force name</span>
                <input
                  value={name}
                  onChange={(event) => {
                    setNameEdit(event.target.value);
                  }}
                />
              </label>
              <div className="tkf-field">
                <span>Requisition</span>
                <output className="tkf-total">{String(total)}</output>
              </div>
              <div className="tkf-field">
                <span>Units</span>
                <output className="tkf-total">
                  {String(chosen.length)} /{" "}
                  {String(formations.length * FORMATION_SIZE)}
                </output>
              </div>
            </div>

            {formations.length === 0 ? (
              <p>Choose units above to fill the roster.</p>
            ) : (
              <div className="tkf-formations">
                {formations.map((formation) => (
                  <section
                    key={formation.id}
                    className="tkf-formation"
                    aria-label={formation.name}
                  >
                    <h3>
                      {formation.name}{" "}
                      {!formation.complete && (
                        <span className="tkf-badge">Under strength</span>
                      )}
                    </h3>
                    <ul className="tkf-list">
                      {formation.units.map((unit) => (
                        <li key={unit.id} className="tkf-list__row">
                          <Link to={sheetHref(unit.id)}>{unit.name}</Link>
                          <span className="tkf-hint">{unit.class}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="tkf-hint">
                      Requisition {String(formation.requisition)}
                    </p>
                  </section>
                ))}
              </div>
            )}

            <div className="tkf-actions tkf-noprint">
              <button
                type="button"
                className="tkf-button"
                onClick={() => {
                  void save();
                }}
                disabled={storage === undefined}
              >
                Save force
              </button>
              <Link className="tkf-button tkf-button--quiet" to={playHref()}>
                Play
              </Link>
              <Link className="tkf-button tkf-button--quiet" to={printHref()}>
                Print sheets
              </Link>
              <Link
                className="tkf-button tkf-button--quiet"
                to={tkfHref("rules")}
              >
                Rules
              </Link>
            </div>
            <div role="status">{status}</div>
            {saveProblem !== "" && <p className="tkf-problem">{saveProblem}</p>}
            <p className="tkf-hint">
              The force keeps the unit ids, so a unit edited in the builder
              changes here and on its sheet without being added again.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
