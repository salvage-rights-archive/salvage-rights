import { useState } from "react";
import { Link } from "react-router";
import { WAR_PACKS, warPackById, type WarPackId, type WarPackUnitKind } from "../../table/games/war-pack-data";
import {
  BUILD_COST,
  UNIT_LABEL,
  createWarPack,
  warPackAction,
  warPackView,
  type WarPackAction,
  type WarPackState,
} from "../../table/games/war-packs";
import { SUCCESSION_HOME, SUCCESSION_WAR_PACK_COUNTERS } from "./SuccessionHomePage";
import WarPackMap from "./WarPackMap";

export const WAR_PACKS_PATH = "/battletech/succession-wars/war-packs";
const UNIT_KINDS: readonly WarPackUnitKind[] = ["mech", "conventional", "militia"];
type Year = "current" | "start" | "end";

function total(counts: { mech: number; conventional: number; militia: number }): number {
  return counts.mech + counts.conventional + counts.militia;
}

/** The three late-era war packs, played hot-seat on one device. */
export default function WarPacksPage() {
  const [packId, setPackId] = useState<WarPackId | null>(null);
  const [state, setState] = useState<WarPackState | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [year, setYear] = useState<Year>("current");
  const [source, setSource] = useState<string>("pool");
  const [kind, setKind] = useState<WarPackUnitKind>("mech");
  const [problem, setProblem] = useState<string | null>(null);

  const start = (id: WarPackId) => {
    setPackId(id);
    setState(createWarPack(id));
    setSelected(null);
    setYear("current");
    setSource("pool");
    setProblem(null);
  };

  const act = (action: WarPackAction) => {
    if (state === null) return;
    const result = warPackAction(state, action);
    if (result.error !== undefined) {
      setProblem(result.error);
      return;
    }
    setProblem(null);
    if (result.state !== undefined) setState(result.state);
  };

  if (packId === null || state === null) {
    return (
      <div className="sr-page">
        <h1>Succession Wars war packs</h1>
        <p>Three late-era campaigns, played hot-seat on this device. Pick a pack to start.</p>
        <section className="bt-section" aria-labelledby="war-pack-picker">
          <h2 id="war-pack-picker">Choose a pack</h2>
          <ul className="bt-war-packs">
            {WAR_PACKS.map((pack) => (
              <li key={pack.id}>
                <h3>{pack.title}</h3>
                <p>{pack.years} · {String(pack.turns)} turns · {String(pack.regions.length)} named worlds</p>
                <p>{pack.victory}</p>
                <button className="bt-button" type="button" onClick={() => start(pack.id)}>
                  Start {pack.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <p>
          <Link to={SUCCESSION_HOME}>Back to Succession Wars</Link>{" "}
          <Link to={SUCCESSION_WAR_PACK_COUNTERS}>Counters and tokens</Link>
        </p>
      </div>
    );
  }

  const pack = warPackById(packId);
  const view = warPackView(state);
  const locked = state.winner !== null || state.trial !== null;
  const selectedRegion = state.regions.find((region) => region.id === selected) ?? null;
  const selectedView = view.regions.find((region) => region.id === selected) ?? null;
  const owned = state.regions.filter((region) => region.owner === state.activeSide);
  const sources = [
    { id: "pool", label: `Off-map pool (${String(total(view.mine))} units)` },
    ...owned.map((region) => ({ id: region.id, label: `${region.name} (${String(total(region))} units)` })),
  ];
  const sourceValue = sources.some((row) => row.id === source) ? source : "pool";
  const sourceUnits = sourceValue === "pool" ? view.mine : state.regions.find((region) => region.id === sourceValue) ?? null;
  const canAttack = !locked && selected !== null && view.legal.includes(selected) && sourceUnits !== null && total(sourceUnits) > 0;
  const canMobilize = !locked && selectedRegion !== null && selectedRegion.owner === state.activeSide && view.mine[kind] > 0;
  const canGarrison = !locked && selectedRegion !== null && selectedRegion.owner === state.activeSide && selectedRegion[kind] > 0;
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
  const caption = year === "current"
    ? "The current map."
    : `The ${year === "start" ? pack.startYear : pack.endYear} map — the historical ${year === "start" ? "start" : "end"}.`;

  return (
    <div className="sr-page">
      <p>
        <Link to={SUCCESSION_HOME}>Succession Wars</Link>
      </p>
      <h1>{pack.title}</h1>
      <p>{pack.years} · turn {String(state.turn)} of {String(pack.turns)} · {view.activeSideName} to move</p>
      <p role="status">{view.headline}</p>
      <p>{view.note}</p>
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
          onSelect={setSelected}
        />
      </section>
      <section className="bt-section" aria-labelledby="war-pack-orders">
        <h2 id="war-pack-orders">Orders for {view.activeSideName}</h2>
        {selectedRegion === null ? (
          <p>Select a world on the map.</p>
        ) : (
          <div>
            <h3>{selectedRegion.name}</h3>
            <p>
              {selectedView?.ownerName ?? "Neutral"} · value {String(selectedView?.value ?? 0)} ·{" "}
              {selectedView?.capital === null || selectedView?.capital === undefined ? "no capital" : `${selectedView.capital} capital`}
            </p>
            <p>
              {String(selectedRegion.mech)} 'Mechs, {String(selectedRegion.conventional)} conventional,{" "}
              {String(selectedRegion.militia)} militia.
            </p>
            <p>{view.legal.includes(selectedRegion.id) ? "This world is a legal target." : "This world is not a legal target now."}</p>
          </div>
        )}
        <div className="bt-war-orders">
          <label>
            Attack from
            <select value={sourceValue} onChange={(event) => setSource(event.target.value)}>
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
              if (selected !== null) act({ type: "attack", from: sourceValue, to: selected });
            }}
          >
            Attack with all units
          </button>
          <label>
            Unit
            <select value={kind} onChange={(event) => setKind(event.target.value as WarPackUnitKind)}>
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
              if (selected !== null) act({ type: "mobilize", region: selected, kind });
            }}
          >
            Mobilize one
          </button>
          <button
            type="button"
            className="bt-button"
            disabled={!canGarrison}
            onClick={() => {
              if (selected !== null) act({ type: "garrison", region: selected, kind });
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
              disabled={locked || !view.canBuild || view.mine.money < BUILD_COST[unit]}
              onClick={() => act({ type: "build", kind: unit })}
            >
              Build {UNIT_LABEL[unit]} ({String(BUILD_COST[unit])})
            </button>
          ))}
        </div>
        <div className="bt-war-end">
          {view.canTrial && (
            <button type="button" className="bt-button" onClick={() => act({ type: "trial" })}>
              Fight the ilClan Trial
            </button>
          )}
          <button type="button" className="bt-button" disabled={!view.canEndTurn} onClick={() => act({ type: "end-turn" })}>
            End turn
          </button>
        </div>
      </section>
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
      <section className="bt-section" aria-labelledby="war-pack-log">
        <h2 id="war-pack-log">The log</h2>
        <ol>
          {view.log.map((line, index) => (
            <li key={`${String(index)}-${line}`}>{line}</li>
          ))}
        </ol>
      </section>
      <p>
        <button type="button" className="bt-button" onClick={() => start(pack.id)}>
          Start this pack again
        </button>{" "}
        <button
          type="button"
          className="bt-button"
          onClick={() => {
            setPackId(null);
            setState(null);
          }}
        >
          Choose another pack
        </button>{" "}
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_COUNTERS}>
          Counters and tokens
        </Link>
      </p>
    </div>
  );
}
