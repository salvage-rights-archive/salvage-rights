// The 'Mech editor: one saved record, edited in place, with the rules check beside it. The page holds the record's history
// (for Undo and Redo), derives everything else from the current record, and hands each panel what it shows and an
// `onEdit(change)` callback. Every edit goes through `editRecord`.
import { mechQuirkSubject, quirkTotals, quirkWeapons } from "../rules/quirk-checks";
import { defineQuirk } from "../rules/quirks";
import QuirksPanel from "./editor/QuirksPanel";
import { DEFAULT_EDITION, editionName } from "../data/editions";
import { homebrewSpecOf } from "../data/homebrew-designs";
import { pleiadesOmniOf } from "../rules/pleiades-designs";
import { homebrewDesignOf } from "../rules/homebrew-designs";
import { teamSampleRecordOf } from "../rules/team-samples";
import { teamSampleSpecOf } from "../data/team-samples";
import { solaris7OmniMechOf } from "../rules/solaris7-omnis";
import { solaris7MechOf } from "../rules/solaris7-units";
import { asksLevels, baseOf, gameBase, gameOfPath, listsOpen, namesEras, RULESETS, rulesetOf } from "../data/rulesets";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, ReactNode } from "react";
import { Link, useBlocker, useLocation, useNavigate, useSearchParams } from "react-router";
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import type { Finding } from "../rules/checks";
import { changedSinceImport } from "../rules/mordel";
import { ARM_FULL, bodyOf, donorTons, editRecord, layout as buildLayout, locationName, mechTypeOf, setConfiguration, setMyomer, structurePoints, weights as buildWeights } from "../rules/mech";
import type { Layout, LocationCode, MechRecord } from "../rules/mech";
import { configurationChoices, eraNeedsPick, eraOutside, eraOfRecord, erasForTechBase, erasOfYear, partChoices, resolveEra, setEra, setYear } from "../rules/availability";
import type { PartKind } from "../rules/availability";
import { frankenMechOffered, heatSinkMixAllowed, heatSinkMixPossible, levelOfRecord, levelRow, techBaseChoices, withLevel } from "../rules/levels";
import {
  BASE,
  mechOmni,
  omniChassisFindings,
  primaryOf,
  resolveBase,
  resolveConfiguration,
} from "../rules/omni";
import type { OmniChassis } from "../rules/omni";
import { applyEditToDoc } from "../rules/omni-core";
import { BaseBreaks, CompareView, ConfigurationBar, MECH_COMPARE, OMNI_PANEL_ID, PodSpacePanel, mechCompareNote, omniTabId } from "./editor/OmniBar";
import type { OnChassis } from "./editor/OmniBar";
import { eraLabel } from "../data/editions";
import { eraChoice, eraList, useEraRoom } from "./eraChoice";
import type { EraRoom } from "./eraChoice";
import { EraCaption, eraCaptionId, eraCaptionText } from "./eraCaption";
import type { EraRow } from "../data/editions";
import LevelSelect from "./editor/LevelSelect";
import TypeSelect from "./editor/TypeSelect";
import ArmorPanel from "./editor/ArmorPanel";
import AlternativeRulesPanel from "./editor/AlternativeRulesPanel";
import TierPanel from "./editor/TierPanel";
import HeavierStructurePanel from "./editor/HeavierStructurePanel";
import LevelThreePanel from "./editor/LevelThreePanel";
import CopyEdition from "./editor/CopyEdition";
import { importNotes, notesTitleOf } from "./editor/copyNotes";
import LeaveConfirm from "./editor/LeaveConfirm";
import { copyChassisToEdition, copyState, copyToEdition } from "../rules/copy-edition";
import type { Lack } from "../rules/copy-edition";
import CalculatorPanel from "./editor/CalculatorPanel";
import LamModesPanel from "./editor/LamModesPanel";
import { inferredWeight } from "./editor/gothicNotes";
import FindingsPanel from "./editor/FindingsPanel";
import PowerPackPanel from "./editor/PowerPackPanel";
import RefitPanel from "./editor/RefitPanel";
import { installPack, installedPack } from "../rules/power-packs";
import { CompliancePanel, OfficialBadge, OfficialPanel } from "./editor/Marks";
import { standardCompliance } from "../rules/official";
import { printCorrectionsOf } from "../rules/ready-made-print-corrections";
import SlotsPanel from "./editor/SlotsPanel";
import { mordelPicture, readPicture } from "./picture";
import RecordBoundary from "./RecordBoundary";
import LayoutAdvicePanel from "./editor/LayoutAdvicePanel";
import { listedDesigns } from "./editor/layoutListing";
import { layoutAdvice } from "../rules/layout-match";
import type { LayoutAdvice } from "../rules/layout-match";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, downloadMech, downloadOmni, downloadText, isMechRecord, openFamilyStorage } from "./storage";
import { conversionAlert } from "../rules/megamek/export-notes";
import { mtfBlocked, toMtf } from "../rules/megamek/mtf-write";
import { setPartType, syncArmorMounts } from "../rules/part-mounts";
import type { FamilyStorage } from "./storage";
import { useGothicTheme } from "./gothic/theme";

export type Change = (draft: MechRecord) => void;
/** Applies an edit. Edits with the same `field` in a row (one visit to a field) are one Undo step. */
export type OnEdit = (change: Change, field?: string) => void;

const HISTORY_LIMIT = 100;

// ---------------------------------------------------------------------------------------------------------------
// Small shared pieces: the ids that findings and change markers point at, and the labelled fields.
// ---------------------------------------------------------------------------------------------------------------

/** The id of the control for a field path such as `chassis.engine` or `armor.LA`. */
export const fieldId = (path: string) => `field-${path.replace(/\./g, "-")}`;
/** The id of a mount's first cell (or its place in the unplaced tray). */
export const mountDomId = (id: string) => `mount-${id}`;

export function Changed({ id }: { id: string }) {
  return (
    <span id={id} className="bt-changed">
      Changed since import
    </span>
  );
}

/** A label, a control, and what goes beside it: the changed marker and a hint. `children` gets the ids to describe itself by. */
function Field({
  id,
  label,
  changed,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  changed?: boolean;
  hint?: string;
  className?: string;
  children: (describedBy: string | undefined) => ReactNode;
}) {
  const parts = [changed ? `${id}-changed` : "", hint ? `${id}-hint` : ""].filter(Boolean);
  return (
    <div className={className ? `bt-field ${className}` : "bt-field"}>
      <label htmlFor={id}>{label}</label>
      {children(parts.length > 0 ? parts.join(" ") : undefined)}
      {changed && <Changed id={`${id}-changed`} />}
      {hint && (
        <span id={`${id}-hint`} className="bt-hint">
          {hint}
        </span>
      )}
    </div>
  );
}

