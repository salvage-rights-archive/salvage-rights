// The P2 contact: the infantry slice, played top-down. It is not a shooter renderer — it is the mission the shooter
// will sit inside, with every number coming from the engine (`contact/mission.ts`), which itself calls the table's
// `resolveAttack`. The page only draws state and collects intent, which is why it can be played with buttons, a
// keyboard or a thumb without changing what happens.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import {
  HOLD_SECONDS,
  MISSION_SECONDS,
  NO_INTENT,
  OBJECTIVE,
  OBJECTIVE_RADIUS_M,
  YARD_M,
  advance,
  createMission,
  resultOf,
  seededRng,
  type MissionState,
  type PlayerIntent,
  type Side,
} from "../contact/mission";
import { COVER_WALLS } from "../contact/mission";
import type { ContactResult } from "../contact/contract";
import { missionForContact } from "./contactIssue";
import { contactSummary } from "./contactResult";
import { tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

const TICK_S = 0.1;
const TICK_MS = TICK_S * 1000;

const randomSeed = (): number => Math.floor(Math.random() * 1_000_000_000);

const sideLabel = (side: Side | "none" | "draw"): string =>
  side === "blue" ? "Blue" : side === "red" ? "Red" : side === "draw" ? "Nobody" : "Nobody";

export default function ContactMissionPage(): ReactNode {
  const { storage } = useLibrary();
  const [seed, setSeed] = useState<number>(randomSeed);
  const [state, setState] = useState<MissionState>(() => createMission(seed));
  const [held, setHeld] = useState<PlayerIntent>(NO_INTENT);
  const [copied, setCopied] = useState(false);
  /** The battle's own contact, when Tacticalis issued one: its seed, its hex and its two stands. */
  const [issued, setIssued] = useState<ReturnType<typeof missionForContact>>();
  const intentRef = useRef<PlayerIntent>(held);
  const rngRef = useRef(seededRng(seed));
  const applied = useRef<string>("");

  // A contact issued from a battle takes over the yard: same seed, same hex, same troopers and rounds. Without one the
  // page is the P2 demo it has always been.
  useEffect(() => {
    if (storage === undefined) return;
    let cancelled = false;
    void storage.getPlay().then((record) => {
      if (cancelled) return;
      const pending = record?.contact;
      if (pending === undefined) return;
      const key = `${pending.battleId}:${String(pending.seed)}`;
      if (applied.current === key) return;
      applied.current = key;
      const next = missionForContact(pending);
      rngRef.current = seededRng(next.seed);
      setIssued(next);
      setSeed(next.seed);
      setState(createMission(next.seed, next.setup));
      setHeld(NO_INTENT);
      setCopied(false);
    });
    return () => {
      cancelled = true;
    };
  }, [storage]);

  useEffect(() => {
    intentRef.current = held;
  }, [held]);

  // One fixed tick, so the mission is a function of its seed and the player's intent rather than of the frame rate.
  useEffect(() => {
    if (state.over) return;
    const timer = window.setInterval(() => {
      setState((current) =>
        current.over ? current : advance(current, intentRef.current, TICK_S, rngRef.current),
      );
    }, TICK_MS);
    return () => {
      window.clearInterval(timer);
    };
  }, [state.over, seed]);

  const restart = useCallback(() => {
    // A real contact has one seed, and restarting it replays that seed rather than issuing a new fight.
    const next = issued?.seed ?? randomSeed();
    rngRef.current = seededRng(next);
    setSeed(next);
    setState(createMission(next, issued?.setup ?? {}));
    setHeld(NO_INTENT);
    setCopied(false);
  }, [issued]);

  // Keyboard: arrows or WASD to move, Space or Enter to fire, R to start again.
  useEffect(() => {
    const keys = new Set<string>();
    const sync = (): void => {
      const left = keys.has("a") || keys.has("arrowleft");
      const right = keys.has("d") || keys.has("arrowright");
      const up = keys.has("w") || keys.has("arrowup");
      const down = keys.has("s") || keys.has("arrowdown");
      setHeld({
        moveX: Number(right) - Number(left),
        moveZ: Number(down) - Number(up),
        fire: keys.has(" ") || keys.has("enter"),
      });
    };
    const onDown = (event: KeyboardEvent): void => {
      const key = event.key.toLowerCase();
      if ([" ", "enter", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
        event.preventDefault();
      }
      if (key === "r") {
        restart();
        return;
      }
      keys.add(key);
      sync();
    };
    const onUp = (event: KeyboardEvent): void => {
      keys.delete(event.key.toLowerCase());
      sync();
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [restart]);

  const press = (patch: Partial<PlayerIntent>) => () => {
    setHeld((current) => ({ ...current, ...patch }));
  };
  const release = (patch: Partial<PlayerIntent>) => () => {
    setHeld((current) => ({ ...current, ...patch }));
  };

  const result: ContactResult | undefined = useMemo(
    () =>
      state.over
        ? resultOf(state, {
            battleId: issued?.battleId ?? `contact-${String(seed)}`,
            hex: issued?.hex ?? "D4",
            scenarioId: "contact-yard",
          })
        : undefined,
    [state, seed, issued],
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

  const remaining = Math.max(0, Math.round(MISSION_SECONDS - state.seconds));
  const hold = Math.round((state.heldSeconds / HOLD_SECONDS) * 100);
  const lastLine = state.log[0] ?? "";

  return (
    <div className="sr-page tkf">
      <h1>Contact: the yard</h1>
      {issued !== undefined && (
        <p className="tkf-contact__issued" role="status">
          Playing the contact issued at <strong>{issued.hex}</strong> — battle {issued.battleId}, seed{" "}
          {String(issued.seed)}, {" "}
          {String(state.blue.startTroopers)} against {String(state.red.startTroopers)}. Copy the result back into that
          battle when it ends; its seed is what the table checks.
        </p>
      )}
      <p className="tkf-lead">
        A four-trooper fireteam against a red fireteam, over a marker in a 400-metre yard. Every burst
        is the table&apos;s own attack: armour, arcs and penetration are unchanged. Hold the marker for{" "}
        {HOLD_SECONDS} seconds, or put the other side down. Move with WASD or the arrows, fire with Space,
        and every control also works by touch.
      </p>

      <div className="tkf-contact">
        <div className="tkf-contact__board">
          <svg
            className="tkf-contact__yard"
            viewBox={`0 0 ${String(YARD_M)} ${String(YARD_M)}`}
            role="group"
            aria-label={`Contact yard, ${String(YARD_M)} metres square`}
          >
            <rect width={YARD_M} height={YARD_M} className="tkf-contact__ground" />
            {Array.from({ length: 8 }, (_, index) => {
              const at = (index + 1) * (YARD_M / 9);
              return (
                <g key={at}>
                  <line x1={at} y1={0} x2={at} y2={YARD_M} className="tkf-contact__grid" />
                  <line x1={0} y1={at} x2={YARD_M} y2={at} className="tkf-contact__grid" />
                </g>
              );
            })}

            {COVER_WALLS.map((wall) => (
              <line
                key={wall.id}
                x1={wall.x1}
                y1={wall.z1}
                x2={wall.x2}
                y2={wall.z2}
                className="tkf-contact__wall"
              />
            ))}

            <circle
              cx={OBJECTIVE.x}
              cy={OBJECTIVE.z}
              r={OBJECTIVE_RADIUS_M}
              className={`tkf-contact__objective tkf-contact__objective--${state.heldBy}`}
            />
            <text x={OBJECTIVE.x} y={OBJECTIVE.z - OBJECTIVE_RADIUS_M - 6} className="tkf-contact__label">
              marker
            </text>

            <g className="tkf-contact__stand tkf-contact__stand--blue" aria-hidden="true">
              <circle cx={state.blue.x} cy={state.blue.z} r={9} />
              <text x={state.blue.x + 13} y={state.blue.z + 4}>
                Blue · {state.blue.troopers}/{state.blue.startTroopers}
              </text>
            </g>
            <g className="tkf-contact__stand tkf-contact__stand--red" aria-hidden="true">
              <circle cx={state.red.x} cy={state.red.z} r={9} />
              <text x={state.red.x + 13} y={state.red.z + 4}>
                Red · {state.red.troopers}/{state.red.startTroopers}
              </text>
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
              <dt>Marker</dt>
              <dd>
                {state.heldBy === "none" ? "contested" : `${sideLabel(state.heldBy)} holding`}
                {state.heldBy === "none" ? "" : ` · ${String(hold)}%`}
              </dd>
            </div>
          </dl>

          <p className="tkf-contact__log" aria-live="polite">
            {lastLine}
          </p>

          <div className="tkf-contact__pad" role="group" aria-label="Movement">
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Move north"
              onPointerDown={press({ moveZ: -1 })} onPointerUp={release({ moveZ: 0 })} onPointerLeave={release({ moveZ: 0 })}
            >
              ↑
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Move west"
              onPointerDown={press({ moveX: -1 })} onPointerUp={release({ moveX: 0 })} onPointerLeave={release({ moveX: 0 })}
            >
              ←
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Fire a burst"
              onPointerDown={press({ fire: true })} onPointerUp={release({ fire: false })} onPointerLeave={release({ fire: false })}
            >
              Fire
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Move east"
              onPointerDown={press({ moveX: 1 })} onPointerUp={release({ moveX: 0 })} onPointerLeave={release({ moveX: 0 })}
            >
              →
            </button>
            <button type="button" className="tkf-button tkf-button--quiet" aria-label="Move south"
              onPointerDown={press({ moveZ: 1 })} onPointerUp={release({ moveZ: 0 })} onPointerLeave={release({ moveZ: 0 })}
            >
              ↓
            </button>
          </div>

          <button type="button" className="tkf-button" onClick={restart}>
            New contact
          </button>
        </div>
      </div>

      {result !== undefined && (
        <section className="tkf-section" aria-labelledby="contact-result">
          <h2 id="contact-result">
            {state.winner === "blue" ? "Blue holds the yard" : state.winner === "red" ? "The red fireteam holds" : "Nobody holds"}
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
              <dt>Time</dt>
              <dd>{String(result.durationSeconds)} s</dd>
            </div>
            <div>
              <dt>Seed</dt>
              <dd>{String(state.seed)}</dd>
            </div>
          </dl>
          <p className="tkf-hint">
            This is the hand-off object, unchanged from the schema Tacticalis accepts. Copy it to take the
            result back to the table.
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
