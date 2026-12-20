// The vehicle editor: one saved Combat Vehicle, edited in place, with the rules check beside it. Laid out as the 'Mech editor is: the record's history
// (for Undo and Redo) lives here, everything else is derived from the current record, and each panel gets what it shows and an `onEdit(change)` callback.
// What is saved may also be an OmniVehicle chassis: the page then holds the chassis, shows the base or one configuration as an ordinary vehicle, and writes
// each edit back into the base or that configuration (rules/omni-core.ts `applyEditToDoc`), with the tabs, comparison and breakage readout the 'Mech editor shares.
import VehicleQuirks from "./VehicleQuirks";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import type { Finding } from "../../rules/checks";
import { BASE, applyEditToDoc, isChassis, omniLinkOf, omniMarkRefused, primaryOf } from "../../rules/omni-core";
import { checkVehicle } from "../../rules/vehicle/checks";
import { vehicleBattleValue } from "../../rules/vehicle/battle-value";
import { bv1BesideVehicle } from "../../rules/bv-both";
import { vehicleCost } from "../../rules/vehicle/cost";
import { vehicleChassisFindings, vehicleOmni, vehiclePodSpace, vehiclePodSpaceText } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import { vehicleTally } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { copyState, copyTargets } from "../../rules/copy-edition";
import type { Lack } from "../../rules/copy-edition";
import { copyVehicleChassisToEdition, copyVehicleToEdition } from "../../rules/vehicle/copy";
import CopyEdition from "../editor/CopyEdition";
import { cameFromCopy, importNotes, notesTitleOf } from "../editor/copyNotes";
import FindingsPanel from "../editor/FindingsPanel";
import LeaveConfirm from "../editor/LeaveConfirm";
import { BaseBreaks, CompareView, ConfigurationBar, OMNI_PANEL_ID, omniTabId } from "../editor/OmniBar";
import type { OnChassis } from "../editor/OmniBar";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import { conversionAlert } from "../../rules/megamek/export-notes";
import { toBlk } from "../../rules/vehicle/blk";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadText } from "../storage";
import VehicleBoundary from "./VehicleBoundary";
import VehicleOfficialPanel, { VehicleOfficialBadge } from "./VehicleOfficial";
import { ArmorPanel, EnginePanel, EquipmentPanel, HeatPanel, IdentityPanel, locationFieldId, mountDomId } from "./VehicleParts";
import VehicleLevelThree from "./VehicleLevelThree";
import { VEHICLE_HOME, vehicleEditorHref, vehicleSheetHref } from "./routes";
import { VEHICLE_COMPARE, VehiclePodSpace, vehicleCompareNote } from "./VehiclePodSpace";
import { COPY_FAILED, makeVehicleCopy } from "./edit";
import type { MadeCopy, VehicleOnEdit } from "./edit";
import { downloadVehicle, openVehicleStorage } from "./storage";
import type { VehicleStorage } from "./storage";
import "./vehicle.scss";
import { DEFAULT_EDITION, bvLabel, bvSpelled, bvWord, editionName } from "../../data/editions";
import { homebrewSpecOf } from "../../data/homebrew-designs";
import { homebrewDesignOf } from "../../rules/homebrew-designs";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { solaris7OmniVehicleOf } from "../../rules/solaris7-omnis";
import { solaris7VehicleOf } from "../../rules/solaris7-vehicles";
import { teamSampleSpecOf } from "../../data/team-samples";
import { vehicleBookOf, figureNotes, pageOf } from "./book";

/** What the editor holds: a plain vehicle, or an OmniVehicle chassis whose selected configuration (or base) is shown as a record. */
type Doc = VehicleRecord | VehicleChassis;
const isOmni = (doc: Doc): doc is VehicleChassis => isChassis(doc);

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; storage: VehicleStorage; catalog: Catalog; doc: Doc; unsaved?: boolean; /** The configuration asked for by its own id. */ startAt?: string | undefined };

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
        if (!entry) {
          // A Pleiades design opens as a preview in Classic when it is not saved on this device yet.
          const spec = homebrewSpecOf(id);
          if (spec?.family === "vehicle") setLoaded({ state: "ready", storage, catalog, doc: homebrewDesignOf(id, DEFAULT_EDITION, catalog) as VehicleRecord, unsaved: true });
          else {
            const team = teamSampleSpecOf(id);
            if (team?.family === "vehicle") setLoaded({ state: "ready", storage, catalog, doc: teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as VehicleRecord, unsaved: true });
            else {
              const omni = await solaris7OmniVehicleOf(id, loadDigest);
              const armory = omni === undefined ? await solaris7VehicleOf(id, catalog, loadDigest) : undefined;
              if (!live) return;
              if (omni !== undefined) setLoaded({ state: "ready", storage, catalog, doc: omni.chassis, unsaved: true, startAt: omni.configurationId });
              else setLoaded(armory === undefined ? { state: "missing" } : { state: "ready", storage, catalog, doc: armory, unsaved: true });
            }
          }
        } else if (entry.chassis) setLoaded({ state: "ready", storage, catalog, doc: entry.chassis });
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", storage, catalog, doc: entry.record });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Editor key={loaded.doc.id} initial={loaded.doc} unsaved={loaded.unsaved} startAt={params.get("c") ?? loaded.startAt} catalog={loaded.catalog} storage={loaded.storage} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the vehicle's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Vehicle editor</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {loaded.message ?? STORAGE_READ_FAILED}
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
  if (field === "quirks") return "field-quirks";
  return undefined;
}

