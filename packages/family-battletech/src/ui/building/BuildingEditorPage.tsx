// The gun emplacement editor: one saved gun emplacement or building, edited in place, with the rules check beside it. The page holds the record's history (for Undo and
// Redo), derives everything else from the current record, and hands each panel what it shows and an `onEdit(change)` callback. An older MegaMek gun emplacement (weapons
// only) opens with its weapons and an offer to convert it.
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { BUILDING_ARMOR_PER_TON, buildingClassOf } from "../../data/building";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { toBuildingBlk } from "../../rules/building/blk";
import type { BuildingRecord } from "../../rules/building/building";
import { buildingBv } from "../../rules/building/bv";
import { checkBuilding } from "../../rules/building/checks";
import type { BuildingFinding } from "../../rules/building/checks";
import { armorRate, buildingTally, crewTally, heatBalance } from "../../rules/building/construct";
import { buildingCost } from "../../rules/building/cost";
import { convertEmplacement, emplacementBand } from "../../rules/building/make";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { Disclosure, Rows, cbills } from "../editor/CalculatorPanel";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { NumberField, SelectField, TextField } from "../aero/fields";
import { STORAGE_READ_FAILED, downloadText } from "../storage";
import "../aero/aero.scss";
import BuildingBoundary from "./BuildingBoundary";
import { emplacementTypes, setArmorTons } from "./edit";
import type { BuildingOnEdit } from "./edit";
import { EquipmentPanel, MobilePanel, OpeningsPanel, StructurePanel } from "./BuildingPanels";
import { feedOf, matesOf } from "../../rules/building/complex";
import { isLegacyBuildingEdition } from "../../rules/building/legacy";
import LegacyBuildingEditor from "./legacy/LegacyBuildingEditor";
import { BUILDING_HOME, buildingEditorHref, buildingSheetHref } from "./routes";
import { downloadBuilding, openBuildingStorage } from "./storage";
import type { BuildingStorage } from "./storage";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed" }
  | { state: "ready"; storage: BuildingStorage; catalog: Catalog; record: BuildingRecord; others: BuildingRecord[] };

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
        else {
          const others = (await storage.list().catch(() => [])).flatMap((e) => (e.record ? [e.record] : []));
          if (live) setLoaded({ state: "ready", storage, catalog, record: entry.record, others });
        }
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready" && isLegacyBuildingEdition(loaded.record.editionId)) return <LegacyBuildingEditor key={loaded.record.id} initial={loaded.record} catalog={loaded.catalog} storage={loaded.storage} />;
  if (loaded.state === "ready") return <Editor key={loaded.record.id} initial={loaded.record} catalog={loaded.catalog} storage={loaded.storage} others={loaded.others} />;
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

