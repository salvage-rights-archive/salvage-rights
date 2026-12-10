// The gun emplacement editor: one saved gun emplacement or building, edited in place, with the rules check beside it. The page holds the record's history (for Undo and
// Redo), derives everything else from the current record, and hands each panel what it shows and an `onEdit(change)` callback. An older MegaMek gun emplacement (weapons
// only) opens with its weapons and an offer to convert it.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { BUILDING_ARMOR_PER_TON, POWER_GENERATORS, STRUCTURAL_OPTIONS, structuralOptionOf } from "../../data/building";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { toBuildingBlk } from "../../rules/building/blk";
import type { BuildingRecord } from "../../rules/building/building";
import { buildingBv } from "../../rules/building/bv";
import { checkBuilding } from "../../rules/building/checks";
import type { BuildingFinding } from "../../rules/building/checks";
import { armorRate, buildingTally, crewTally, heatBalance } from "../../rules/building/construct";
import { buildingCost } from "../../rules/building/cost";
import { convertEmplacement, emplacementBand, maxArmorTons } from "../../rules/building/make";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { Disclosure, Rows, cbills } from "../editor/CalculatorPanel";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { NumberField, SelectField, TextField } from "../aero/fields";
import { STORAGE_READ_FAILED, downloadText } from "../storage";
import "../aero/aero.scss";
import BuildingBoundary from "./BuildingBoundary";
import { emplacementTypes, mountFor, offeredEquipment, setArmorTons, setCf, setGenerator, setOption, setType, turretable } from "./edit";
import type { BuildingOnEdit } from "./edit";
import { BUILDING_HOME, buildingEditorHref, buildingSheetHref } from "./routes";
import { downloadBuilding, openBuildingStorage } from "./storage";
import type { BuildingStorage } from "./storage";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed" }
  | { state: "ready"; storage: BuildingStorage; catalog: Catalog; record: BuildingRecord };

/** The editor for the unit named in the address; whatever goes wrong while showing it is caught and offered a way out. */
export default function BuildingEditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <BuildingBoundary key={id} id={id}>
      <Loader id={id} />
    </BuildingBoundary>
  );
}

function Loader({ id }: { id: string }) {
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
        else setLoaded({ state: "ready", storage, catalog, record: entry.record });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Editor key={loaded.record.id} initial={loaded.record} catalog={loaded.catalog} storage={loaded.storage} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the unit's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Gun emplacement editor</h1>
      {loaded.state === "failed" ? <p role="alert" className="bt-problem">{STORAGE_READ_FAILED}</p> : <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>}
      <p>
        <Link className="sr-action" to={BUILDING_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}

const number = (x: number) => (x + 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
const TECH = [
  { value: "inner-sphere", label: "Inner Sphere" },
  { value: "clan", label: "Clan" },
];

function Editor({ initial, catalog, storage }: { initial: BuildingRecord; catalog: Catalog; storage: BuildingStorage }) {
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft, reset } = useRecordHistory(initial, (r) => storage.save(r));
  const [alert, setAlert] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const findings = useMemo(() => checkBuilding(record, catalog), [record, catalog]);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const old = record.kind === "emplacement";

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={BUILDING_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed gun emplacement"}</h1>
          <p className="bt-hint">{old ? "A gun emplacement of MegaMek's older kind (weapons only)." : "Gun emplacement, built under Tactical Operations: Advanced Rules (pp. 126-132)."}</p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>
            Save
          </button>
          <Link className="bt-button bt-button--secondary" to={buildingSheetHref(record.id)}>
            Record sheet
          </Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>
            Undo
          </button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>
            Redo
          </button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadBuilding(record); setStatus("Export started."); }}>
            Export
          </button>
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              const file = toBuildingBlk(record, catalog);
              downloadText(file.fileName, file.text);
              setStatus("Download for MegaMekLab started.");
              setAlert(conversionAlert(file.warnings));
            }}
          >
            Download for MegaMekLab (.blk)
          </button>
        </div>
      </header>

      <div className="bt-editor__status">
        <DraftOffer draft={draft} />
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">{problem || alert}</div>
      </div>
      <div className="bt-editor__info">{dirty && <p className="bt-hint">You have changes that are not saved.</p>}</div>

      <div className="bt-editor__side">
        <Findings findings={findings} />
        {!old && <Calc record={record} catalog={catalog} />}
      </div>

      <div className="bt-editor__body">
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} onEdit={edit} />
          {old ? <ConvertPanel record={record} onConvert={(next) => { reset(next); void storage.save(next).then(() => { setStatus("Converted and saved."); }, () => { setStatus("Converted. Save to keep it."); }); }} /> : <StructurePanel record={record} catalog={catalog} onEdit={edit} />}
        </div>
        <EquipmentPanel record={record} catalog={catalog} onEdit={edit} />
      </div>

      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}

