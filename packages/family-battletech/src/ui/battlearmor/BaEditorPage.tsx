// The battle armor editor: one saved suit, edited in place, with the rules check beside it. The page holds the record's history (for Undo and
// Redo), derives everything else from the current record, and hands each panel what it shows and an `onEdit(change)` callback. Same layout,
// controls, findings and leave-confirm as the 'Mech editor.
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { toBaBlk } from "../../rules/battlearmor/blk";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { checkBa } from "../../rules/battlearmor/checks";
import { build } from "../../rules/battlearmor/construct";
import type { BaRecord } from "../../rules/battlearmor/record";
import CopyAction, { CopyNotes } from "../editor/CopyAction";
import { copyBattleArmorToEdition } from "../../rules/listed-copy";
import LeaveConfirm from "../editor/LeaveConfirm";
import ListedOffer from "../editor/ListedOffer";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { DEFAULT_EDITION } from "../../data/editions";
import { pleiadesSuitSpecOf } from "../../data/pleiades-suits";
import { pleiadesSuitOf } from "../../rules/pleiades-suits";
import { solaris7SuitOf } from "../../rules/solaris7-suits";
import { STORAGE_READ_FAILED, downloadText } from "../storage";
import "../aero/aero.scss";
import "./ba.scss";
import BaBoundary from "./BaBoundary";
import ListedBaEditor from "./ListedBaEditor";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { ArmorPanel, CapabilitiesNote, EquipmentPanel, IdentityPanel, MotivePanel } from "./BaPanels";
import { BaCalc, BaFindings, BaOfficialBadge, BaOfficialPanel } from "./BaSide";
import { targetFor } from "./edit";
import { BA_HOME, editorHref, sheetHref } from "./routes";
import { downloadBa, openBaStorage } from "./storage";
import type { BaStorage } from "./storage";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; storage: BaStorage; catalog: Catalog; record: BaRecord; unsaved?: boolean };

/** The editor for the unit named in the address; whatever goes wrong while showing it is caught and offered a way out. */
export default function BaEditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <BaBoundary key={id} id={id}>
      <Loader id={id} />
    </BaBoundary>
  );
}

function Loader({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openBaStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        // A Pleiades suit, or one of the old Solaris7 armories, opens as a preview when it is not saved on this device yet.
        if (!entry) {
          const record = pleiadesSuitSpecOf(id) === undefined ? await solaris7SuitOf(id, loadDigest) : pleiadesSuitOf(id, DEFAULT_EDITION, catalog);
          if (live) setLoaded(record === undefined ? { state: "missing" } : { state: "ready", storage, catalog, record, unsaved: true });
        } else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", storage, catalog, record: entry.record });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") {
    // An edition whose book lists fixed entries has its own, smaller editor; the construction editor is for every other edition.
    if (listedUnits(rulesetOf(loaded.record.editionId))) return <ListedBaEditor key={loaded.record.id} initial={loaded.record} catalog={loaded.catalog} storage={loaded.storage} />;
    return <Editor key={loaded.record.id} initial={loaded.record} unsaved={loaded.unsaved === true} catalog={loaded.catalog} storage={loaded.storage} />;
  }
  // No heading while loading: the frame names the page after the first heading it finds, which should be the unit's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Battle armor editor</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{loaded.message ?? STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={BA_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}


function Editor({ initial, unsaved, catalog, storage }: { initial: BaRecord; unsaved: boolean; catalog: Catalog; storage: BaStorage }) {
  const { record, dirty, neverSaved, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory(initial, (r) => storage.save(r), unsaved);
  const [weightOpen, setWeightOpen] = useState(false);
  const [alert, setAlert] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const findings = useMemo(() => checkBa(record, catalog), [record, catalog]);
  const built = useMemo(() => build(record, catalog), [record, catalog]);

  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const weightText = `${String(built.totalKg)} of ${built.maxKg === undefined ? "?" : String(built.maxKg)} kg`;

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={BA_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed battle armor"}</h1>
          <p className="bt-hint">Battle armor, built under TechManual.</p>
          <p>
            <BaOfficialBadge record={record} />
          </p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>
            Save
          </button>
          <Link className="bt-button bt-button--secondary" to={sheetHref(record.id)}>
            Record sheet
          </Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>
            Undo
          </button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>
            Redo
          </button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadBa(record); setStatus("Export started."); }}>
            Export
          </button>
          {/* The unit on screen as a MegaMekLab file. */}
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              const file = toBaBlk(record, catalog);
              downloadText(file.fileName, file.text);
              setStatus("Download for MegaMekLab started.");
              setAlert(conversionAlert(file.warnings));
            }}
          >
            Download for MegaMekLab (.blk)
          </button>
          <CopyAction name={title || "this battle armor"} record={record} family="battlearmor" dirty={dirty} make={(target) => copyBattleArmorToEdition(record, target, catalog)} save={(r) => storage.save(r)} hrefOf={editorHref} setStatus={setStatus} />
          <button type="button" className="bt-weight__toggle" aria-expanded={weightOpen} aria-controls="ba-weight-lines" onClick={() => { setWeightOpen(!weightOpen); }}>
            {weightText}
          </button>
        </div>
      </header>

      <div className="bt-editor__status">
        <DraftOffer draft={draft} />
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">{problem || alert}</div>
      </div>

      <div className="bt-editor__info">
        {weightOpen && (
          <ul id="ba-weight-lines" className="bt-list">
            {built.lines.map((line, index) => (
              <li key={index}>{`${line.label}: ${String(line.kg)} kg`}</li>
            ))}
          </ul>
        )}
        {dirty && <p className="bt-hint">{neverSaved ? "This battle armor is not saved yet. Review it, then press Save." : "You have changes that are not saved."}</p>}
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="suit-note">
            {record.notes["notes"]}
          </p>
        )}
        <CopyNotes headingRef={headingRef} />
        <ListedOffer save={(r: BaRecord) => storage.save(r)} hrefOf={editorHref} />
        <CapabilitiesNote record={record} catalog={catalog} />
      </div>

      <div className="bt-editor__side">
        <BaFindings findings={findings} targetOf={(where) => targetFor(where, record)} onChoose={(id) => { document.getElementById(id)?.focus(); }} />
        <BaCalc record={record} catalog={catalog} />
      </div>

      <div className="bt-editor__body">
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} onEdit={edit} />
          <MotivePanel record={record} onEdit={edit} />
          <ArmorPanel record={record} onEdit={edit} />
          <BaOfficialPanel key={record.id} record={record} onEdit={edit} />
        </div>
        <EquipmentPanel record={record} catalog={catalog} onEdit={edit} />
      </div>

      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}
