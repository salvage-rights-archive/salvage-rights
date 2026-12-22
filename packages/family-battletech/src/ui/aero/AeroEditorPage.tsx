// The AeroTech editor: one saved aerospace unit, edited in place, with the rules check beside it. The page holds the record's history
// (for Undo and Redo), derives everything else from the current record, and hands each panel what it shows and an `onEdit(change)`
// callback. The unit is built under one edition and the panels show only what that edition builds; the check beside it speaks for that
// edition and can also speak for another ("Check under") without touching the unit.
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { aeroEditionName } from "../../data/aero";
import { DEFAULT_EDITION } from "../../data/editions";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { pleiadesAeroOf } from "../../rules/pleiades-aero";
import { sampsonAeroOf } from "../../rules/sampson-aero";
import { solaris7FighterOf } from "../../rules/solaris7-fighters";
import { solaris7OmniFighterOf } from "../../rules/solaris7-omnis";
import { teamSampleSpecOf } from "../../data/team-samples";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { toAeroBlk } from "../../rules/aero-blk";
import { conversionAlert } from "../../rules/megamek/export-notes";
import CopyAction, { CopyNotes } from "../editor/CopyAction";
import { aeroCopyTargets, copyAeroToEdition } from "../../rules/aero-copy";
import { fighterKind, fighterTally, locationsOf, vessel, vesselGroup } from "../../rules/aero";
import type { AeroRecord } from "../../rules/aero";
import { checkAero } from "../../rules/aero-checks";
import type { AeroFinding } from "../../rules/aero-checks";
import { fighterChassisFindings, fighterOmni } from "../../rules/aero-omni";
import type { FighterChassis } from "../../rules/aero-omni";
import { BASE, applyEditToDoc, isChassis, omniLinkOf, omniMarkRefused, primaryOf } from "../../rules/omni-core";
import LeaveConfirm from "../editor/LeaveConfirm";
import { BaseBreaks, CompareView, ConfigurationBar, OMNI_PANEL_ID, omniTabId } from "../editor/OmniBar";
import type { OnChassis } from "../editor/OmniBar";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import AeroBoundary from "./AeroBoundary";
import AeroOfficialPanel, { AeroOfficialBadge } from "./AeroOfficial";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadText } from "../storage";
import { CraftPanel, WeaponsPanel, arcDomId, mountTarget } from "./AeroArcs";
import AeroFindings from "./AeroFindings";
import AeroBvPanel from "./AeroBvPanel";
import { BaseFigures, FIGHTER_COMPARE, FighterPodSpace, fighterCompareNote } from "./FighterPodSpace";
import { ArmorPanel, EnginePanel, HeatPanel, IdentityPanel, WeightLines } from "./AeroParts";
import { fieldId } from "./fields";
import { AERO_HOME, editorHref, sheetHref } from "./routes";
import { hasRecordSheet } from "./edit";
import type { AeroOnEdit } from "./edit";
import BattleSpacePanels, { bsLineId } from "./battlespace/BattleSpacePanels";
import { downloadAero, openAeroStorage } from "./storage";
import type { AeroStorage } from "./storage";
import "./aero.scss";

/** What the editor holds: a plain unit, or an OmniFighter chassis whose selected configuration (or base) is shown as a record. */
type Doc = AeroRecord | FighterChassis;
const isOmni = (doc: Doc): doc is FighterChassis => isChassis(doc);

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; storage: AeroStorage; catalog: Catalog; doc: Doc; unsaved?: boolean; /** The configuration asked for by its own id. */ startAt?: string | undefined };

/** The editor for the unit named in the address; whatever goes wrong while showing it is caught and offered a way out. */
export default function AeroEditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <AeroBoundary key={id} id={id}>
      <Loader id={id} />
    </AeroBoundary>
  );
}

