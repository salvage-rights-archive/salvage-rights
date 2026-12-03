// The vehicle editor: one saved Combat Vehicle, edited in place, with the rules check beside it. Laid out as the 'Mech editor is: the record's history
// (for Undo and Redo) lives here, everything else is derived from the current record, and each panel gets what it shows and an `onEdit(change)` callback.
// What is saved may also be an OmniVehicle chassis: the page then holds the chassis, shows the base or one configuration as an ordinary vehicle, and writes
// each edit back into the base or that configuration (rules/omni-core.ts `applyEditToDoc`), with the tabs, comparison and breakage readout the 'Mech editor shares.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import type { Finding } from "../../rules/checks";
import { BASE, applyEditToDoc, isChassis, omniLinkOf, primaryOf } from "../../rules/omni-core";
import { checkVehicle } from "../../rules/vehicle/checks";
import { vehicleBattleValue } from "../../rules/vehicle/battle-value";
import { vehicleCost } from "../../rules/vehicle/cost";
import { vehicleChassisFindings, vehicleOmni, vehiclePodSpace } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import { vehicleTally } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import FindingsPanel from "../editor/FindingsPanel";
import LeaveConfirm from "../editor/LeaveConfirm";
import { BaseBreaks, CompareView, ConfigurationBar, OMNI_PANEL_ID, omniTabId } from "../editor/OmniBar";
import type { OnChassis } from "../editor/OmniBar";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import VehicleBoundary from "./VehicleBoundary";
import VehicleOfficialPanel, { VehicleOfficialBadge } from "./VehicleOfficial";
import { ArmorPanel, EnginePanel, EquipmentPanel, HeatPanel, IdentityPanel, locationFieldId, mountDomId } from "./VehicleParts";
import { VEHICLE_HOME, vehicleSheetHref } from "./routes";
import { VEHICLE_COMPARE, VehiclePodSpace, podSpaceText, vehicleCompareNote } from "./VehiclePodSpace";
import type { VehicleOnEdit } from "./edit";
import { downloadVehicle, openVehicleStorage } from "./storage";
import type { VehicleStorage } from "./storage";
import "./vehicle.scss";
import { bvLabel, bvSpelled } from "../../data/editions";

/** What the editor holds: a plain vehicle, or an OmniVehicle chassis whose selected configuration (or base) is shown as a record. */
type Doc = VehicleRecord | VehicleChassis;
const isOmni = (doc: Doc): doc is VehicleChassis => isChassis(doc);

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed" }
  | { state: "ready"; storage: VehicleStorage; catalog: Catalog; doc: Doc };

/** The editor for the vehicle named in the address; whatever goes wrong while showing it is caught and offered a way out. */
export default function VehicleEditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <VehicleBoundary key={id} id={id}>
      <Loader id={id} />
    </VehicleBoundary>
  );
}

