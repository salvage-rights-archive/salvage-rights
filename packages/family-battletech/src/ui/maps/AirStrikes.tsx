// The air strikes of a side (maps/air-strikes.ts): the call, the fighters that answer it, the ones on their way, and the attack of one that has arrived. Shown only while the rule is on.
import { useState } from "react";
import { AIR_FIGHTERS, airCallProblem, airFighter, airFor, airOf, airPickProblem, loadedThrust, mostBombs, type AirAttack, type AirOrder, type AirPick } from "../../maps/air-strikes";
import { STRAFE_HEXES } from "../../maps/options/air-strikes";
import type { PlayRules } from "../../maps/play-options";
import type { BoardTurn } from "../../maps/turn";
import { FACINGS, normaliseFacing, type BoardUnit } from "../../maps/units";

interface Props {
  rules: PlayRules;
  units: readonly BoardUnit[];
  turn: BoardTurn;
  sideNames: readonly [string, string];
  /** Whether this device may act for the side whose turn it is. */
  mayAct: boolean;
  /** Gives the order; `done` gets the reason it was refused, or null, and what happened. */
  onOrder: (order: AirOrder, done: (problem: string | null, lines: string[]) => void) => void;
}

const nameOf = (id: string): string => airFighter(id)?.name ?? "A fighter";
const bombsText = (bombs: number): string => (bombs === 0 ? "no bombs" : bombs === 1 ? "1 bomb" : `${String(bombs)} bombs`);

