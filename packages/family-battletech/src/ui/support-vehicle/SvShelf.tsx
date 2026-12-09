// The vehicles saved on this device, listed on the Classic home beside the 'Mechs: each opens in the vehicle editor or its record sheet.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { toSvBlk } from "../../rules/support-vehicle/blk";
import { svBv } from "../../rules/support-vehicle/bv";
import { svMotiveRowOf } from "../../rules/support-vehicle/sv";
import type { SupportVehicleRecord } from "../../rules/support-vehicle/sv";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { svEditorHref, svSheetHref } from "./routes";
import { openSvStorage } from "./storage";
import type { SvEntry, SvStorage } from "./storage";
import { SvOfficialBadge } from "./SvOfficial";
import { bvHint, bvLabel } from "../../data/editions";

export default function SvShelf() {
  const [storage, setStorage] = useState<SvStorage>();
  const [entries, setEntries] = useState<SvEntry[]>([]);
  const [catalog, setCatalog] = useState<Catalog>();
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  const keep = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const s = await openSvStorage();
        const list = await s.list();
        if (!live) return;
        setStorage(s);
        setEntries(list);
        if (list.some((e) => e.record)) void loadCatalog().then((c) => { if (live) setCatalog(c); }).catch(() => undefined);
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (confirming) keep.current?.focus();
  }, [confirming]);

  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    try {
      await storage.remove(id);
      setEntries(await storage.list());
      setStatus("Deleted.");
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  /** The vehicle as a MegaMekLab file, as its editor makes it. */
  const downloadFile = async (record: SupportVehicleRecord) => {
    const done = await downloadForMegaMekLab((at) => toSvBlk(record, at));
    setStatus(done.status);
    setProblem(done.problem);
  };

  if (entries.length === 0 && problem === "") return null;
  return (
    <section className="bt-section" aria-labelledby="bt-support-vehicles">
      <h2 id="bt-support-vehicles">Your Support Vehicles</h2>
      {entries.some((entry) => entry.record) && <p className="bt-hint">{bvHint(entries.map((entry) => entry.record?.editionId), "support-vehicle")}</p>}
      <div role="status">{status}</div>
      {problem !== "" && (
        <p role="alert" className="bt-problem">
          {problem}
        </p>
      )}
      <ul className="bt-list">
        {entries.map((entry) => {
          const record = entry.record;
          const name = record ? `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed Support Vehicle" : entry.id;
          return (
            <li key={entry.id} className="bt-row">
              <span className="bt-row__text">
                <strong>{name}</strong>
                {record ? (
                  <>
                    <span className="bt-row__credit">{`${svMotiveRowOf(record)?.label ?? record.motive}, ${String(record.tons)} tons${catalog ? `, ${bvLabel(record.editionId, "support-vehicle")} ${svBv(record, catalog).total.toLocaleString("en-US")}` : ""}`}</span>
                    <span className="bt-row__credit">
                      <SvOfficialBadge record={record} />
                    </span>
                  </>
                ) : (
                  <span className="bt-row__credit">{entry.unreadable}</span>
                )}
              </span>
              <span className="bt-row__actions">
                {record && (
                  <>
                    <Link className="bt-button" aria-label={`Open ${name}`} to={svEditorHref(entry.id)}>
                      Open
                    </Link>
                    <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${name}`} to={svSheetHref(entry.id)}>
                      Record sheet
                    </Link>
                    <button
                      type="button"
                      className="bt-button bt-button--secondary"
                      aria-label={`Download for MegaMekLab (.blk): ${name}`}
                      onClick={() => {
                        void downloadFile(record);
                      }}
                    >
                      Download for MegaMekLab (.blk)
                    </button>
                  </>
                )}
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${name}`} onClick={() => { setConfirming({ id: entry.id, name }); }}>
                  Delete
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      {confirming && (
        <div
          className="bt-confirm"
          role="group"
          aria-label="Confirm delete"
          onKeyDown={(event) => {
            if (event.key === "Escape") setConfirming(undefined);
          }}
        >
          <p>{`Delete ${confirming.name}? This cannot be undone.`}</p>
          <span className="bt-row__actions">
            <button type="button" className="bt-button" onClick={() => { void remove(confirming.id); }}>
              Delete
            </button>
            <button type="button" ref={keep} className="bt-button bt-button--secondary" onClick={() => { setConfirming(undefined); }}>
              Keep
            </button>
          </span>
        </div>
      )}
    </section>
  );
}
