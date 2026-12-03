// The infantry editor under an edition whose book lists fixed platoon types (BattleTech Master Rules, Revised Edition, p. 61): the player picks one of the book's types, says whether it is trained
// against 'Mechs and gives its Gunnery. The construction controls (squads, secondary weapon, armor kit, sneak systems, specialties, field guns, the rules level, year and era) are not shown:
// the book has none of them. The page holds the record's history, as the construction editor does, and every figure is the entry's.
import { useMemo, useRef } from "react";
import { Link } from "react-router";
import { bvLabel } from "../../data/editions";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { checkInfantry } from "../../rules/infantry/checks";
import { infantryBv, infantryCost } from "../../rules/infantry/platoon";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import { GUNNERY, listedPages, platoonDamage, platoonEntryOf, platoonMoveText, platoonName, startingTroopers } from "../../rules/listed-units";
import { NumberField, SelectField, TextField } from "../aero/fields";
import CopyAction, { CopyNotes } from "../editor/CopyAction";
import { copyInfantryToEdition } from "../../rules/listed-copy";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import ListedEntryField from "../ListedEntryField";
import ListedFindings from "../ListedFindings";
import { CLASSIC_HOME, editorHref, sheetHref } from "./routes";
import { downloadInfantry } from "./storage";
import type { InfantryStorage } from "./storage";
import "../aero/aero.scss";
import "./infantry.scss";

const money = (n: number): string => n.toLocaleString("en-US");
const MOTIVE_TITLES: Record<string, string> = { foot: "Foot platoons", motorized: "Motorized platoons", jump: "Jump platoons" };

