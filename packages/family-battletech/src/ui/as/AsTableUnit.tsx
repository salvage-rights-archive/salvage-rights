// One unit's card at the table: bubbles, what the hits have done to its numbers, the crippled numbers, and the orders for this turn.
import { useState } from "react";
import { AS_CRIT_EFFECTS, AS_CRIT_TABLES, AS_CRIT_TABLE_OF } from "../../data/alpha-strike";
import type { CritKind } from "../../data/alpha-strike";
import { applyCrit, atmosphereProblem, canFly, isAirborne, land, takeOff, waterOnlyNote, crippled, currentDamage, currentOv, currentSpecials, currentMove, currentTmm, currentTurret, escape, hullDownCost, hullDownDamage, hullDownTarget, leaveHullDown, recordMove, sprintMove, tracksHeat } from "../../rules/as-play";
import type { MotiveResult, MoveMode } from "../../rules/as-play";
import { skillAdjustedPv } from "../../rules/as-force";
import type { AsMember } from "../../rules/as-force";
import { applyMotive, attackModifier, cancelModeChange, cardInPlay, crippleChecks, critRow, hitNow, motiveRow, setPlay, setShaken, setUnit, stageHit, startModeChange, unstageHit } from "../../rules/as-table";
import type { TableMode, TableState } from "../../rules/as-table";
import { formatDamage, formatMove, formatSpecials, unitTitle } from "../../rules/as-unit";
import type { AsUnit } from "../../rules/as-unit";
import { AS_SPA_INFO } from "../../data/as-spa-info";
import { findSpa } from "../../rules/as-force";
import type { AsSpaPick } from "../../rules/as-force";
import { SPECIALIST_CONDITIONS } from "../../rules/as-environment";
import { feedSpecial } from "../../rules/as-play";
import { quirkToHitWords } from "../../rules/as-quirks";
import { quirkRoll } from "../../rules/as-table";
import { spaIds } from "../../rules/as-spa";
import { physicalNow, weaponNow } from "../../rules/as-spa-table";
import { AS_PHYSICAL_TYPES } from "../../data/alpha-strike";
import { QuirkList } from "./AsQuirks";
import AsSpaActions from "./AsSpaActions";
import { extraRows, rollFor, TableExtras } from "./AsTableExtras";
import { Bubbles, Stepper } from "./AsTableParts";

/** The damage a hull down unit fires with, as words for the hint. */
const hullDownWords = (d: ReturnType<typeof hullDownDamage>): string => (d ? `damage ${formatDamage(d.s)}/${formatDamage(d.m)}/${formatDamage(d.l)}` : "nothing: a vehicle with no turret cannot attack while hull down");

const MOVES: [MoveMode, string][] = [
  ["standstill", "Stood still"],
  ["ground", "Moved"],
  ["jump", "Jumped"],
  ["sprint", "Sprinted (no attack)"],
];
const MOTIVE: [MotiveResult, string][] = [
  ["minus", "-2 Move and -1 TMM"],
  ["half", "Half Move and TMM"],
  ["immobile", "Immobilized"],
];
const rollDie = () => 1 + Math.floor(Math.random() * 6);
const roll2d6 = () => rollDie() + rollDie();

/** The kinds of critical hit a unit's table can give, from the one data table, as the boxes of its card. */
function critKinds(type: string): CritKind[] {
  const which = AS_CRIT_TABLE_OF[type];
  if (which === undefined) return [];
  const all = which === "weapon-only" ? (["weapon"] as CritKind[]) : AS_CRIT_TABLES[which];
  return [...new Set(all)].filter((k) => k !== "none");
}

interface Props {
  index: number;
  unit: AsUnit;
  member: AsMember;
  table: TableState;
  change: (next: TableState) => void;
  /** The modes a transformable (CONV) unit may change between, its own card first; empty for any other unit. */
  modes?: TableMode[];
}

/** The choice or the points an ability was taken with, in words. */
function choiceWords(pick: AsSpaPick): string {
  if (pick.id === "range-master") return ` (${pick.choice === "L" ? "Long" : pick.choice === "E" ? "Extreme" : "Medium"})`;
  if (pick.id === "environmental-specialist") return ` (${SPECIALIST_CONDITIONS.find((c) => c.id === (pick.choice ?? "light"))?.label ?? ""})`;
  return "";
}