function NumberField({ id, label, value, min, max, onChange }: { id: string; label: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return (
    <>
      <label htmlFor={id}>{label}</label>{" "}
      <input id={id} type="number" min={min} max={max} step={1} value={value} onChange={(event) => onChange(Math.trunc(Number(event.target.value)))} />{" "}
    </>
  );
}

/** The choice of fighters within the tons that came. */
function Choose({ tons, onSend }: { tons: number; onSend: (wings: AirPick[]) => void }) {
  const [wings, setWings] = useState<AirPick[]>([]);
  const [id, setId] = useState("");
  const [bombs, setBombs] = useState(0);
  const left = tons - wings.reduce((sum, wing) => sum + (airFighter(wing.id)?.tons ?? 0), 0);
  const open = AIR_FIGHTERS.filter((fighter) => fighter.tons <= left);
  const chosen = open.find((fighter) => fighter.id === id) ?? open[0];
  const most = chosen === undefined ? 0 : mostBombs(chosen);
  const load = Math.max(0, Math.min(most, bombs));
  return (
    <div>
      <p>{`${String(tons)} tons of fighters answered, ${String(left)} not used yet. What you leave over is lost.`}</p>
      {wings.length > 0 && (
        <ul aria-label="Fighters chosen">
          {wings.map((wing, index) => (
            <li key={`${String(index)}-${wing.id}`}>
              {`${nameOf(wing.id)}, ${bombsText(wing.bombs)} `}
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Leave out ${nameOf(wing.id)}, number ${String(index + 1)}`} onClick={() => setWings(wings.filter((_, at) => at !== index))}>
                Leave out
              </button>
            </li>
          ))}
        </ul>
      )}
      {chosen !== undefined && (
        <p>
          <label htmlFor="air-fighter">Fighter</label>{" "}
          <select id="air-fighter" value={chosen.id} onChange={(event) => setId(event.target.value)}>
            {open.map((fighter) => (
              <option key={fighter.id} value={fighter.id}>
                {`${fighter.name}, ${String(fighter.tons)} tons, thrust ${String(fighter.thrust)}`}
              </option>
            ))}
          </select>{" "}
          <NumberField id="air-load" label={`Bombs, up to ${String(most)}`} value={load} min={0} max={most} onChange={setBombs} />
          <button type="button" className="bt-button bt-button--secondary" onClick={() => setWings([...wings, { id: chosen.id, bombs: load }])}>
            Add this fighter
          </button>{" "}
          <span className="bt-hint">{`Thrust with this load: ${String(loadedThrust(chosen, load))}. More thrust arrives sooner.`}</span>
        </p>
      )}
      <button type="button" className="bt-button" disabled={airPickProblem(tons, wings) !== null} onClick={() => onSend(wings)}>
        Send the fighters
      </button>
    </div>
  );
}

interface Ready {
  wing: number;
  name: string;
  bombs: number;
}

/** The attack of one fighter that has arrived. */
function Fly({ ready, onAttack }: { ready: readonly Ready[]; onAttack: (order: AirOrder) => void }) {
  const [wing, setWing] = useState(-1);
  const [how, setHow] = useState<AirAttack>("strike");
  const [column, setColumn] = useState(1);
  const [row, setRow] = useState(1);
  const [side, setSide] = useState(0);
  const [count, setCount] = useState(1);
  const chosen = ready.find((one) => one.wing === wing) ?? ready[0];
  if (chosen === undefined) return null;
  const attack = how === "bomb" && chosen.bombs === 0 ? "strike" : how;
  const most = attack === "bomb" ? chosen.bombs : STRAFE_HEXES;
  const held = Math.max(1, Math.min(most, count));
  return (
    <fieldset>
      <legend>Attack with a fighter that has arrived</legend>
      <p>
        <label htmlFor="air-wing">Fighter</label>{" "}
        <select id="air-wing" value={chosen.wing} onChange={(event) => setWing(Number(event.target.value))}>
          {ready.map((one) => (
            <option key={one.wing} value={one.wing}>
              {`${one.name}, ${bombsText(one.bombs)}`}
            </option>
          ))}
        </select>{" "}
        <label htmlFor="air-how">Attack</label>{" "}
        <select id="air-how" value={attack} onChange={(event) => setHow(event.target.value as AirAttack)}>
          <option value="strike">Strike one unit</option>
          <option value="strafe">Strafe a line of hexes</option>
          {chosen.bombs > 0 && <option value="bomb">Dive-bomb a hex</option>}
        </select>
      </p>
      <p>
        <NumberField id="air-column" label={attack === "strafe" ? "First hex, column" : "Hex, column"} value={column} min={1} max={99} onChange={setColumn} />
        <NumberField id="air-row" label="Row" value={row} min={1} max={99} onChange={setRow} />
        {attack !== "bomb" && (
          <>
            <label htmlFor="air-side">Flying toward</label>{" "}
            <select id="air-side" value={side} onChange={(event) => setSide(Number(event.target.value))}>
              {FACINGS.map((label, index) => (
                <option key={label} value={index}>
                  {label}
                </option>
              ))}
            </select>{" "}
          </>
        )}
        {attack !== "strike" && <NumberField id="air-count" label={attack === "bomb" ? "Bombs to drop" : "Hexes to strafe"} value={held} min={1} max={most} onChange={setCount} />}
      </p>
      {attack === "strafe" && <p className="bt-hint">Strafing hits your own units in the path too.</p>}
      <button type="button" className="bt-button" onClick={() => onAttack({ kind: "airAttack", wing: chosen.wing, how: attack, at: { column, row }, side: normaliseFacing(side), count: attack === "strike" ? 1 : held })}>
        Send it in
      </button>
    </fieldset>
  );
}

export default function AirStrikes({ rules, units, turn, sideNames, mayAct, onOrder }: Props) {
  const [problem, setProblem] = useState<string | null>(null);
  const [said, setSaid] = useState<string[]>([]);
  if (airFor(rules, units, 0) === null && airFor(rules, units, 1) === null) return null;
  const side = turn.active;
  const air = airOf(turn);
  const tons = air.calls[side];
  const mine = mayAct && airFor(rules, units, side) !== null;
  const give = (order: AirOrder): void =>
    onOrder(order, (refused, lines) => {
      setProblem(refused);
      if (refused === null) setSaid(lines);
    });
  const ready = air.wings.flatMap((wing, index) => (wing.side === side && wing.due <= turn.turn ? [{ wing: index, name: nameOf(wing.id), bombs: wing.bombs }] : []));
  return (
    <section className="bt-section" aria-labelledby="air-strikes">
      <h2 id="air-strikes">Air strikes</h2>
      {mine && airCallProblem(rules, units, turn, side) === null && (
        <button type="button" className="bt-button" onClick={() => give({ kind: "airCall" })}>
          {`Call an air strike for ${sideNames[side]}`}
        </button>
      )}
      {mine && tons !== null && <Choose key={`${String(side)}-${String(air.made[side])}`} tons={tons} onSend={(wings) => give({ kind: "airPick", wings })} />}
      {air.wings.length > 0 && (
        <ul aria-label="Fighters called">
          {air.wings.map((wing, index) => (
            <li key={`${String(index)}-${wing.id}-${String(wing.due)}`}>{`${sideNames[wing.side]}: ${nameOf(wing.id)}, ${bombsText(wing.bombs)}, ${wing.due <= turn.turn ? "over the field" : `arrives on turn ${String(wing.due)}`}`}</li>
          ))}
        </ul>
      )}
      {mine && <Fly ready={ready} onAttack={give} />}
      <div role="status">
        {problem !== null && <p>{problem}</p>}
        {said.map((line, index) => (
          <p key={`${String(index)}-${line}`}>{line}</p>
        ))}
      </div>
    </section>
  );
}
