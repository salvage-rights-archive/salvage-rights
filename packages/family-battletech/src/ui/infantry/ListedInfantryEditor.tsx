// The infantry editor under an edition whose book lists fixed platoon types (BattleTech Master Rules, Revised Edition, p. 61): the player picks one of the book's types, says whether it is trained
// against 'Mechs and gives its Gunnery. The construction controls (squads, secondary weapon, armor kit, sneak systems, specialties, field guns, the rules level, year and era) are not shown:
// the book has none of them. The page holds the record's history, as the construction editor does, and every figure is the entry's.
import { useMemo, useRef } from "react";
import { Link } from "react-router";
import { bvLabel } from "../../data/editions";
import { BV1_LEVEL_THREE } from "../../data/bv1";
import { FIELD_GUN_ID } from "../../data/infantry-tables";
import { listedLevel, listedUnits, rulesetOf } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { costRulesOf } from "../../rules/cost";
import { checkInfantry } from "../../rules/infantry/checks";
import { infantryBv, infantryCost } from "../../rules/infantry/platoon";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import { costCiteText, GUNNERY, listedInfantryBv1, listedPages, optionsOffered, platoonDamage, platoonEntriesOffered, platoonEntryOf, platoonMoveText, platoonName, startingTroopers } from "../../rules/listed-units";
import { NumberField, SelectField, TextField } from "../aero/fields";
import CopyAction, { CopyNotes } from "../editor/CopyAction";
import LevelSelect from "../editor/LevelSelect";
import ListedOptions from "../ListedOptions";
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
const COUNT_WORDS: Record<number, string> = { 15: "fifteen", 19: "nineteen" };
const MOTIVE_TITLES: Record<string, string> = { foot: "Foot platoons", motorized: "Motorized platoons", jump: "Jump platoons" };