function Loader({ id }: { id: string }) {
  const [params] = useSearchParams();
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openVehicleStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) setLoaded({ state: "missing" });
        else if (entry.chassis) setLoaded({ state: "ready", storage, catalog, doc: entry.chassis });
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", storage, catalog, doc: entry.record });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Editor key={loaded.doc.id} initial={loaded.doc} startAt={params.get("c") ?? undefined} catalog={loaded.catalog} storage={loaded.storage} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the vehicle's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Vehicle editor</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That vehicle is not saved on this device." : `This saved vehicle cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={VEHICLE_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}


/** The id of the control a finding points at, when this vehicle's page has one. */
export function targetFor(where: Finding["where"], record: VehicleRecord): string | undefined {
  if (!where) return undefined;
  if (where.mountId !== undefined && record.mounts.some((m) => m.id === where.mountId)) return mountDomId(where.mountId);
  const field = where.field;
  if (field === undefined) return undefined;
  if (field === "motive") return "field-motive";
  if (["tons", "year", "techBase", "cruise", "engine", "heatSinks", "turret", "rulesLevel", "era"].includes(field)) return field === "engine" ? "field-engine" : field === "rulesLevel" ? "field-rulesLevel" : `field-${field}`;
  if (field === "armor.type") return "field-armor-type";
  if (field === "armor.tons" || field === "armor.points") return "field-armor-tons";
  if (field.startsWith("armor.points.")) return locationFieldId(field.slice("armor.points.".length));
  if (field === "mounts") return "vehicle-equipment";
  return undefined;
}

function Editor({ initial, startAt, catalog, storage }: { initial: Doc; startAt?: string; catalog: Catalog; storage: VehicleStorage }) {
  const { record: doc, saved, dirty, canUndo, canRedo, apply, reset, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory<Doc>(initial, (d) => (isOmni(d) ? storage.saveChassis(d) : storage.save(d)));
  const [weightOpen, setWeightOpen] = useState(false);
  const [selectedArmor, setSelectedArmor] = useState<string>();
  /** An OmniVehicle chassis shows one of its configurations, or the base, as a record; this is which. */
  const [selected, setSelected] = useState<string>(() => (isOmni(initial) ? (startAt === BASE || initial.configurations.some((c) => c.id === startAt) ? (startAt ?? BASE) : (primaryOf(initial)?.id ?? BASE)) : ""));
  const [comparing, setComparing] = useState(false);
  const [alert, setAlert] = useState("");

  const chassis = isOmni(doc) ? doc : undefined;
  // The record the page shows: the plain vehicle, or the selected configuration (or the base) resolved from the chassis.
  const record = useMemo((): VehicleRecord => {
    if (!chassis) return doc as VehicleRecord;
    const primary = primaryOf(chassis);
    return vehicleOmni.resolve(chassis, selected) ?? (primary && vehicleOmni.resolve(chassis, primary.id)) ?? (vehicleOmni.resolve(chassis, BASE) as VehicleRecord);
  }, [doc, chassis, selected]);
  const link = omniLinkOf(record.omni);
  const activeId = chassis ? (link?.configurationId ?? BASE) : "";
  const inBase = chassis !== undefined && link?.isBase === true;
  /** Seen from a configuration, the base's parts are shown but not edited. */
  const fixedHere = chassis !== undefined && !inBase;

  /** Applies a change to what is shown: to the plain vehicle, or written back into the base or the selected configuration. */
  const onEdit: VehicleOnEdit = (change, field) => {
    apply(
      (d) =>
        applyEditToDoc(
          vehicleOmni,
          d,
          activeId,
          (r) => {
            const next = structuredClone(r);
            change(next);
            return next;
          },
          catalog,
        ),
      field,
    );
  };
  /** Changes to the chassis itself: adding, renaming, reordering and deleting configurations. */
  const onChassis: OnChassis<VehicleChassis> = (change, field) => {
    apply((d) => (isOmni(d) ? change(d) : d), field);
  };

  /** "Make Omni": the plain vehicle becomes a chassis. The items the books bar from pods are the base's; every other item is a pod of one Prime, and the heat sinks and the turret's weight stay in the base. Saved at once, under the same id. */
  const makeOmni = async () => {
    if (isOmni(doc)) return;
    const allowed = vehicleOmni.allowed(doc);
    if (!allowed.ok) {
      setAlert(`${allowed.why}${allowed.cite ? ` (${allowed.cite.book} p. ${String(allowed.cite.page)})` : ""}.`);
      return;
    }
    const next = vehicleOmni.split(doc, vehicleOmni.defaultFixed(doc, catalog), () => crypto.randomUUID(), catalog);
    try {
      await storage.convertToChassis(next);
    } catch {
      setAlert(STORAGE_WRITE_FAILED);
      return;
    }
    setAlert("");
    reset(next);
    setSelected(next.primaryId);
    setStatus("Made an OmniVehicle: the items the books bar from pods are the base, and the other weapons and equipment are the Prime's pods.");
  };

  const findings = useMemo(() => [...checkVehicle(record, catalog), ...(chassis ? vehicleChassisFindings(chassis) : [])], [record, chassis, catalog]);
  const tally = useMemo(() => vehicleTally(record, catalog), [record, catalog]);

  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const weightText = `${String(tally.total)} of ${String(record.tons)} tons${tally.unknown.length === 0 ? "" : ", not counting what could not be weighed"}`;
  const offered = !chassis && vehicleOmni.allowed(record).ok;

  return (
    <div
      className="sr-page bt-editor"
      onBlur={endGroup}
    >
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={VEHICLE_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs and vehicles
          </Link>
          <h1 tabIndex={-1}>{title || "Unnamed vehicle"}</h1>
          <p>
            <VehicleOfficialBadge record={record} />
          </p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>
            Save
          </button>
          <Link className="bt-button bt-button--secondary" to={vehicleSheetHref(doc.id, chassis ? activeId : undefined)}>
            Record sheet
          </Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>
            Undo
          </button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>
            Redo
          </button>
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              downloadVehicle(doc);
              setStatus("Export started.");
            }}
          >
            Export
          </button>
          {offered && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { void makeOmni(); }}>
              Make Omni
            </button>
          )}
          <button type="button" className="bt-weight__toggle" aria-expanded={weightOpen} aria-controls="vehicle-weight-lines" onClick={() => { setWeightOpen(!weightOpen); }}>
            {weightText}
          </button>
        </div>
      </header>

      <div className="bt-editor__status">
        <DraftOffer draft={draft} />
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">
          {problem || alert}
        </div>
      </div>

      <div className="bt-editor__info">
        {weightOpen && (
          <ul id="vehicle-weight-lines" className="bt-list bt-readout">
            {tally.lines.map((line) => (
              <li key={line.label} className="bt-hint">{`${line.label}: ${String(line.tons)} ${line.tons === 1 ? "ton" : "tons"}`}</li>
            ))}
          </ul>
        )}
        {dirty && <p className="bt-hint">You have changes that are not saved.</p>}
      </div>

      {chassis && (
        <div className="bt-editor__omni">
          <ConfigurationBar chassis={chassis} label={vehicleOmni.label} selected={activeId} onSelect={setSelected} onChassis={onChassis} comparing={comparing} onCompare={setComparing} />
          {isOmni(saved) && <BaseBreaks family={vehicleOmni} before={saved} after={chassis} catalog={catalog} />}
          {comparing && <CompareView family={vehicleOmni} chassis={chassis} columns={VEHICLE_COMPARE} note={vehicleCompareNote(chassis.editionId)} catalog={catalog} />}
          <VehiclePodSpace chassis={chassis} selected={activeId} catalog={catalog} onEditBase={() => { setSelected(BASE); }} />
        </div>
      )}

      <div className="bt-editor__side">
        <FindingsPanel
          findings={findings}
          targetOf={(where) => targetFor(where, record)}
          onChoose={(id) => {
            document.getElementById(id)?.focus();
          }}
        />
        <FiguresPanel record={record} catalog={catalog} chassis={inBase ? chassis : undefined} />
      </div>

      <div className="bt-editor__body" {...(chassis ? { role: "tabpanel", id: OMNI_PANEL_ID, "aria-labelledby": omniTabId(activeId) } : {})}>
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} onEdit={onEdit} fixed={fixedHere} />
          <EnginePanel record={record} onEdit={onEdit} fixed={fixedHere} />
          <HeatPanel record={record} catalog={catalog} onEdit={onEdit} />
          <VehicleOfficialPanel key={record.id} record={record} onEdit={onEdit} />
        </div>
        <ArmorPanel
          record={record}
          onEdit={onEdit}
          fixed={fixedHere}
          selected={selectedArmor}
          onSelect={(code) => {
            setSelectedArmor(code);
            document.getElementById(locationFieldId(code))?.focus();
          }}
        />
        <EquipmentPanel record={record} catalog={catalog} onEdit={onEdit} />
      </div>

      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}

/** Battle Value and cost, with the steps. The base of an OmniVehicle (`chassis`) is not a unit and has no Battle Value: its pod space is said where the Battle Value would be, and its cost. */
function FiguresPanel({ record, catalog, chassis }: { record: VehicleRecord; catalog: Catalog; chassis?: VehicleChassis | undefined }) {
  const bv = useMemo(() => (chassis ? undefined : vehicleBattleValue(record, catalog)), [record, catalog, chassis]);
  const cost = useMemo(() => vehicleCost(record, catalog), [record, catalog]);
  const space = useMemo(() => (chassis ? vehiclePodSpace(chassis, catalog) : undefined), [chassis, catalog]);
  const [open, setOpen] = useState(false);
  return (
    <section className="bt-panel" aria-labelledby="vehicle-figures">
      <h2 id="vehicle-figures">{chassis ? "Pod space and cost" : `${bvSpelled(record.editionId, "vehicle")} and cost`}</h2>
      <p>
        {space !== undefined ? <strong>{podSpaceText(space, record.turret && record.motive !== "vtol")}</strong> : <strong>{`${bvLabel(record.editionId, "vehicle")} ${(bv?.total ?? 0).toLocaleString("en-US")}`}</strong>}
        {`${space !== undefined ? ". Cost of the base " : ", "}${cost.total.toLocaleString("en-US")} C-bills`}
      </p>
      {space !== undefined && <p className="bt-hint">{`The base has no ${bvLabel(record.editionId, "vehicle")}: it is not a legal unit until a configuration fills its pods (TechManual p. 95).`}</p>}
      {bv !== undefined && !bv.complete && <p className="bt-hint">{`Not counted, no printed Battle Value: ${bv.unvalued.join(", ")}.`}</p>}
      {cost.unpriced.length > 0 && <p className="bt-hint">{`Not priced: ${cost.unpriced.map((u) => `${u.name} (${u.why})`).join("; ")}.`}</p>}
      <button type="button" className="bt-weight__toggle" aria-expanded={open} aria-controls="vehicle-figure-lines" onClick={() => { setOpen(!open); }}>
        {open ? "Hide the steps" : "Show the steps"}
      </button>
      {open && (
        <ul id="vehicle-figure-lines" className="bt-list bt-readout">
          {(bv?.lines ?? []).map((line) => (
            <li key={`bv-${line.label}`} className="bt-hint">{`${line.label}: ${String(line.value)}${line.note ? ` (${line.note})` : ""}`}</li>
          ))}
          {cost.lines.map((line) => (
            <li key={`c-${line.label}`} className="bt-hint">{`${line.label}: ${line.cost === 0 ? "" : `${Math.round(line.cost).toLocaleString("en-US")} = `}${line.how}`}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
