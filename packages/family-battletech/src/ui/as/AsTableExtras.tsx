// The parts of a unit at the Alpha Strike table that only some games or units need: hits that jam it, damage applied at once, altitude, the
// ground it stands on, a coolant flush, and a crew that leaves or blows the unit up.
import { useState } from "react";
import { environmentNotes, vacuumProblem } from "../../rules/as-environment";
import { ALTITUDES, controlTarget, damageThreshold, isAero, tracksHeat } from "../../rules/as-play";
import type { PlayState, Roll2d6 } from "../../rules/as-play";
import { crewStays, ejects, leaveUnit, setPlay, setSelfDestruct, setUnit, withUnitGround } from "../../rules/as-table";
import type { TableState, TableUnit } from "../../rules/as-table";
import type { AsCard } from "../../rules/as-unit";

const rollDie = () => 1 + Math.floor(Math.random() * 6);
/** The page's dice: one die for the kinds that ask for it, else 2D6. */
export const rollFor: Roll2d6 = (kind) => (kind === "d6" ? rollDie() : rollDie() + rollDie());

interface Props {
  index: number;
  name: string;
  card: AsCard;
  entry: TableUnit;
  table: TableState;
  skill: number;
  spas: readonly string[];
  change: (next: TableState) => void;
}

/** Rows for the unit's grid: the state these rules leave it in. */
export function extraRows(play: PlayState, card: AsCard, entry: TableUnit): [string, string][] {
  const airless = play.atmosphere === "vacuum" || play.atmosphere === "trace" ? vacuumProblem(card) : null;
  return [
    ...(play.jammed === undefined ? [] : [["Interference", `+1 to its attacks${play.jammed === "move" ? " and 2\" less Move" : ""} this turn`] as [string, string]]),
    ...(play.abandoned === true ? [["Crew", "gone: it stands immobile and makes no attacks"] as [string, string]] : []),
    ...(entry.selfDestruct === undefined ? [] : [["Self-destruct", entry.selfDestruct === "armed" ? "goes off in this End Phase" : "announced, goes off in the End Phase of next turn"] as [string, string]]),
    ...(airless === null ? [] : [["Vacuum", airless] as [string, string]]),
    ...environmentNotes(play.environment, card).map((text): [string, string] => ["Conditions", text]),
  ];
}

export function TableExtras({ index, name, card, entry, table, skill, spas, change }: Props) {
  const [leaving, setLeaving] = useState(false);
  const { play } = entry;
  const id = (what: string) => `${what}-${String(index)}`;
  const aero = isAero(card);
  const has = (...codes: string[]) => card.specials.some((s) => codes.includes(s.code));
  const airborne = aero && (play.altitude ?? 0) > 0;
  const stays = crewStays(play, card);
  const env = play.environment;
  const lowGravity = env?.gravity !== undefined && env.gravity < 1 && !aero && card.type !== "CI" && card.type !== "BA";
  const storm = env?.wind === 4 && card.type === "CI";
  const blocked = stays !== null || play.abandoned === true;
  return (
    <>
      {aero && (
        <div className="bt-field">
          <label htmlFor={id("altitude")}>Altitude</label>{" "}
          <select
            id={id("altitude")}
            value={play.altitude ?? ""}
            onChange={(event) => {
              const next: PlayState = { ...play };
              if (event.target.value === "") delete next.altitude;
              else next.altitude = Number(event.target.value) as NonNullable<PlayState["altitude"]>;
              change(setPlay(table, index, next));
            }}
          >
            <option value="">Not tracked</option>
            {ALTITUDES.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
          <p className="bt-hint">{`One hit of more than ${String(damageThreshold(card))} is a critical hit roll even through armor.${airborne ? ` Damaged in the air, it makes a Control Roll of ${String(controlTarget(play, skill, spas))}+ in the End Phase or falls one altitude; from Low it crashes (ASCE pp. 180-188).` : ""}`}</p>
        </div>
      )}
      {!airborne && !(play.submerged !== undefined) && (
        <div className="bt-field">
          <label htmlFor={id("ground")}>Ends the turn on</label>{" "}
          <select id={id("ground")} value={entry.ground ?? ""} onChange={(event) => { change(withUnitGround(table, index, (event.target.value || undefined) as TableUnit["ground"])); }}>
            <option value="">Ordinary ground</option>
            <option value="fire">A fire (1 heat, or 1 damage)</option>
            {tracksHeat(card) && <option value="snow">Deep snow (sheds 1 more heat)</option>}
            <option value="crust">Magma crust (1 heat)</option>
            <option value="magma">Liquid magma (1 heat; 1 damage with no armor)</option>
          </select>
        </div>
      )}
      {!aero && (
        <div className="bt-field">
          <label htmlFor={id("cowing")}>An enemy pilot worked on its nerve this turn</label>{" "}
          <select
            id={id("cowing")}
            value={play.cowing ?? ""}
            onChange={(event) => {
              const next: PlayState = { ...play };
              if (event.target.value === "intimidated" || event.target.value === "enraged") next.cowing = event.target.value;
              else delete next.cowing;
              change(setPlay(table, index, next));
            }}
          >
            <option value="">No</option>
            <option value="intimidated">Intimidated (Demoralizer, Animal Mimicry)</option>
            <option value="enraged">Enraged (Antagonizer)</option>
          </select>
        </div>
      )}
      {has("RHS", "ECS") && play.flushSpent !== true && (
        <div className="bt-field">
          <label>
            <input type="checkbox" checked={entry.flush === true} onChange={(event) => { change(setUnit(table, index, { flush: event.target.checked })); }} /> Flushes coolant in the End Phase (RHS from heat 1, ECS at heat 4; on a 1 on 1D6 it fails for good, ASCE pp. 88-89)
          </label>
        </div>
      )}
      {storm && (
        <div className="bt-field">
          <label>
            <input type="checkbox" checked={entry.sheltered === true} onChange={(event) => { change(setUnit(table, index, { sheltered: event.target.checked })); }} /> Sheltered from the storm (ASCE p. 64)
          </label>
        </div>
      )}
      {lowGravity && (
        <div className="bt-field">
          <label>
            <input type="checkbox" checked={entry.overMoved === true} onChange={(event) => { change(setUnit(table, index, { overMoved: event.target.checked })); }} /> Used more than its normal Move this turn (ASCE p. 62)
          </label>
        </div>
      )}
      {table.ejection === true && (
        <div className="bt-field" role="group" aria-label={`Crew of ${name}`}>
          {stays !== null && play.abandoned !== true && <p className="bt-hint">{stays}</p>}
          {!blocked &&
            (leaving ? (
              <>
                <p role="status">{`${ejects(card) ? "Eject" : "Bail out"}? The unit stays on the table, immobile and without attacks, for the rest of the game.`}</p>
                <button type="button" className="bt-button" onClick={() => { setLeaving(false); change(leaveUnit(table, index, card, skill, rollFor)); }}>
                  Yes, the crew leaves
                </button>{" "}
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { setLeaving(false); }}>
                  Stay
                </button>
              </>
            ) : (
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { setLeaving(true); }}>
                {ejects(card) ? "Eject" : "Bail out"}
              </button>
            ))}{" "}
          {card.type !== "CI" && card.type !== "BA" && card.type !== "BD" && !airborne && entry.selfDestruct !== "armed" && play.abandoned !== true && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { change(setSelfDestruct(table, index, entry.selfDestruct === undefined)); }}>
              {entry.selfDestruct === undefined ? "Start a self-destruct" : "Call off the self-destruct"}
            </button>
          )}
        </div>
      )}
    </>
  );
}
