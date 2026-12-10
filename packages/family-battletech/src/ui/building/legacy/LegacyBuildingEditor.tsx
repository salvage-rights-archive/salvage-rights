// The editor for a building or gun emplacement under one of the older editions (CityTech with the Second Edition, the Manual, the Compendium): the same record, shelf and page
// shell as the current buildings, with only the fields and checks the record's book prints. The page above it (BuildingEditorPage) loads the record and hands it here.
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { LEGACY_BUILDING_BOOKS, LEGACY_BUILDING_EDITIONS } from "../../../data/building-legacy";
import type { LegacyBuildingEditionId } from "../../../data/building-legacy";
import type { Catalog } from "../../../rules/catalog";
import type { BuildingRecord } from "../../../rules/building/building";
import type { BuildingFinding } from "../../../rules/building/checks";
import { bookOfRecord, checkLegacyBuilding, designOf, legacyCost, legacyTally, setDesign, setLegacyEdition, turretArmorPoints } from "../../../rules/building/legacy";
import type { LegacyArc } from "../../../rules/building/legacy";
import { Disclosure, Rows, cbills } from "../../editor/CalculatorPanel";
import LeaveConfirm from "../../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../../editor/useRecordHistory";
import { NumberField, SelectField, TextField } from "../../aero/fields";
import "../../aero/aero.scss";
import { BUILDING_HOME, buildingSheetHref } from "../routes";
import { downloadBuilding } from "../storage";
import type { BuildingStorage } from "../storage";
import { addLegacyMount, isEmplacement, legacyOffered, removeLegacyMount, setLegacyArc, setLegacyBasement, setLegacyCf, setLegacyHexes, setLegacyLevels, setLegacyTurret, setLegacyType } from "./edit";
import type { BuildingOnEdit } from "./edit";

const number = (x: number) => (x + 0).toLocaleString("en-US", { maximumFractionDigits: 3 });
const page = (c: { book: string; page: number | string }) => `${c.book} ${typeof c.page === "number" ? `p. ${String(c.page)}` : c.page}`;

export default function LegacyBuildingEditor({ initial, catalog, storage }: { initial: BuildingRecord; catalog: Catalog; storage: BuildingStorage }) {
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory(initial, (r) => storage.save(r));
  const headingRef = useRef<HTMLHeadingElement>(null);
  const findings = useMemo(() => checkLegacyBuilding(record, catalog), [record, catalog]);
  const book = bookOfRecord(record);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const emplacement = isEmplacement(record);
  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={BUILDING_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || (emplacement ? "Unnamed gun emplacement" : "Unnamed building")}</h1>
          <p className="bt-hint">{book === undefined ? "An older edition." : `${emplacement ? "Gun emplacement" : "Building"} under ${book.label}.`}</p>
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
        </div>
      </header>
      <div className="bt-editor__status">
        <DraftOffer draft={draft} />
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">{problem}</div>
      </div>
      <div className="bt-editor__info">{dirty && <p className="bt-hint">You have changes that are not saved.</p>}</div>
      <div className="bt-editor__side">
        <Findings findings={findings} />
        <Calc record={record} catalog={catalog} />
      </div>
      <div className="bt-editor__body">
        <div className="bt-editor__fields" data-picture="false">
          <IdentityPanel record={record} onEdit={edit} />
          <StructurePanel record={record} onEdit={edit} />
        </div>
        <EquipmentPanel record={record} catalog={catalog} onEdit={edit} />
      </div>
      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}