function IdentityPanel({ record, onEdit }: { record: BuildingRecord; onEdit: BuildingOnEdit }) {
  return (
    <section className="bt-panel" aria-labelledby="bld-identity">
      <h2 id="bld-identity">Identity</h2>
      <TextField id="bld-chassis" label="Name" value={record.name.chassis} onChange={(v) => { onEdit((d) => { d.name.chassis = v; }, "name"); }} />
      <TextField id="bld-model" label="Model" value={record.name.model} onChange={(v) => { onEdit((d) => { d.name.model = v; }, "model"); }} />
      <NumberField id="bld-year" label="Year" value={record.year} allowEmpty min={0} onValid={(v) => { onEdit((d) => { d.year = v; }, "year"); }} />
      <SelectField
        id="bld-tech"
        label="Technology base"
        value={record.techBase}
        options={[...TECH, ...(record.techBase === "mixed" ? [{ value: "mixed", label: "Mixed" }] : [])]}
        onChange={(v) => {
          onEdit((d) => {
            const before = d.structure === undefined || d.structure.armor === 0 ? 0 : Math.ceil(d.structure.armor / armorRate(d));
            d.techBase = v === "clan" ? "clan" : "inner-sphere";
            if (d.structure) setArmorTons(d, before);
          });
        }}
        hint={`A ton of armor gives ${String(BUILDING_ARMOR_PER_TON[record.techBase === "clan" ? "clan" : "inner-sphere"])} points (TO:AR p. 128).`}
      />
    </section>
  );
}

