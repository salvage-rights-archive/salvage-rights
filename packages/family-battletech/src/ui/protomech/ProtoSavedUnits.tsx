// The saved ProtoMechs, listed on the Classic home beside the 'Mechs and opened in the ProtoMech editor. Nothing shows until one is saved. Each row says what the ProtoMech was built under where its edition has
// a ProtoMech book of its own, its Battle Value under its own label, and offers the copy to another edition.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { bvHint, bvLabel, editionName } from "../../data/editions";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { copyState, copyTargets } from "../../rules/copy-edition";
import type { Lack } from "../../rules/copy-edition";
import { copyProtoToEdition } from "../../rules/protomech/copy";
import { protoBattleValueFor } from "../../rules/protomech/battle-value";
import { toProtoBlk } from "../../rules/protomech/blk";
import { optionSummary } from "../../rules/protomech/options";
import { protoTitle } from "../../rules/protomech/record";
import type { ProtoRecord } from "../../rules/protomech/record";
import CopyEdition from "../editor/CopyEdition";
import { COPY_FAILED } from "../editor/copyNotes";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { protoBookUi } from "./book";
import { OfficialBadge } from "./ProtoPanels";
import { editorHref, sheetHref } from "./routes";
import { downloadProto, openProtoStorage } from "./storage";
import type { ProtoEntry, ProtoStorage } from "./storage";

const CATALOG_FAILED = "We could not load the equipment list, so the copy cannot be made. Try again.";

/** The saved ProtoMech the copy dialog is open for, with the catalog the copy needs to say what the other edition lacks. */
type CopyOf = { name: string; record: ProtoRecord; catalog: Catalog };

export default function ProtoSavedUnits() {
  const [storage, setStorage] = useState<ProtoStorage>();
  const [entries, setEntries] = useState<ProtoEntry[]>([]);
  const [catalog, setCatalog] = useState<Catalog>();
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  const [copying, setCopying] = useState<CopyOf>();
  const [message, setMessage] = useState("");
  const [problem, setProblem] = useState("");
  const keepRef = useRef<HTMLButtonElement>(null);
  const navigate = useNavigate();
  useEffect(() => {
    void openProtoStorage()
      .then(async (s) => {
        setStorage(s);
        setEntries(await s.list());
      })
      .catch(() => { setMessage(STORAGE_READ_FAILED); });
    // The Battle Value each row shows needs the equipment table; a row waits for it rather than showing a figure worked out without it.
    void loadCatalog().then(setCatalog).catch(() => undefined);
  }, []);
  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);
  /** What another edition lacks of the saved ProtoMech the dialog is open for. */
  const copyLacks = useCallback((target: string): Lack[] => (copying ? copyProtoToEdition(copying.record, target, copying.catalog).lacks : []), [copying]);
  if (entries.length === 0 && message === "") return null;
  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    try {
      await storage.remove(id);
      setEntries(await storage.list());
      setMessage("Deleted.");
    } catch {
      setMessage(STORAGE_WRITE_FAILED);
    }
  };
  /** The ProtoMech as a MegaMekLab file, as its editor makes it. */
  const downloadFile = async (record: ProtoRecord) => {
    const done = await downloadForMegaMekLab((at) => toProtoBlk(record, at));
    setMessage(done.status);
    setProblem(done.problem);
  };
  /** Opens the copy dialog for a saved ProtoMech: the catalog is needed to say what the other edition lacks. */
  const askCopy = async (name: string, record: ProtoRecord) => {
    setProblem("");
    const loaded = catalog ?? (await loadCatalog().catch(() => undefined));
    if (!loaded) {
      setProblem(CATALOG_FAILED);
      return;
    }
    setCatalog(loaded);
    setCopying({ name, record, catalog: loaded });
  };
  /** Makes the copy under the chosen edition, saves it, and opens it in the ProtoMech editor with notes that say it is a copy and what the edition lacks. */
  const copyTo = async (target: string) => {
    if (!storage || !copying) return;
    const { record, catalog: forCopy } = copying;
    setCopying(undefined);
    // The copy is made outside the save try: a copy that cannot be made is not a save that failed.
    let made: ReturnType<typeof copyProtoToEdition>;
    try {
      made = copyProtoToEdition(record, target, forCopy);
    } catch {
      setProblem(COPY_FAILED);
      return;
    }
    try {
      await storage.save(made.record);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(editorHref(made.record.id), { state: copyState(record.editionId, target, made.lacks) });
  };
  const records = entries.flatMap((entry) => (entry.record ? [entry.record] : []));
  return (
    <section className="bt-section" aria-labelledby="pm-saved">
      <h2 id="pm-saved">Your ProtoMechs</h2>
      {records.length > 0 && <p className="bt-hint">{bvHint(records.map((r) => r.editionId), "protomech")}</p>}
      <ul className="bt-list">
        {entries.map((entry) => {
          const record = entry.record;
          const name = record ? protoTitle(record) || "Unnamed ProtoMech" : "Unreadable unit";
          return (
            <li key={entry.id} className="bt-row">
              <span className="bt-row__text">
                <strong>{name}</strong>
                {record ? ` ProtoMech, ${String(record.tons)} tons${optionSummary(record).map((o) => `, ${o}`).join("")}` : ""}
                {record && catalog && <span className="bt-row__credit">{`${bvLabel(record.editionId, "protomech")} ${protoBattleValueFor(record, catalog).total.toLocaleString("en-US")}`}</span>}
                {record && protoBookUi(record.editionId) !== undefined && <span className="bt-row__credit">Built under {editionName(record.editionId)}</span>}
                {record && <span className="bt-row__credit"><OfficialBadge record={record} /></span>}
                {!record && <span className="bt-row__credit">{entry.unreadable}</span>}
              </span>
              <span className="bt-row__actions">
                {record && <Link className="bt-button" aria-label={`Open ${name}`} to={editorHref(entry.id)}>Open</Link>}
                {record && <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${name}`} to={sheetHref([entry.id])}>Record sheet</Link>}
                {record && <button type="button" className="bt-button bt-button--secondary" aria-label={`Export ${name}`} onClick={() => { downloadProto(record); setMessage("Export started."); }}>Export</button>}
                {record && <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${name}`} onClick={() => { void downloadFile(record); }}>Download for MegaMekLab (.blk)</button>}
                {record && copyTargets(record.editionId, "protomech").length > 0 && (
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Copy to another edition: ${name}`} onClick={() => { void askCopy(name, record); }}>
                    Copy to another edition
                  </button>
                )}
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${name}`} onClick={() => { setConfirming({ id: entry.id, name }); }}>Delete</button>
              </span>
            </li>
          );
        })}
      </ul>
      {confirming && (
        <div className="bt-confirm" role="group" aria-label="Confirm delete" onKeyDown={(event) => { if (event.key === "Escape") setConfirming(undefined); }}>
          <p>{`Delete ${confirming.name}? This cannot be undone.`}</p>
          <span className="bt-row__actions">
            <button type="button" className="bt-button" onClick={() => { void remove(confirming.id); }}>Delete</button>
            <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={() => { setConfirming(undefined); }}>Keep</button>
          </span>
        </div>
      )}
      {copying && (
        <CopyEdition
          name={copying.name}
          editionId={copying.record.editionId}
          family="protomech"
          lacksFor={copyLacks}
          onCopy={(target) => {
            void copyTo(target);
          }}
          onClose={() => {
            setCopying(undefined);
          }}
        />
      )}
      <p role="status">{message}</p>
      {problem !== "" && <p role="alert" className="bt-problem">{problem}</p>}
    </section>
  );
}
