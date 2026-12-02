// The P6 convoy raid, played from the lead Pronghorn's seat: a two-kilometre road, two Sakers above it, and the same
// attack resolver the table uses. The strip is drawn to scale in metres so range reads honestly, and the Sakers are
// labelled with their altitude band because that is what makes them hard to reach.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  LANE_M,
  MAX_ALTITUDE,
  NO_INTENT,
  RAID_SECONDS,
  ROAD_M,
  advanceConvoy,
  altitudeText,
  convoyResultOf,
  convoyRng,
  createConvoy,
  type ConvoyIntent,
  type ConvoyState,
  type ConvoyVehicle,
} from "../contact/convoy";
import type { ContactResult } from "../contact/contract";
import { contactSummary } from "./contactResult";
import { tkfHref } from "./routes";

const TICK_S = 0.1;
const randomSeed = (): number => Math.floor(Math.random() * 1_000_000_000);

const laneY = (z: number): number => 30 + (z / LANE_M) * 10;
const roadX = (x: number): number => (x / ROAD_M) * 100;

const mark = (entry: ConvoyVehicle): string =>
  `${entry.name}${entry.destroyed ? " (out)" : ""}`;

export default function ConvoyPage(): ReactNode {
  const [seed, setSeed] = useState<number>(randomSeed);
  const [state, setState] = useState<ConvoyState>(() => createConvoy(seed));
  const [intent, setIntent] = useState<ConvoyIntent>(NO_INTENT);
  const [copied, setCopied] = useState(false);
  const intentRef = useRef<ConvoyIntent>(intent);
  const rngRef = useRef(convoyRng(seed));

  useEffect(() => {
    intentRef.current = intent;
  }, [intent]);

  useEffect(() => {
    if (state.over) return;
    const timer = window.setInterval(() => {
      setState((current) =>
        current.over ? current : advanceConvoy(current, intentRef.current, TICK_S, rngRef.current),
      );
    }, TICK_S * 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [state.over, seed]);

  const restart = useCallback(() => {
    const next = randomSeed();
    rngRef.current = convoyRng(next);
    setSeed(next);
    setState(createConvoy(next));
    setIntent(NO_INTENT);
    setCopied(false);
  }, []);

  useEffect(() => {
    const onDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "w") setIntent((current) => ({ ...current, throttle: 1 }));
      else if (key === "s") setIntent((current) => ({ ...current, throttle: 0 }));
      else if (key === "a" || event.key === "ArrowLeft") setIntent((current) => ({ ...current, steer: -1 }));
      else if (key === "d" || event.key === "ArrowRight") setIntent((current) => ({ ...current, steer: 1 }));
      else if (event.key === "ArrowUp" || key === "r") setIntent((current) => ({ ...current, climb: 1 }));
      else if (event.key === "ArrowDown" || key === "f") setIntent((current) => ({ ...current, climb: -1 }));
      else if (key === " ") setIntent((current) => ({ ...current, fire: true }));
      else return;
      event.preventDefault();
    };
    const onUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "a" || key === "ArrowLeft") setIntent((current) => ({ ...current, steer: 0 }));
      else if (key === "d" || event.key === "ArrowRight") setIntent((current) => ({ ...current, steer: 0 }));
      else if (event.key === "ArrowUp" || key === "r") setIntent((current) => ({ ...current, climb: 0 }));
      else if (event.key === "ArrowDown" || key === "f") setIntent((current) => ({ ...current, climb: 0 }));
      else if (key === " ") setIntent((current) => ({ ...current, fire: false }));
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [restart]);

  const result: ContactResult | undefined = useMemo(
    () => (state.over ? convoyResultOf(state, { battleId: `convoy-${String(seed)}`, hex: "B7" }) : undefined),
    [state, seed],
  );
  const reported = useMemo(() => (result === undefined ? undefined : contactSummary(result)), [result]);

  const lead = state.convoy.find((entry) => entry.kind === "vehicle");
  const seated = state.convoy.find((entry) => entry.id === state.seat);
  const remaining = Math.max(0, Math.round(RAID_SECONDS - state.seconds));
  const progress = lead === undefined ? 0 : Math.round((lead.x / ROAD_M) * 100);

  const copy = async (): Promise<void> => {
    if (result === undefined) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Convoy: the pass</h1>
      <p className="tkf-lead">
        Two kilometres of road, three Pronghorns and two Sakers above it. Drive with W and S, steer with A and D, fire
        the autocannon with Space. A Saker&apos;s altitude is range, not a modifier: the shot is longer, which is why
        it is harder, exactly as the table counts it.
      </p>

      <div className="tkf-contact">
        <div className="tkf-contact__yard">
          <svg
            viewBox="0 0 100 60"
            className="tkf-contact__svg tkf-convoy__strip"
            role="img"
            aria-label={`Road: lead at ${String(progress)} per cent, ${String(state.raiders.filter((raider) => !raider.destroyed).length)} raiders up`}
          >
            <rect x="0" y="20" width="100" height="20" className="tkf-convoy__road" />
            <line x1="0" y1="30" x2="100" y2="30" className="tkf-convoy__line" />
            <line x1="99" y1="18" x2="99" y2="42" className="tkf-convoy__finish" />
            {state.convoy.map((entry) => (
              <g key={entry.id} className={entry.destroyed ? "tkf-convoy__vehicle tkf-convoy__vehicle--out" : "tkf-convoy__vehicle"}>
                <rect
                  x={roadX(entry.x) - 1.2}
                  y={laneY(entry.z) - 1.4}
                  width="2.4"
                  height="2.8"
                  rx="0.4"
                />
                <title>{mark(entry)}</title>
              </g>
            ))}
            {state.raiders.map((raider) => (
              <g
                key={raider.id}
                className={
                  raider.destroyed ? "tkf-convoy__raider tkf-convoy__raider--out" : "tkf-convoy__raider"
                }
              >
                <circle cx={roadX(raider.x)} cy={laneY(raider.z)} r={1.4 + raider.altitude * 0.3} />
                <text x={roadX(raider.x)} y={laneY(raider.z) - 3} textAnchor="middle" className="tkf-convoy__alt">
                  {altitudeText(raider)}
                </text>
                <title>{`${mark(raider)} · ${altitudeText(raider)}`}</title>
              </g>
            ))}
          </svg>
        </div>

        <div className="tkf-contact__side">
          <dl className="tkf-facts">
            <div>
              <dt>Clock</dt>
              <dd>{remaining} s</dd>
            </div>
            <div>
              <dt>Progress</dt>
              <dd>{progress}%</dd>
            </div>
            <div>
              <dt>Speed</dt>
              <dd>{seated === undefined ? "—" : `${(seated.speed * 3.6).toFixed(0)} km/h`}</dd>
            </div>
            <div>
              <dt>Seat</dt>
              <dd>{seated === undefined ? "—" : `${seated.name} · ${altitudeText(seated)}`}</dd>
            </div>
            <div>
              <dt>Lead hull</dt>
              <dd>
                {lead === undefined
                  ? "—"
                  : (["front", "side", "rear"] as const)
                      .map((arc) => `${lead.defence[arc]?.av ?? 0}/${lead.defence[arc]?.integrity ?? 0}`)
                      .join(" · ")}
              </dd>
            </div>
            <div>
              <dt>Rounds</dt>
              <dd>{lead === undefined ? "—" : lead.rounds}</dd>
            </div>
            <div>
              <dt>Raiders</dt>
              <dd>{state.raiders.filter((raider) => !raider.destroyed).length} of {state.raiders.length}</dd>
            </div>
          </dl>

          <p className="tkf-contact__log" aria-live="polite">
            {state.log[0] ?? ""}
          </p>

          <div className="tkf-contact__pad" role="group" aria-label="Drive">
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Steer left"
              onPointerDown={() => { setIntent((current) => ({ ...current, steer: -1 })); }}
              onPointerUp={() => { setIntent((current) => ({ ...current, steer: 0 })); }}
              onPointerLeave={() => { setIntent((current) => ({ ...current, steer: 0 })); }}
            >
              ◀
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Fire the autocannon"
              onPointerDown={() => { setIntent((current) => ({ ...current, fire: true })); }}
              onPointerUp={() => { setIntent((current) => ({ ...current, fire: false })); }}
              onPointerLeave={() => { setIntent((current) => ({ ...current, fire: false })); }}
            >
              Fire
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Steer right"
              onPointerDown={() => { setIntent((current) => ({ ...current, steer: 1 })); }}
              onPointerUp={() => { setIntent((current) => ({ ...current, steer: 0 })); }}
              onPointerLeave={() => { setIntent((current) => ({ ...current, steer: 0 })); }}
            >
              ▶
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Throttle open"
              onPointerDown={() => { setIntent((current) => ({ ...current, throttle: 1 })); }}
              onPointerUp={() => { setIntent((current) => ({ ...current, throttle: 0 })); }}
              onPointerLeave={() => { setIntent((current) => ({ ...current, throttle: 0 })); }}
            >
              ▲
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Brake"
              onClick={() => { setIntent((current) => ({ ...current, throttle: 0 })); }}
            >
              ▼
            </button>
          </div>

          <div className="tkf-contact__actions">
            {state.convoy
              .filter((entry) => !entry.destroyed)
              .map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="tkf-button tkf-button--quiet"
                  aria-label={entry.id === state.seat ? `Seated in ${entry.name}` : `Take ${entry.kind === "air" ? "the Saker" : "an APC"}: ${entry.name}`}
                  disabled={entry.id === state.seat}
                  onClick={() => {
                    setIntent((current) => ({ ...current, seat: entry.id }));
                  }}
                >
                  {entry.id === state.seat ? "Seated" : `Take ${entry.kind === "air" ? "the Saker" : "an APC"}`}
                </button>
              ))}
            <button type="button" className="tkf-button" onClick={restart}>
              New raid
            </button>
            <span className="tkf-hint">
              Altitude bands 0–{MAX_ALTITUDE}: R climbs, F descends, and only a flown seat answers. The Sakers hold
              fire outside 1.2 km.
            </span>
          </div>
        </div>
      </div>

      {state.over && result !== undefined && (
        <section className="tkf-section" aria-labelledby="convoy-result">
          <h2 id="convoy-result">
            {state.winner === "blue"
              ? "The convoy gets through"
              : state.winner === "red"
                ? "The lead is lost"
                : "Nobody wins the pass"}
          </h2>
          <p>{reported}</p>
          <dl className="tkf-facts">
            <div>
              <dt>Distance</dt>
              <dd>{lead === undefined ? "—" : `${Math.round(lead.x)} of ${ROAD_M} m`}</dd>
            </div>
            <div>
              <dt>Rounds spent</dt>
              <dd>{lead === undefined ? "—" : lead.startRounds - lead.rounds}</dd>
            </div>
            <div>
              <dt>Seed</dt>
              <dd>{String(state.seed)}</dd>
            </div>
          </dl>
          <p className="tkf-hint">
            The hand-off object again: a convoy raid is a contact the table can take back, with the vehicles&apos;
            armour and ammunition in it.
          </p>
          <p>
            <button type="button" className="tkf-button" onClick={() => { void copy(); }}>
              Copy result JSON
            </button>{" "}
            <Link className="tkf-button tkf-button--quiet" to={tkfHref("play")}>
              Back to Tacticalis
            </Link>
          </p>
          {copied && <p className="tkf-hint" role="status">Copied.</p>}
        </section>
      )}
    </div>
  );
}