function Editor({ initial, unsaved, startAt, catalog, storage }: { initial: Doc; unsaved?: boolean; startAt?: string; catalog: Catalog; storage: VehicleStorage }) {
  const { record: doc, saved, dirty, neverSaved, canUndo, canRedo, apply, reset, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory<Doc>(initial, (d) => (isOmni(d) ? storage.saveChassis(d) : storage.save(d)), unsaved === true);
  const [weightOpen, setWeightOpen] = useState(false);
  const [selectedArmor, setSelectedArmor] = useState<string>();
  /** An OmniVehicle chassis shows one of its configurations, or the base, as a record; this is which. */
  const [selected, setSelected] = useState<string>(() => (isOmni(initial) ? (startAt === BASE || initial.configurations.some((c) => c.id === startAt) ? (startAt ?? BASE) : (primaryOf(initial)?.id ?? BASE)) : ""));
  const [comparing, setComparing] = useState(false);
  const [alert, setAlert] = useState("");
  const [copying, setCopying] = useState(false);
  const navigate = useNavigate();
  // What the page that opened this editor said (a copy's notes): shown under the unit, as the 'Mech editor shows an import's.
  const routedState = useLocation().state;
  const notes = importNotes(routedState);
  const notesTitle = notesTitleOf(routedState);
  const notesId = useId();
  const copyHintId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fromCopy = cameFromCopy(routedState);
  useEffect(() => {
    // A copy opens at its heading, so a screen reader starts on the copy and not on the button that made it.
    if (fromCopy) headingRef.current?.focus();
  }, [fromCopy]);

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

  /** What another edition lacks of what is saved (a chassis as a whole), and the copy under it, saved and opened in its own editor. */
  const copyLacks = useCallback((target: string): Lack[] => (isOmni(doc) ? copyVehicleChassisToEdition(doc, target, catalog).lacks : copyVehicleToEdition(doc, target, catalog).lacks), [doc, catalog]);
  const copyTo = async (target: string) => {
    setCopying(false);
    // The copy is made outside the save's try: a copy that cannot be made is not a save that failed.
    let made: MadeCopy;
    try {
      made = makeVehicleCopy(doc, target, catalog);
    } catch {
      setAlert(COPY_FAILED);
      return;
    }
    try {
      await made.save(storage);
    } catch {
      setAlert(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(vehicleEditorHref(made.id), { state: copyState(record.editionId, target, made.lacks) });
  };

  const findings = useMemo(() => [...checkVehicle(record, catalog), ...(chassis ? vehicleChassisFindings(chassis) : [])], [record, chassis, catalog]);
  const tally = useMemo(() => vehicleTally(record, catalog), [record, catalog]);

  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const weightText = `${String(tally.total)} of ${String(record.tons)} tons${tally.unknown.length === 0 ? "" : ", not counting what could not be weighed"}`;
  const offered = !chassis && vehicleOmni.allowed(record).ok;
  /** A mark the books do not allow for this vehicle: Make Omni is hidden and the mark can be removed (the finding points here). */
  const refused = !chassis && omniMarkRefused(vehicleOmni.allowed, record);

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
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed vehicle"}</h1>
          {vehicleBookOf(record.editionId) !== undefined && <p className="bt-hint">Built under: {editionName(record.editionId)}</p>}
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
          {/* The vehicle on screen as a MegaMekLab file; an OmniVehicle configuration marks its pods. */}
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              const file = toBlk(record, catalog);
              downloadText(file.fileName, file.text);
              setStatus("Download for MegaMekLab started.");
              setAlert(conversionAlert(file.warnings));
            }}
          >
            Download for MegaMekLab (.blk)
          </button>
          {offered && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { void makeOmni(); }}>
              Make Omni
            </button>
          )}
          {refused && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { onEdit((d) => void delete d.omni, "omni-mark"); }}>
              Remove the Omni mark
            </button>
          )}
          {/* Copies what is saved, so it waits for Save: the copy opens in its own editor. Offered only where another edition builds vehicles. */}
          {copyTargets(record.editionId, "vehicle").length > 0 && (
            <button type="button" className="bt-button bt-button--secondary" disabled={dirty} aria-describedby={dirty ? copyHintId : undefined} onClick={() => { setCopying(true); }}>
              Copy to another edition
            </button>
          )}
          {dirty && (
            <span id={copyHintId} className="sr-visually-hidden">
              Save first: the copy is made from what is saved
            </span>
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
        {dirty && <p className="bt-hint">{neverSaved ? "This vehicle is not saved yet. Review it, then press Save." : "You have changes that are not saved."}</p>}
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="vehicle-note">
            {record.notes["notes"]}
          </p>
        )}
        {notes.length > 0 && (
          <details className="bt-notes" aria-labelledby={notesId}>
            <summary id={notesId}>{notesTitle}</summary>
            <ul>
              {notes.map((note, index) => (
                <li key={index}>{note}</li>
              ))}
            </ul>
          </details>
        )}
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
          <VehicleLevelThree record={record} onEdit={onEdit} fixed={fixedHere} />
          <HeatPanel record={record} catalog={catalog} onEdit={onEdit} />
          <VehicleOfficialPanel key={record.id} record={record} onEdit={onEdit} />
          <VehicleQuirks record={record} catalog={catalog} onEdit={onEdit} fixed={fixedHere} />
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

      {copying && (
        <CopyEdition
          name={chassis ? chassis.name.chassis || "this OmniVehicle" : title || "this vehicle"}
          editionId={record.editionId}
          family="vehicle"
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

/** Battle Value and cost, with the steps. The base of an OmniVehicle (`chassis`) is not a unit and has no Battle Value: its pod space is said where the Battle Value would be, and its cost. */
function FiguresPanel({ record, catalog, chassis }: { record: VehicleRecord; catalog: Catalog; chassis?: VehicleChassis | undefined }) {
  const bv = useMemo(() => (chassis ? undefined : vehicleBattleValue(record, catalog)), [record, catalog, chassis]);
  // A vehicle carrying an older edition's item shows that edition's BV1 beside the BV2 (plan 1998, task 5).
  const beside = useMemo(() => (chassis ? undefined : bv1BesideVehicle(record, catalog)), [record, catalog, chassis]);
  const cost = useMemo(() => vehicleCost(record, catalog), [record, catalog]);
  const space = useMemo(() => (chassis ? vehiclePodSpace(chassis, catalog) : undefined), [chassis, catalog]);
  const [open, setOpen] = useState(false);
  // Under an edition with a vehicle book of its own the cost lines name that book's pages and the notes say what the book does not price or value.
  const book = vehicleBookOf(record.editionId);
  // A book that prints no Battle Value of any kind (BattleTech, Second Edition) shows none here, and says so with the price.
  const noBv = bvLabel(record.editionId, "vehicle") === undefined;
  return (
    <section className="bt-panel" aria-labelledby="vehicle-figures">
      <h2 id="vehicle-figures">{chassis ? "Pod space and cost" : noBv ? "Cost" : `${bvSpelled(record.editionId, "vehicle") ?? "Battle Value"} and cost`}</h2>
      <p>
        {space !== undefined ? <strong>{vehiclePodSpaceText(space)}</strong> : noBv ? null : <strong>{`${bvWord(record.editionId, "vehicle")} ${(bv?.total ?? 0).toLocaleString("en-US")}`}</strong>}
        {noBv
          ? cost.none === true
            ? "The book prints no Battle Value and no price."
            : " The book prints no Battle Value."
          : cost.none === true
            ? ". The book prints no price."
            : `${space !== undefined ? ". Cost of the base " : ", "}${cost.total.toLocaleString("en-US")} C-bills`}
      </p>
      {beside !== undefined && <p className="bt-hint" data-testid="vehicle-bv1-beside">{`BV1 ${beside.atLeast ? "at least " : ""}${beside.total.toLocaleString("en-US")} (${beside.book})`}</p>}
      {(bv?.derivedItems ?? []).length > 0 && <p className="bt-hint" data-testid="vehicle-bv-derived">{`Valued as: ${(bv?.derivedItems ?? []).join(", ")}.`}</p>}
      {space !== undefined && <p className="bt-hint">{`The base has no ${bvWord(record.editionId, "vehicle")}: it is not a legal unit until a configuration fills its pods (${book === undefined ? "TechManual p. 95" : pageOf(book, book.omniPage ?? book.typePage)}).`}</p>}
      {figureNotes(bv, cost, bvWord(record.editionId, "vehicle"), book !== undefined).map((note) => (
        <p key={note} className="bt-hint">{note}</p>
      ))}
      <button type="button" className="bt-weight__toggle" aria-expanded={open} aria-controls="vehicle-figure-lines" onClick={() => { setOpen(!open); }}>
        {open ? "Hide the steps" : "Show the steps"}
      </button>
      {open && (
        <ul id="vehicle-figure-lines" className="bt-list bt-readout">
          {(bv?.lines ?? []).map((line) => (
            <li key={`bv-${line.label}`} className="bt-hint">{`${line.label}: ${String(line.value)}${line.note ? ` (${line.note})` : ""}`}</li>
          ))}
          {cost.lines.map((line) => (
            <li key={`c-${line.label}`} className="bt-hint">{`${line.label}: ${line.cost === 0 ? "" : `${Math.round(line.cost).toLocaleString("en-US")} = `}${line.how}${book === undefined ? "" : ` (${pageOf(book, line.cite.page)})`}`}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
