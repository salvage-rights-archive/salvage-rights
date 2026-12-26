import { useState } from "react";
import type { WarPackUnitKind } from "../../table/games/war-pack-data";
import { PagePart, PageTabs } from "../frame/PageTabs";
import {
  BUILD_COST,
  UNIT_LABEL,
  warPackView,
  type WarPackAction,
  type WarPackState,
} from "../../table/games/war-packs";
import WarPackMap from "./WarPackMap";

type Year = "current" | "start" | "end";
const UNIT_KINDS: readonly WarPackUnitKind[] = ["mech", "conventional", "militia"];

function total(counts: { mech: number; conventional: number; militia: number }): number {
  return counts.mech + counts.conventional + counts.militia;
}

function force(counts: { mech: number; conventional: number; militia: number }): string {
  return `${String(counts.mech)} 'Mechs, ${String(counts.conventional)} conventional, ${String(counts.militia)} militia`;
}

interface WarPackBoardProps {
  state: WarPackState;
  /** True when the person looking may give the orders now: always hot-seat, only on your turn online. */
  canAct: boolean;
  onAction: (action: WarPackAction) => void;
  problem?: string | null;
  /** The side this person plays, when the board is at a shared table. */
  yourSideName?: string | null;
  /** A line for this seat in place of the pack's own help, when the table has something to say. */
  note?: string;
}

/**
 * The war pack at the table: the map, the pieces on it, the orders for the side to move, the sides, the fronts and
 * the log. Both the hot-seat page and the shared table use this one board, so the two play the same way.
 */
