// The table tracker. It holds only what a table would mark in pencil: the turn, the armour left on each arc, the
// battery banks and the ammunition. It does not move units or roll dice; the players do that and write the result here.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { playUnitFor, withArcDefence } from "../data/counters";
import type { PlayUnit } from "../data/counters";
import {
  STAR_CLASSES,
  TERRAIN,
  starClassById,
  terrainById,
  tileLight,
} from "../data/terrain";
import type { StarClassId, TerrainId } from "../data/terrain";
import { arcsFor, arcLabel } from "../rules/arcs";
import { weaponById } from "../rules/catalog";
import { playFor, type PlayState } from "./storage";
import { sheetHref, tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

const step = (value: number, delta: number): number =>
  Math.max(0, value + delta);

export default function PlayPage() {
  const { units, force, storage, problem } = useLibrary();
  const [play, setPlay] = useState<PlayState>();
  const [status, setStatus] = useState("");

  const forceIds = force?.unitIds;
  const shown = useMemo(() => {
    const ids = forceIds ?? [];
    return ids.length > 0
      ? units.filter((unit) => ids.includes(unit.id))
      : [...units];
  }, [units, forceIds]);

  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    const ids = forceIds ?? [];
    const list =
      ids.length > 0
        ? units.filter((unit) => ids.includes(unit.id))
        : [...units];
    void storage.getPlay().then((existing) => {
      if (!cancelled) setPlay(playFor(list, existing));
    });
    return () => {
      cancelled = true;
    };
  }, [storage, units, forceIds]);

  if (!storage || play === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Play</h1>
        <p>Loading your records…</p>
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div className="sr-page tkf">
        <h1>Play</h1>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
        <p>
          No units saved yet.{" "}
          <Link to={tkfHref("builder")}>Build one first.</Link>
        </p>
      </div>
    );
  }

  const change = (next: PlayState) => {
    setPlay(next);
    void storage.savePlay(next);
  };

  const setTrack = (id: string, track: PlayUnit) => {
    change({ ...play, units: { ...play.units, [id]: track } });
  };

  const terrain = terrainById(play.terrainId);
  const star = starClassById(play.starClass);

  return (
    <div className="sr-page tkf">
      <h1>Play</h1>
      <p className="tkf-lead">
        The turn tracker marks off what the table marks off: armour by arc,
        battery banks and ammunition. The dice stay on the table.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}

      <section className="tkf-section" aria-labelledby="tkf-turn">
        <h2 id="tkf-turn">Turn</h2>
        <div className="tkf-turn">
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            aria-label="Previous turn"
            onClick={() => {
              change({ ...play, turn: Math.max(1, play.turn - 1) });
            }}
          >
            −
          </button>
          <output className="tkf-turn__number" aria-label="Turn number">
            {String(play.turn)}
          </output>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            aria-label="Next turn"
            onClick={() => {
              change({ ...play, turn: play.turn + 1 });
            }}
          >
            +
          </button>
        </div>
        <div className="tkf-grid">
          <label className="tkf-field">
            <span>Terrain</span>
            <select
              value={play.terrainId}
              onChange={(event) => {
                const next = TERRAIN.find(
                  (entry) => entry.id === event.target.value,
                );
                if (next) change({ ...play, terrainId: next.id as TerrainId });
              }}
            >
              {(["ground", "space"] as const).map((environment) => (
                <optgroup
                  key={environment}
                  label={environment === "ground" ? "Ground" : "Space"}
                >
                  {TERRAIN.filter(
                    (entry) => entry.environment === environment,
                  ).map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="tkf-field">
            <span>Star</span>
            <select
              value={play.starClass}
              onChange={(event) => {
                const next = STAR_CLASSES.find(
                  (entry) => entry.id === event.target.value,
                );
                if (next)
                  change({ ...play, starClass: next.id as StarClassId });
              }}
            >
              {STAR_CLASSES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {terrain && (
          <p className="tkf-hint">
            {terrain.name}: cover +{String(terrain.cover)},{" "}
            {String(terrain.moveCost)} MP per hex
            {terrain.blocksLineOfSight ? ", blocks line of sight" : ""}.{" "}
            {tileLight(play.starClass, "day")}
          </p>
        )}
        {star && <p className="tkf-hint">{star.light}</p>}
        <div className="tkf-actions">
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={() => {
              change(playFor(shown));
              setStatus("Counters reset.");
            }}
          >
            Reset the game
          </button>
          <span className="tkf-hint">
            {force
              ? `Force: ${force.name}`
              : "No force saved; every unit is shown."}
          </span>
        </div>
        <div role="status">{status}</div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-units">
        <h2 id="tkf-units">Units</h2>
        <div className="tkf-tracker">
          {shown.map((saved) => {
            const track = play.units[saved.id] ?? playUnitFor(saved.design);
            const arcs = arcsFor(saved.design);
            return (
              <section
                key={saved.id}
                className="tkf-track"
                aria-label={saved.design.name}
              >
                <header className="tkf-track__head">
                  <h3>
                    <Link to={sheetHref(saved.id)}>{saved.design.name}</Link>
                  </h3>
                  <span className="tkf-hint">{saved.design.class}</span>
                </header>
                <ul className="tkf-track__arcs">
                  {arcs.map((arc) => {
                    const defence = track.defence[arc] ??
                      saved.design.defence[arc] ?? { rating: 0, integrity: 0 };
                    return (
                      <li key={arc} className="tkf-arc tkf-arc--live">
                        <span className="tkf-arc__name">{arcLabel(arc)}</span>
                        <span className="tkf-arc__value">
                          DR {String(defence.rating)}
                        </span>
                        <span className="tkf-stepper">
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} DR down`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  rating: step(defence.rating, -1),
                                }),
                              );
                            }}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} DR up`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  rating: step(defence.rating, 1),
                                }),
                              );
                            }}
                          >
                            +
                          </button>
                        </span>
                        <span className="tkf-arc__value">
                          INT {String(defence.integrity)}
                        </span>
                        <span className="tkf-stepper">
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} integrity down`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  integrity: step(defence.integrity, -1),
                                }),
                              );
                            }}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} integrity up`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  integrity: step(defence.integrity, 1),
                                }),
                              );
                            }}
                          >
                            +
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="tkf-track__counters">
                  <p>
                    <strong>Battery</strong> {String(track.counters.battery)}{" "}
                    banks{" "}
                    <button
                      type="button"
                      className="tkf-button tkf-button--quiet"
                      aria-label={`${saved.design.name} spend one battery bank`}
                      onClick={() => {
                        setTrack(saved.id, {
                          ...track,
                          counters: {
                            ...track.counters,
                            battery: step(track.counters.battery, -1),
                          },
                        });
                      }}
                    >
                      −1
                    </button>
                  </p>
                  {Object.entries(track.counters.ammo).map(
                    ([weaponId, shots]) => (
                      <p key={weaponId}>
                        <strong>
                          {weaponById(weaponId)?.name ?? weaponId}
                        </strong>{" "}
                        {String(shots)} shots{" "}
                        <button
                          type="button"
                          className="tkf-button tkf-button--quiet"
                          aria-label={`${saved.design.name} fire one ${weaponById(weaponId)?.name ?? weaponId}`}
                          onClick={() => {
                            setTrack(saved.id, {
                              ...track,
                              counters: {
                                ...track.counters,
                                ammo: {
                                  ...track.counters.ammo,
                                  [weaponId]: step(shots, -1),
                                },
                              },
                            });
                          }}
                        >
                          −1
                        </button>
                      </p>
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}