function IdentityPanel({ record, onEdit }: { record: BuildingRecord; onEdit: BuildingOnEdit }) {
  const book = bookOfRecord(record);
  const c = book?.construction;
  return (
    <section className="bt-panel" aria-labelledby="bld-identity">
      <h2 id="bld-identity">Identity</h2>
      <TextField id="bld-chassis" label="Name" value={record.name.chassis} onChange={(v) => { onEdit((d) => { d.name.chassis = v; }, "name"); }} />
      <TextField id="bld-model" label="Model" value={record.name.model} onChange={(v) => { onEdit((d) => { d.name.model = v; }, "model"); }} />
      <SelectField
        id="bld-edition"
        label="Edition"
        value={record.editionId}
        options={LEGACY_BUILDING_EDITIONS.map((id) => ({ value: id, label: LEGACY_BUILDING_BOOKS[id].label }))}
        onChange={(v) => { onEdit((d) => { setLegacyEdition(d, v as LegacyBuildingEditionId); }); }}
        hint={book === undefined ? undefined : `This book prints ${book.prints}. It does not print ${book.doesNotPrint}.`}
      />
      <SelectField
        id="bld-kind"
        label="Kind"
        value={isEmplacement(record) ? "gun-emplacement" : "standard"}
        options={[{ value: "standard", label: "Building" }, { value: "gun-emplacement", label: "Gun emplacement" }]}
        onChange={(v) => { onEdit((d) => { if (d.structure) d.structure.classification = v === "gun-emplacement" ? "gun-emplacement" : "standard"; }); }}
        hint={book === undefined ? undefined : `A gun emplacement is a building that houses weapons (${page(book.emplacementCite)}).`}
      />
      {c !== undefined && c.techBases.length > 1 && (
        <SelectField
          id="bld-tech"
          label="Technology base"
          value={record.techBase === "clan" ? "clan" : "inner-sphere"}
          options={[{ value: "inner-sphere", label: "Inner Sphere" }, { value: "clan", label: "Clan" }]}
          onChange={(v) => { onEdit((d) => { d.techBase = v === "clan" ? "clan" : "inner-sphere"; }); }}
          hint="Chooses which weapons and equipment chart the building is built from (the Compendium p. 125)."
        />
      )}
    </section>
  );
}

