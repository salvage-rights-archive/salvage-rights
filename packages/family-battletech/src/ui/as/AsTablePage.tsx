import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { openStore } from "@salvage-rights/shared";
import type { Store } from "@salvage-rights/shared";
import { AS_PLAY_CITES } from "../../data/alpha-strike";
import type { AsForce } from "../../rules/as-force";
import { earthquake, endTurn, fitTable, isTable, newTable, resetTable, withAtmosphere, withAutorotation, withEjection, withEngineExplosions, withEnvironment, withMorale, withQuirks } from "../../rules/as-table";
import { quirkIds } from "../../rules/as-quirks";
import { spaIds } from "../../rules/as-spa";
import { initiativeBonuses, spaActions, spendSpa } from "../../rules/as-spa-table";
import { AUTOROTATION_CHOICES } from "../../rules/as-play";
import { ATMOSPHERES, isAtmosphere } from "../../rules/atmosphere";
import type { TableState } from "../../rules/as-table";
import { modeChoices } from "../../rules/as-modes";
import { newAsUnit, unitTitle } from "../../rules/as-unit";
import type { AsCard, AsUnit } from "../../rules/as-unit";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { useWakeLock } from "../useWakeLock";
import AsInitiative from "./AsInitiative";
import AsScore from "./AsScore";
import { EnvironmentFields, environmentWords } from "./AsEnvironment";
import { rollFor } from "./AsTableExtras";
import AsTableUnit from "./AsTableUnit";
import { openAsStorage } from "./storage";

const HOME = "/battletech/alpha-strike/home";
const KEY = (forceId: string) => `as-table:${forceId}`;
const MAX_UNDO = 20;
const rollDie = () => 1 + Math.floor(Math.random() * 6);
const roll2d6 = () => rollDie() + rollDie();

type Loaded =
  | { state: "loading" }
  | { state: "failed" }
  | { state: "missing" }
  | { state: "ready"; store: Store; force: AsForce; units: (AsUnit | undefined)[]; roster: AsUnit[]; table: TableState };

export default function AsTablePage() {
  const id = useSearchParams()[0].get("force") ?? "";
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openAsStorage();
        const store = await openStore("battletech");
        const entry = id ? await storage.getForce(id) : undefined;
        if (!entry?.force) {
          if (live) setLoaded({ state: "missing" });
          return;
        }
        const roster = new Map((await storage.list()).flatMap((e) => (e.unit ? [[e.id, e.unit] as const] : [])));
        const units = entry.force.members.map((m) => roster.get(m.unitId));
        const cards = units.map((u) => u?.card ?? newAsUnit("x").card);
        const saved = await store.get<unknown>(KEY(id));
        const fitted = isTable(saved) ? fitTable(saved, cards) : newTable(id, cards);
        // A unit's quirks may have been edited since the last turn was played.
        const table = fitted.quirks === true ? withQuirks(fitted, units.map(quirkIds), true) : fitted;
        if (live) setLoaded({ state: "ready", store, force: entry.force, units, roster: [...roster.values()], table });
      } catch {
        if (live) setLoaded({ state: "failed" });
      }
    })();
    return () => {
      live = false;
    };
  }, [id]);

  if (loaded.state === "ready") return <Table key={loaded.force.id} {...loaded} />;
  return (
    <div className="sr-page">
      <h1>Table</h1>
      {loaded.state === "loading" ? <p role="status">Loading.</p> : <p role="alert">{loaded.state === "failed" ? STORAGE_READ_FAILED : "That force is not saved on this device."}</p>}
      <p>
        <Link to={HOME}>Back to Alpha Strike</Link>
      </p>
    </div>
  );
}

