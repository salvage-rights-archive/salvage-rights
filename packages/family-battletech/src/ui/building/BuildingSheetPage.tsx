// The gun emplacement record sheet page: one saved gun emplacement as the sheet to print at the table, with a short bar above it (not printed).
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import type { BuildingRecord } from "../../rules/building/building";
import { checkBuilding } from "../../rules/building/checks";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { STORAGE_READ_FAILED } from "../storage";
import "../aero/aero.scss";
import BuildingBoundary from "./BuildingBoundary";
import BuildingSheet, { sheetLines } from "./BuildingSheet";
import { isLegacyBuildingEdition } from "../../rules/building/legacy";
import LegacyBuildingSheet from "./legacy/LegacyBuildingSheet";
import { BUILDING_HOME, buildingEditorHref } from "./routes";
import { openBuildingStorage } from "./storage";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed" }
  | { state: "ready"; catalog: Catalog; record: BuildingRecord };

/** The sheet for the unit named in the address; whatever goes wrong while drawing it is caught and offered a way out. */
export default function BuildingSheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <BuildingBoundary key={id} id={id}>
      <SheetLoader id={id} />
    </BuildingBoundary>
  );
}

function SheetLoader({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openBuildingStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) setLoaded({ state: "missing" });
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", catalog, record: entry.record });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready" && isLegacyBuildingEdition(loaded.record.editionId)) return <LegacyBuildingSheet record={loaded.record} catalog={loaded.catalog} />;
  if (loaded.state === "ready") return <Sheet record={loaded.record} catalog={loaded.catalog} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the unit's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Record sheet</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={BUILDING_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}

function Sheet({ record, catalog }: { record: BuildingRecord; catalog: Catalog }) {
  const errors = useMemo(() => checkBuilding(record, catalog).filter((f) => f.level === "error").length, [record, catalog]);
  const lines = useMemo(() => sheetLines(record, catalog), [record, catalog]);
  const title = `${record.name.chassis} ${record.name.model}`.trim() || (record.kind === "emplacement" ? "Unnamed gun emplacement" : "Unnamed building");
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${title} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={BUILDING_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs and buildings
          </Link>
          <Link className="bt-button bt-button--secondary" to={buildingEditorHref(record.id)}>
            Edit
          </Link>
          <button type="button" className="bt-button" onClick={() => { window.print(); }}>
            Print
          </button>
        </div>
        <p className="bt-hint">Print on Letter paper at actual size, with background graphics on.</p>
        {errors > 0 && <p role="status">{`This building has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      <BuildingSheet record={record} catalog={catalog} />
      <table className="bt-sheet-text">
        <caption>{`${title}: weapons and equipment`}</caption>
        <thead>
          <tr><th scope="col">Item</th><th scope="col">Hex</th><th scope="col">Level</th><th scope="col">Tons</th></tr>
        </thead>
        <tbody>
          {lines.map((l, i) => (
            <tr key={i}><td>{`${l.label} ${l.mark}`.trim()}</td><td>{l.hex}</td><td>{l.level}</td><td>{l.tons}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
