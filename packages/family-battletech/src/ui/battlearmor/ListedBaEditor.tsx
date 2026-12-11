// The battle armor editor under an edition whose book lists fixed suits (BattleTech Master Rules, Revised Edition, pp. 63-71): the player picks one of the book's suits and its weapon set, and says
// how many troopers are present, their Gunnery and a note. No construction panel is shown: the book has none for battle armor. Every figure is the suit's own, with the page it is on.
import { useMemo, useRef } from "react";
import { Link } from "react-router";
import { BV1_LEVEL_THREE } from "../../data/bv1";
import { bvLabel } from "../../data/editions";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { battleValue, unitCost } from "../../rules/battlearmor/bv";
import { checkBa } from "../../rules/battlearmor/checks";
import type { BaRecord } from "../../rules/battlearmor/record";
import type { Catalog } from "../../rules/catalog";
import { costCiteText, GUNNERY, listedPages, listedSuitBv1, optionsOffered, suitBases, suitEntryOf, suitMoveText, suitWeaponLines } from "../../rules/listed-units";
import { NumberField, SelectField, TextField } from "../aero/fields";
import CopyAction, { CopyNotes } from "../editor/CopyAction";
import LevelSelect from "../editor/LevelSelect";
import ListedOptions from "../ListedOptions";
import { copyBattleArmorToEdition } from "../../rules/listed-copy";
import LeaveConfirm from "../editor/LeaveConfirm";
import { DraftOffer, useRecordHistory } from "../editor/useRecordHistory";
import ListedEntryField from "../ListedEntryField";
import ListedFindings from "../ListedFindings";
import { BA_HOME, editorHref, sheetHref } from "./routes";
import { downloadBa } from "./storage";
import type { BaStorage } from "./storage";
import "../aero/aero.scss";
import "./ba.scss";

const money = (n: number): string => n.toLocaleString("en-US");

const page = (n: number) => `p. ${String(n)}`;

