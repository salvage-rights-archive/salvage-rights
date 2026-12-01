// The P5 boarding page: the corridor fight, played in the same top-down idiom as the yard so the two missions read as
// one layer. Everything drawn comes from `contact/boarding.ts`; the page collects intent and shows the hand-off.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  BOARDING_SECONDS,
  BULKHEADS,
  CHARGES,
  COMPARTMENTS,
  CORRIDOR_M,
  HALF_WIDTH_M,
  HOLD_SECONDS,
  NO_INTENT,
  advanceBoarding,
  boardingResultOf,
  boardingRng,
  compartmentAt,
  createBoarding,
  inVacuum,
  type BoardingIntent,
  type BoardingState,
  type Side,
} from "../contact/boarding";
import type { ContactResult } from "../contact/contract";
import { contactSummary } from "./contactResult";
import { tkfHref } from "./routes";

const TICK_S = 0.1;
const randomSeed = (): number => Math.floor(Math.random() * 1_000_000_000);
const sideName = (side: Side | "none" | "draw"): string =>
  side === "blue" ? "Blue" : side === "red" ? "Red" : "Nobody";

export default function BoardingPage(): ReactNode {
  const [seed, setSeed] = useState<number>(randomSeed);
  const [state, setState] = useState<BoardingState>(() => createBoarding(seed));
  const [held, setHeld] = useState<BoardingIntent>(NO_INTENT);
  const [copied, setCopied] = useState(false);
  const intentRef = useRef<BoardingIntent>(held);
  const rngRef = useRef(boardingRng(seed));

  useEffect(() => {
    intentRef.current = held;
  }, [held]);

  useEffect(() => {
    if (state.over) return;
    const timer = window.setInterval(() => {
      setState((current) =>
        current.over ? current : advanceBoarding(current, intentRef.current, TICK_S, rngRef.current),
      );
    }, TICK_S * 1000);
    return () => {
      window.clearInterval(timer);
    };
  }, [state.over, seed]);

  const restart = useCallback(() => {
    const next = randomSeed();
    rngRef.current = boardingRng(next);
    setSeed(next);
    setState(createBoarding(next));
    setHeld(NO_INTENT);
    setCopied(false);
  }, []);

  const press = (patch: Partial<BoardingIntent>) => () => {
    setHeld((current) => ({ ...current, ...patch }));
  };
  const release = (patch: Partial<BoardingIntent>) => () => {
    setHeld((current) => ({ ...current, ...patch }));
  };

  useEffect(() => {
    const onDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "w" || event.key === "ArrowUp") press({ thrustZ: -1 })();
      else if (key === "s" || event.key === "ArrowDown") press({ thrustZ: 1 })();
      else if (key === "a" || event.key === "ArrowLeft") press({ thrustX: -1 })();
      else if (key === "d" || event.key === "ArrowRight") press({ thrustX: 1 })();
      else if (key === " ") press({ fire: true })();
      else if (key === "b") press({ breach: true })();
      else if (key === "r") restart();
      else return;
      event.preventDefault();
    };
    const onUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "w" || event.key === "ArrowUp") release({ thrustZ: 0 })();
      else if (key === "s" || event.key === "ArrowDown") release({ thrustZ: 0 })();
      else if (key === "a" || event.key === "ArrowLeft") release({ thrustX: 0 })();
      else if (key === "d" || event.key === "ArrowRight") release({ thrustX: 0 })();
      else if (key === " ") release({ fire: false })();
      else if (key === "b") release({ breach: false })();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [restart]);

  const result: ContactResult | undefined = useMemo(
    () => (state.over ? boardingResultOf(state, { battleId: `boarding-${String(seed)}`, hex: "D4" }) : undefined),
    [state, seed],
  );
  const reported = useMemo(() => (result === undefined ? undefined : contactSummary(result)), [result]);

  const copy = async (): Promise<void> => {
    if (result === undefined) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const remaining = Math.max(0, Math.round(BOARDING_SECONDS - state.seconds));
  const hold = Math.round((state.heldSeconds / HOLD_SECONDS) * 100);
  const where = compartmentAt(state.blue.x);
  const venting = where !== undefined && state.breached.includes(where.id);

  return (
    <div className="sr-page tkf">
      <h1>Boarding: the corridor</h1>
      <p className="tkf-lead">
        Three compartments, two bulkheads and no gravity. Thrust with WASD or the pad, fire with Space, and put a
        charge through the hull with B. The same stand rules as the yard: armour, arcs and penetration are the
        table&apos;s. A closed bulkhead stops a shot; a breached compartment stops everyone in it from firing.
      </p>

      <div className="tkf-contact">
        <div className="tkf-contact__yard">
          <svg
            viewBox={`0 0 ${CORRIDOR_M} ${HALF_WIDTH_M * 2 + 4}`}
            className="tkf-contact__svg"
            role="img"
            aria-label={`Corridor: blue ${String(state.blue.troopers)} troopers at ${String(Math.round(state.blue.x))} metres, red ${String(state.red.troopers)} at ${String(Math.round(state.red.x))}`}
          >
            <rect x="0" y="2" width={CORRIDOR_M} height={HALF_WIDTH_M * 2} className="tkf-board__hull" />
            {COMPARTMENTS.map((compartment) => (
              <g key={compartment.id}>
                <rect
                  x={compartment.from}
                  y="2"
                  width={compartment.to - compartment.from}
                  height={HALF_WIDTH_M * 2}
                  className={
                    state.breached.includes(compartment.id)
                      ? "tkf-board__compartment tkf-board__compartment--vented"
                      : "tkf-board__compartment"
                  }
                />
                <text x={compartment.from + 1} y="4" className="tkf-board__label">
                  {compartment.name}
                </text>
              </g>
            ))}
            {BULKHEADS.map((at) => (
              <line key={at} x1={at} y1="2" x2={at} y2={HALF_WIDTH_M * 2 + 2} className="tkf-board__bulkhead" />
            ))}
            <g className="tkf-contact__stand tkf-contact__stand--blue">
              <circle cx={state.blue.x} cy={state.blue.z + 2 + HALF_WIDTH_M} r="0.9" />
            </g>
            <g className="tkf-contact__stand tkf-contact__stand--red">
              <circle cx={state.red.x} cy={state.red.z + 2 + HALF_WIDTH_M} r="0.9" />
            </g>
          </svg>
        </div>

        <div className="tkf-contact__side">
          <dl className="tkf-facts">
            <div>
              <dt>Clock</dt>
              <dd>{remaining} s</dd>
            </div>
            <div>
              <dt>Blue</dt>
              <dd>{state.blue.troopers} troopers</dd>
            </div>
            <div>
              <dt>Red</dt>
              <dd>{state.red.troopers} troopers</dd>
            </div>
            <div>
              <dt>Rounds</dt>
              <dd>{state.blue.rounds}</dd>
            </div>
            <div>
              <dt>Charges</dt>
              <dd>{state.charges} of {CHARGES}</dd>
            </div>
            <div>
              <dt>Compartment</dt>
              <dd>
                {where?.name ?? "—"}
                {venting ? " · venting" : ""}
              </dd>
            </div>
            <div>
              <dt>Bridge</dt>
              <dd>
                {state.heldBy === "none" ? "not held" : `${sideName(state.heldBy)} · ${String(hold)}%`}
              </dd>
            </div>
          </dl>

          <p className="tkf-contact__log" aria-live="polite">
            {state.log[0] ?? ""}
          </p>

          <div className="tkf-contact__pad" role="group" aria-label="Thrust">
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Thrust forward"
              onPointerDown={press({ thrustX: 1 })} onPointerUp={release({ thrustX: 0 })} onPointerLeave={release({ thrustX: 0 })}
            >
              ▲
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Thrust left"
              onPointerDown={press({ thrustZ: -1 })} onPointerUp={release({ thrustZ: 0 })} onPointerLeave={release({ thrustZ: 0 })}
            >
              ◀
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Fire a burst"
              onPointerDown={press({ fire: true })} onPointerUp={release({ fire: false })} onPointerLeave={release({ fire: false })}
            >
              Fire
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Thrust right"
              onPointerDown={press({ thrustZ: 1 })} onPointerUp={release({ thrustZ: 0 })} onPointerLeave={release({ thrustZ: 0 })}
            >
              ▶
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Thrust back"
              onPointerDown={press({ thrustX: -1 })} onPointerUp={release({ thrustX: 0 })} onPointerLeave={release({ thrustX: 0 })}
            >
              ▼
            </button>
          </div>

          <div className="tkf-contact__actions">
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              onClick={() => {
                setHeld((current) => ({ ...current, breach: true }));
                window.setTimeout(() => {
                  setHeld((current) => ({ ...current, breach: false }));
                }, 200);
              }}
            >
              Breach this compartment
            </button>
            <button type="button" className="tkf-button" onClick={restart}>
              New boarding
            </button>
          </div>
        </div>
      </div>

      {state.over && result !== undefined && (
        <section className="tkf-section" aria-labelledby="boarding-result">
          <h2 id="boarding-result">
            {state.winner === "blue"
              ? "Blue holds the ship"
              : state.winner === "red"
                ? "The hull watch holds"
                : "Nobody holds"}
          </h2>
          <p>{reported}</p>
          <dl className="tkf-facts">
            <div>
              <dt>Troopers lost</dt>
              <dd>{String(Math.max(0, state.blue.startTroopers - state.blue.troopers))}</dd>
            </div>
            <div>
              <dt>Rounds spent</dt>
              <dd>{String(Math.max(0, state.blue.startRounds - state.blue.rounds))}</dd>
            </div>
            <div>
              <dt>Compartments vented</dt>
              <dd>{state.breached.length === 0 ? "none" : state.breached.join(", ")}</dd>
            </div>
            <div>
              <dt>Seed</dt>
              <dd>{String(state.seed)}</dd>
            </div>
          </dl>
          <p className="tkf-hint">
            The hand-off object, same schema as the yard: a boarding action is a contact the table can take back.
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

      <p className="tkf-hint">
        Vacuum is not a new rule: the bulkhead is terrain and the vent is a casualty source, so the same attack
        resolver still decides every burst. In vacuum the blue stand is{" "}
        {inVacuum(state, state.blue.x) ? "outside air" : "on air"}.
      </p>
    </div>
  );
}