function StructurePanel({ record, catalog, onEdit }: { record: BuildingRecord; catalog: Catalog; onEdit: BuildingOnEdit }) {
  const s = record.structure;
  if (!s) return null;
  const type = s.type ?? "light";
  const [low, high] = emplacementBand(type);
  const tons = s.armor === 0 ? 0 : Math.ceil(s.armor / armorRate(record));
  const generator = record.mounts.find((m) => m.generator !== undefined)?.generator ?? "";
  return (
    <section className="bt-panel" aria-labelledby="bld-structure">
      <h2 id="bld-structure">Structure</h2>
      <p className="bt-hint">A gun emplacement is one hex, one level (TO:AR p. 115).</p>
      <SelectField id="bld-type" label="Type" value={type} options={emplacementTypes().map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.cf[0])} to ${String(t.cf[1])})` }))} onChange={(v) => { onEdit((d) => { setType(d, v as typeof type); }); }} />
      <NumberField id="bld-cf" label="Construction Factor" value={s.cf} min={low} max={high} hint={`${String(low)} to ${String(high)} for a ${type} emplacement.`} onValid={(v) => { if (v !== null) onEdit((d) => { setCf(d, v); }, "cf"); }} />
      <NumberField id="bld-armor" label="Armor, tons" value={tons} min={0} max={maxArmorTons(record)} hint={`${number(s.armor)} points; at most ${String(maxArmorTons(record))} tons under the CF.`} onValid={(v) => { if (v !== null) onEdit((d) => { setArmorTons(d, v); }, "armor"); }} />
      <SelectField
        id="bld-generator"
        label="Power generator"
        value={generator}
        options={[{ value: "", label: "None (local grid)" }, ...POWER_GENERATORS.map((g) => ({ value: g.id, label: g.label }))]}
        onChange={(v) => { onEdit((d) => { const g = POWER_GENERATORS.find((x) => x.id === v); setGenerator(d, catalog, g?.id, { ...(g?.megamek === undefined ? {} : { megamek: g.megamek }), label: g?.label ?? "" }); }); }}
        hint="Weighs what TO:AR p. 132 gives for the hex and the energy weapons; the rules check says if it is changed."
      />
      <fieldset className="bt-field">
        <legend>Structural options</legend>
        {STRUCTURAL_OPTIONS.filter((o) => o.classes.includes("gun-emplacement") && (o.types === undefined || o.types.includes(type))).map((o) => (
          <label key={o.id} className="bt-check">
            <input type="checkbox" checked={(s.options ?? []).includes(o.id)} onChange={(event) => { onEdit((d) => { setOption(d, o.id, event.target.checked); }); }} />
            {` ${o.label} (${o.id === "heavy-metal" ? "room x 0.75, " : "no weight, "}cost x ${String(structuralOptionOf(o.id)?.costMultiplier ?? 1)})`}
          </label>
        ))}
        <span className="bt-hint">MegaMek files cannot hold these; the download leaves them out and says so.</span>
      </fieldset>
    </section>
  );
}

function EquipmentPanel({ record, catalog, onEdit }: { record: BuildingRecord; catalog: Catalog; onEdit: BuildingOnEdit }) {
  const [pick, setPick] = useState("");
  const [all, setAll] = useState(false);
  const offered = useMemo(() => offeredEquipment(record, catalog, all, undefined), [record, catalog, all]);
  const shown = record.mounts.filter((m) => m.generator === undefined);
  return (
    <section className="bt-panel" aria-labelledby="bld-equipment">
      <h2 id="bld-equipment">{record.kind === "emplacement" ? "Weapons" : "Weapons and equipment"}</h2>
      <div className="bt-field">
        <label htmlFor="bld-add">Add an item</label>
        <select id="bld-add" value={pick} onChange={(event) => { setPick(event.target.value); }}>
          <option value="">Choose an item</option>
          {offered.map((row) => (
            <option key={row.id} value={row.id}>{`${row.name} (${row.techBase === "clan" ? "Clan" : "IS"}${typeof row.tons === "number" ? `, ${String(row.tons)} t` : ""})`}</option>
          ))}
        </select>
        <button
          type="button"
          className="bt-button"
          disabled={pick === ""}
          onClick={() => {
            const row = offered.find((r) => r.id === pick);
            if (!row) return;
            onEdit((d) => { d.mounts.push(mountFor(d, row)); });
          }}
        >
          Add
        </button>
        <label className="bt-check">
          <input type="checkbox" checked={all} onChange={(event) => { setAll(event.target.checked); }} />
          {" Show every era and technology base"}
        </label>
      </div>
      {shown.length === 0 ? <p className="bt-hint">Nothing mounted yet.</p> : (
        <table className="bt-table">
          <thead>
            <tr><th scope="col">Item</th><th scope="col">Turret</th><th scope="col"><span className="sr-only">Remove</span></th></tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{record.kind === "building" && turretable(m) ? <input type="checkbox" aria-label={`${m.name} in the turret`} checked={m.turret === true} onChange={(event) => { onEdit((d) => { const x = d.mounts.find((y) => y.id === m.id); if (x) { if (event.target.checked) x.turret = true; else delete x.turret; } }); }} /> : ""}</td>
                <td>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${m.name}`} onClick={() => { onEdit((d) => { d.mounts = d.mounts.filter((y) => y.id !== m.id); }); }}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