/** A number typed into a text box. What is typed is shown as typed; only a valid number reaches the record. */
export function NumberField({
  id,
  label,
  value,
  onValid,
  allowEmpty = false,
  changed,
  after,
  onFocus,
  name,
  className,
  disabled,
  needs,
}: {
  id: string;
  label: string;
  /** The accessible name, when the visible label is a short form of it. */
  name?: string;
  className?: string;
  value: number | null;
  onValid: (value: number | null) => void;
  allowEmpty?: boolean;
  changed?: boolean;
  /** Shown beside the field, such as `of 18`. */
  after?: ReactNode;
  onFocus?: () => void;
  /** Read-only: a part fixed in an OmniMech base, seen from a configuration. */
  disabled?: boolean;
  /** Said when the field is empty and has to have a value (the year above Introductory): shown as its hint, and the field is marked invalid. */
  needs?: string;
}) {
  const [draft, setDraft] = useState<string>();
  const parse = (text: string): number | null | undefined => {
    const trimmed = text.trim();
    if (trimmed === "") return allowEmpty ? null : undefined;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : undefined;
  };
  const parsed = draft === undefined ? undefined : parse(draft);
  const invalid = draft !== undefined && parsed === undefined;
  // A draft that no longer matches the record (after Undo, say) gives way to the record's value.
  const showDraft = draft !== undefined && (invalid || parsed === value);
  const shown = showDraft ? draft : value === null ? "" : String(value);
  return (
    <Field id={id} label={label} className={className} changed={changed} hint={invalid ? "Enter a number." : value === null ? needs : undefined}>
      {(describedBy) => (
        <>
          <input
            id={id}
            aria-label={name}
            type="text"
            inputMode="decimal"
            value={shown}
            aria-invalid={invalid || (value === null && needs !== undefined) || undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            onFocus={onFocus}
            onChange={(event) => {
              const text = event.target.value;
              setDraft(text);
              const next = parse(text);
              if (next !== undefined) onValid(next);
            }}
            onBlur={() => {
              if (!invalid) setDraft(undefined);
            }}
          />
          {after}
        </>
      )}
    </Field>
  );
}

export function TextField({ id, label, value, onChange, changed, disabled }: { id: string; label: string; value: string; onChange: (v: string) => void; changed?: boolean; disabled?: boolean }) {
  return (
    <Field id={id} label={label} changed={changed}>
      {(describedBy) => (
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          aria-describedby={describedBy}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </Field>
  );
}

/** A select over a table's own keys; a value the table lacks stays a choice, labelled `(as imported)`. */
function AreaField({ id, label, value, onChange, changed }: { id: string; label: string; value: string; onChange: (v: string) => void; changed?: boolean }) {
  return (
    <Field id={id} label={label} changed={changed}>
      {(describedBy) => (
        <textarea
          id={id}
          value={value}
          aria-describedby={describedBy}
          onChange={(event) => {
            onChange(event.target.value);
          }}
        />
      )}
    </Field>
  );
}

export function SelectField({
  id,
  label,
  value,
  options,
  onChange,
  changed,
  disabled,
  caption,
}: {
  id: string;
  label: string;
  value: string;
  /** `full`, where given, is the whole text of a choice shown short: its title and accessible name. */
  options: [value: string, label: string, full?: string][];
  onChange: (value: string) => void;
  changed?: boolean;
  disabled?: boolean;
  /** The whole text of the era chosen, under an Era select that shows it short; the select's description. */
  caption?: string;
}) {
  const known = options.some(([key]) => key === value);
  // Wide enough for the longest choice, so the current value is never cut off.
  const longest = Math.max(...options.map(([, text]) => text.length), known ? 0 : `${value} (as imported)`.length);
  return (
    <Field id={id} label={label} changed={changed}>
      {(describedBy) => (
        <>
          <select
            id={id}
            value={value}
            disabled={disabled}
            title={options.find(([key]) => key === value)?.[2]}
            style={{ "--bt-select-min": `${longest + 4}ch` } as CSSProperties}
            aria-describedby={[describedBy, caption ? eraCaptionId(id) : undefined].filter(Boolean).join(" ") || undefined}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          >
            {options.map(([key, text, full]) => (
              <option key={key} value={key} title={full}>
                {text}
              </option>
            ))}
            {!known && <option value={value}>{`${value} (as imported)`}</option>}
          </select>
          <EraCaption id={id} text={caption} />
        </>
      )}
    </Field>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Edits that touch more than one part of the record
// ---------------------------------------------------------------------------------------------------------------

/** Turns one arm actuator on or off. Without the lower arm there is no hand; an arm with both is not stored at all. */
export function setArmPart(draft: MechRecord, arm: "LA" | "RA", part: "lowerArm" | "hand", on: boolean): void {
  const next = { ...ARM_FULL, ...draft.arms?.[arm], [part]: on };
  if (!next.lowerArm) next.hand = false;
  const arms = { ...draft.arms };
  if (next.lowerArm && next.hand) delete arms[arm];
  else arms[arm] = next;
  if (Object.keys(arms).length === 0) delete draft.arms;
  else draft.arms = arms;
}

const ARM_CHOICES = [
  { part: "lowerArm", label: "Lower arm actuator" },
  { part: "hand", label: "Hand actuator" },
] as const;
const NOTE_FIELDS = [
  { key: "overview", label: "Overview" },
  { key: "capabilities", label: "Capabilities" },
  { key: "deployment", label: "Deployment" },
  { key: "variants", label: "Variants" },
  { key: "notables", label: "Notables" },
] as const;

// ---------------------------------------------------------------------------------------------------------------
// The fields, as tables
// ---------------------------------------------------------------------------------------------------------------

/** `choices` replaces the part table's list of options. */
type ChassisField =
  | { kind: "select"; path: string; label: string; part: PartKind; read: (r: MechRecord) => string; write: (d: MechRecord, v: string, catalog: Catalog) => void; choices?: (r: MechRecord) => [string, string][] }
  | { kind: "number"; path: string; label: string; read: (r: MechRecord) => number; write: (d: MechRecord, v: number) => void };

/** The extra heat sink groups' controls: one pair for each stored group and one to add another, offered only where some pairing could be
 * allowed (heatSinkMixPossible; hide, do not mark). A group's choices are the kinds that may share the 'Mech with the main one (heatSinkMixAllowed)
 * and are not already used, plus what it already stores, so a stored group stays visible. */
function extraSinkFields(record: MechRecord): ChassisField[] {
  if (!heatSinkMixPossible(record)) return [];
  const { type, extra = [] } = record.chassis.heatSinks;
  const fields: ChassisField[] = [];
  for (let i = 0; i <= extra.length; i += 1) {
    const here = extra[i];
    const taken = extra.filter((_, j) => j !== i).map((g) => g.type);
    const choices = (r: MechRecord): [string, string][] => {
      const offered = partChoices("heatSink", r, here?.type ?? "").filter(([key]) => heatSinkMixAllowed(r, type, key) && !taken.includes(key));
      if (here && !offered.some(([key]) => key === here.type)) offered.push([here.type, here.type]);
      return [["", "None"], ...offered];
    };
    fields.push({
      kind: "select",
      path: `chassis.heatSinks-extra-${i}`,
      label: extra.length === 0 && i === 0 ? "Second heat sink type" : `Extra heat sink type ${i + 1}`,
      part: "heatSink",
      choices,
      read: (r) => r.chassis.heatSinks.extra?.[i]?.type ?? "",
      write: (d, v) => {
        const groups = d.chassis.heatSinks.extra ?? [];
        if (v === "") groups.splice(i, 1);
        else groups[i] = { type: v, count: groups[i]?.count ?? 0 };
        if (groups.length === 0) delete d.chassis.heatSinks.extra;
        else d.chassis.heatSinks.extra = groups;
      },
    });
    if (here) {
      fields.push({
        kind: "number",
        path: `chassis.heatSinks-extra-${i}-count`,
        label: `Extra heat sinks ${i + 1}`,
        read: (r) => r.chassis.heatSinks.extra?.[i]?.count ?? 0,
        write: (d, v) => {
          const group = d.chassis.heatSinks.extra?.[i];
          if (group) group.count = v;
        },
      });
    }
  }
  return fields;
}

const CHASSIS_FIELDS: ChassisField[] = [
  { kind: "select", path: "chassis.engine", label: "Engine type", part: "engine", read: (r) => r.chassis.engine.type, write: (d, v) => void (d.chassis.engine.type = v) },
  { kind: "number", path: "chassis.engine-rating", label: "Engine rating", read: (r) => r.chassis.engine.rating, write: (d, v) => void (d.chassis.engine.rating = v) },
  { kind: "select", path: "chassis.gyro", label: "Gyro", part: "gyro", read: (r) => r.chassis.gyro, write: (d, v) => void (d.chassis.gyro = v) },
  { kind: "select", path: "chassis.cockpit", label: "Cockpit", part: "cockpit", read: (r) => r.chassis.cockpit, write: (d, v) => void (d.chassis.cockpit = v) },
  { kind: "select", path: "chassis.structure", label: "Structure type", part: "structure", read: (r) => r.chassis.structure, write: (d, v) => { setPartType(d, "structure", v); } },
  { kind: "select", path: "chassis.armorType", label: "Armor type", part: "armor", read: (r) => r.chassis.armorType, write: (d, v) => { setPartType(d, "armor", v); } },
  { kind: "select", path: "chassis.myomer", label: "Myomer", part: "myomer", read: (r) => r.chassis.myomer, write: (d, v, catalog) => { setMyomer(d, v, catalog); } },
  { kind: "select", path: "chassis.heatSinks", label: "Heat sink type", part: "heatSink", read: (r) => r.chassis.heatSinks.type, write: (d, v) => void (d.chassis.heatSinks.type = v) },
  { kind: "number", path: "chassis.heatSinks-count", label: "Heat sinks", read: (r) => r.chassis.heatSinks.count, write: (d, v) => void (d.chassis.heatSinks.count = v) },
];

const eraChoices = (eras: EraRow[], room: EraRoom, record: Pick<MechRecord, "techBase" | "rulesLevel">): [string, string, string?][] => [["", "Any era"], ...eras.map((era): [string, string, string] => { const c = eraChoice(era, room, eraOutside(era, record.techBase, record.rulesLevel)); return [c.value, c.label, c.full]; })];

// ---------------------------------------------------------------------------------------------------------------
// What a finding or a changed marker can point at
// ---------------------------------------------------------------------------------------------------------------

const NO_LAYOUT: Layout = { supported: false, locations: [], slots: {}, unplaced: [], conflicts: [], overflow: [], partSlots: [] };
const safeLayout = (record: MechRecord, catalog: Catalog): Layout => {
  try {
    return buildLayout(record, catalog.factsOf);
  } catch {
    return NO_LAYOUT;
  }
};

/** The ids a finding may name a field by: the identity and chassis fields, and the armor fields drawn. */
function fieldTargets(armorLocations: string[]): Set<string> {
  const paths = ["quirks", "heavierStructure", "name", "unitType", "frankenmech", "rulesLevel", "tons", "year", "era", "techBase", "configuration", ...CHASSIS_FIELDS.filter((f) => f.kind === "select").map((f) => f.path), ...armorLocations.map((l) => `armor.${l}`)];
  return new Set(paths);
}

/** Where a finding points: the mount's cell if it names a mount, else the field, else nothing the page can focus. */
export function targetFor(where: Finding["where"], record: MechRecord, fields: Set<string>): string | undefined {
  if (!where) return undefined;
  if (where.mountId !== undefined && record.mounts.some((m) => m.id === where.mountId)) return mountDomId(where.mountId);
  if (where.field !== undefined && fields.has(where.field)) return fieldId(where.field);
  return undefined;
}

// ---------------------------------------------------------------------------------------------------------------
// The page: loading, then the editor
// ---------------------------------------------------------------------------------------------------------------

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; storage: FamilyStorage; catalog: Catalog; doc: Doc; unsaved?: boolean; startAt?: string };

/** What the editor holds: a plain 'Mech, or an OmniMech chassis whose selected configuration is shown as a record. */
type Doc = MechRecord | OmniChassis;
const isChassis = (doc: Doc): doc is OmniChassis => "base" in doc;

/** The editor for the 'Mech named in the address; whatever goes wrong while showing it is caught and offered a way out. */
export default function EditorPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <RecordBoundary key={id} id={id}>
      <EditorLoader />
    </RecordBoundary>
  );
}

function EditorLoader() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const location = useLocation();
  const draftState = (location.state as { draft?: unknown } | null)?.draft;
  const game = gameOfPath(location.pathname);
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  // Until the record is in hand the address says which game this is; then the record decides (the Editor itself).
  useGothicTheme(game === "gothic" && loaded.state !== "ready");

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openFamilyStorage(), loadCatalog()]);
        // An importer can open the editor with a 'Mech to review: nothing is saved until Save is pressed.
        if (id === "" && isMechRecord(draftState)) {
          if (live) setLoaded({ state: "ready", storage, catalog, doc: withLevel(draftState, catalog), unsaved: true });
          return;
        }
        const entry = await storage.get(id);
        if (!live) return;
        if (!entry) {
          // A Pleiades design opens as a preview in Classic when it is not saved on this device yet.
          const spec = homebrewSpecOf(id);
          const omni = pleiadesOmniOf(id, DEFAULT_EDITION, catalog);
          if (omni !== undefined) setLoaded({ state: "ready", storage, catalog, doc: omni.chassis, unsaved: true, startAt: omni.configurationId });
          else if (spec?.family === "mech") {
            const record = homebrewDesignOf(id, DEFAULT_EDITION, catalog) as MechRecord;
            setLoaded({ state: "ready", storage, catalog, doc: withLevel(record, catalog), unsaved: true });
          } else {
            const team = teamSampleSpecOf(id);
            if (team?.family === "mech") {
              const record = teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as MechRecord;
              setLoaded({ state: "ready", storage, catalog, doc: withLevel(record, catalog), unsaved: true });
            } else {
              const omniMech = await solaris7OmniMechOf(id, loadDigest);
              const armory = omniMech === undefined ? await solaris7MechOf(id, catalog, loadDigest) : undefined;
              if (!live) return;
              if (omniMech !== undefined) setLoaded({ state: "ready", storage, catalog, doc: omniMech.chassis, unsaved: true, startAt: omniMech.configurationId });
              else setLoaded(armory === undefined ? { state: "missing" } : { state: "ready", storage, catalog, doc: withLevel(armory, catalog), unsaved: true });
            }
          }
        } else if (entry.chassis) setLoaded({ state: "ready", storage, catalog, doc: entry.chassis });
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", storage, catalog, doc: withLevel(entry.record, catalog) });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id, draftState]);

  if (loaded.state === "ready") return <Editor key={loaded.doc.id} initial={loaded.doc} unsaved={loaded.unsaved} startAt={params.get("c") ?? loaded.startAt} catalog={loaded.catalog} storage={loaded.storage} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the 'Mech's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>'Mech editor</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {loaded.message ?? STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That 'Mech is not saved on this device." : `This saved 'Mech cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={`${baseOf(game)}/home`}>
          Back to {RULESETS[game].name}
        </Link>
      </p>
    </div>
  );
}