/** The unit's pilot abilities with what each does in our own words; the numbers the table applies are listed first (ASCE pp. 92-101). */
function PilotAbilityNotes({ member }: { member: AsMember }) {
  const picks = member.spas ?? [];
  if (picks.length === 0) return null;
  return (
    <div className="as-table__spas">
      <h3>Pilot abilities</h3>
      <ul>
        {picks.map((pick) => {
          const spa = findSpa(pick.id);
          const info = AS_SPA_INFO[pick.id];
          if (!spa || !info) return <li key={pick.id}>{pick.id}</li>;
          const choice = choiceWords(pick);
          return (
            <li key={pick.id}>
              <strong>{`${spa.name}${choice}, p. ${String(spa.page)}`}</strong>
              {info.applied.length > 0 && <span>{` Applied here: ${info.applied.join("; ")}.`}</span>}
              <details>
                <summary>What it does</summary>
                <p>{info.summary}</p>
              </details>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AsTableUnit({ index, unit, member, table, change, modes = [] }: Props) {
  const entry = table.units[index];
  const [draft, setDraft] = useState(0);
  const [critCheck, setCritCheck] = useState(false);
  const [jams, setJams] = useState<"" | "attack" | "move">("");
  const [stops, setStops] = useState(false);
  const [byHand, setByHand] = useState(false);
  const [rolled, setRolled] = useState("");
  const [motive, setMotive] = useState<MotiveResult>("minus");
  const [pick, setPick] = useState("");
  if (!entry) return null;
  const { play } = entry;
  const card = cardInPlay(table, index, unit.card);
  const modeNow = entry.mode?.name ?? unit.mode ?? "";
  const others = modes.filter((m) => m.name !== modeNow);
  const chosen = others.find((m) => m.name === pick) ?? others[0];
  const name = (entry.mode ? `${`${unit.name.chassis} ${unit.name.model}`.trim()} (${entry.mode.name})` : unitTitle(unit)) || "Unnamed unit";
  const spas = spaIds(member.spas);
  const quirks = play.quirks ?? [];
  const quirkWords = quirkToHitWords(quirks);
  const fires = weaponNow(play, card, spas);
  const physical = member.spas?.length || quirks.length > 0 ? physicalNow(play, card, spas) : [];
  const feeds = quirks.includes("ammo-feed") && play.feedJam === undefined && feedSpecial(card) !== null;
  const dmg = currentDamage(play, card);
  const tmm = currentTmm(play, card, "asce", false, spas);
  const checks = crippleChecks(play, card);
  const grounded = atmosphereProblem(play, card);
  const isCrippled = crippled(play, card, "asce");
  const out = play.destroyed || play.escaped;
  const staged = play.staged.map((h) => h.damage);
  const stagedTotal = staged.reduce((a, b) => a + b, 0);
  const vehicle = card.type === "CV" || card.type === "SV";
  const status = play.destroyed ? "Destroyed" : play.escaped ? "Left the table" : play.shutdown ? "Shut down" : isCrippled ? "Crippled" : "";
  const heat = tracksHeat(card);
  const id = (what: string) => `${what}-${String(index)}`;
  const crit = (kind: CritKind) => { change(setPlay(table, index, applyCrit(play, card, kind).state)); };
  const count = (kind: CritKind): number | null =>
    kind === "weapon" ? play.crits.weapon : kind === "fire-control" ? play.crits.fireControl : kind === "crew-hit" ? (play.crits.crew ?? 0) : kind === "thruster" ? (play.crits.thruster ?? 0) : kind === "engine" ? play.crits.engine : kind === "mp" ? play.moveHits.filter((h) => h === "mp").length : null;
  const motiveHits = play.moveHits.filter((h) => h !== "mp").map((h) => (h === "motive-2" ? "-2" : h === "motive-half" ? "half" : "immobile"));
  const stageDraft = () => {
    change(stageHit(table, index, { damage: draft, ...(critCheck ? { critCheck: true } : {}), ...(jams === "" ? {} : { jams }), ...(stops ? { stops: true } : {}), ...(byHand ? { physical: true } : {}) }));
    setDraft(0);
    setCritCheck(false);
    setJams("");
    setStops(false);
    setByHand(false);
  };

  const rows: [string, string][] = [
    ...(heat ? [["Heat", play.heat >= 4 ? "S (shut down)" : `${String(play.heat)} of 4, S at 4`] as [string, string]] : []),
    ["Move", formatMove(currentMove(play, card, "asce", spas)) || "-"],
    ["TMM", tmm === null ? "-" : String(tmm)],
    ["Damage S/M/L", `${formatDamage(dmg.s)}/${formatDamage(dmg.m)}/${formatDamage(dmg.l)}`],
    ...(play.crits.weapon > 0 && card.specials.length > 0 ? [["Abilities after Weapon Hits (p. 50)", formatSpecials(currentSpecials(play, card))] as [string, string]] : []),
    ...(play.shutdown || out ? [] : [["To-hit added, weapon attacks (pp. 50, 52)", `+${String(attackModifier(play, card, spas))}`] as [string, string]]),
    ...(fires === null ? [] : [[`Damage S/M/L with ${fires.notes.join(", ")}`, fires.damage] as [string, string]]),
    ...(physical.length === 0 || out ? [] : [["Physical damage now (p. 46)", physical.map((p) => `${AS_PHYSICAL_TYPES[p.type].label} ${String(p.damage)}`).join(", ")] as [string, string]]),
    ...(quirkWords.attacks === "" ? [] : [["Quirks on its rolls", quirkWords.attacks] as [string, string]]),
    ...(quirkWords.target === "" ? [] : [["Quirks on attacks against it", quirkWords.target] as [string, string]]),
    ...(play.feedJam === undefined ? [] : [["Ammunition feed", `jammed: half of its ${play.feedJam} is off its damage`] as [string, string]]),
    ...(play.coolantLeak !== true ? [] : [["Cooling", "leaks: 1 more heat in each turn it moves and fires"] as [string, string]]),
    ...(play.cowed === undefined ? [] : [["Nerve", play.cowed === "intimidated" ? "intimidated: +1 to attack the unit that did it, until the End Phase" : "enraged: it must close on the Antagonizer and attack only it, until the End Phase"] as [string, string]]),
    ...(play.moved ? [["Target TMM this turn", String(play.moved.tmm)] as [string, string]] : []),
    ...(motiveHits.length > 0 ? [["Motive damage", motiveHits.join(", ")] as [string, string]] : []),
    ...(play.stunned ? [["Crew", "stunned until the End Phase"] as [string, string]] : []),
    ...(grounded === null ? [] : [["Atmosphere", grounded] as [string, string]]),
    ...extraRows(play, card, entry),
    ...(waterOnlyNote(card) === null ? [] : [["Water", waterOnlyNote(card) ?? ""] as [string, string]]),
    ...(modes.length > 0 ? [["Mode", entry.changing ? `${modeNow || "own card"}, changing to ${entry.changing.name || "its own card"} this turn` : modeNow || "own card"] as [string, string]] : []),
  ];

  return (
    <li className={`as-table__unit${out ? " as-table__unit--down" : ""}`}>
      <h2>{`${name}${member.pilot ? `, ${member.pilot}` : ""}`}</h2>
      <p>{`Skill ${String(member.skill)}, PV ${String(skillAdjustedPv(card.pv, member.skill))}${status ? `. ${status}` : ""}`}</p>
      {!out && (
        <>
          <Bubbles name="Armor" unit="armor" count={play.armor} full={card.armor} before={0} waiting={stagedTotal} marking={draft} onMark={setDraft} />
          <Bubbles name="Structure" unit="structure" count={play.structure} full={card.structure} before={play.armor} waiting={stagedTotal} marking={draft} onMark={setDraft} />
        </>
      )}
      {out && <p>{`Armor ${String(play.armor)} of ${String(card.armor)}, structure ${String(play.structure)} of ${String(card.structure)}.`}</p>}
      <dl className="as-card__grid">
        {rows.map(([k, v]) => (
          <div key={k} className="as-card__cell">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <PilotAbilityNotes member={member} />
      {!out && <AsSpaActions id={id("as-spa")} name={name} play={play} card={card} skill={member.skill} spas={spas} turn={table.turn} roll2d6={roll2d6} change={(next, text, cite) => { change({ ...setPlay(table, index, next), last: [{ index, event: { id: "spa", text, cite } }] }); }} />}
      <QuirkList quirks={unit.quirks ?? []} counting={table.quirks === true} />
      {!out && (feeds || quirks.includes("weak-legs")) && (
        <p className="bt-row__actions">
          {feeds && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(quirkRoll(table, index, card, "ammo-feed", roll2d6())); }}>
              Weapon attack: roll the ammunition feed
            </button>
          )}
          {quirks.includes("weak-legs") && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(quirkRoll(table, index, card, "weak-legs", roll2d6())); }}>
              Death from Above made: roll for its weak legs
            </button>
          )}
        </p>
      )}
      {!play.destroyed && (
        <details className="as-table__cripple" open={isCrippled}>
          <summary>{isCrippled ? "Crippled: yes" : "Crippled: not yet"}</summary>
          <ul>
            {checks.map((c) => (
              <li key={c.id}>{`${c.met ? "Met" : "Not met"}: ${c.text}`}</li>
            ))}
          </ul>
          {isCrippled && !play.escaped && <p>With Forced Withdrawal in play (ASCE p. 126) it moves its full Move toward its home edge and leaves the game there.</p>}
        </details>
      )}
      {table.morale === true && !play.destroyed && !play.escaped && (
        <p className="bt-row__actions">
          {entry.routed === true && <strong>{"Routed: it withdraws as under Forced Withdrawal until it recovers its nerve (ASCE p. 170). "}</strong>}
          <label htmlFor={`as-shaken-${String(index)}`}>Hit this turn by</label>{" "}
          <select id={`as-shaken-${String(index)}`} value={entry.shaken ?? ""} onChange={(e) => { change(setShaken(table, index, e.target.value === "inferno" || e.target.value === "cruise" ? e.target.value : undefined)); }}>
            <option value="">Nothing that shakes morale</option>
            <option value="inferno">Inferno ordnance (morale check, +1)</option>
            <option value="cruise">A cruise missile (morale check, +2)</option>
          </select>
        </p>
      )}
      {!out && (
        <fieldset className="as-table__controls">
          <legend>{`Orders for ${name}`}</legend>
          <Stepper id={id("hit")} label="Damage taken" value={draft} min={0} onChange={setDraft} />
          <div className="bt-field">
            <label>
              <input type="checkbox" checked={critCheck} onChange={(event) => { setCritCheck(event.target.checked); }} /> Natural 12, Death from Above or Anti-&apos;Mech hit
            </label>
          </div>
          {quirks.includes("cooling-flaws") && (
            <div className="bt-field">
              <label>
                <input type="checkbox" checked={byHand} onChange={(event) => { setByHand(event.target.checked); }} /> Physical attack (its cooling may open up)
              </label>
            </div>
          )}
          <details>
            <summary>The hit also jams it or shuts it down</summary>
            <div className="bt-field">
              <label htmlFor={id("jams")}>Interference through next turn</label>{" "}
              <select id={id("jams")} value={jams} onChange={(event) => { setJams(event.target.value as "" | "attack" | "move"); }}>
                <option value="">None</option>
                <option value="attack">+1 to its attacks (magnetic pulse, Haywire, Taser, TSEMP)</option>
                <option value="move">+1 to its attacks and 2&quot; less Move (Improved ATM magnetic pulse at Short range)</option>
              </select>
            </div>
            <div className="bt-field">
              <label>
                <input type="checkbox" checked={stops} onChange={(event) => { setStops(event.target.checked); }} /> Shuts it down for the next turn (Taser or TSEMP, ASCE p. 90)
              </label>
            </div>
          </details>
          <p className="bt-row__actions">
            <button type="button" className="bt-button bt-button--secondary" disabled={draft < 1 && jams === "" && !stops} onClick={stageDraft}>
              Stage the hit
            </button>
            <button type="button" className="bt-button bt-button--secondary" disabled={draft < 1} title="For a fall, a skid, a mine or any damage outside the Combat Phase" onClick={() => { change(hitNow(table, index, card, draft, rollFor, member.skill)); setDraft(0); }}>
              Apply it at once
            </button>
            <button type="button" className="bt-button bt-button--secondary" disabled={staged.length === 0} onClick={() => { change(unstageHit(table, index)); }}>
              Take back the last hit
            </button>
          </p>
          {staged.length > 0 && <p role="status">{`Waiting for the End Phase: ${staged.join(" + ")} = ${String(stagedTotal)}.`}</p>}
          {others.length > 0 && chosen && (
            <div className="bt-field" role="group" aria-label={`Mode change for ${name}`}>
              {entry.changing ? (
                <>
                  <p role="status">{`Changing to ${entry.changing.name || "its own card"}: it stands still, makes no attack and keeps this card until the End Phase. A critical hit before then fails the change.`}</p>
                  <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(cancelModeChange(table, index)); }}>
                    Call off the mode change
                  </button>
                </>
              ) : (
                <>
                  <label htmlFor={id("mode")}>Change mode to</label>{" "}
                  <select id={id("mode")} value={chosen.name} onChange={(event) => { setPick(event.target.value); }}>
                    {others.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name || "its own card"}
                      </option>
                    ))}
                  </select>{" "}
                  <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(startModeChange(table, index, chosen, unit.card)); }}>
                    Change mode this turn
                  </button>
                  <p className="bt-hint">Only on the ground (a dive boat in water Depth 1+), and not with a jammed Conversion Gear or a destroyed rotor, lift, limb, landing frame or wing. The change takes the whole turn; damage, heat and critical hits carry over.</p>
                </>
              )}
            </div>
          )}
          <div className="bt-field">
            <label htmlFor={id("move")}>This turn it</label>
            <select id={id("move")} value={play.moved?.mode ?? ""} onChange={(event) => { if (!event.target.value) return; const moved = setPlay(table, index, recordMove(play, card, event.target.value as MoveMode, "asce", spas)); change(event.target.value === "sprint" ? setUnit(moved, index, { attacked: false, overheat: 0 }) : moved); }}>
              <option value="">Has not moved yet</option>
              {MOVES.map(([v, text]) => (
                <option key={v} value={v}>
                  {text}
                </option>
              ))}
            </select>
            {play.moved?.mode === "sprint" && (
              <p className="bt-hint">{`Sprint: up to ${String(sprintMove(play, card, "asce", spas) ?? 0)}" of ground Move (x1.5, rounded up), TMM unchanged; it may not attack or do anything else this turn (ASCE p. 38).`}</p>
            )}
          </div>
          {canFly(card) && !play.destroyed && (
            <div className="bt-field">
              <p>
                <strong>{isAirborne(play, card) ? "In the air" : "Landed"}</strong>{" "}
                {isAirborne(play, card) ? (
                  <>
                    <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, land(play, true))); }}>
                      Land safely
                    </button>{" "}
                    <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, land(play, false))); }}>
                      Land on forbidden ground (crash)
                    </button>
                  </>
                ) : (
                  <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, takeOff(play))); }}>
                    Take off
                  </button>
                )}
              </p>
              <p className="bt-hint">
                {card.move[0]?.mode === "g"
                  ? "WiGE: 2\" of Move on the ground; taking off costs 4\" in one turn, then it flies 1\" up. It must move 4\"+ a turn to stay up. It may land only on clear or paved ground; anywhere else it crashes: 1 damage and immobilized (ASCE p. 36)."
                  : "VTOL: taking off gains 1\" of elevation. Landing in woods, or in water without AMP, is a crash: 1 damage and immobilized (ASCE p. 35)."}
              </p>
            </div>
          )}
          {card.tmm !== null && !canFly(card) && (
            <div className="bt-field">
              <label htmlFor={id("submerged")}>In water</label>{" "}
              <select
                id={id("submerged")}
                value={play.submerged ?? ""}
                onChange={(event) => {
                  const v = event.target.value;
                  const next = { ...play };
                  if (v === "partial" || v === "full") next.submerged = v;
                  else delete next.submerged;
                  change(setPlay(table, index, next));
                }}
              >
                <option value="">Not submerged</option>
                <option value="partial">Partly submerged</option>
                <option value="full">Completely submerged</option>
              </select>
              {play.submerged !== undefined && (
                <p className="bt-hint">
                  {play.submerged === "full"
                    ? "Completely submerged: every hit is a hull breach check (a critical hit roll); it sinks when its armor is gone, or when motive damage leaves it 0\" of Move. Non-energy weapon damage against it is halved, to at least 1 (ASCE pp. 48-51)."
                    : `Partly submerged: every hit is a hull breach check unless it rolls ${String((member.skill ?? 4) + 2)}+ on 2D6 (its Skill +2), which the End Phase rolls (ASCE p. 48).`}
                </p>
              )}
            </div>
          )}
          {card.tmm !== null && (
            <div className="bt-field">
              <label>
                <input type="checkbox" checked={play.hullDown === true} onChange={(event) => { change(setPlay(table, index, event.target.checked ? { ...play, hullDown: true } : leaveHullDown(play))); }} /> Hull down
              </label>
              <p className="bt-hint">
                {play.hullDown === true
                  ? `Hull down: TMM +0 and +1 to hit it unless from its rear; it cannot move until it leaves (4"). It fires with ${hullDownWords(hullDownDamage(play, card))}${currentTurret(play, card) && !vehicle ? ", or its turret alone with no penalty" : ""} (ASCE p. 38).`
                  : `To go hull down: spend ${String(hullDownCost(card))}" of ground Move${card.type === "BM" || card.type === "IM" ? " (2\" for a Quad or Tripod)" : ""} and roll 2D6 for ${String(hullDownTarget(false))}+, or ${String(hullDownTarget(true))}+ in terrain with an extra Move cost or within 2" of an elevation change (ASCE p. 38).`}
              </p>
            </div>
          )}
          <TableExtras index={index} name={name} card={card} entry={entry} table={table} skill={member.skill} spas={spas} change={change} />
          {heat && (
            <div className="bt-field">
              <label>
                <input type="checkbox" checked={entry.inWater === true} onChange={(event) => { change(setUnit(table, index, { inWater: event.target.checked })); }} /> Ends the turn in water 1&quot; deep or more (sheds 1 heat)
              </label>
            </div>
          )}
          {heat && (
            <>
              {!play.shutdown && play.moved?.mode !== "sprint" && (
                <div className="bt-field">
                  <label>
                    <input type="checkbox" checked={entry.attacked} onChange={(event) => { change(setUnit(table, index, { attacked: event.target.checked })); }} /> Made a weapon attack this turn
                  </label>
                </div>
              )}
              {currentOv(play, card) > 0 && (
                <Stepper id={id("ov")} label={`Overheat used (up to ${String(currentOv(play, card))})`} value={entry.overheat} max={currentOv(play, card)} onChange={(n) => { change(setUnit(table, index, { overheat: n, ...(n > 0 ? { attacked: true } : {}) })); }} />
              )}
              <div className="bt-field">
                <label>
                  <input type="checkbox" checked={entry.deliberate} onChange={(event) => { change(setUnit(table, index, { deliberate: event.target.checked })); }} /> Raises its heat by 1 on purpose
                </label>
              </div>
            </>
          )}
          {heat ? (
            <Stepper id={id("ext")} label="Heat from enemy attacks (most 2)" value={entry.external} max={2} onChange={(n) => { change(setUnit(table, index, { external: n })); }} />
          ) : (
            <Stepper id={id("ext")} label="Heat (HT) damage from enemy attacks" value={entry.external} onChange={(n) => { change(setUnit(table, index, { external: n })); }} />
          )}
          <div role="group" aria-label={`Critical hits for ${name}`} className="as-crits">
            <p className="as-crits__title">Critical hits so far (press a box to add one by hand)</p>
            <div className="as-crits__boxes">
              {critKinds(card.type).map((kind) => {
                const n = count(kind);
                return (
                  <button key={kind} type="button" className="bt-button bt-button--secondary" onClick={() => { crit(kind); }}>
                    {`${AS_CRIT_EFFECTS[kind].label}${n === null ? "" : `: ${String(n)}`}`}
                  </button>
                );
              })}
            </div>
            <p className="bt-row__actions">
              <button
                type="button"
                className="bt-button"
                onClick={() => {
                  const row = critRow(card, roll2d6(), play.armor > 0);
                  const result = applyCrit(play, card, row.kind);
                  change(setPlay(table, index, result.state));
                  setRolled(`${row.text}. ${result.events.map((e) => e.text).join(" ")}`.trim());
                }}
              >
                Roll a critical for me
              </button>
              {vehicle && (
                <button
                  type="button"
                  className="bt-button"
                  onClick={() => {
                    const row = motiveRow(card, roll2d6());
                    change(setPlay(table, index, applyMotive(play, row.result)));
                    setRolled(row.text);
                  }}
                >
                  Roll motive damage for me
                </button>
              )}
            </p>
            {vehicle && (
              <div className="bt-field">
                <label htmlFor={id("motive")}>Motive result rolled by hand</label>
                <select id={id("motive")} value={motive} onChange={(event) => { setMotive(event.target.value as MotiveResult); }}>
                  {MOTIVE.map(([v, text]) => (
                    <option key={v} value={v}>
                      {text}
                    </option>
                  ))}
                </select>
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, applyMotive(play, motive))); }}>
                  Apply the motive result
                </button>
              </div>
            )}
            <p role="status">{rolled}</p>
          </div>
          <p className="bt-row__actions">
            {isCrippled && (
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, escape(play))); }}>
                Left the table
              </button>
            )}
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setPlay(table, index, { ...play, destroyed: true })); }}>
              Mark destroyed
            </button>
          </p>
        </fieldset>
      )}
    </li>
  );
}