function StructurePanel({ record, onEdit }: { record: BuildingRecord; onEdit: BuildingOnEdit }) {
  const s = record.structure;
  const book = bookOfRecord(record);
  if (s === undefined || book === undefined) return null;
  const c = book.construction;
  const design = designOf(record);
  const turret = record.mounts.some((m) => m.turret === true && m.equipmentId !== null && !/^ammo-/.test(m.equipmentId));
  return (
    <section className="bt-panel" aria-labelledby="bld-structure">
      <h2 id="bld-structure">Structure</h2>
      {c === undefined ? (
        <>
          <SelectField
            id="bld-type"
            label="Type"
            value={s.type ?? "light"}
            options={book.types.map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.start)})` }))}
            onChange={(v) => { onEdit((d) => { setLegacyType(d, v as "light" | "medium" | "heavy" | "hardened"); }); }}
            hint={`Each type has the CF the table gives it (${page(book.typesCite)}).`}
          />
          <p>{`Construction Factor ${String(s.cf)}`}</p>
          <NumberField id="bld-levels" label="Levels" value={s.levels} min={1} hint="Each level is about six meters of height; the book prints no most." onValid={(v) => { if (v !== null) onEdit((d) => { setLegacyLevels(d, v); }, "levels"); }} />
          <SelectField
            id="bld-source"
            label="Energy source"
            value={design.engine ?? ""}
            options={[{ value: "", label: "Not chosen" }, { value: "fusion", label: "Fusion reactor" }, { value: "ice", label: "Gas engine with power amplifiers" }]}
            onChange={(v) => { onEdit((d) => { const next = { ...designOf(d) }; if (v === "") delete next.engine; else next.engine = v as "fusion" | "ice"; setDesign(d, next); }); }}
            hint={`An energy weapon needs a source (${page(book.emplacementCite)}); the book gives no figures for either.`}
          />
        </>
      ) : (
        <>
          <NumberField id="bld-cf" label="Construction Factor" value={s.cf} min={c.cf[0]} max={c.cf[1]} hint={`${String(c.cf[0])} to ${String(c.cf[1])}; the CF decides the type (${page(c.pages.classify)}).`} onValid={(v) => { if (v !== null) onEdit((d) => { setLegacyCf(d, v); }, "cf"); }} />
          <p>{`Type: ${book.types.find((t) => t.id === s.type)?.label ?? "unknown"}`}</p>
          <NumberField id="bld-levels" label="Levels" value={s.levels} min={c.levels[0]} max={c.levels[1]} hint={`${String(c.levels[0])} to ${String(c.levels[1])} (${page(c.pages.levels)}).`} onValid={(v) => { if (v !== null) onEdit((d) => { setLegacyLevels(d, v); }, "levels"); }} />
          <NumberField id="bld-basement" label="Basement levels" value={design.basement ?? 0} min={0} max={Math.min(c.basement, s.levels - 1)} hint={`Up to ${String(c.basement)} of the levels may be basement (${page(c.pages.levels)}).`} onValid={(v) => { if (v !== null) onEdit((d) => { setLegacyBasement(d, v); }, "basement"); }} />
          <NumberField id="bld-hexes" label="Hexes" value={s.hexes.length} min={c.hexes[0]} max={c.hexes[1]} hint={`${String(c.hexes[0])} to ${String(c.hexes[1])} (${page(c.pages.hexes)}).`} onValid={(v) => { if (v !== null) onEdit((d) => { setLegacyHexes(d, v); }, "hexes"); }} />
          <SelectField
            id="bld-engine"
            label="Power plant"
            value={design.engine ?? "fusion"}
            options={[{ value: "fusion", label: "Fusion" }, { value: "ice", label: "Internal combustion" }]}
            onChange={(v) => { onEdit((d) => { setDesign(d, { ...designOf(d), engine: v === "ice" ? "ice" : "fusion" }); }); }}
            hint={`Needed with a turret or an energy weapon (${page(c.pages.power)}).`}
          />
          <NumberField id="bld-sinks" label="Heat sinks" value={design.sinks ?? 0} min={0} hint={`As many as the energy weapons' heat points (${page(c.pages.heat)}); a fusion plant brings ten.`} onValid={(v) => { if (v !== null) onEdit((d) => { setDesign(d, { ...designOf(d), sinks: v }); }, "sinks"); }} />
          {turret && (
            <NumberField
              id="bld-turret-armor"
              label="Turret armor, tons"
              value={design.turretArmorTons ?? 0}
              min={0}
              hint={`In half-ton lots, ${String(c.turretArmorPerTon)} points a ton (${page(c.pages.armor)}). ${String(turretArmorPoints(record))} points now.`}
              onValid={(v) => { if (v !== null) onEdit((d) => { setDesign(d, { ...designOf(d), turretArmorTons: v }); }, "turret-armor"); }}
            />
          )}
          {c.ferro !== undefined && (
            <label className="bt-check">
              <input type="checkbox" checked={design.ferro === true} onChange={(event) => { onEdit((d) => { const next = { ...designOf(d) }; if (event.target.checked) next.ferro = true; else delete next.ferro; setDesign(d, next); }); }} />
              {" Ferro-fibrous armor on the turret (the Compendium p. 119)"}
            </label>
          )}
        </>
      )}
    </section>
  );
}

