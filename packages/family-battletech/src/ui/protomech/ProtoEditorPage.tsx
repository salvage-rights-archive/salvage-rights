// The ProtoMech editor: one saved ProtoMech, edited in place (or one of the old Solaris7 armories, opened as an unsaved preview), with the rules check beside it, the same layout and controls as the 'Mech editor. The page holds the
// record's history (for Undo and Redo), derives everything else from the current record, and hands each panel what it shows and an `onEdit(change)` callback.
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { toProtoBlk } from "../../rules/protomech/blk";
import { kgText, tally } from "../../rules/protomech/build";
import { checkProto } from "../../rules/protomech/checks";
import type { ProtoFinding } from "../../rules/protomech/checks";
import type { ProtoRecord } from "../../rules/protomech/record";
import { protoTitle } from "../../rules/protomech/record";
import { solaris7ProtoOf } from "../../rules/solaris7-protos";
import { copyState, copyTargets } from "../../rules/copy-edition";
import type { Lack } from "../../rules/copy-edition";
import { copyProtoToEdition } from "../../rules/protomech/copy";
import { editionName } from "../../data/editions";
import CopyEdition from "../editor/CopyEdition";
import { COPY_FAILED, cameFromCopy, importNotes, notesTitleOf } from "../editor/copyNotes";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadText } from "../storage";
import UnitBoundary from "../UnitBoundary";
import { fieldId } from "../aero/fields";
import { ArmorPanel, ChassisPanel, FindingsPanel, IdentityPanel, OfficialBadge, OfficialPanel, RatingPanel, WeaponsPanel } from "./ProtoPanels";
import { protoBookUi } from "./book";
import { locationDomId, mountDomId } from "./edit";
import { CLASSIC_HOME, editorHref, sheetHref } from "./routes";
import { downloadProto, openProtoStorage } from "./storage";
import type { ProtoStorage } from "./storage";
import "./protomech.scss";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; storage: ProtoStorage; catalog: Catalog; record: ProtoRecord; unsaved?: boolean };

export default function ProtoEditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <UnitBoundary key={id} id={id} unit="unit" home={CLASSIC_HOME} open={openProtoStorage}>
      <Loader id={id} />
    </UnitBoundary>
  );
}

