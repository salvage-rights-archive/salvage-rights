// The gun emplacements and buildings saved on this device, listed on the Classic home in a section of their own: each opens in the building editor or its record sheet,
// and the section holds the form for a new gun emplacement. (Buildings are a separate shelf: they are not units a player fields.)
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { buildingClassOf } from "../../data/building";
import type { BuildingClassId, BuildingTypeId } from "../../data/building";
import { DEFAULT_EDITION } from "../../data/editions";
import { buildingBv } from "../../rules/building/bv";
import type { BuildingRecord } from "../../rules/building/building";
import { toBuildingBlk } from "../../rules/building/blk";
import { describeLegacy, isLegacyBuildingEdition } from "../../rules/building/legacy";
import { newBuilding } from "../../rules/building/make";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { NumberField, SelectField, TextField } from "../aero/fields";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { cfBandOf, classificationChoices, makeMobile, typeChoices } from "./edit";
import { mobileMotiveOf, mobileTypeRow } from "../../data/mobile-structure";
import LegacyNewBuilding from "./legacy/LegacyNewBuilding";
import { buildingEditorHref, buildingSheetHref } from "./routes";
import { openBuildingStorage } from "./storage";
import type { BuildingEntry, BuildingStorage } from "./storage";

/** What the shelf says of a saved record, one line. */
export function describe(record: BuildingRecord, catalog?: Catalog): string {
  if (isLegacyBuildingEdition(record.editionId)) return describeLegacy(record);
  if (record.kind === "emplacement") return `Older gun emplacement, ${String(record.mounts.length)} items`;
  const s = record.structure;
  const cls = s?.classification ? buildingClassOf(s.classification)?.label : undefined;
  const bv = catalog === undefined ? "" : `, Battle Value ${buildingBv(record, catalog).total.toLocaleString("en-US")}`;
  const size = s && (s.hexes.length > 1 || s.levels > 1) ? `, ${String(s.hexes.length)} hex${s.hexes.length === 1 ? "" : "es"}, ${String(s.levels)} level${s.levels === 1 ? "" : "s"}` : "";
  const complex = record.complex ? `, complex ${record.complex}` : "";
  const mobile = s?.mobile === undefined ? "" : `, mobile (${mobileMotiveOf(s.mobile.motive)?.id ?? s.mobile.motive}, ${String(s.mobile.mp)} MP)`;
  return `${s?.mobile === undefined ? (cls ?? "Building") : `Mobile ${(s.classification === "standard" ? "Building" : cls) ?? "structure"}`}${s?.type ? `, ${s.type}` : ""}, CF ${String(s?.cf ?? 0)}${size}${mobile}${complex}${bv}`;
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
  const [classification, setClassification] = useState<BuildingClassId>("gun-emplacement");
  const [type, setType] = useState<BuildingTypeId | null>("light");
  const [cf, setCf] = useState<number>();
  const [hexes, setHexes] = useState(1);
  const [levels, setLevels] = useState(1);
  const [mobile, setMobile] = useState(false);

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
    const made = newBuilding({ id: crypto.randomUUID(), editionId: DEFAULT_EDITION, chassis: chassis.trim(), model: model.trim(), techBase: tech === "clan" ? "clan" : "inner-sphere", classification, type, ...(cf === undefined ? {} : { cf }), hexes: mobile ? Math.max(2, hexes) : hexes, levels, year: null });
    if (mobile) makeMobile(made);
    try {
      await storage.save(made);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(buildingEditorHref(made.id));
  };

  const types = typeChoices(classification, mobile);
  const [low, high] = mobile ? (mobileTypeRow(classification, type)?.cf ?? [1, 1]) : cfBandOf(classification, type);
  const single = classification === "gun-emplacement" && !mobile;
  const chooseClass = (id: BuildingClassId) => {
    setClassification(id);
    setType(typeChoices(id, mobile)[0]?.id ?? null);
    setCf(undefined);
  };
  const chooseMobile = (on: boolean) => {
    setMobile(on);
    // A mobile structure is a Building (our "standard"), a Hangar or a Fortress.
    const id: BuildingClassId = on ? (["standard", "hangar", "fortress"].includes(classification) ? classification : "standard") : classification;
    setClassification(id);
    setType(typeChoices(id, on)[0]?.id ?? null);
    setCf(undefined);
    if (on && hexes < 2) setHexes(2);
  };
  return (
    <section className="bt-section" aria-labelledby="bt-buildings">
      <h2 id="bt-buildings">Gun emplacements and buildings</h2>
      <p className="bt-hint">Buildings of every classification of Tactical Operations: Advanced Rules, and mobile structures (Advanced Units &amp; Equipment). MegaMek holds only the hangar, standard building, fortress and gun emplacement; a download of any other says so and writes no file.</p>
      {entries.length > 0 && <div role="status">{status}</div>}
      {problem !== "" && <p role="alert" className="bt-problem">{problem}</p>}
      <form
        className="bt-form"
        aria-label="New building"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <TextField id="bt-new-building-name" label="Building name" value={chassis} onChange={setChassis} />
        <TextField id="bt-new-building-model" label="Building model" value={model} onChange={setModel} />
        <label className="bt-check">
          <input type="checkbox" checked={mobile} onChange={(event) => { chooseMobile(event.target.checked); }} />
          {" Mobile structure (it moves: TO:AUE pp. 75-86)"}
        </label>
        <SelectField id="bt-new-building-class" label="Building classification" value={classification} options={classificationChoices(mobile).map((c) => ({ value: c.id, label: c.label }))} onChange={(v) => { chooseClass(v as BuildingClassId); }} />
        <SelectField id="bt-new-building-tech" label="Building technology base" value={tech} options={[{ value: "inner-sphere", label: "Inner Sphere" }, { value: "clan", label: "Clan" }]} onChange={setTech} />
        {types.length > 0 && <SelectField id="bt-new-building-type" label="Building type" value={type ?? types[0]?.id ?? ""} options={types.map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.cf[0])} to ${String(t.cf[1])})` }))} onChange={(v) => { setType(v as BuildingTypeId); setCf(undefined); }} />}
        <NumberField id="bt-new-building-cf" label="Building CF" value={cf ?? high} min={low} max={high} onValid={(v) => { setCf(v ?? undefined); }} />
        {!single && <NumberField id="bt-new-building-hexes" label="Building hexes" value={hexes} min={mobile ? 2 : 1} onValid={(v) => { if (v !== null) setHexes(v); }} />}
        {!single && <NumberField id="bt-new-building-levels" label="Building levels" value={levels} min={1} onValid={(v) => { if (v !== null) setLevels(v); }} />}
        <button type="submit" className="bt-button" disabled={!storage || chassis.trim() === ""}>
          Create building
        </button>
      </form>
      <LegacyNewBuilding storage={storage} onProblem={setProblem} />
      {entries.length > 0 && (
        <ul className="bt-list">
          {entries.map((entry) => {
            const record = entry.record;
            const name = record ? `${record.name.chassis} ${record.name.model}`.trim() || (record.kind === "emplacement" ? "Unnamed gun emplacement" : "Unnamed building") : entry.id;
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
                      {!isLegacyBuildingEdition(record.editionId) && (
                        <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${name}`} onClick={() => { void downloadFile(record); }}>
                          Download for MegaMekLab (.blk)
                        </button>
                      )}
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