function Loader({ id }: { id: string }) {
  const [params] = useSearchParams();
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openAeroStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) {
          const team = teamSampleSpecOf(id);
          if (team?.family === "aero") {
            const record = teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as AeroRecord;
            setLoaded({ state: "ready", storage, catalog, doc: record, unsaved: true });
          } else {
            // A Sampson Mechanized Industries or Pleiades Mechworks design opens as an unsaved preview of its spec.
            const sampson = sampsonAeroOf(id, catalog) ?? pleiadesAeroOf(id, catalog);
            // So does a fighter of the old Solaris7 armories, from its digest.
            const omni = sampson === undefined ? await solaris7OmniFighterOf(id, loadDigest) : undefined;
            const doc = sampson ?? omni?.chassis ?? (await solaris7FighterOf(id, loadDigest));
            if (!live) return;
            setLoaded(doc === undefined ? { state: "missing" } : { state: "ready", storage, catalog, doc, unsaved: true, startAt: omni?.configurationId });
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
  // No heading while loading: the frame names the page after the first heading it finds, which should be the unit's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>AeroTech editor</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {loaded.message ?? STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={AERO_HOME}>
          Back to AeroTech
        </Link>
      </p>
    </div>
  );
}


/** The id of the control a finding points at, when this unit's page has one. */
export function targetFor(where: AeroFinding["where"], record: AeroRecord): string | undefined {
  if (!where) return undefined;
  // A BattleSpace craft has its own controls: its weapons lines by place, its armor by facing, the figures every craft has by name.
  if (record.bs !== undefined) {
    const field = where.field;
    if (field === undefined) return undefined;
    const line = /^weapons\.(\d+)$/.exec(field);
    if (line?.[1] !== undefined) return bsLineId(Number(line[1]));
    if (["tons", "year", "thrust", "techBase"].includes(field)) return fieldId(field);
    if (field === "heatSinks") return fieldId("bs-heat-sinks");
    if (field.startsWith("armor.points")) return fieldId(`bs-armor-${field.slice("armor.points.".length) || (record.bs.kind === "station" ? "each" : "value")}`);
    return undefined;
  }
  if (where.mountId !== undefined && record.mounts.some((m) => m.id === where.mountId)) return mountTarget(record, where.mountId);
  if (where.arc !== undefined && (locationsOf(record).arcs.includes(where.arc) || record.mounts.some((m) => m.arc === where.arc))) return arcDomId(where.arc);
  const built = fighterKind(record) !== undefined || vesselGroup(record) !== undefined;
  const field = where.field;
  if (field === undefined) return undefined;
  if (["unitType", "tons", "year", "techBase"].includes(field)) return fieldId(field);
  if (!built) return undefined;
  if (field === "engine") return fighterKind(record) === undefined && record.unitType !== "warship" ? undefined : fieldId(field);
  if (field === "thrust" || field === "fuelTons" || field === "si" || field === "crew") return fieldId(field);
  if (field === "heatSinks") return fieldId("heatSinks");
  if (field === "armor.type") return fieldId("armor-type");
  if (field === "armor.patchwork") return fieldId(`patchwork-${locationsOf(record).armor[0] ?? "NO"}`);
  if (field.startsWith("armor.patchwork.")) return fieldId(`patchwork-${field.slice("armor.patchwork.".length)}`);
  if (field === "armor.tons" || field === "armor.points") return fieldId("armor-tons");
  if (field.startsWith("armor.points.")) return fieldId(`armor-${field.slice("armor.points.".length)}`);
  return undefined;
}

