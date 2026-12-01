// The fleet action: the Home Fleet's carrier group against a Torean ark at one light second. The page is a section board
// — every hull's six sections, their breaches, the lock each ship holds — because at that range the game is locks,
// point defence and which section the damage lands on, not a map.
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  FLEET_KM,
  burn,
  createFleetAction,
  fireLaser,
  fleetRng,
  launchSalvo,
  lockOn,
  returnFire,
  pointDefenceRating,
  type FleetShip,
  type FleetState,
} from "../contact/fleet";
import { BREACHES_PER_SECTION, type Section } from "../rules/fleet";
import { tkfHref } from "./routes";

const randomSeed = (): number => Math.floor(Math.random() * 1_000_000_000);

const pips = (section: Section): string => {
  const filled = "●".repeat(section.breaches);
  const empty = "○".repeat(BREACHES_PER_SECTION - section.breaches);
  return `${filled}${empty}`;
};

const sectionLabel = (section: Section): string =>
  `${section.arc} ${String(section.av)} armour, ${String(section.breaches)} of ${String(BREACHES_PER_SECTION)} breaches`;

function HullBoard({ ship }: { readonly ship: FleetShip }): ReactNode {
  const design = ship.ship.design;
  return (
    <article className={`tkf-fleet__hull${ship.ship.lost ? " tkf-fleet__hull--lost" : ""}`}>
      <header className="tkf-fleet__hull-head">
        <h3>{ship.name}</h3>
        <p className="tkf-hint">
          {design.name} · {design.mass.toLocaleString()} t · {String(ship.ship.thrust)} thrust ·{" "}
          {String(pointDefenceRating(design))} point defence
        </p>
      </header>
      <ul className="tkf-fleet__sections" aria-label={`${ship.name} sections`}>
        {ship.ship.sections.map((section) => (
          <li key={section.arc} className="tkf-fleet__section" aria-label={sectionLabel(section)}>
            <span className="tkf-fleet__arc">{section.arc}</span>
            <span className="tkf-fleet__pips" aria-hidden="true">
              {pips(section)}
            </span>
            <span className="tkf-fleet__av">{section.av}</span>
          </li>
        ))}
      </ul>
      {ship.ship.lost ? (
        <p className="tkf-fleet__lost">Hull lost.</p>
      ) : (
        Object.entries(ship.ship.systems)
          .filter(([, hits]) => hits > 0)
          .map(([system, hits]) => (
            <p key={system} className="tkf-hint">
              {system}: {String(hits)} hit{hits === 1 ? "" : "s"}
            </p>
          ))
      )}
    </article>
  );
}

export default function FleetPage(): ReactNode {
  const [seed, setSeed] = useState<number>(randomSeed);
  const [state, setState] = useState<FleetState>(createFleetAction);
  const rngRef = useRef(fleetRng(seed));

  const blue = useMemo(() => state.ships.filter((ship) => ship.side === "blue"), [state.ships]);
  const red = useMemo(() => state.ships.filter((ship) => ship.side === "red"), [state.ships]);
  const enemy = red[0];

  const act = useCallback((change: (current: FleetState, rng: () => number) => FleetState) => {
    setState((current) => returnFire(change(current, rngRef.current), rngRef.current));
  }, []);

  const restart = useCallback(() => {
    const next = randomSeed();
    rngRef.current = fleetRng(next);
    setSeed(next);
    setState(createFleetAction());
  }, []);

  return (
    <div className="sr-page tkf tkf-fleet">
      <h1>Fleet action: the Home Fleet</h1>
      <p className="tkf-lead">
        One light second. No shot lands without a sensor lock, point defence gets one try at every salvo, and a section
        dies at three breaches. Thrust is four points a tonne of fuel, and the capital criticals are the table's.
      </p>

      <p className="tkf-hint">
        {FLEET_KM.toLocaleString()} km · the ark is closing · seed {seed}
      </p>

      <div className="tkf-fleet__boards">
        <section aria-labelledby="tkf-fleet-blue">
          <h2 id="tkf-fleet-blue">Home Fleet</h2>
          {blue.map((ship) => (
            <HullBoard key={ship.id} ship={ship} />
          ))}
        </section>
        <section aria-labelledby="tkf-fleet-red">
          <h2 id="tkf-fleet-red">Torean</h2>
          {red.map((ship) => (
            <HullBoard key={ship.id} ship={ship} />
          ))}
        </section>
      </div>

      {enemy !== undefined && !state.over ? (
        <section className="tkf-fleet__orders" aria-labelledby="tkf-fleet-orders">
          <h2 id="tkf-fleet-orders">Orders</h2>
          {blue.map((ship) => {
            const locked = state.locks[ship.id] === enemy.id;
            return (
              <div key={ship.id} className="tkf-fleet__order-row">
                <p>
                  <strong>{ship.name}</strong> —{" "}
                  {locked ? `locked on the ${enemy.name.toLowerCase()}` : "no lock"}
                </p>
                <div className="tkf-actions">
                  <button
                    type="button"
                    className="tkf-button"
                    aria-label={`Take a sensor lock on ${enemy.name} from ${ship.name}`}
                    disabled={ship.ship.lost}
                    onClick={() => act((current, rng) => lockOn(current, ship.id, enemy.id, rng))}
                  >
                    Take a lock
                  </button>
                  <button
                    type="button"
                    className="tkf-button"
                    aria-label={`Fire the naval laser at ${enemy.name} from ${ship.name}`}
                    disabled={ship.ship.lost}
                    onClick={() => act((current, rng) => fireLaser(current, ship.id, enemy.id, rng))}
                  >
                    Fire the naval laser
                  </button>
                  <button
                    type="button"
                    className="tkf-button"
                    aria-label={`Launch a capital salvo at ${enemy.name} from ${ship.name}`}
                    disabled={ship.ship.lost}
                    onClick={() => act((current, rng) => launchSalvo(current, ship.id, enemy.id, rng))}
                  >
                    Launch a capital salvo
                  </button>
                  <button
                    type="button"
                    className="tkf-button"
                    aria-label={`Burn four thrust points on ${ship.name}`}
                    disabled={ship.ship.lost || ship.ship.thrust === 0}
                    onClick={() => act((current) => burn(current, ship.id, 4))}
                  >
                    Burn four thrust
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      ) : null}

      {state.over ? (
        <p className="tkf-fleet__verdict" role="status">
          {state.winner === "blue" ? "The ark breaks up. The lane is the Fleet's." : "The carrier group is gone."}
        </p>
      ) : null}

      <section aria-labelledby="tkf-fleet-log" className="tkf-fleet__log">
        <h2 id="tkf-fleet-log">Signals</h2>
        <ol>
          {state.log.map((line, index) => (
            <li key={`${String(index)}-${line}`}>{line}</li>
          ))}
        </ol>
      </section>

      <div className="tkf-actions">
        <button type="button" className="tkf-button" onClick={restart}>
          New action
        </button>
        <Link className="tkf-button" to={tkfHref("play")}>
          Back to Tacticalis
        </Link>
      </div>
    </div>
  );
}