export default function WarPackBoard({ state, canAct, onAction, problem = null, yourSideName = null, note }: WarPackBoardProps) {
  const view = warPackView(state);
  const pack = view.pack;
  const [selected, setSelected] = useState<string | null>(null);
  const [year, setYear] = useState<Year>("current");
  const [source, setSource] = useState<string>("pool");
  const [kind, setKind] = useState<WarPackUnitKind>("mech");
  const locked = state.winner !== null || state.trial !== null || Boolean(state.battle);
  const [retreatTo, setRetreatTo] = useState("");
  const selectedRegion = state.regions.find((region) => region.id === selected) ?? null;
  const selectedView = view.regions.find((region) => region.id === selected) ?? null;
  const owned = state.regions.filter((region) => region.owner === state.activeSide);
  const sources = [
    { id: "pool", label: `Off-map pool (${String(total(view.mine))} units)` },
    ...owned.map((region) => ({ id: region.id, label: `${region.name} (${String(total(region))} units)` })),
  ];
  const sourceValue = sources.some((row) => row.id === source) ? source : "pool";
  const sourceUnits = sourceValue === "pool" ? view.mine : state.regions.find((region) => region.id === sourceValue) ?? null;
  const canAttack =
    canAct && !locked && selected !== null && view.legal.includes(selected) && sourceUnits !== null && total(sourceUnits) > 0;
  const canMobilize = canAct && !locked && selectedRegion !== null && selectedRegion.owner === state.activeSide && view.mine[kind] > 0;
  const canGarrison = canAct && !locked && selectedRegion !== null && selectedRegion.owner === state.activeSide && selectedRegion[kind] > 0;
  const ownerName = (id: string | null): string | null =>
    id === null ? null : pack.sides.find((side) => side.id === id)?.name ?? id;
  const owners = year === "current"
    ? Object.fromEntries(state.regions.map((region) => [region.id, ownerName(region.owner)]))
    : Object.fromEntries(
        pack.regions.map((region) => [
          region.id,
          region.owners[year === "start" ? pack.startYear : pack.endYear] ?? null,
        ]),
      );
  const units = Object.fromEntries(view.regions.map((region) => [region.id, total(region)]));
  const caption = year === "current"
    ? "The current map."
    : `The ${year === "start" ? pack.startYear : pack.endYear} map — the historical ${year === "start" ? "start" : "end"}.`;
  const pick = (id: string) => {
    setSelected(id);
    // A world you hold and that has units becomes the place the attack comes from. An empty world cannot attack,
    // so the source stays where it was; the orders show that the world has no units.
    const region = state.regions.find((row) => row.id === id);
    if (canAct && region?.owner === state.activeSide && total(region) > 0) setSource(id);
  };

  return (
    <>
      <p role="status">{view.headline}</p>
      <p>{note ?? view.note}</p>
      {yourSideName !== null && <p className="bt-hint">You play {yourSideName}.</p>}
      {problem !== null && <p role="alert">{problem}</p>}
      <section className="bt-section" aria-labelledby="war-pack-map">
        <h2 id="war-pack-map">The map</h2>
        <div className="bt-war-map-buttons">
          <button type="button" className="bt-button" onClick={() => setYear("current")} aria-pressed={year === "current"}>
            Current map
          </button>
          <button type="button" className="bt-button" onClick={() => setYear("start")} aria-pressed={year === "start"}>
            {pack.startYear} map
          </button>
          <button type="button" className="bt-button" onClick={() => setYear("end")} aria-pressed={year === "end"}>
            {pack.endYear} map
          </button>
        </div>
        <WarPackMap
          pack={pack}
          owners={owners}
          legal={year === "current" ? view.legal : []}
          selected={selected}
          caption={caption}
          onSelect={pick}
          units={year === "current" ? units : undefined}
          source={year === "current" && sourceValue !== "pool" ? sourceValue : null}
        />
        <p className="bt-hint">
          The number under a world is the units it holds. Pick one of your worlds to attack from it; the gold ring marks
          the worlds you can attack, and the arrow points at the world you picked as the target.
        </p>
      </section>
      {view.battle !== null && (
        <section className="bt-section" aria-labelledby="war-pack-battle">
          <h2 id="war-pack-battle">{`The battle for ${view.battle.toName}`}</h2>
          <p>{`${view.battle.attackerName}: ${force(view.battle.attacking)}. ${view.battle.defenderName}: ${force(view.battle.defending)}.`}</p>
          <p className="bt-hint">
            The battle goes on until one side is gone or retreats. The attacker chooses first, then the defender.
          </p>
          {canAct && view.battle.step === "attacker" && (
            <p className="bt-row__actions">
              <button type="button" className="bt-button" onClick={() => onAction({ type: "fight-on" })}>
                Fight another round
              </button>{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={() => onAction({ type: "retreat" })}>
                Retreat
              </button>
            </p>
          )}
          {canAct && view.battle.step === "defender" && (
            <div className="bt-war-orders">
              <button type="button" className="bt-button" onClick={() => onAction({ type: "hold" })}>
                Stand and fight
              </button>
              <label>
                Retreat to
                <select value={retreatTo || (view.battle.retreats[0]?.id ?? "")} onChange={(event) => setRetreatTo(event.target.value)}>
                  {view.battle.retreats.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => onAction({ type: "retreat", to: retreatTo || view.battle?.retreats[0]?.id })}
              >
                Retreat
              </button>
            </div>
          )}
        </section>
      )}
      <section className="bt-section" aria-labelledby="war-pack-orders">
        <h2 id="war-pack-orders">{canAct ? `Orders for ${view.actingSideName}` : `Waiting for ${view.actingSideName}`}</h2>
        {selectedRegion === null ? (
          <p>Select a world on the map.</p>
        ) : (
          <div>
            <h3>{selectedRegion.name}</h3>
            <p>
              {selectedView?.ownerName ?? "Neutral"} · value {String(selectedView?.value ?? 0)} ·{" "}
              {selectedView?.capital === null || selectedView?.capital === undefined
                ? "no capital"
                : `${selectedView.capital} capital`}
            </p>
            <p>
              {String(selectedRegion.mech)} 'Mechs, {String(selectedRegion.conventional)} conventional,{" "}
              {String(selectedRegion.militia)} militia.
            </p>
            <p>
              {view.legal.includes(selectedRegion.id)
                ? "This world is a legal target."
                : "This world is not a legal target now."}
            </p>
          </div>
        )}
        <div className="bt-war-orders">
          <label>
            Attack from
            <select value={sourceValue} onChange={(event) => setSource(event.target.value)} disabled={!canAct}>
              {sources.map((row) => (
                <option key={row.id} value={row.id}>
                  {row.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="bt-button"
            disabled={!canAttack}
            onClick={() => {
              if (selected !== null) onAction({ type: "attack", from: sourceValue, to: selected });
            }}
          >
            Attack with all units
          </button>
          <label>
            Unit
            <select value={kind} onChange={(event) => setKind(event.target.value as WarPackUnitKind)} disabled={!canAct}>
              {UNIT_KINDS.map((unit) => (
                <option key={unit} value={unit}>
                  {UNIT_LABEL[unit]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="bt-button"
            disabled={!canMobilize}
            onClick={() => {
              if (selected !== null) {
                onAction({ type: "mobilize", region: selected, kind });
                // The new piece is on that world, so the attack can come from there.
                setSource(selected);
              }
            }}
          >
            Mobilize one
          </button>
          <button
            type="button"
            className="bt-button"
            disabled={!canGarrison}
            onClick={() => {
              if (selected !== null) onAction({ type: "garrison", region: selected, kind });
            }}
          >
            Garrison one
          </button>
        </div>
        <div className="bt-war-build">
          <p>
            Money: {String(view.mine.money)}. Pool: {String(view.mine.mech)} 'Mechs, {String(view.mine.conventional)}{" "}
            conventional, {String(view.mine.militia)} militia.
          </p>
          {UNIT_KINDS.map((unit) => (
            <button
              key={unit}
              type="button"
              className="bt-button"
              disabled={!canAct || locked || !view.canBuild || view.mine.money < BUILD_COST[unit]}
              onClick={() => onAction({ type: "build", kind: unit })}
            >
              Build {UNIT_LABEL[unit]} ({String(BUILD_COST[unit])})
            </button>
          ))}
        </div>
        <div className="bt-war-end">
          {view.canTrial && canAct && (
            <button type="button" className="bt-button" onClick={() => onAction({ type: "trial" })}>
              Fight the ilClan Trial
            </button>
          )}
          <button
            type="button"
            className="bt-button"
            disabled={!canAct || !view.canEndTurn}
            onClick={() => onAction({ type: "end-turn" })}
          >
            End turn
          </button>
        </div>
      </section>
      <PageTabs label="More" param="more">
        <PagePart id="sides" name="The sides">
          <section className="bt-section" aria-labelledby="war-pack-sides">
            <h2 id="war-pack-sides">The sides</h2>
            <ul>
              {view.sides.map((side) => (
                <li key={side.id}>
                  <strong>{side.name}</strong>
                  {side.active ? " — to move" : ""}
                  {side.player ? "" : " (not played)"}
                  <br />
                  {String(side.mech)} 'Mechs, {String(side.conventional)} conventional, {String(side.militia)} militia ·{" "}
                  {String(side.money)} money · {String(side.regions)} worlds · value {String(side.value)}
                </li>
              ))}
            </ul>
          </section>
        </PagePart>
        <PagePart id="fronts" name="The fronts">
          <section className="bt-section" aria-labelledby="war-pack-fronts">
            <h2 id="war-pack-fronts">The fronts</h2>
            <ul>
              {pack.fronts.map((front) => (
                <li key={front.name}>
                  <strong>{front.name}</strong> (turn {front.turn}): {front.sides.join(" against ")}. {front.rule}
                </li>
              ))}
            </ul>
          </section>
        </PagePart>
        <PagePart id="log" name="The log">
          <section className="bt-section" aria-labelledby="war-pack-log">
            <h2 id="war-pack-log">The log</h2>
            <ol>
              {view.log.map((line, index) => (
                <li key={`${String(index)}-${line}`}>{line}</li>
              ))}
            </ol>
          </section>
        </PagePart>
      </PageTabs>
    </>
  );
}