const page = (n: number) => `p. ${String(n)}`;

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
  const listedBv = useMemo(() => (listedUnits(rulesetOf(record.editionId)) === undefined ? undefined : listedInfantryBv1(record, listedUnits(rulesetOf(record.editionId))!)), [record]);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const bases = ruleset.techBases.filter((b) => b !== "mixed");
  if (!units || !pages) return null;
  const clanTroopers = units.platoons.entries[0]?.troopers.clan ?? 0;
  // The price of the anti-'Mech training: the edition's own price table, or that of the book whose tables it borrows (the Third Edition's are the 1998 Master Rules').
  const antiMechTimes = costRulesOf(record.editionId)?.cost.units?.antiMechTimes ?? 0;
  // Hide, do not mark: the types the unit's level offers (Maximum Tech's from Level Three); a type the record already holds is kept as saved.
  const groups = ["foot", "motorized", "jump"].map((motive) => ({
    label: MOTIVE_TITLES[motive] ?? motive,
    options: platoonEntriesOffered(units, ruleset, record.rulesLevel).filter((e) => e.motive === motive).map((e) => ({ value: e.id, label: platoonName(e) })),
  }));
  const three = units.levelThree;
  const held = record.listed?.options ?? [];
  // The special equipment of this platoon at this level: what its type and weapon may have, and what it already has.
  const offeredOptions = entry === undefined || three === undefined || entry.engineers === true ? [] : optionsOffered(units, ruleset, record.rulesLevel, entry.motive, entry.weapon);
  const shownOptions = three === undefined || entry?.engineers === true ? [] : three.options.filter((o) => offeredOptions.some((x) => x.id === o.id) || held.includes(o.id));
  const narcOn = held.includes("narc");
  const gunOn = held.includes("field-gun");
  const gunRows = gunOn ? catalog.offered(record.editionId, { techBase: record.techBase, year: record.year, level: record.rulesLevel }).filter((r) => FIELD_GUN_ID.test(r.id)) : [];
  const gunCurrent = record.fieldGun.weapon === null || gunRows.some((r) => r.id === record.fieldGun.weapon) ? undefined : catalog.byId(record.fieldGun.weapon);
  // A page printed in another book than the edition's own (CityTech's platoon pages) names that book; the edition's own is cited by page alone.
  const cited = (n: number): string => (units.citeBook === undefined ? page(n) : `${units.citeBook}, ${page(n)}`);
  const here = (id: string): string => {
    const by = listedLevel("part", id, ruleset);
    // A platoon of the edition's own book is cited by page alone, as the other figures are; a Level Three platoon names its book.
    return by === undefined ? cited(units.platoons.unitsPage) : by.book === ruleset.rules?.book ? page(by.page) : `${by.book}, ${page(by.page)}`;
  };
  const troopers = entry === undefined ? undefined : startingTroopers(entry, record.techBase);
  // Where the book prints no Battle Value of any kind the line is left out, and no words stand in for one (Rules of Warfare, design s.5).
  const label = bvLabel(record.editionId, "infantry");
  const bvLevelThree = listedBv?.cites.some((c) => c.book === three?.book) === true;
  const bvCite = bvLevelThree ? `${three?.book ?? ""}, ${page(BV1_LEVEL_THREE.units.page)}` : page(pages.bv);
  const costCite = cost.cite === undefined ? page(pages.cost) : costCiteText(cost.cite, cost.optionCite, ruleset.rules?.book);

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
              <li>{`${String(troopers)} troopers (${record.techBase === "clan" ? "Clan" : "Inner Sphere"} platoon, ${here(`platoon:${entry.id}`)})`}</li>
              <li>{`Movement ${platoonMoveText(entry)} (${here(`platoon:${entry.id}`)})`}</li>
              <li>{`Damage ${String(platoonDamage(units, entry, troopers ?? 0))} at full strength (${cited(units.platoons.damagePage ?? units.platoons.tablesPage)})`}</li>
              {entry.weapon === "lrm" && three !== undefined && (
                <li>{`Range modifiers by hex, 0 to ${String(three.lrmRange.length - 1)}: ${three.lrmRange.map((n) => (n > 0 ? `+${String(n)}` : String(n))).join(", ")} (${here(`platoon:${entry.id}`)})`}</li>
              )}
              {/* The book's own balance figure, where it prints no price: the platoon is compared by its cost/tonnage. */}
              <li>{entry.costTonnage !== undefined ? `Cost/tonnage ${String(entry.costTonnage)}: the book's balance figure (${cited(units.platoons.unitsPage)})` : cost.unpriced.length > 0 ? "Cost: the book prints none." : `Cost ${money(cost.total)} C-bills (${costCite})`}</li>
              {label !== undefined && <li>{bv.bv === undefined ? `${label}: the book prints none.` : `${label} ${String(bv.bv)} (${bvCite})`}</li>}
              {bv.bv !== undefined && listedBv?.additions !== undefined && <li className="bt-readout__note">{`Includes ${listedBv.additions.map((a) => `${a.label} +${String(a.points)}`).join(", ")}`}</li>}
              {bv.bv !== undefined && listedBv?.perSquad !== undefined && (
                <li>{`A squad: ${String(listedBv.perSquad.bv)} (the platoon's figure over its ${String(listedBv.perSquad.squads)} squads, up; ${three?.book ?? ""}, ${page(BV1_LEVEL_THREE.units.page)})`}</li>
              )}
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
              <LevelSelect record={record} ruleset={ruleset} onChange={(rulesLevel) => { edit((d) => void (d.rulesLevel = rulesLevel), "rulesLevel"); }} />
              <SelectField id="field-techBase" label="Tech base" hint={`A Clan platoon is ${String(clanTroopers)} troopers.`} value={record.techBase} options={bases.map((b) => ({ value: b, label: b === "clan" ? "Clan" : "Inner Sphere" }))} onChange={(v) => { edit((d) => void (d.techBase = v === "clan" ? "clan" : "inner-sphere")); }} />
            </div>
          </section>
          <section className="bt-panel bt-editor__main" aria-labelledby="inf-platoon">
            <h2 id="inf-platoon">Platoon</h2>
            <div className="bt-grid">
              <ListedEntryField
                id="field-listed"
                label="Platoon type"
                hint={`The book offers ${COUNT_WORDS[platoonEntriesOffered(units, ruleset, record.rulesLevel).length] ?? String(platoonEntriesOffered(units, ruleset, record.rulesLevel).length)}: a motive and one weapon (${cited(units.platoons.unitsPage)}).`}
                value={record.listed?.entry ?? ""}
                groups={groups}
                onChange={(value) => {
                  edit((d) => {
                    const chosen = units.platoons.entries.find((e) => e.id === value);
                    d.listed = { entry: value };
                    if (chosen) d.motive = chosen.motive;
                    // The equipment of the old type does not follow the player to the new one.
                    d.fieldGun = { weapon: null, count: 0 };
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
          {three !== undefined && (
            <ListedOptions
              options={shownOptions}
              chosen={held}
              book={three.book}
              onToggle={(id, on) => {
                edit((d) => {
                  if (d.listed === undefined) return;
                  const options = (d.listed.options ?? []).filter((o) => o !== id);
                  if (on) options.push(id);
                  const next: NonNullable<InfantryRecord["listed"]> = { entry: d.listed.entry };
                  if (options.length > 0) next.options = options;
                  if (d.listed.narc !== undefined && options.includes("narc")) next.narc = d.listed.narc;
                  d.listed = next;
                  if (id === "field-gun" && !on) d.fieldGun = { weapon: null, count: 0 };
                });
              }}
            >
              {narcOn && entry !== undefined && three !== undefined && (
                <NumberField id="field-narc" label="Narc launchers" value={record.listed?.narc ?? 1} min={1} max={three.narcMost[entry.motive]} hint={`One a squad, up to ${String(three.narcMost[entry.motive])} (${here("unit-option:narc")}).`} onValid={(v) => { edit((d) => { if (d.listed) d.listed = { ...d.listed, narc: Math.floor(v ?? 1) }; }, "narc"); }} />
              )}
              {gunOn && (
                <>
                  <SelectField
                    id="field-fieldGun"
                    label="Field gun"
                    hint="An autocannon or a Gauss rifle, one type to a platoon; each needs a trooper for every ton it weighs."
                    value={record.fieldGun.weapon ?? ""}
                    options={[{ value: "", label: "No field gun" }, ...[...gunRows, ...(gunCurrent === undefined ? [] : [gunCurrent])].map((r) => ({ value: r.id, label: `${r.name}${r.techBase === "clan" ? " (Clan)" : ""}` }))]}
                    onChange={(v) => { edit((d) => { d.fieldGun.weapon = v === "" ? null : v; if (v === "") d.fieldGun.count = 0; else if (d.fieldGun.count === 0) d.fieldGun.count = 1; }); }}
                  />
                  <NumberField id="field-fieldGun-count" label="Field guns" value={record.fieldGun.count} min={0} onValid={(v) => { edit((d) => void (d.fieldGun.count = Math.floor(v ?? 0)), "fieldGunCount"); }} />
                </>
              )}
            </ListedOptions>
          )}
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