function Loader({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openProtoStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        // One of the old Solaris7 armories opens as a preview when it is not saved on this device yet.
        if (!entry) {
          const record = await solaris7ProtoOf(id, loadDigest);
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

  if (loaded.state === "ready") return <Editor key={loaded.record.id} initial={loaded.record} unsaved={loaded.unsaved === true} catalog={loaded.catalog} storage={loaded.storage} />;
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>ProtoMech editor</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{loaded.message ?? STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={CLASSIC_HOME}>Back to Classic BattleTech</Link>
      </p>
    </div>
  );
}


/** The id of the control a finding points at, when this page has one. */
export function targetFor(where: ProtoFinding["where"], record: ProtoRecord): string | undefined {
  if (!where) return undefined;
  if (where.mountId !== undefined && record.mounts.some((m) => m.id === where.mountId)) return mountDomId(where.mountId);
  if (where.field !== undefined) {
    if (where.field.startsWith("armor.")) return fieldId(`armor-${where.field.slice(6)}`);
    return fieldId(where.field);
  }
  if (where.location !== undefined) return locationDomId(where.location);
  return undefined;
}

function Editor({ initial, unsaved, catalog, storage }: { initial: ProtoRecord; unsaved: boolean; catalog: Catalog; storage: ProtoStorage }) {
  const { record, dirty, neverSaved, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory(initial, (r) => storage.save(r), unsaved);
  const [weightOpen, setWeightOpen] = useState(false);
  const [copying, setCopying] = useState(false);
  const [alert, setAlert] = useState("");
  const navigate = useNavigate();
  // What the page that opened this editor said: what an import from Mordel could not match, or what a copy to another edition lacks. Shown under the unit, as the 'Mech editor shows an import's.
  const state: unknown = useLocation().state;
  const notes = importNotes(state);
  const notesId = useId();
  const copyHintId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fromCopy = cameFromCopy(state);
  useEffect(() => {
    // A copy opens at its heading, so a screen reader starts on the copy and not on the button that made it.
    if (fromCopy) headingRef.current?.focus();
  }, [fromCopy]);

  const findings = useMemo(() => checkProto(record, catalog), [record, catalog]);
  const weight = useMemo(() => tally(record, catalog), [record, catalog]);
  const errorAt = useMemo(() => findings.filter((f) => f.level === "error" && f.where?.location !== undefined).map((f) => f.where?.location ?? ""), [findings]);

  const title = protoTitle(record);
  const book = protoBookUi(record.editionId);
  /** What another edition lacks of what is saved, and the copy under it, saved and opened in its own editor. */
  const copyLacks = useCallback((target: string): Lack[] => copyProtoToEdition(record, target, catalog).lacks, [record, catalog]);
  const copyTo = async (target: string) => {
    setCopying(false);
    // The copy is made outside the save try: a copy that cannot be made is not a save that failed.
    let made: ReturnType<typeof copyProtoToEdition>;
    try {
      made = copyProtoToEdition(record, target, catalog);
    } catch {
      setStatus(COPY_FAILED);
      return;
    }
    try {
      await storage.save(made.record);
    } catch {
      setStatus(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(editorHref(made.record.id), { state: copyState(record.editionId, target, made.lacks) });
  };
  const limit = record.tons * 1000;
  const weightText = `${String(weight.total)} of ${String(limit)} kg${weight.unknown.length > 0 ? ", not counting what could not be weighed" : ""}`;

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={CLASSIC_HOME}>
            <span aria-hidden="true">&larr; </span>Your Classic units
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed ProtoMech"}</h1>
          <p className="bt-hint">{book === undefined ? "ProtoMech, built under TechManual construction." : `Built under: ${editionName(record.editionId)}`}</p>
          <p><OfficialBadge record={record} /></p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>Save</button>
          <Link className="bt-button bt-button--secondary" to={sheetHref([record.id])}>Record sheet</Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>Undo</button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>Redo</button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadProto(record); setStatus("Export started."); }}>Export</button>
          {/* The unit on screen as a MegaMekLab file. */}
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              const file = toProtoBlk(record, catalog);
              downloadText(file.fileName, file.text);
              setStatus("Download for MegaMekLab started.");
              setAlert(conversionAlert(file.warnings));
            }}
          >
            Download for MegaMekLab (.blk)
          </button>
          {/* Copies what is saved, so it waits for Save: the copy opens in its own editor. Offered only where another edition builds ProtoMechs. */}
          {copyTargets(record.editionId, "protomech").length > 0 && (
            <button type="button" className="bt-button bt-button--secondary" disabled={dirty} aria-describedby={dirty ? copyHintId : undefined} onClick={() => { setCopying(true); }}>
              Copy to another edition
            </button>
          )}
          {dirty && (
            <span id={copyHintId} className="sr-visually-hidden">
              Save first: the copy is made from what is saved
            </span>
          )}
          <button type="button" className="bt-weight__toggle" aria-expanded={weightOpen} aria-controls="pm-weight-lines" onClick={() => { setWeightOpen(!weightOpen); }}>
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
          <ul id="pm-weight-lines" className="bt-list">
            {weight.lines.map((line) => (
              <li key={line.label} className="bt-hint">{`${line.label}: ${kgText(line.kg)}`}</li>
            ))}
          </ul>
        )}
        {dirty && <p className="bt-hint">{neverSaved ? "This ProtoMech is not saved yet. Review it, then press Save." : "You have changes that are not saved."}</p>}
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="proto-note">
            {record.notes["notes"]}
          </p>
        )}
        {notes.length > 0 && (
          <details className="bt-notes" open={fromCopy}>
            <summary id={notesId}>{notesTitleOf(state)}</summary>
            <ul>
              {notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </details>
        )}
      </div>

      <div className="bt-editor__side">
        <FindingsPanel findings={findings} targetOf={(where) => targetFor(where, record)} onChoose={(id) => { document.getElementById(id)?.focus(); }} />
        <RatingPanel record={record} catalog={catalog} />
      </div>

      <div className="bt-editor__body">
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} catalog={catalog} onEdit={edit} />
          <ChassisPanel record={record} onEdit={edit} />
          <ArmorPanel record={record} onEdit={edit} inError={errorAt} />
          <OfficialPanel key={record.id} record={record} onEdit={edit} />
        </div>
        <WeaponsPanel record={record} catalog={catalog} onEdit={edit} />
      </div>

      {copying && (
        <CopyEdition
          name={title || "this ProtoMech"}
          editionId={record.editionId}
          family="protomech"
          lacksFor={copyLacks}
          onCopy={(target) => {
            void copyTo(target);
          }}
          onClose={() => {
            setCopying(false);
          }}
        />
      )}
      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}