export default function ListedBaEditor({ initial, catalog, storage }: { initial: BaRecord; catalog: Catalog; storage: BaStorage }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { record, dirty, canUndo, canRedo, edit, undo, redo, save, endGroup, justSaved, status, setStatus, problem, blocker, draft } = useRecordHistory(initial, (r) => storage.save(r));
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  const pages = listedPages(ruleset);
  const found = suitEntryOf(record);
  const suit = found?.suit;
  const option = found?.option ?? (suit !== undefined && suit.options.length === 1 ? suit.options[0] : undefined);
  const findings = useMemo(() => checkBa(record, catalog), [record, catalog]);
  const cost = useMemo(() => unitCost(record, catalog), [record, catalog]);
  const bv = useMemo(() => battleValue(record, catalog), [record, catalog]);
  const listedBv = useMemo(() => (listedUnits(rulesetOf(record.editionId)) === undefined ? undefined : listedSuitBv1(record, listedUnits(rulesetOf(record.editionId))!)), [record]);
  const title = `${record.name.chassis} ${record.name.model}`.trim();
  const bases = ruleset.techBases.filter((b) => b !== "mixed");
  // The family is offered only where the book lists suits (The BattleTech Manual lists none), so this screen never opens without them.
  if (!units || !pages || units.suits === undefined) return null;
  // A suit the book gives to both bases (The BattleTech Compendium's point, p. 46) counts for each.
  const sizeOf = (base: "inner-sphere" | "clan") => units.suits!.entries.find((s) => suitBases(s).includes(base))?.troopers ?? 0;
  const clanSize = sizeOf("clan");
  const squadSize = sizeOf("inner-sphere");
  // Hide, do not mark: the suits of the unit's tech base are offered (a Clan unit is offered only Clan suits), and a suit the record already holds stays.
  const suitsOf = (base: "inner-sphere" | "clan") => units.suits!.entries.filter((s) => suitBases(s).includes(base) || s.id === record.listed?.entry);
  const groups = [{ label: record.techBase === "clan" ? "Clan suits" : "Inner Sphere suits", options: suitsOf(record.techBase).map((s) => ({ value: s.id, label: s.name })) }];
  // Where the book prints no Battle Value of any kind the line is left out, and no words stand in for one (Rules of Warfare, design s.5).
  const label = bvLabel(record.editionId, "battlearmor");
  const bvCite = listedBv?.cites.some((c) => c.book === units.levelThree?.book) === true ? `${units.levelThree?.book ?? ""}, ${page(BV1_LEVEL_THREE.units.page)}` : page(pages.bv);
  const costCite = cost.cite === undefined ? page(pages.cost) : costCiteText(cost.cite, cost.optionCite, ruleset.rules?.book);
  // The special equipment of Level Three a suit may have (submersible, Maximum Tech p. 42) from the level that lists it; what the record already holds stays.
  const three = units.levelThree;
  const held = record.listed?.options ?? [];
  const shownOptions = three === undefined ? [] : three.options.filter((o) => optionsOffered(units, ruleset, record.rulesLevel, "suit").some((x) => x.id === o.id) || held.includes(o.id));
  const lines = suit === undefined ? [] : suitWeaponLines(suit, option, catalog, record.editionId, record.troopers, record.techBase);

  return (
    <div className="sr-page bt-editor" onBlur={endGroup}>
      <header className="bt-editor__header">
        <div className="bt-editor__title">
          <Link className="bt-back" to={BA_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <h1 ref={headingRef} tabIndex={-1}>{title || "Unnamed battle armor"}</h1>
          <p className="bt-hint">{`Battle armor, as ${ruleset.rules?.name ?? "the edition"} lists it.`}</p>
        </div>
        <div className="bt-actions">
          <button type="button" className="bt-button" disabled={!dirty} onClick={() => { void save(); }}>Save</button>
          <Link className="bt-button bt-button--secondary" to={sheetHref(record.id)}>Record sheet</Link>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canUndo} onClick={undo}>Undo</button>
          <button type="button" className="bt-button bt-button--secondary" disabled={!canRedo} onClick={redo}>Redo</button>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => { downloadBa(record); setStatus("Export started."); }}>Export</button>
          <CopyAction name={title || "this battle armor"} record={record} family="battlearmor" dirty={dirty} make={(target) => copyBattleArmorToEdition(record, target, catalog)} save={(r) => storage.save(r)} hrefOf={editorHref} setStatus={setStatus} />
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
        <ListedFindings id="ba-findings" findings={findings} />
        <section className="bt-panel" aria-labelledby="ba-figures">
          <h2 id="ba-figures">Suit figures</h2>
          {suit === undefined ? (
            <p>Choose a suit to see its figures.</p>
          ) : (
            <>
              <ul className="bt-list bt-readout">
                <li>{`${suit.name}: ${String(record.troopers)} of ${String(suit.troopers)} troopers`}</li>
                <li>{`Movement ${suitMoveText(suit, record.editionId)}${suit.quad === true ? ", four-legged" : ""}`}</li>
                <li>{`Armor ${String(suit.armor)} points, plus 1 for the trooper (${page(units.suits!.tablesPage)})`}</li>
                {lines.map((line) => (
                  <li key={`${line.name}-${String(line.count)}`}>{`${line.count > 1 ? `${String(line.count)} x ` : ""}${line.name}: damage ${line.damage}${line.range === "" ? "" : `, range ${line.range}`}${line.page === undefined ? "" : ` (${page(line.page)})`}`}</li>
                ))}
                <li>{cost.unpriced.length > 0 ? "Cost: the book prints none." : `Cost ${money(cost.total)} C-bills (${costCite})`}</li>
                {label !== undefined && <li>{bv.unvalued.length > 0 ? `${label}: the book prints none.` : `${label} ${String(bv.total)} (${bvCite})`}</li>}
                {suit.notes.map((note) => (
                  <li key={note.text} className="bt-readout__note">{`${note.text} (${page(note.page)})`}</li>
                ))}
                {(bv.notes ?? []).map((note) => (
                  <li key={note} className="bt-readout__note">{note}</li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>

      <div className="bt-editor__body">
        <div className="bt-editor__fields bt-editor__fields--listed">
          <section className="bt-panel bt-editor__identity" aria-labelledby="ba-identity">
            <h2 id="ba-identity">Identity</h2>
            <div className="bt-grid">
              <TextField id="field-name" label="Name" value={record.name.chassis} onChange={(v) => { edit((d) => void (d.name.chassis = v), "name"); }} />
              <TextField id="field-name-model" label="Model" value={record.name.model} onChange={(v) => { edit((d) => void (d.name.model = v), "model"); }} />
              <LevelSelect record={record} ruleset={ruleset} onChange={(rulesLevel) => { edit((d) => void (d.rulesLevel = rulesLevel), "rulesLevel"); }} />
              <SelectField id="field-techBase" label="Tech base" hint={`A Clan unit is a Point of ${String(clanSize)}, an Inner Sphere unit a squad of ${String(squadSize)}.`} value={record.techBase} options={bases.map((b) => ({ value: b, label: b === "clan" ? "Clan" : "Inner Sphere" }))} onChange={(v) => { edit((d) => void (d.techBase = v === "clan" ? "clan" : "inner-sphere")); }} />
            </div>
          </section>
          <section className="bt-panel bt-editor__main" aria-labelledby="ba-suit">
            <h2 id="ba-suit">Suit</h2>
            <div className="bt-grid">
              <ListedEntryField
                id="field-listed"
                label="Suit"
                hint={`The book lists the named suits and builds no others (${page(units.suits!.tablesPage)}).`}
                value={record.listed?.entry ?? ""}
                groups={groups}
                onChange={(value) => {
                  edit((d) => {
                    const chosen = units.suits!.entries.find((s) => s.id === value);
                    d.listed = { entry: value, ...(chosen?.options.length === 1 ? { option: chosen.options[0]?.id } : {}), ...(d.listed?.options === undefined ? {} : { options: d.listed.options }) };
                    // The unit starts the suit at its full Point or squad, whether that is more or fewer than before.
                    if (chosen) d.troopers = chosen.troopers;
                  });
                }}
              />
              {suit !== undefined && suit.options.length > 1 && (
                <SelectField
                  id="field-option"
                  label="Weapon set"
                  value={record.listed?.option ?? ""}
                  options={[...(record.listed?.option === undefined ? [{ value: "", label: "Choose one" }] : []), ...suit.options.map((o) => ({ value: o.id, label: o.name }))]}
                  onChange={(v) => { edit((d) => { if (d.listed) d.listed = { entry: d.listed.entry, ...(v === "" ? {} : { option: v }), ...(d.listed.options === undefined ? {} : { options: d.listed.options }) }; }); }}
                />
              )}
              {/* The scaling is the Battle Value's (p. 156 in the book that prints one); a book with no Battle Value cites none. */}
              <NumberField id="field-troopers" label="Troopers" value={record.troopers} min={1} hint={suit === undefined ? undefined : label === undefined ? `Up to ${String(suit.troopers)}.` : `Up to ${String(suit.troopers)}; the figures scale to the troopers present (${page(pages.bvScale)}).`} onValid={(v) => { edit((d) => void (d.troopers = Math.floor(v ?? d.troopers)), "troopers"); }} />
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
                  const next: NonNullable<BaRecord["listed"]> = { entry: d.listed.entry, ...(d.listed.option === undefined ? {} : { option: d.listed.option }) };
                  if (options.length > 0) next.options = options;
                  d.listed = next;
                });
              }}
            />
          )}
          <section className="bt-panel bt-editor__notes" aria-labelledby="ba-notes">
            <h2 id="ba-notes">Notes</h2>
            <div className="bt-field">
              <label htmlFor="field-notes">Notes for the record sheet</label>
              <textarea id="field-notes" rows={3} value={record.notes.unit ?? ""} onChange={(e) => { edit((d) => void (d.notes.unit = e.target.value), "notes"); }} />
            </div>
          </section>
        </div>
      </div>
      {blocker.state === "blocked" && <LeaveConfirm proceed={blocker.proceed} reset={blocker.reset} />}
    </div>
  );
}
