// The gun emplacements and buildings saved on this device, listed on the Classic home in a section of their own: each opens in the building editor or its record sheet,
// and the section holds the form for a new gun emplacement. (Buildings are a separate shelf: they are not units a player fields.)
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { buildingClassOf } from "../../data/building";
import { DEFAULT_EDITION } from "../../data/editions";
import { buildingBv } from "../../rules/building/bv";
import type { BuildingRecord } from "../../rules/building/building";
import { toBuildingBlk } from "../../rules/building/blk";
import { emplacementBand, newEmplacement } from "../../rules/building/make";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { NumberField, SelectField, TextField } from "../aero/fields";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { emplacementTypes } from "./edit";
import { buildingEditorHref, buildingSheetHref } from "./routes";
import { openBuildingStorage } from "./storage";
import type { BuildingEntry, BuildingStorage } from "./storage";

/** What the shelf says of a saved record, one line. */
export function describe(record: BuildingRecord, catalog?: Catalog): string {
  if (record.kind === "emplacement") return `Older gun emplacement, ${String(record.mounts.length)} items`;
  const s = record.structure;
  const cls = s?.classification ? buildingClassOf(s.classification)?.label : undefined;
  const bv = catalog === undefined ? "" : `, Battle Value ${buildingBv(record, catalog).total.toLocaleString("en-US")}`;
  return `${cls ?? "Building"}${s?.type ? `, ${s.type}` : ""}, CF ${String(s?.cf ?? 0)}${bv}`;
}

export default function BuildingShelf() {
  const navigate = useNavigate();
  const [storage, setStorage] = useState<BuildingStorage>();
  const [entries, setEntries] = useState<BuildingEntry[]>([]);
  const [catalog, setCatalog] = useState<Catalog>();
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  const keep = useRef<HTMLButtonElement>(null);
  const [chassis, setChassis] = useState("");
  const [model, setModel] = useState("");
  const [tech, setTech] = useState("inner-sphere");
  const [type, setType] = useState<"light" | "medium" | "heavy" | "hardened">("light");
  const [cf, setCf] = useState<number>();

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const s = await openBuildingStorage();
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
  const downloadFile = async (record: BuildingRecord) => {
    const done = await downloadForMegaMekLab((at) => toBuildingBlk(record, at));
    setStatus(done.status);
    setProblem(done.problem);
  };
  const create = async () => {
    if (!storage || chassis.trim() === "") return;
    const made = newEmplacement({ id: crypto.randomUUID(), editionId: DEFAULT_EDITION, chassis: chassis.trim(), model: model.trim(), techBase: tech === "clan" ? "clan" : "inner-sphere", type, ...(cf === undefined ? {} : { cf }), year: null });
    try {
      await storage.save(made);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(buildingEditorHref(made.id));
  };

  const [low, high] = emplacementBand(type);
  return (
    <section className="bt-section" aria-labelledby="bt-buildings">
      <h2 id="bt-buildings">Gun emplacements and buildings</h2>
      <p className="bt-hint">Gun emplacements built under Tactical Operations: Advanced Rules. The other building classes are not built here yet.</p>
      {entries.length > 0 && <div role="status">{status}</div>}
      {problem !== "" && <p role="alert" className="bt-problem">{problem}</p>}
      <form
        className="bt-form"
        aria-label="New gun emplacement"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <TextField id="bt-new-building-name" label="Gun emplacement name" value={chassis} onChange={setChassis} />
        <TextField id="bt-new-building-model" label="Gun emplacement model" value={model} onChange={setModel} />
        <SelectField id="bt-new-building-tech" label="Gun emplacement technology base" value={tech} options={[{ value: "inner-sphere", label: "Inner Sphere" }, { value: "clan", label: "Clan" }]} onChange={setTech} />
        <SelectField id="bt-new-building-type" label="Gun emplacement type" value={type} options={emplacementTypes().map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.cf[0])} to ${String(t.cf[1])})` }))} onChange={(v) => { setType(v as typeof type); setCf(undefined); }} />
        <NumberField id="bt-new-building-cf" label="Gun emplacement CF" value={cf ?? high} min={low} max={high} onValid={(v) => { setCf(v ?? undefined); }} />
        <button type="submit" className="bt-button" disabled={!storage || chassis.trim() === ""}>
          Create gun emplacement
        </button>
      </form>
      {entries.length > 0 && (
        <ul className="bt-list">
          {entries.map((entry) => {
            const record = entry.record;
            const name = record ? `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed gun emplacement" : entry.id;
            return (
              <li key={entry.id} className="bt-row">
                <span className="bt-row__text">
                  <strong>{name}</strong>
                  <span className="bt-row__credit">{record ? describe(record, catalog) : entry.unreadable}</span>
                </span>
                <span className="bt-row__actions">
                  {record && (
                    <>
                      <Link className="bt-button" aria-label={`Open ${name}`} to={buildingEditorHref(entry.id)}>
                        Open
                      </Link>
                      <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${name}`} to={buildingSheetHref(entry.id)}>
                        Record sheet
                      </Link>
                      <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${name}`} onClick={() => { void downloadFile(record); }}>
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
      )}
      {confirming && (
        <div className="bt-confirm" role="group" aria-label="Confirm delete" onKeyDown={(event) => { if (event.key === "Escape") setConfirming(undefined); }}>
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