interface History {
  past: Doc[];
  present: Doc;
  future: Doc[];
  /** The field being typed into: edits to it in a row make one step. */
  group?: string;
}

const sameRecord = (a: Doc, b: Doc) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** What the weight summary says: the total, or what is known of it and how many items could not be weighed. */
export function weightSummary(weights: { lines: { tons: number | null }[]; total: number | null }, tons: number): string {
  const unknown = weights.lines.filter((l) => l.tons === null).length;
  if (weights.total !== null) return `${weights.total} of ${tons} tons`;
  if (unknown === 0) return "Weight unknown";
  const known = Math.round(weights.lines.reduce((sum, l) => sum + (l.tons ?? 0), 0) * 1000) / 1000;
  return `${known} of ${tons} tons, not counting ${unknown} ${unknown === 1 ? "item" : "items"} of unknown weight`;
}

/** A picture of the 'Mech: Mordel's, or the player's own; `onFail` is called when it cannot be loaded, so the page can take its place away. */
function Picture({ url, alt, onFail }: { url: string; alt: string; onFail?: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      className="bt-picture"
      src={url}
      alt={alt}
      width={160}
      loading="lazy"
      referrerPolicy="no-referrer"
      data-loaded={loaded}
      onLoad={() => {
        setLoaded(true);
      }}
      onError={onFail}
    />
  );
}