export default function ListedInfantryEditor({ initial, catalog, storage }: { initial: InfantryRecord; catalog: Catalog; storage: InfantryStorage }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory(initial, (r) => storage.save(r));
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  const pages = listedPages(ruleset);
  const entry = platoonEntryOf(record);
  const findings = useMemo(() => checkInfantry(record, catalog), [record, catalog]);
  const cost = useMemo(() => infantryCost(record, catalog), [record, catalog]);
  const bv = useMemo(() => infantryBv(record, catalog), [record, catalog]);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const bases = ruleset.techBases.filter((b) => b !== "mixed");
  if (!units || !pages) return null;
  const clanTroopers = units.platoons.entries[0]?.troopers.clan ?? 0;
  const antiMechTimes = ruleset.rules?.cost.units?.antiMechTimes ?? 0;
  const groups = ["foot", "motorized", "jump"].map((motive) => ({
    label: MOTIVE_TITLES[motive] ?? motive,
    options: units.platoons.entries.filter((e) => e.motive === motive).map((e) => ({ value: e.id, label: platoonName(e) })),
  }));
  const troopers = entry === undefined ? undefined : startingTroopers(entry, record.techBase);
  const label = bvLabel(record.editionId, "infantry");
  const page = (n: number) => `p. ${String(n)}`;

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={CLASSIC_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs and platoons
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed platoon"}</h1>
          <p className="bt-hint">{`Conventional infantry, as ${ruleset.rules?.name ?? "the edition"} lists it.`}</p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>Save</button>
          <Link className="bt-button bt-button--secondary" to={sheetHref(record.id)}>Record sheet</Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>Undo</button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>Redo</button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadInfantry(record); setStatus("Export started."); }}>Export</button>
          <CopyAction name={title || "this platoon"} record={record} family="infantry" dirty={dirty} make={(target) => copyInfantryToEdition(record, target)} save={(r) => storage.save(r)} hrefOf={editorHref} setStatus={setStatus} />
        </div>
      </header>
      <div className="bt-editor__status">
        <DraftOffer draft={draft} />
        <div role="status">{justSaved && !dirty ? "Saved." : status}</div>
        <div role="alert" className="bt-problem">{problem}</div>
      </div>
      {dirty && <p className="bt-hint">You have changes that are not saved.</p>}
      <CopyNotes headingRef={headingRef} />

      <div className="bt-editor__side">
        <ListedFindings id="inf-rules-heading" findings={findings} />
        <section className="bt-panel" aria-labelledby="inf-figures">
          <h2 id="inf-figures">Platoon figures</h2>
          {entry === undefined || units === undefined ? (
            <p>Choose a platoon type to see its figures.</p>
          ) : (
            <ul className="bt-list bt-readout">
              <li>{platoonName(entry)}</li>
              <li>{`${String(troopers)} troopers (${record.techBase === "clan" ? "Clan" : "Inner Sphere"} platoon, ${page(units.platoons.unitsPage)})`}</li>
              <li>{`Movement ${platoonMoveText(entry)} (${page(units.platoons.unitsPage)})`}</li>
              <li>{`Damage ${String(platoonDamage(units, entry, troopers ?? 0))} at full strength (${page(units.platoons.tablesPage)})`}</li>
              <li>{cost.unpriced.length > 0 ? "Cost: the book prints none." : `Cost ${money(cost.total)} C-bills (${page(pages.cost)})`}</li>
              <li>{bv.bv === undefined ? `${label}: the book prints none.` : `${label} ${String(bv.bv)} (${page(pages.bv)})`}</li>
              {(bv.notes ?? []).map((note) => (
                <li key={note} className="bt-readout__note">{note}</li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="bt-editor__body">
        <div className="bt-editor__fields bt-editor__fields--listed">
          <section className="bt-panel bt-editor__identity" aria-labelledby="inf-identity">
            <h2 id="inf-identity">Identity</h2>
            <div className="bt-grid">
              <TextField id="field-name" label="Name" value={record.name.chassis} onChange={(v) => { edit((d) => void (d.name.chassis = v), "name"); }} />
              <TextField id="field-name-model" label="Model" value={record.name.model} onChange={(v) => { edit((d) => void (d.name.model = v), "model"); }} />
              <SelectField id="field-techBase" label="Tech base" hint={`A Clan platoon is ${String(clanTroopers)} troopers.`} value={record.techBase} options={bases.map((b) => ({ value: b, label: b === "clan" ? "Clan" : "Inner Sphere" }))} onChange={(v) => { edit((d) => void (d.techBase = v === "clan" ? "clan" : "inner-sphere")); }} />
            </div>
          </section>
          <section className="bt-panel bt-editor__main" aria-labelledby="inf-platoon">
            <h2 id="inf-platoon">Platoon</h2>
            <div className="bt-grid">
              <ListedEntryField
                id="field-listed"
                label="Platoon type"
                hint={`The book offers fifteen: a motive and one weapon (${page(units.platoons.unitsPage)}).`}
                value={record.listed?.entry ?? ""}
                groups={groups}
                onChange={(value) => {
                  edit((d) => {
                    const chosen = units.platoons.entries.find((e) => e.id === value);
                    d.listed = { entry: value };
                    if (chosen) d.motive = chosen.motive;
                  });
                }}
              />
              <label className="bt-check bt-grid__wide" htmlFor="field-antiMech">
                <input id="field-antiMech" type="checkbox" checked={record.antiMech} onChange={(e) => { edit((d) => void (d.antiMech = e.target.checked)); }} />
                {`Trained against 'Mechs: ${String(antiMechTimes)} times the price (${page(pages.cost)})`}
              </label>
              <NumberField id="field-gunnery" label="Gunnery skill" value={record.skills.gunnery} min={GUNNERY.min} max={GUNNERY.max} onValid={(v) => { edit((d) => void (d.skills.gunnery = Math.floor(v ?? d.skills.gunnery)), "gunnery"); }} />
            </div>
          </section>
          <section className="bt-panel bt-editor__notes" aria-labelledby="inf-notes">
            <h2 id="inf-notes">Notes</h2>
            <div className="bt-field">
              <label htmlFor="field-notes">Notes for the record sheet</label>
              <textarea id="field-notes" rows={3} value={record.notes ?? ""} onChange={(e) => { edit((d) => void (d.notes = e.target.value), "notes"); }} />
            </div>
          </section>
        </div>
      </div>
      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}