function Table({ store, force, units, roster, table: initial }: { store: Store; force: AsForce; units: (AsUnit | undefined)[]; roster: AsUnit[]; table: TableState }) {
  const [table, setTable] = useState(initial);
  const [undo, setUndo] = useState<TableState[]>([]);
  const [problem, setProblem] = useState("");
  const [confirming, setConfirming] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);
  const awake = useWakeLock("as-table-keep-awake");

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);

  const cards: AsCard[] = units.map((u) => u?.card ?? newAsUnit("x").card);
  const skills = force.members.map((m) => m.skill);
  const leader = force.members.findIndex((m) => m.officer === "commander");
  const bonuses = initiativeBonuses(table.units.map((u, i) => ({ name: "", play: u.play, commander: i === leader })));
  const leaderSpas = spaIds(force.members[leader]?.spas);
  const leaderPlay = table.units[leader]?.play;
  const genius = leaderPlay && !leaderPlay.destroyed && !leaderPlay.escaped && spaActions(leaderPlay, leaderSpas, table.turn).some((a) => a.id === "tactical-genius" && a.ready);
  const change = (next: TableState, remember = true) => {
    if (remember) setUndo((past) => [...past.slice(-(MAX_UNDO - 1)), table]);
    setTable(next);
    store.set(KEY(force.id), next).then(
      () => { setProblem(""); },
      () => { setProblem(STORAGE_WRITE_FAILED); },
    );
  };
  const undoLast = () => {
    const previous = undo[undo.length - 1];
    if (!previous) return;
    setUndo(undo.slice(0, -1));
    change(previous, false);
  };

  return (
    <div className="sr-page as-table">
      <header className="as-unit__header">
        <p>
          <Link className="bt-back" to={HOME}>
            Back to Alpha Strike
          </Link>
        </p>
        <h1>{`${force.name.trim() || "Force"}: turn ${String(table.turn)}`}</h1>
      </header>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      <p className="bt-hint">{`Damage and heat wait until you end the turn (${AS_PLAY_CITES.critical.book}, p. 49 and pp. 52-53); everything is saved as you go.`}</p>
      <p>
        <label className="bt-check" htmlFor="as-table-awake">
          <input id="as-table-awake" type="checkbox" checked={awake.on} onChange={(event) => { awake.set(event.target.checked); }} /> Keep the screen on
        </label>
      </p>
      {awake.on && !awake.supported && <p className="bt-hint">This browser cannot keep the screen on for us.</p>}
      <p>
        <label htmlFor="as-table-air">Atmosphere</label>{" "}
        <select id="as-table-air" value={table.atmosphere ?? "standard"} aria-describedby="as-table-air-hint" onChange={(event) => { if (isAtmosphere(event.target.value)) change(withAtmosphere(table, event.target.value)); }}>
          {ATMOSPHERES.map((air) => (
            <option key={air.id} value={air.id}>
              {air.label}
            </option>
          ))}
        </select>
        <span className="bt-hint" id="as-table-air-hint">
          {" VTOL, WiGE and hover units: none can move in vacuum or trace air; thin air takes 4\" of Move (2\" for a tandem rotor), and a VTOL left under 6\" cannot take off; high pressure adds 2\". Canon, with the team's thin-air rule."}
        </span>
      </p>
      <p>
        <label htmlFor="as-table-autorotation">Autorotation (house rule)</label>{" "}
        <select id="as-table-autorotation" value={table.autorotation ?? "off"} aria-describedby="as-table-autorotation-hint" onChange={(event) => { change(withAutorotation(table, AUTOROTATION_CHOICES.find((choice) => choice.id === event.target.value)?.id)); }}>
          {AUTOROTATION_CHOICES.map((choice) => (
            <option key={choice.id} value={choice.id}>
              {choice.label}
            </option>
          ))}
        </select>
        <span className="bt-hint" id="as-table-autorotation-hint">
          {" A VTOL knocked to 0\" of Move in the air crashes for 1 point of damage and is immobilized (canon). With this rule, one that comes down in water ditches and is lost, and the crew of a VTOL shot down rolls 2D6 to walk away: 7 on land, 9 after a ditching, 6 with the dunker course. The team's house rule, off by default."}
        </span>
      </p>
      <p>
        <label className="bt-check" htmlFor="as-table-explosions">
          <input id="as-table-explosions" type="checkbox" checked={table.engineExplosions === true} onChange={(event) => { change(withEngineExplosions(table, event.target.checked)); }} /> Engine explosions (optional, ASCE pp. 161-162)
        </label>
        <span className="bt-hint">{" A ground unit destroyed by a hit with 3 or more points to spare rolls 2D6; on a 12 its engine explodes and the End Phase notes say how much damage falls within 6\"."}</span>
      </p>
      <p>
        <label className="bt-check" htmlFor="as-table-morale">
          <input id="as-table-morale" type="checkbox" checked={table.morale === true} onChange={(event) => { change(withMorale(table, event.target.checked)); }} /> Morale (optional, ASCE pp. 169-170)
        </label>
        <span className="bt-hint">{" A unit that takes damage while crippled (infantry: at half strength or less), or is hit by Inferno ordnance or a cruise missile, makes a 2D6 morale check against its Skill in the End Phase. A routed unit withdraws and rolls each End Phase to recover its nerve."}</span>
      </p>
      <p>
        <label className="bt-check" htmlFor="as-table-quirks">
          <input id="as-table-quirks" type="checkbox" checked={table.quirks === true} onChange={(event) => { change(withQuirks(table, units.map(quirkIds), event.target.checked)); }} /> Design quirks count in play (optional, Alpha Strike Companion pp. 59-67)
        </label>
        <span className="bt-hint">{" Each unit keeps the quirks saved on its own page. Ticked, they change its numbers here and their rolls are made in the End Phase; unticked, they are only listed."}</span>
      </p>
      <p>
        <label className="bt-check" htmlFor="as-table-ejection">
          <input id="as-table-ejection" type="checkbox" checked={table.ejection === true} onChange={(event) => { change(withEjection(table, event.target.checked)); }} /> Ejection and self-destruct (optional, ASCE pp. 161-162)
        </label>
        <span className="bt-hint">{" A crew may leave its unit, which then stands immobile, or set its engine to blow at the end of the next turn. The crew of a 'Mech or fighter lost to an ammunition hit gets out by itself."}</span>
      </p>
      <details>
        <summary>{`Battlefield conditions: ${environmentWords(table.environment)}`}</summary>
        <EnvironmentFields id="as-table-env" value={table.environment} change={(env) => { change(withEnvironment(table, { ...env, ...(table.environment?.quake === undefined ? {} : { quake: table.environment.quake }) })); }} />
        <p>
          <button type="button" className="bt-button bt-button--secondary" disabled={table.environment?.quake !== undefined} onClick={() => { change(earthquake(table, cards, roll2d6(), rollFor, skills)); }}>
            Roll an earthquake
          </button>
          <span className="bt-hint">{" Once a turn, before anyone moves: 2D6 is its strength. Half of it is added to every attack this turn, and at 8 or more each ground unit takes 1 damage (ASCE p. 62)."}</span>
        </p>
      </details>
      <p>
        <Link to="/battletech/alpha-strike/battlefield">Terrain, buildings, artillery, aircraft and other battlefield rules</Link>
      </p>
      <AsInitiative
        key={table.turn}
        table={table}
        change={change}
        roll2d6={roll2d6}
        suggested={bonuses}
        {...(genius ? { genius: (t: TableState): TableState => ({ ...t, units: t.units.map((u, i) => (i === leader ? { ...u, play: spendSpa(u.play, leaderSpas, "tactical-genius", t.turn) } : u)) }) } : {})}
      />
      <p className="bt-row__actions">
        <button type="button" className="bt-button" onClick={() => { change(endTurn(table, cards, rollFor, force.members.map((m) => spaIds(m.spas)), skills)); }}>
          End the turn
        </button>
        <button type="button" className="bt-button bt-button--secondary" disabled={undo.length === 0} onClick={undoLast}>
          Undo
        </button>
        <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirming(true); }}>
          Reset game
        </button>
      </p>
      {confirming && (
        <div className="bt-confirm" role="group" aria-label="Confirm reset" onKeyDown={(event) => { if (event.key === "Escape") setConfirming(false); }}>
          <p>Start the game over from turn 1? Every unit goes back to full armor and structure; the conditions and optional rules stay as they are.</p>
          <span className="bt-row__actions">
            <button type="button" className="bt-button" onClick={() => { setConfirming(false); setUndo([]); change(resetTable(table, cards), false); }}>
              Reset
            </button>
            <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={() => { setConfirming(false); }}>
              Keep playing
            </button>
          </span>
        </div>
      )}
      {table.last.length > 0 && (
        <section className="bt-section" aria-labelledby="as-table-last">
          <h2 id="as-table-last">What just happened</h2>
          <ul>
            {table.last.map((l, i) => (
              <li key={i}>{`${l.index < 0 ? "The battlefield" : units[l.index] ? unitTitle(units[l.index] as AsUnit) : "A unit"}: ${l.event.text}${l.event.cite ? ` (${l.event.cite})` : ""}`}</li>
            ))}
          </ul>
        </section>
      )}
      <ul className="as-table__list">
        {force.members.map((member, i) => {
          const unit = units[i];
          return unit ? (
            <AsTableUnit key={i} index={i} unit={unit} member={member} table={table} change={change} modes={modeChoices(unit, roster)} />
          ) : (
            <li key={i} className="as-table__unit">
              This unit is no longer in your roster.
            </li>
          );
        })}
      </ul>
      <AsScore table={table} cards={cards} names={units.map((u) => (u ? unitTitle(u) : "A unit"))} change={change} />
    </div>
  );
}