function Editor({ initial, unsaved, startAt, catalog, storage }: { initial: Doc; unsaved?: boolean; startAt?: string; catalog: Catalog; storage: FamilyStorage }) {
  const [history, setHistory] = useState<History>({ past: [], present: initial, future: [] });
  /** What is on disk; undefined for a 'Mech opened for review that has not been saved yet. */
  const [savedDoc, setSavedDoc] = useState<Doc | undefined>(unsaved ? undefined : initial);
  const navigate = useNavigate();
  /** An OmniMech chassis shows one of its configurations, or the base, as a record; this is which. */
  const [selected, setSelected] = useState<string>(() =>
    isChassis(initial) ? (startAt === BASE || initial.configurations.some((c) => c.id === startAt) ? (startAt ?? BASE) : (primaryOf(initial)?.id ?? BASE)) : "",
  );
  const [comparing, setComparing] = useState(false);
  const routed = useLocation().state as { saved?: boolean } | null;
  const [justSaved, setJustSaved] = useState(routed?.saved === true);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const [location, setLocation] = useState<LocationCode>();
  /** Changing the key starts the slots panel afresh, which ends move mode and closes whatever is open. */
  const [panelKey, setPanelKey] = useState(0);
  const refocus = useRef<string | undefined>(undefined);
  const [pictureFailed, setPictureFailed] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);
  const [copying, setCopying] = useState(false);
  const doc = history.present;
  const chassis = isChassis(doc) ? doc : undefined;
  // The record the page shows: the plain 'Mech, or the selected configuration (or the base) resolved from the chassis.
  const record = useMemo((): MechRecord => {
    if (!chassis) return doc as MechRecord;
    const primary = primaryOf(chassis);
    return resolveConfiguration(chassis, selected) ?? (primary && resolveConfiguration(chassis, primary.id)) ?? resolveBase(chassis);
  }, [doc, chassis, selected]);
  useGothicTheme(rulesetOf(record.editionId).game === "gothic");
  const activeId = chassis ? (record.omni?.configurationId ?? BASE) : "";
  const inBase = record.omni?.isBase === true;
  /** Seen from a configuration, the base's parts are shown but not edited. */
  const fixedHere = chassis !== undefined && !inBase;
  const dirty = savedDoc === undefined || !sameRecord(doc, savedDoc);

  /** Applies a change to what is shown: to the plain record, or written back into the base or the selected configuration. */
  const applyTo = (d: Doc, change: Change): Doc => {
    return applyEditToDoc(mechOmni, d, activeId, (r) => editRecord(r, change), catalog);
  };
  const push = (h: History, next: Doc, field?: string): History => {
    if (sameRecord(next, h.present)) return h; // nothing changed: no step, and no run of edits begins
    const joins = field !== undefined && h.group === field;
    return { past: joins ? h.past : [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: [], group: field };
  };
  const edit: OnEdit = (change, field) => {
    setJustSaved(false);
    setStatus("");
    setHistory((h) => push(h, applyTo(h.present, change), field));
  };
  /** Changes to the chassis itself: adding, renaming, reordering and deleting configurations. */
  const editChassis: OnChassis = (change, field) => {
    setJustSaved(false);
    setStatus("");
    setHistory((h) => (isChassis(h.present) ? push(h, change(h.present), field) : h));
  };
  const undo = () => {
    setJustSaved(false);
    setPanelKey((k) => k + 1);
    setHistory((h) => {
      const previous = h.past[h.past.length - 1];
      return previous ? { past: h.past.slice(0, -1), present: previous, future: [h.present, ...h.future] } : h;
    });
  };
  const redo = () => {
    setJustSaved(false);
    setPanelKey((k) => k + 1);
    setHistory((h) => {
      const next = h.future[0];
      return next ? { past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: next, future: h.future.slice(1) } : h;
    });
  };

  /** The naming rule's answer for the design about to be saved (rules/layout-match.ts), shown until the player picks. */
  const [advice, setAdvice] = useState<LayoutAdvice>();
  const save = async (asked?: { keep?: boolean; model?: string }) => {
    let toSave = doc;
    if (asked?.model !== undefined && !isChassis(toSave)) toSave = { ...toSave, name: { ...toSave.name, model: asked.model } };
    // A plain 'Mech is compared with the list once per press of Save; the player's choice in the panel saves it.
    if (asked === undefined && !isChassis(toSave)) {
      const found = layoutAdvice(toSave, await listedDesigns(toSave.name.chassis, storage, catalog));
      if (found.match !== undefined || found.rename !== undefined) {
        setAdvice(found);
        return;
      }
    }
    setAdvice(undefined);
    if (toSave !== doc) setHistory((h) => ({ past: [...h.past, h.present].slice(-HISTORY_LIMIT), present: toSave, future: [] }));
    try {
      if (isChassis(toSave)) await storage.saveOmni(toSave);
      else await storage.save(toSave);
    } catch {
      setJustSaved(false);
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    setProblem("");
    setStatus("");
    setSavedDoc(toSave);
    setJustSaved(true);
  };

  /** "Make Omni": the plain 'Mech becomes a chassis. What stays in every configuration (structure and armor slots, heat sinks, jump jets, MASC and
   * the like) goes to the base; the weapons, ammunition and other equipment are the Prime's pods. Saved at once, under the same id. */
  const makeOmni = async () => {
    if (isChassis(doc)) return;
    const allowed = mechOmni.allowed(doc);
    if (!allowed.ok) {
      setProblem(`${allowed.why}${allowed.cite ? ` (${allowed.cite.book} p. ${String(allowed.cite.page)})` : ""}.`);
      return;
    }
    const next = mechOmni.split(doc, mechOmni.defaultFixed(doc, catalog), () => crypto.randomUUID(), catalog);
    try {
      await storage.convertToOmni(next);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    setProblem("");
    setHistory({ past: [], present: next, future: [] });
    setSavedDoc(next);
    setSelected(next.primaryId);
    setStatus("Made an OmniMech: the parts that stay in every configuration are the base, and the weapons and other equipment are the Prime's pods.");
  };

  /** What another edition lacks of this unit (an OmniMech chassis as a whole), and the copy under it, saved and opened. */
  const copyLacks = useCallback((target: string) => (isChassis(doc) ? copyChassisToEdition(doc, target, catalog).lacks : copyToEdition(doc, target, catalog).lacks), [doc, catalog]);
  const copyTo = async (target: string) => {
    setCopying(false);
    let id: string;
    let lacks: Lack[];
    try {
      if (isChassis(doc)) {
        const { chassis: made, lacks: missing } = copyChassisToEdition(doc, target, catalog);
        id = made.id;
        lacks = missing;
        await storage.saveOmni(made);
      } else {
        const { record: made, lacks: missing } = copyToEdition(doc, target, catalog);
        id = made.id;
        lacks = missing;
        await storage.save(made);
      }
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    // The new editor opens with a note that it is a copy and what the other edition lacks, as an import opens with its notes.
    void navigate(`${gameBase(record)}/editor?id=${encodeURIComponent(id)}`, { state: copyState(record.editionId, target, lacks) });
  };

  const layout = useMemo(() => safeLayout(record, catalog), [record, catalog]);
  const findings = useMemo(() => [...runChecks(record, catalog), ...(chassis ? omniChassisFindings(chassis, catalog) : [])], [record, chassis, catalog]);
  const compliance = useMemo(() => standardCompliance(record, catalog, findings), [record, catalog, findings]);
  const armorErrors = useMemo(
    () => new Set(findings.flatMap((f) => (f.check === "armor" && f.level === "error" && f.where?.location ? [f.where.location] : []))),
    [findings],
  );
  const changed = useMemo(() => changedSinceImport(record), [record]);
  const weights = useMemo(() => buildWeights(record, catalog.factsOf), [record, catalog]);

  const armorLocations = layout.supported ? layout.locations : Object.keys(record.armor);
  const fields = fieldTargets(armorLocations);
  const quirkSubject = mechQuirkSubject(record, catalog);
  const targetOf = (where: Finding["where"]) => targetFor(where, record, fields);
  // Choosing a finding first ends move mode (the mounts' own elements are not on the page then), then moves focus.
  const focusTarget = (id: string) => {
    refocus.current = id;
    setPanelKey((k) => k + 1);
  };
  useEffect(() => {
    if (refocus.current === undefined) return;
    document.getElementById(refocus.current)?.focus();
    refocus.current = undefined;
  });

  const blocker = useBlocker(dirty);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
    };
  }, [dirty]);

  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const source = record.source;
  const figures = source
    ? [
        source.values.battleValue !== undefined && `BV2 ${source.values.battleValue}`,
        source.values.cost !== undefined && `cost ${source.values.cost} C-bills`,
        source.values.rulesLevel !== undefined && `rules level ${source.values.rulesLevel}`,
        source.values.era !== undefined && `era ${source.values.era}`,
      ].filter(Boolean)
    : [];
  const base = gameBase(record);
  const ruleset = rulesetOf(record.editionId);
  // The era drop-down: every era the tech base can use, one row to a name, by start year (hide, do not mark; the era the record already has stays), the first row "Choose an era" while the year is in two eras and none is picked.
  const eraNeeded = ruleset.dated && record.year !== null && eraNeedsPick(record);
  const room = useEraRoom();
  const eraNow = eraOfRecord(record);
  const eraOptions: [string, string, string?][] = [[ "", eraNeeded ? "Choose an era" : "Any era"], ...eraChoices(eraList(erasForTechBase([...ruleset.eras, ...(ruleset.subEras ?? [])], record.techBase, record.rulesLevel), eraNow), room, record).slice(1)];
  const gothic = ruleset.game === "gothic";
  const open = listsOpen(ruleset, record.rulesLevel); // Unlimited opens the whole catalog, Clan rows and every unit type included
  // Items whose weight we worked out because no book prints it (the Light Blazer), each named once for the weight list.
  const inferredWeights = gothic ? [...new Set(record.mounts.flatMap((m) => { const row = m.equipmentId ? catalog.rowFor(m.equipmentId, record.editionId) : undefined; const why = row && inferredWeight(row); return row && why ? [`${row.name}: ${why}`] : []; }))] : [];
  const mark = (path: string) => changed.has(path);
  const routedState = useLocation().state;
  const notes = importNotes(routedState);
  const notesTitle = notesTitleOf(routedState);
  // Once a 'Mech opened for review is saved, its address names it, so a reload finds it.
  const savedId = unsaved && savedDoc !== undefined && !isChassis(savedDoc) ? savedDoc.id : undefined;
  useEffect(() => {
    if (savedId !== undefined) void navigate(`${base}/editor?id=${encodeURIComponent(savedId)}`, { replace: true, state: { notes, notesTitle, saved: true } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedId]);
  const notesId = useId();
  const copyHintId = useId();
  // A copy opens at its heading, so a screen reader starts on the copy and not on the button that made it.
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cameFromCopy = (routedState as { copied?: unknown } | null)?.copied === true;
  useEffect(() => {
    if (cameFromCopy) headingRef.current?.focus();
  }, [cameFromCopy]);
  const showMordel = !pictureFailed && mordelPicture(record.imageUrl);
  const showPicture = record.picture !== undefined || showMordel;
  const choosePicture = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen) return;
    const result = await readPicture(chosen);
    input.value = "";
    if (!result.ok) {
      setProblem(result.message);
      return;
    }
    setProblem("");
    edit((d) => void (d.picture = { dataUrl: result.dataUrl }));
  };
  const chassisGroups = [...CHASSIS_FIELDS, ...extraSinkFields(record)].reduce<ChassisField[][]>((groups, field) => {
    if (field.kind === "number") groups[groups.length - 1]?.push(field);
    else groups.push([field]);
    return groups;
  }, []);

  return (
    <div
      className="sr-page bt-editor"
      onBlur={() => {
        // Leaving a field ends the run of edits that make one Undo step.
        setHistory((h) => (h.group === undefined ? h : { ...h, group: undefined }));
      }}
    >
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          {/* Leaving with unsaved changes asks first (the blocker below). */}
          <Link className="bt-back" to={`${base}/home`}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>
            {title || "Unnamed 'Mech"}
          </h1>
          <p className="bt-hint">Built under: {editionName(record.editionId)}</p>
          {!gothic && (
            <p>
              <OfficialBadge record={record} />
            </p>
          )}
          {printCorrectionsOf(record).map((line) => (
            <p key={line} className="bt-hint" data-testid="print-correction">
              {line}
            </p>
          ))}
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => void save()}>
            Save
          </button>
          <button type="button" className="bt-button bt-button--secondary" disabled={history.past.length === 0} onClick={undo}>
            Undo
          </button>
          <button type="button" className="bt-button bt-button--secondary" disabled={history.future.length === 0} onClick={redo}>
            Redo
          </button>
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              if (chassis) downloadOmni(chassis);
              else downloadMech(record);
              setStatus("Export started.");
            }}
          >
            {chassis ? "Export chassis" : "Export"}
          </button>
          {chassis && !inBase && (
            <button
              type="button"
              className="bt-button bt-button--secondary"
              onClick={() => {
                downloadMech(record);
                setStatus("Export started.");
              }}
            >
              Export this configuration
            </button>
          )}
          {/* The configuration on screen as a MegaMekLab file; an OmniMech configuration marks its pods. MegaMekLab builds no Gothic units. */}
          {!gothic && mtfBlocked(record) !== undefined && <p className="bt-hint">{mtfBlocked(record)}</p>}
          {!gothic && mtfBlocked(record) === undefined && (
            <button
              type="button"
              className="bt-button bt-button--secondary"
              onClick={() => {
                const file = toMtf(record, catalog);
                downloadText(file.fileName, file.text);
                setStatus("Download for MegaMekLab started.");
                setProblem(conversionAlert(file.warnings));
              }}
            >
              Download for MegaMekLab (.mtf)
            </button>
          )}
          {/* Copies what is saved, so it waits for Save: the copy opens in its own editor. Gothic has one edition, so it has nowhere to copy to. */}
          {!gothic && (
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={dirty}
              aria-describedby={dirty ? copyHintId : undefined}
              onClick={() => {
                setCopying(true);
              }}
            >
              Copy to another edition
            </button>
          )}
          {!gothic && dirty && (
            <span id={copyHintId} className="sr-visually-hidden">
              Save first: the copy is made from what is saved
            </span>
          )}
          {/* A navigation: leaving with unsaved changes asks first, and the sheet shows what is saved. */}
          <Link className="bt-button bt-button--secondary" to={`${base}/sheet?id=${encodeURIComponent(chassis ? chassis.id : record.id)}${chassis ? `&c=${encodeURIComponent(activeId)}` : ""}`}>
            Record sheet
          </Link>
          <button
            type="button"
            className="bt-weight__toggle"
            aria-expanded={weightOpen}
            aria-controls="bt-weight-lines"
            onClick={() => {
              setWeightOpen(!weightOpen);
            }}
          >
            {weightSummary(weights, record.tons)}
          </button>
        </div>
      </header>

      <div className="bt-editor__status">
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">
          {problem}
        </div>
      </div>
      {advice && !isChassis(doc) && (
        <LayoutAdvicePanel
          advice={advice}
          model={doc.name.model}
          onOpen={(id) => {
            setAdvice(undefined);
            void navigate(`${gameBase(record)}/editor?id=${encodeURIComponent(id)}`);
          }}
          onRename={(model) => void save({ model })}
          onKeep={() => void save({ keep: true })}
          onCancel={() => { setAdvice(undefined); }}
        />
      )}

      <div className="bt-editor__info">
        {source?.kind === "mordel" && <p className="bt-credit">Designed by {source.designer || "an unnamed designer"} on mordel.net</p>}
        {weightOpen && (
          <ul id="bt-weight-lines" className="bt-weight">
            {weights.lines.map((line, index) => (
              <li key={index}>{`${line.label}: ${line.tons === null ? "unknown" : `${line.tons} tons`}`}</li>
            ))}
          </ul>
        )}
        {gothic && weightOpen && inferredWeights.length > 0 && (
          <ul className="bt-weight bt-hint">
            {inferredWeights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {figures.length > 0 && source?.kind === "mordel" && <p className="bt-hint bt-figures">{`Mordel's figures: ${figures.join(", ")}`}</p>}
        {dirty && <p className="bt-hint">{savedDoc === undefined ? "This 'Mech is not saved yet. Review it, then press Save." : "You have changes that are not saved."}</p>}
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
          <ConfigurationBar chassis={chassis} label={mechOmni.label} selected={activeId} onSelect={setSelected} onChassis={editChassis} comparing={comparing} onCompare={setComparing} />
          {savedDoc !== undefined && isChassis(savedDoc) && <BaseBreaks family={mechOmni} before={savedDoc} after={chassis} catalog={catalog} />}
          {comparing && <CompareView family={mechOmni} chassis={chassis} columns={MECH_COMPARE} note={mechCompareNote(chassis.editionId)} catalog={catalog} />}
          <PodSpacePanel chassis={chassis} record={record} catalog={catalog} onEditBase={() => { setSelected(BASE); }} />
        </div>
      )}

      <div className="bt-editor__side">
        <FindingsPanel findings={findings} targetOf={targetOf} onChoose={focusTarget} />
        {/* What the changes since the last save would be as a refit of a built 'Mech (trading one power pack for another is no refit). An OmniMech chassis has no single version to compare, so it shows none. */}
        {savedDoc !== undefined && !isChassis(savedDoc) && !chassis && dirty && <RefitPanel before={installPack(savedDoc, installedPack(record)?.id ?? "")} after={record} catalog={catalog} />}
        {/* The Gothic books name no Official mark and no tournament check, so Gothic records show neither (hide, do not mark). */}
        {/* An edition whose book marks no levels has no Standard to verify against and no year to date the items by: the tournament check is of the current editions. */}
        {!gothic && asksLevels(ruleset) && namesEras(ruleset) && <CompliancePanel compliance={compliance} targetOf={targetOf} onChoose={focusTarget} />}
        <LamModesPanel record={record} catalog={catalog} />
        <CalculatorPanel record={record} catalog={catalog} onCombatValue={(value) => { edit((d) => { if (value === undefined) delete d.combatValue; else d.combatValue = value; }, "combat-value"); }} onPilotSpas={(next) => { edit((d) => { if (next.length === 0) delete d.pilotSpas; else d.pilotSpas = next; }, "pilotSpas"); }} onPilot={(next) => { edit((d) => { if (next === undefined) delete d.pilot; else d.pilot = next; }, "pilot"); }} />
      </div>

      <div className="bt-editor__body" {...(chassis ? { role: "tabpanel", id: OMNI_PANEL_ID, "aria-labelledby": omniTabId(activeId) } : {})}>
        <div className="bt-editor__fields" data-picture={showPicture}>
          <div className="bt-picturebox" role="group" aria-label="Picture">
            {record.picture ? (
              <Picture key={record.picture.dataUrl.length} url={record.picture.dataUrl} alt={`${title}, your picture`} />
            ) : (
              record.imageUrl &&
              showMordel && (
                <Picture
                  key={record.imageUrl}
                  url={record.imageUrl}
                  alt={`${title}, picture from mordel.net`}
                  onFail={() => {
                    setPictureFailed(true);
                  }}
                />
              )
            )}
            <div className="bt-field">
              <label htmlFor="field-picture">Upload a picture</label>
              <input
                id="field-picture"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => {
                  void choosePicture(event);
                }}
              />
            </div>
            {record.picture && (
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  edit((d) => void delete d.picture);
                }}
              >
                Remove picture
              </button>
            )}
          </div>
          <section className="bt-panel" aria-labelledby="bt-identity">
            <h2 id="bt-identity">Identity</h2>
            <div className="bt-grid">
              <TextField id="field-name" label="Name" value={record.name.chassis} changed={mark("name")} disabled={fixedHere} onChange={(v) => { edit((d) => void (d.name.chassis = v), "name"); }} />
              <TextField id="field-name-model" label={chassis ? "Configuration name" : "Model"} value={record.name.model} disabled={chassis !== undefined} onChange={(v) => { edit((d) => void (d.name.model = v), "name-model"); }} />
              {chassis ? (
                <div className="bt-field">
                  <span id="field-unitType-label" className="bt-label">
                    Type
                  </span>
                  <span id="field-unitType" tabIndex={-1} aria-labelledby="field-unitType-label">
                    OmniMech
                  </span>
                </div>
              ) : gothic && !open ? null : (
                <TypeSelect
                  record={record}
                  onChange={(type) => {
                    if (type === "omnimech") void makeOmni();
                    else edit((d) => void (d.unitType = type));
                  }}
                />
              )}
              {frankenMechOffered(record) && (
                <label className="bt-check bt-grid__wide" htmlFor="field-frankenmech">
                  <input
                    id="field-frankenmech"
                    type="checkbox"
                    checked={record.frankenmech !== undefined}
                    disabled={fixedHere}
                    onChange={(event) => {
                      edit((d) => { if (event.target.checked) d.frankenmech = {}; else delete d.frankenmech; });
                    }}
                  />
                  FrankenMech (built from donor parts)
                </label>
              )}
              <LevelSelect record={record} ruleset={ruleset} onChange={(level) => { edit((d) => void (d.rulesLevel = level)); }} />
              {namesEras(ruleset) && (
              <div className="bt-grid__wide bt-yearera">
              <NumberField
                id="field-year"
                label="Year"
                value={record.year}
                allowEmpty
                changed={mark("year")}
                needs={ruleset.dated && levelOfRecord(record, catalog) !== "introductory" ? `Needs a year at ${levelRow(levelOfRecord(record, catalog), ruleset).label} rules.` : undefined}
                onValid={(v) => { edit((d) => { setYear(d, v); }, "year"); }}
              />
              {chassis !== undefined && !inBase ? (
                <div className="bt-field">
                  <span id="field-era-label" className="bt-label">
                    Era
                  </span>
                  <span id="field-era" tabIndex={-1} aria-labelledby="field-era-label">
                    {(() => { const era = eraOfRecord(record); return era ? eraLabel(era) : "Any era"; })()}
                  </span>
                  <span className="bt-hint">A configuration's era follows its year. Set the year here, or the base's era in the base.</span>
                </div>
              ) : (
              <SelectField
                id="field-era"
                label="Era"
                value={ruleset.dated && record.year !== null && eraNeedsPick(record) ? "" : (eraOfRecord(record)?.id ?? "")}
                options={eraOptions}
                caption={ruleset.dated && record.year !== null && eraNeedsPick(record) ? undefined : eraCaptionText(eraNow)}
                changed={mark("era")}
                onChange={(v) => { edit((d) => { setEra(d, v); }, "era"); }}
              />
              )}
              </div>
              )}
              <SelectField
                id="field-configuration"
                label="Configuration"
                value={record.configuration}
                options={configurationChoices(record, record.configuration)}
                changed={mark("configuration")}
                disabled={fixedHere}
                onChange={(v) => { edit((d) => { setConfiguration(d, v); if (d.patchwork) syncArmorMounts(d); }); }}
              />
              {(!gothic || open) && (
              <SelectField
                id="field-techBase"
                label="Tech base"
                value={record.techBase}
                options={techBaseChoices(record.rulesLevel, record.techBase, record)}
                changed={mark("techBase")}
                disabled={fixedHere}
                onChange={(v) => { edit((d) => { d.techBase = v as MechRecord["techBase"]; if (erasOfYear(d.year, ruleset).length > 1) resolveEra(d); }); }}
              />
              )}
              {gothic && (
                <label className="bt-check bt-grid__wide" htmlFor="field-searchlight">
                  <input
                    id="field-searchlight"
                    type="checkbox"
                    checked={record.gothic?.searchlight === true}
                    disabled={fixedHere}
                    onChange={(event) => {
                      edit((d) => { if (event.target.checked) d.gothic = { ...d.gothic, searchlight: true }; else if (d.gothic) { delete d.gothic.searchlight; if (Object.keys(d.gothic).length === 0) delete d.gothic; } });
                    }}
                  />
                  Searchlight (no weight, no slot; rulebook p. 90)
                </label>
              )}
              <NumberField id="field-tons" label={record.frankenmech ? "Tons (center torso donor)" : "Tons"} value={record.tons} changed={mark("tons")} disabled={fixedHere} onValid={(v) => { edit((d) => void (d.tons = v ?? d.tons), "tons"); }} />
            </div>
            {record.frankenmech && (
              <fieldset className="bt-arm">
                <legend>Donor 'Mech tonnage for each location</legend>
                <div className="bt-grid">
                  {(Object.keys(structurePoints(record)) as LocationCode[])
                    .filter((loc) => loc !== "CT")
                    .map((loc) => (
                      <NumberField
                        key={loc}
                        id={`field-donor-${loc}`}
                        label={locationName(loc)}
                        name={`${locationName(loc)} donor tons`}
                        value={donorTons(record, loc)}
                        onValid={(v) => { edit((d) => { if (v !== null) d.frankenmech = { ...d.frankenmech, donors: { ...d.frankenmech?.donors, [loc]: v } }; }); }}
                      />
                    ))}
                </div>
              </fieldset>
            )}
          </section>

          <section className="bt-panel" aria-labelledby="bt-chassis">
            <h2 id="bt-chassis">Chassis</h2>
            {fixedHere && (
              <p className="bt-hint">
                The identity, the chassis parts and the armor are fixed in the base.{" "}
                <button type="button" className="bt-link" onClick={() => { setSelected(BASE); }}>
                  Edit base
                </button>
              </p>
            )}
            <div className="bt-grid">
              {chassisGroups.map((group) => (
                <div key={group[0]?.path} className={group.length > 1 ? "bt-pair" : undefined}>
                  {group.map((field) =>
                    field.kind === "select" ? (
                      <SelectField
                        key={field.path}
                        id={fieldId(field.path)}
                        label={field.label}
                        value={field.read(record)}
                        options={field.choices ? field.choices(record) : partChoices(field.part, record, field.read(record))}
                        changed={mark(field.path)}
                        disabled={fixedHere}
                        onChange={(v) => { edit((d) => { field.write(d, v, catalog); }); }}
                      />
                    ) : (
                      <NumberField
                        key={field.path}
                        id={fieldId(field.path)}
                        label={field.label}
                        value={field.read(record)}
                        disabled={fixedHere || (chassis !== undefined && field.path.startsWith("chassis.heatSinks-") && field.path.endsWith("count") && !inBase)}
                        onValid={(v) => { edit((d) => { field.write(d, v ?? 0); }, field.path); }}
                      />
                    ),
                  )}
                </div>
              ))}
            </div>
            {!inBase && record.levelThree?.armless !== true && (bodyOf(record.configuration) === "biped" || bodyOf(record.configuration) === "tripod") &&
              (["LA", "RA"] as const).map((arm) => {
                const has = { ...ARM_FULL, ...record.arms?.[arm] };
                const arms = locationName(arm);
                return (
                  <fieldset key={arm} className="bt-arm">
                    <legend>{`${arms} actuators`}</legend>
                    {ARM_CHOICES.map(({ part, label }) => (
                      <label key={part} className="bt-check">
                        <input
                          type="checkbox"
                          aria-label={`${arms} ${label.toLowerCase()}`}
                          checked={part === "hand" ? has.lowerArm && has.hand : has.lowerArm}
                          disabled={part === "hand" && !has.lowerArm}
                          onChange={(event) => {
                            edit((d) => { setArmPart(d, arm, part, event.target.checked); });
                          }}
                        />
                        {label}
                      </label>
                    ))}
                    {mark(`arms.${arm}`) && <Changed id={`arms-${arm}-changed`} />}
                  </fieldset>
                );
              })}
          </section>

          {!gothic && <OfficialPanel key={record.id} record={record} onEdit={edit} />}

          <QuirksPanel
            unit={quirkSubject.unit}
            editionId={record.editionId}
            quirks={record.quirks ?? []}
            weapons={quirkWeapons(quirkSubject, (code) => locationName(code as LocationCode), fixedHere ? new Set(record.omni?.baseMountIds) : undefined)}
            totals={quirkTotals(quirkSubject)}
            custom={record.customQuirks}
            rulesLevel={record.rulesLevel}
            name={record.name}
            onUnit={(next, define) => {
              edit((d) => {
                defineQuirk(d, define);
                if (next.length === 0) delete d.quirks;
                else d.quirks = next;
              }, "quirks");
            }}
            onWeapon={(mountId, next, define) => {
              edit((d) => {
                defineQuirk(d, define);
                const mount = d.mounts.find((m) => m.id === mountId);
                if (!mount) return;
                if (next.length === 0) delete mount.quirks;
                else mount.quirks = next;
              });
            }}
          />

          <section className="bt-panel">
            <details className="bt-notes">
              <summary>Readout: the unit&apos;s written description</summary>
              {NOTE_FIELDS.map(({ key, label }) => (
                <AreaField
                  key={key}
                  id={`field-notes-${key}`}
                  label={label}
                  value={record.notes[key] ?? ""}
                  changed={mark(`notes.${key}`)}
                  onChange={(v) => {
                    edit((d) => {
                      if (v === "") delete d.notes[key];
                      else d.notes[key] = v;
                    }, `notes-${key}`);
                  }}
                />
              ))}
            </details>
          </section>
        </div>

        <ArmorPanel
          record={record}
          catalog={catalog}
          layout={layout}
          armorTons={weights.lines.find((l) => l.label === "Armor")?.tons ?? null}
          changed={changed}
          selected={location}
          errorLocations={armorErrors}
          onSelect={setLocation}
          onEdit={edit}
          readOnly={fixedHere}
        />

        <TierPanel record={record} onEdit={edit} readOnly={fixedHere} />

        <AlternativeRulesPanel record={record} onEdit={edit} readOnly={fixedHere} />

        {!chassis && <PowerPackPanel record={record} catalog={catalog} onEdit={edit} />}

        {!chassis && <HeavierStructurePanel record={record} onEdit={edit} readOnly={fixedHere} />}

        <LevelThreePanel record={record} catalog={catalog} onEdit={edit} readOnly={fixedHere} />

        <SlotsPanel
          key={panelKey}
          record={record}
          layout={layout}
          catalog={catalog}
          changed={changed}
          selected={location}
          onSelect={setLocation}
          onEdit={edit}
          lockedIds={fixedHere ? new Set(record.omni?.baseMountIds) : undefined}
        />
      </div>

      {copying && (
        <CopyEdition
          name={chassis ? chassis.name.chassis || "this OmniMech" : title || "this 'Mech"}
          editionId={record.editionId}
          family={chassis ? "omnimech" : mechTypeOf(record).id}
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
