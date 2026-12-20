// The battle armor record sheet page: one saved suit, or a built-in one of Pleiades or the old Solaris7 armories, as the sheet to print at the table, with a short bar above it (not printed).
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { checkBa } from "../../rules/battlearmor/checks";
import type { BaRecord } from "../../rules/battlearmor/record";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { DEFAULT_EDITION } from "../../data/editions";
import { pleiadesSuitSpecOf } from "../../data/pleiades-suits";
import { pleiadesSuitOf } from "../../rules/pleiades-suits";
import { solaris7SuitOf } from "../../rules/solaris7-suits";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import ListedBaSheet, { listedBaFacts } from "./ListedBaSheet";
import { STORAGE_READ_FAILED } from "../storage";
import "../aero/aero.scss";
import "./ba.scss";
import BaBoundary from "./BaBoundary";
import BaSheet from "./BaSheet";
import { BA_HOME, editorHref } from "./routes";
import { openBaStorage } from "./storage";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; catalog: Catalog; record: BaRecord };

/** The sheet for the unit named in the address; whatever goes wrong while drawing it is caught and offered a way out. */
export default function BaSheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <BaBoundary key={id} id={id}>
      <SheetLoader id={id} />
    </BaBoundary>
  );
}

function SheetLoader({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openBaStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) {
          const record = pleiadesSuitSpecOf(id) === undefined ? await solaris7SuitOf(id, loadDigest) : pleiadesSuitOf(id, DEFAULT_EDITION, catalog);
          if (live) setLoaded(record === undefined ? { state: "missing" } : { state: "ready", catalog, record });
        } else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", catalog, record: entry.record });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Sheet record={loaded.record} catalog={loaded.catalog} />;
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Record sheet</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{loaded.message ?? STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={BA_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}

function Sheet({ record, catalog }: { record: BaRecord; catalog: Catalog }) {
  const errors = useMemo(() => checkBa(record, catalog).filter((f) => f.level === "error").length, [record, catalog]);
  const title = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed battle armor";
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${title} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={BA_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <Link className="bt-button bt-button--secondary" to={editorHref(record.id)}>
            Edit
          </Link>
          <button type="button" className="bt-button" onClick={() => { window.print(); }}>
            Print
          </button>
        </div>
        <p className="bt-hint">Prints on one page, Letter or A4. In the print dialog, turn off headers and footers.</p>
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="suit-note">
            {record.notes["notes"]}
          </p>
        )}
        {errors > 0 && <p role="status">{`This unit has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      {listedUnits(rulesetOf(record.editionId)) ? (
        <>
          <ListedBaSheet record={record} catalog={catalog} />
          <ul className="bt-sheet-text">
            {listedBaFacts(record, catalog).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </>
      ) : (
        <BaSheet record={record} catalog={catalog} />
      )}
    </div>
  );
}
