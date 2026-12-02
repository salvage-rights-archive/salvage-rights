// The game's home: the key art, the two scales, what is saved, and the way into each page. The app is a workshop and
// play aid, not a virtual tabletop: it builds records, prints them, and keeps the counters a table would mark off.
import { useState } from "react";
import { Link } from "react-router";
import keyArt from "../../content/key-art.webp";
import { forceRequisition } from "../data/formations";
import {
  BACKUP_MAX_BYTES,
  createBackup,
  downloadBackup,
  parseBackup,
  restoreBackup,
} from "./backup";
import { builderHref, playHref, printHref, tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";
import { PaperDoll } from "./PaperDoll";

export default function HomePage() {
  const { units, force, storage, problem, reload } = useLibrary();
  const [archiveStatus, setArchiveStatus] = useState("");
  const [archiveProblem, setArchiveProblem] = useState("");
  const inForce = force?.unitIds ?? [];
  const forceUnits = units
    .filter((unit) => inForce.includes(unit.id))
    .map((unit) => unit.design);
  const example = units[0]?.design;

  const exportBackup = async () => {
    if (!storage) return;
    setArchiveProblem("");
    try {
      downloadBackup(await createBackup(storage));
      setArchiveStatus("Backup downloaded.");
    } catch {
      setArchiveProblem("This browser did not let us build the backup.");
    }
  };

  const importBackup = async (file: File): Promise<void> => {
    if (!storage) return;
    setArchiveProblem("");
    try {
      if (file.size > BACKUP_MAX_BYTES) {
        setArchiveProblem("That file is too large to be a Ten Thousand Fleets backup.");
        return;
      }
      const backup = parseBackup(await file.text());
      if (backup === undefined) {
        setArchiveProblem("That file is not a Ten Thousand Fleets backup.");
        return;
      }
      const count = backup.units.length + backup.characters.length;
      if (
        !window.confirm(
          `Restore this backup of ${String(count)} units and characters? Records with the same name on this device are replaced, and the current force and battle are replaced.`,
        )
      )
        return;
      await restoreBackup(storage, backup);
      await reload();
      setArchiveStatus("Backup restored. Every record is on this device again.");
    } catch {
      setArchiveProblem("This browser did not let us restore that backup.");
    }
  };

  const deleteUnit = async (id: string, name: string): Promise<void> => {
    if (!storage) return;
    if (!window.confirm(`Delete “${name}” from this device?`)) return;
    try {
      await storage.removeUnit(id);
      await reload();
      setArchiveStatus(`Deleted ${name}.`);
    } catch {
      setArchiveProblem("This browser did not let us delete that unit.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Ten Thousand Fleets: Tacticalis</h1>
      <figure className="tkf-banner">
        <img
          src={keyArt}
          alt="A lone 'Mech stands on a jungle cliff above a misty city and a tower, while spacecraft fight in the sky."
          width={1152}
          height={896}
        />
        <figcaption className="tkf-hint">
          Placeholder art (DeviantArt DreamUp), made by the Salvage Rights team;
          to be replaced with David Niemitz's artwork.
        </figcaption>
      </figure>
      <p className="tkf-lead">
        The tabletop game of Ten Thousand Fleets. Build a unit from a mass
        budget, print its record sheet, then run it at the table with the
        counters marked off in pencil.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}

      <div className="tkf-modes">
        <section className="tkf-card" aria-labelledby="tkf-ground">
          <h2 id="tkf-ground">Ground</h2>
          <p>
            'Mechs, vehicles, infantry and VTOLs on a hex map, from knife range
            out to 40 km and beyond.
          </p>
          <Link className="tkf-button" to={builderHref()}>
            Build a unit
          </Link>{" "}
          <Link className="tkf-button tkf-button--quiet" to={playHref()}>
            Start a battle
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="tkf-space">
          <h2 id="tkf-space">Space</h2>
          <p>
            Zero-G 'Mechs, small craft and warships, from a 100 km knife fight
            to a light-second.
          </p>
          <Link className="tkf-button" to={builderHref()}>
            Build a spacecraft
          </Link>
        </section>
      </div>

      <section className="tkf-section" aria-labelledby="tkf-open">
        <h2 id="tkf-open">Open</h2>
        <ul className="tkf-links">
          <li>
            <Link to={tkfHref("rules")}>Rules reference</Link> — the check,
            range bands, damage and construction.
          </li>
          <li>
            <Link to={tkfHref("force")}>Force</Link> — the roster, formed in
            fours, and its Requisition total.
          </li>
          <li>
            <Link to={playHref()}>Play</Link> — a starter scenario, initiative,
            movement, attacks, armour and the battle log.
          </li>
          <li>
            <Link to={printHref()}>Print</Link> — the force's record sheets,
            ready for the table.
          </li>
        </ul>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-library">
        <h2 id="tkf-library">Your records</h2>
        {units.length === 0 ? (
          <p>
            No units saved yet. Build one, and it appears here, on the roster,
            and on its record sheet.
          </p>
        ) : (
          <p>
            {units.length === 1
              ? "One unit saved."
              : `${String(units.length)} units saved.`}{" "}
            {forceUnits.length > 0 &&
              `The force has ${String(forceUnits.length)} and costs ${String(forceRequisition(forceUnits))} Requisition.`}
          </p>
        )}
        {units.length > 0 && (
          <ul className="tkf-list">
            {units.map((unit) => (
              <li key={unit.id} className="tkf-list__row">
                <Link
                  to={`${tkfHref("sheet")}?unit=${encodeURIComponent(unit.id)}`}
                >
                  {unit.design.name}
                </Link>
                <span className="tkf-hint">{unit.design.class}</span>
                <button
                  type="button"
                  className="tkf-button tkf-button--quiet"
                  onClick={() => {
                    void deleteUnit(unit.id, unit.design.name);
                  }}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-archive">
        <h2 id="tkf-archive">Backup</h2>
        <p className="tkf-hint">
          The browser keeps this family on one device. Download a JSON backup
          before clearing site data, or restore one from another machine. It
          carries units, the force, the current battle, characters and campaign
          runs.
        </p>
        <div className="tkf-actions">
          <button
            type="button"
            className="tkf-button"
            onClick={() => {
              void exportBackup();
            }}
            disabled={storage === undefined}
          >
            Download backup
          </button>
          <label className="tkf-button tkf-button--quiet">
            Restore backup
            <input
              type="file"
              accept=".json,application/json"
              hidden
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file === undefined) return;
                void importBackup(file);
                event.currentTarget.value = "";
              }}
            />
          </label>
        </div>
        {archiveStatus !== "" && (
          <p className="tkf-ok" role="status">
            {archiveStatus}
          </p>
        )}
        {archiveProblem !== "" && (
          <p className="tkf-problem">{archiveProblem}</p>
        )}
      </section>

      {example && (
        <section className="tkf-section" aria-labelledby="tkf-doll-title">
          <h2 id="tkf-doll-title">Paper doll</h2>
          <p className="tkf-hint">
            The sheet draws a generic silhouette for the class until a unit's
            own artwork arrives; the armour track sits underneath it.
          </p>
          <PaperDoll design={example} />
        </section>
      )}
    </div>
  );
}