function Editor({ initial, unsaved, startAt, catalog, storage }: { initial: Doc; unsaved?: boolean; startAt?: string; catalog: Catalog; storage: AeroStorage }) {
  const { record: doc, saved, dirty, neverSaved, canUndo, canRedo, apply, reset, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory<Doc>(initial, (d) => (isOmni(d) ? storage.saveChassis(d) : storage.save(d)), unsaved === true);
  const [weightOpen, setWeightOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  /** An OmniFighter chassis shows one of its configurations, or the base, as a record; this is which. */
  const [selected, setSelected] = useState<string>(() => (isOmni(initial) ? (startAt === BASE || initial.configurations.some((c) => c.id === startAt) ? (startAt ?? BASE) : (primaryOf(initial)?.id ?? BASE)) : ""));
  const [comparing, setComparing] = useState(false);
  const [alert, setAlert] = useState("");

  const chassis = isOmni(doc) ? doc : undefined;
  // The record the page shows: the plain unit, or the selected configuration (or the base) resolved from the chassis.
  const record = useMemo((): AeroRecord => {
    if (!chassis) return doc as AeroRecord;
    const primary = primaryOf(chassis);
    return fighterOmni.resolve(chassis, selected) ?? (primary && fighterOmni.resolve(chassis, primary.id)) ?? (fighterOmni.resolve(chassis, BASE) as AeroRecord);
  }, [doc, chassis, selected]);
  const link = omniLinkOf(record.omni);
  const activeId = chassis ? (link?.configurationId ?? BASE) : "";
  const inBase = chassis !== undefined && link?.isBase === true;
  /** Seen from a configuration, the base's parts are shown but not edited. */
  const fixedHere = chassis !== undefined && !inBase;

  /** Applies a change to what is shown: to the plain unit, or written back into the base or the selected configuration. */
  const edit: AeroOnEdit = (change, field) => {
    apply(
      (d) =>
        applyEditToDoc(
          fighterOmni,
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
  const onChassis: OnChassis<FighterChassis> = (change, field) => {
    apply((d) => (isOmni(d) ? change(d) : d), field);
  };

  /** "Make Omni": the plain fighter becomes a chassis. The items the books bar from pods are the base's; every other item is a pod of one Prime, and the heat sinks and fuel stay in the base. Saved at once, under the same id. */
  const makeOmni = async () => {
    if (isOmni(doc)) return;
    const allowed = fighterOmni.allowed(doc);
    if (!allowed.ok) {
      setAlert(`${allowed.why}${allowed.cite ? ` (${allowed.cite.book} p. ${String(allowed.cite.page)})` : ""}.`);
      return;
    }
    const next = fighterOmni.split(doc, fighterOmni.defaultFixed(doc, catalog), () => crypto.randomUUID(), catalog);
    try {
      await storage.convertToChassis(next);
    } catch {
      setAlert(STORAGE_WRITE_FAILED);
      return;
    }
    setAlert("");
    reset(next);
    setSelected(next.primaryId);
    setStatus("Made an OmniFighter: the items the books bar from pods are the base, and the other weapons and equipment are the Prime's pods.");
  };

  const findings = useMemo(() => [...checkAero(record, catalog), ...(chassis ? fighterChassisFindings(chassis) : [])], [record, chassis, catalog]);
  const tally = useMemo(() => (record.bs !== undefined ? undefined : fighterKind(record) !== undefined ? fighterTally(record, catalog) : vessel(record, catalog)?.tally), [record, catalog]);
  const offered = !chassis && fighterOmni.allowed(record).ok;
  /** A mark the books do not allow for this unit: Make Omni is hidden and the mark can be removed (the finding points here). */
  const refused = !chassis && omniMarkRefused(fighterOmni.allowed, record);

  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const weightText =
    tally === undefined ? undefined : tally.unknown.length === 0 ? `${String(tally.total)} of ${String(record.tons)} tons` : `${String(tally.total)} of ${String(record.tons)} tons, not counting what could not be weighed`;

  return (
    <div
      className="sr-page bt-editor"
      onBlur={endGroup}
    >
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={AERO_HOME}>
            <span aria-hidden="true">&larr; </span>Your AeroTech units
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed unit"}</h1>
          <p className="bt-hint">Built under: {aeroEditionName(record.editionId)}</p>
          <p>
            <AeroOfficialBadge record={record} />
          </p>
        </div>
        <div className="bt-actions">
          <button
            type="button"
            className="bt-button"
            disabled={!dirty}
            onClick={() => {
              void save();
            }}
          >
            Save
          </button>
          {hasRecordSheet(record.editionId, record.unitType) && (
            <Link className="bt-button bt-button--secondary" to={sheetHref(doc.id, chassis ? activeId : undefined)}>
              Record sheet
            </Link>
          )}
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
              downloadAero(doc);
              setStatus("Export started.");
            }}
          >
            Export
          </button>
          {/* Copy to another AeroTech edition: the unit on screen (an OmniFighter's configuration is carried as an ordinary fighter), with what the target lacks named. */}
          <CopyAction
            name={title || "this unit"}
            record={record}
            family={record.unitType}
            dirty={dirty}
            targets={aeroCopyTargets(record.editionId, record.unitType)}
            nameOf={aeroEditionName}
            make={(target) => copyAeroToEdition(record, target, catalog)}
            save={(r) => storage.save(r)}
            hrefOf={(id) => editorHref(id)}
            setStatus={setStatus}
          />
          {/* The unit on screen as a MegaMekLab file; an OmniFighter configuration marks its pods. */}
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              const file = toAeroBlk(record, catalog);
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
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { edit((d) => void delete d.omni, "omni-mark"); }}>
              Remove the Omni mark
            </button>
          )}
          {weightText !== undefined && (
            <button
              type="button"
              className="bt-weight__toggle"
              aria-expanded={weightOpen}
              aria-controls="aero-weight-lines"
              onClick={() => {
                setWeightOpen(!weightOpen);
              }}
            >
              {weightText}
            </button>
          )}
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
        {weightOpen && tally && <WeightLines lines={tally.lines} />}
        {dirty && <p className="bt-hint">{neverSaved ? "This unit is not saved yet. Review it, then press Save." : "You have changes that are not saved."}</p>}
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="aero-note">
            {record.notes["notes"]}
          </p>
        )}
        <CopyNotes headingRef={headingRef} />
      </div>

      {chassis && (
        <div className="bt-editor__omni">
          <ConfigurationBar chassis={chassis} label={fighterOmni.label} selected={activeId} onSelect={setSelected} onChassis={onChassis} comparing={comparing} onCompare={setComparing} />
          {isOmni(saved) && <BaseBreaks family={fighterOmni} before={saved} after={chassis} catalog={catalog} />}
          {comparing && <CompareView family={fighterOmni} chassis={chassis} columns={FIGHTER_COMPARE} note={fighterCompareNote(chassis.editionId)} catalog={catalog} />}
          <FighterPodSpace chassis={chassis} selected={activeId} catalog={catalog} onEditBase={() => { setSelected(BASE); }} />
        </div>
      )}

      <div className="bt-editor__side">
        <AeroFindings
          record={record}
          catalog={catalog}
          findings={findings}
          targetOf={(where) => targetFor(where, record)}
          onChoose={(id) => {
            document.getElementById(id)?.focus();
          }}
        />
        {chassis && inBase ? <BaseFigures record={record} chassis={chassis} catalog={catalog} /> : <AeroBvPanel record={record} catalog={catalog} />}
      </div>

      {record.bs !== undefined ? (
        <div className="bt-editor__body">
          <BattleSpacePanels record={record} onEdit={edit} />
          <div className="bt-editor__fields" data-picture="false">
            <AeroOfficialPanel key={record.id} record={record} onEdit={edit} />
          </div>
        </div>
      ) : (
      <div className="bt-editor__body" {...(chassis ? { role: "tabpanel", id: OMNI_PANEL_ID, "aria-labelledby": omniTabId(activeId) } : {})}>
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} catalog={catalog} onEdit={edit} fixed={fixedHere} />
          <EnginePanel record={record} onEdit={edit} fixed={fixedHere} />
          <ArmorPanel record={record} onEdit={edit} fixed={fixedHere} />
          <HeatPanel record={record} onEdit={edit} />
          <AeroOfficialPanel key={record.id} record={record} onEdit={edit} />
        </div>
        <WeaponsPanel record={record} catalog={catalog} onEdit={edit} />
        <CraftPanel record={record} catalog={catalog} onEdit={edit} />
      </div>
      )}

      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}