/** The offer to turn an older emplacement into a gun emplacement building. */
function ConvertPanel({ record, onConvert }: { record: BuildingRecord; onConvert: (next: BuildingRecord) => void }) {
  const [type, setTypeState] = useState<"light" | "medium" | "heavy" | "hardened">("light");
  const [cf, setCfState] = useState(15);
  const [tons, setTons] = useState(0);
  const [low, high] = emplacementBand(type);
  return (
    <section className="bt-panel" aria-labelledby="bld-convert">
      <h2 id="bld-convert">Convert to a gun emplacement</h2>
      <p className="bt-hint">An older MegaMek gun emplacement takes its CF and armor from the building hex it stands in. Say what they are, and it becomes a gun emplacement building with its weapons in a turret (TO:AR p. 113).</p>
      <SelectField id="bld-convert-type" label="Type" value={type} options={emplacementTypes().map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.cf[0])} to ${String(t.cf[1])})` }))} onChange={(v) => { const t = v as typeof type; setTypeState(t); setCfState(emplacementBand(t)[1]); }} />
      <NumberField id="bld-convert-cf" label="Construction Factor" value={cf} min={low} max={high} onValid={(v) => { if (v !== null) setCfState(v); }} />
      <NumberField id="bld-convert-armor" label="Armor, tons" value={tons} min={0} onValid={(v) => { if (v !== null) setTons(v); }} />
      <button type="button" className="bt-button" onClick={() => { onConvert(convertEmplacement(record, { type, cf, armorTons: tons })); }}>
        Convert
      </button>
    </section>
  );
}

const GROUPS: { level: BuildingFinding["level"]; title: string }[] = [
  { level: "error", title: "Errors" },
  { level: "warning", title: "Warnings" },
  { level: "note", title: "Notes" },
];

function Findings({ findings }: { findings: BuildingFinding[] }) {
  const count = (level: BuildingFinding["level"]) => findings.filter((f) => f.level === level).length;
  return (
    <section className="bt-panel bt-findings" aria-labelledby="bld-findings">
      <h2 id="bld-findings">Rules check</h2>
      <p role="status">{findings.length === 0 ? "No problems found." : `${String(count("error"))} errors, ${String(count("warning"))} warnings, ${String(count("note"))} notes`}</p>
      {GROUPS.map(({ level, title }) => {
        const group = findings.filter((f) => f.level === level);
        if (group.length === 0) return null;
        return (
          <div key={level} className={`bt-findings__group bt-findings__group--${level}`}>
            <h3>{title}</h3>
            <ul className="bt-list">
              {group.map((finding, index) => (
                <li key={`${finding.check}-${String(index)}`} className="bt-finding">
                  <span className="bt-finding__text">{finding.message}</span>
                  {finding.cite && <span className="bt-finding__cite">{finding.cite}</span>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

function Calc({ record, catalog }: { record: BuildingRecord; catalog: Catalog }) {
  const tally = useMemo(() => buildingTally(record, catalog), [record, catalog]);
  const crew = useMemo(() => crewTally(record, catalog), [record, catalog]);
  const heat = useMemo(() => heatBalance(record, catalog), [record, catalog]);
  const bv = useMemo(() => buildingBv(record, catalog), [record, catalog]);
  const cost = useMemo(() => buildingCost(record, catalog), [record, catalog]);
  return (
    <section className="bt-panel bt-calc" aria-labelledby="bld-calc">
      <h2 id="bld-calc">Weight, Battle Value and cost</h2>
      <p>
        <strong>{`${number(tally.total)} of ${number(tally.capacity)} tons`}</strong>
        {` used; ${number(tally.left)} left.`}
      </p>
      <Disclosure label="Where the weight goes">
        <Rows rows={tally.lines.map((l): [string, string] => [l.label, `${number(l.tons)} t`])} />
        {heat.needed > 0 && <p className="bt-hint">{`Heat: ${number(heat.needed)} to cover, ${number(heat.dissipated)} dissipated.`}</p>}
      </Disclosure>
      <p>{`Minimum crew ${String(crew.minimum)}: ${String(crew.gunners)} gunners, ${String(crew.nonGunners)} others, ${String(crew.officers)} officers (TO:AR p. 130).`}</p>
      <p>
        <strong>{`Battle Value ${number(bv.total)}`}</strong>
        {" (not printed for a building)"}
      </p>
      <Disclosure label="How the Battle Value is worked out">
        <Rows rows={bv.lines.map((l): [string, string] => [l.label, number(l.value)])} />
        <p className="bt-hint">The books print no Battle Value for a static building. This is the mobile structure method (Tactical Operations: Advanced Units &amp; Equipment, p. 191) at 0 movement, with the Fixed Structure modifier of 0.25 (p. 193) in place of the mobile 0.5. MegaMek uses 0.5, so its value is higher.</p>
        {bv.unvalued.length > 0 && <p className="bt-hint">{`Counted as nothing, with no Battle Value in the tables: ${bv.unvalued.join(", ")}.`}</p>}
      </Disclosure>
      <p>
        <strong>{cbills(cost.total)}</strong>
        {cost.unpriced.length > 0 ? " (without the items listed below)" : ""}
      </p>
      <Disclosure label="How the cost is worked out">
        <Rows rows={cost.lines.map((l): [string, string] => [l.label, l.cost === 0 ? l.how : cbills(l.cost)])} />
        <p className="bt-hint">TO:AR p. 208. The page does not define its Structure Cost Multiplier; we read it as the product of the structural options chosen (our reading).</p>
        {cost.unpriced.length > 0 && <p className="bt-hint">{`No price in the tables, counted as free: ${cost.unpriced.map((u) => u.name).join(", ")}.`}</p>}
      </Disclosure>
    </section>
  );
}

export { buildingEditorHref };