function EquipmentPanel({ record, catalog, onEdit }: { record: BuildingRecord; catalog: Catalog; onEdit: BuildingOnEdit }) {
  const book = bookOfRecord(record);
  const [pick, setPick] = useState("");
  const offered = useMemo(() => legacyOffered(record, catalog), [record, catalog]);
  const design = designOf(record);
  return (
    <section className="bt-panel" aria-labelledby="bld-equipment">
      <h2 id="bld-equipment">Weapons and ammunition</h2>
      <div className="bt-field">
        <label htmlFor="bld-add">Add an item</label>
        <select id="bld-add" value={pick} onChange={(event) => { setPick(event.target.value); }}>
          <option value="">Choose an item</option>
          {offered.map((row) => (
            <option key={row.id} value={row.id}>{`${row.name}${typeof row.tons === "number" ? ` (${String(row.tons)} t)` : ""}`}</option>
          ))}
        </select>
        <button
          type="button"
          className="bt-button"
          disabled={pick === ""}
          onClick={() => {
            const row = offered.find((r) => r.id === pick);
            if (row) onEdit((d) => { addLegacyMount(d, row); });
          }}
        >
          Add
        </button>
      </div>
      {record.mounts.length === 0 ? <p className="bt-hint">Nothing mounted yet.</p> : (
        <table className="bt-table">
          <caption className="sr-only">Weapons and ammunition</caption>
          <thead>
            <tr><th scope="col">Item</th><th scope="col">Turret</th>{book?.arcs === true && <th scope="col">Fixed arc</th>}<th scope="col"><span className="sr-only">Remove</span></th></tr>
          </thead>
          <tbody>
            {record.mounts.map((m) => {
              const row = m.equipmentId === null ? undefined : (catalog.rowFor(m.equipmentId, record.editionId) ?? catalog.byId(m.equipmentId));
              const weapon = row?.kind === "weapon";
              return (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>
                    {weapon ? <input type="checkbox" aria-label={`${m.name} in the turret`} checked={m.turret === true} onChange={(event) => { onEdit((d) => { setLegacyTurret(d, m.id, event.target.checked); }); }} /> : ""}
                  </td>
                  {book?.arcs === true && (
                    <td>
                      {weapon && m.turret !== true ? (
                        <select aria-label={`${m.name} arc`} value={design.arcs?.[m.id] ?? ""} onChange={(event) => { onEdit((d) => { setLegacyArc(d, m.id, event.target.value as LegacyArc | ""); }); }}>
                          <option value="">Not chosen</option>
                          <option value="north">North</option>
                          <option value="east">East</option>
                          <option value="west">West</option>
                        </select>
                      ) : ""}
                    </td>
                  )}
                  <td>
                    <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${m.name}`} onClick={() => { onEdit((d) => { removeLegacyMount(d, m.id); }); }}>
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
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
  const tally = useMemo(() => legacyTally(record, catalog), [record, catalog]);
  const cost = useMemo(() => legacyCost(record, catalog), [record, catalog]);
  const book = bookOfRecord(record);
  if (tally === undefined || cost === undefined) {
    return (
      <section className="bt-panel bt-calc" aria-labelledby="bld-calc">
        <h2 id="bld-calc">Weight and cost</h2>
        <p>{`${book?.label ?? "This book"} prints no construction weights and no cost for a building, so none is worked out. The building keeps its type, CF and weapons.`}</p>
      </section>
    );
  }
  return (
    <section className="bt-panel bt-calc" aria-labelledby="bld-calc">
      <h2 id="bld-calc">Weight and cost</h2>
      <p>
        <strong>{`${number(tally.total)} of ${number(tally.capacity)} tons`}</strong>
        {` used; ${number(tally.left)} left.`}
      </p>
      {tally.capacityOurReading === undefined ? null : <p className="bt-hint">{tally.capacityOurReading}</p>}
      <Disclosure label="Where the weight goes">
        <Rows rows={tally.lines.map((l): [string, string] => [l.label, `${number(l.tons)} t`])} />
        {tally.lines.filter((l) => l.ourReading !== undefined).map((l) => <p key={l.label} className="bt-hint">{l.ourReading}</p>)}
        {tally.needsPlant && <p className="bt-hint">{`Power plant: rating ${String(tally.plant?.rating ?? 0)} for ${number(tally.energyTons)} tons of energy weapons. Heat points to cover: ${String(tally.heat)}.`}</p>}
      </Disclosure>
      <p>
        <strong>{cbills(cost.total)}</strong>
        {cost.unpriced.length > 0 ? " (without the items listed below)" : ""}
      </p>
      <Disclosure label="How the cost is worked out">
        <Rows rows={cost.lines.map((l): [string, string] => [l.label, l.cost === 0 ? l.how : cbills(l.cost)])} />
        <p className="bt-hint">{`${page(cost.lines[0]?.cite ?? { book: "", page: "" })}. Final multiplier ${number(cost.multiplier)}.`}</p>
        {cost.notes.map((n) => <p key={n} className="bt-hint">{n}</p>)}
        {cost.unpriced.length > 0 && <p className="bt-hint">{`No price in the book, counted as free: ${cost.unpriced.map((u) => u.name).join(", ")}.`}</p>}
      </Disclosure>
      <p className="bt-hint">No Battle Value: these books print none.</p>
    </section>
  );
}