function Editor({ initial, catalog, storage, others }: { initial: BuildingRecord; catalog: Catalog; storage: BuildingStorage; others: BuildingRecord[] }) {
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft, reset } = useRecordHistory(initial, (r) => storage.save(r));
  const [alert, setAlert] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const mates = useMemo(() => matesOf(record, others), [record, others]);
  const feed = useMemo(() => feedOf(mates, catalog), [mates, catalog]);
  const findings = useMemo(() => checkBuilding(record, catalog, mates), [record, catalog, mates]);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const classLabel = buildingClassOf(record.structure?.classification ?? "gun-emplacement")?.label ?? "Building";
  const old = record.kind === "emplacement";

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={BUILDING_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || (old ? "Unnamed gun emplacement" : "Unnamed building")}</h1>
          <p className="bt-hint">{old ? "A gun emplacement of MegaMek's older kind (weapons only)." : record.structure?.mobile === undefined ? `${classLabel}, built under Tactical Operations: Advanced Rules (pp. 126-139).` : `Mobile structure (${classLabel}), built under Tactical Operations: Advanced Units & Equipment (pp. 75-86).`}</p>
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
              if (file.refused !== undefined) {
                setAlert(file.refused);
                return;
              }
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
          {old ? <ConvertPanel record={record} onConvert={(next) => { reset(next); void storage.save(next).then(() => { setStatus("Converted and saved."); }, () => { setStatus("Converted. Save to keep it."); }); }} /> : <><StructurePanel record={record} catalog={catalog} onEdit={edit} feed={feed} /><MobilePanel record={record} onEdit={edit} /></>}
        </div>
        <EquipmentPanel record={record} catalog={catalog} onEdit={edit} />
        {!old && <OpeningsPanel record={record} onEdit={edit} />}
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
            // A mobile structure keeps its armor points (any number up to the CF); a building's are whole tons.
            if (d.structure && d.structure.mobile === undefined) setArmorTons(d, before);
          });
        }}
        hint={`A ton of armor gives ${String(BUILDING_ARMOR_PER_TON[record.techBase === "clan" ? "clan" : "inner-sphere"])} points (TO:AR p. 128; TO:AUE p. 82).${record.structure?.mobile === undefined ? "" : " A Clan mobile structure also uses the Clan power and motive multipliers (TO:AUE p. 78)."}`}
      />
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
      <p>{`Minimum crew ${String(crew.minimum)}: ${String(crew.gunners)} gunners, ${String(crew.nonGunners)} others, ${String(crew.officers)} officers (${record.structure?.mobile === undefined ? "TO:AR p. 130" : "TO:AUE p. 80"}).`}</p>
      {record.structure?.mobile !== undefined && <p>{`Movement: ${number(record.structure.mobile.mp)} MP maximum (${record.structure.mobile.motive}); no cruising or flanking speed.`}</p>}
      <p>
        <strong>{`Battle Value ${number(bv.total)}`}</strong>
        {bv.notPrinted ? " (not printed for a building)" : " (the procedure printed for mobile structures)"}
      </p>
      <Disclosure label="How the Battle Value is worked out">
        <Rows rows={bv.lines.map((l): [string, string] => [l.label, number(l.value)])} />
        {bv.notPrinted ? (
          <p className="bt-hint">The books print no Battle Value for a static building. This is the mobile structure method (Tactical Operations: Advanced Units &amp; Equipment, p. 191) at 0 movement, with the Fixed Structure modifier of 0.25 (p. 193) in place of the mobile 0.5. MegaMek uses 0.5, so its value is higher.</p>
        ) : (
          <p className="bt-hint">Tactical Operations: Advanced Units &amp; Equipment, p. 191: armor x 2.5 plus CF x 1.5 plus defensive equipment, halved; weapons and ammunition plus 50 a hex, times the Speed Factor of the maximum MP. A MP that is not a whole number uses the formula behind the TechManual table (our reading).</p>
        )}
        {bv.unvalued.length > 0 && <p className="bt-hint">{`Counted as nothing, with no Battle Value in the tables: ${bv.unvalued.join(", ")}.`}</p>}
      </Disclosure>
      <p>
        <strong>{cbills(cost.total)}</strong>
        {cost.unpriced.length > 0 ? " (without the items listed below)" : ""}
      </p>
      <Disclosure label="How the cost is worked out">
        <Rows rows={cost.lines.map((l): [string, string] => [l.label, l.cost === 0 ? l.how : cbills(l.cost)])} />
        <p className="bt-hint">TO:AR p. 208. The page does not define its Structure Cost Multiplier; we read it as the product of the structural options chosen (our reading).{record.structure?.mobile === undefined ? "" : " A mobile structure also pays the motive system (per hex, CF and MP) and the power system (per ton, fuel not included)."}</p>
        {cost.unpriced.length > 0 && <p className="bt-hint">{`No price in the tables, counted as free: ${cost.unpriced.map((u) => u.name).join(", ")}.`}</p>}
      </Disclosure>
    </section>
  );
}

export { buildingEditorHref };
