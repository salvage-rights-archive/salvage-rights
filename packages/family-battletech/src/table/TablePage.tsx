import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { TableServerBox, TableServerNotice, daysLeft, readCustomServer, tableJoinAddress } from "@salvage-rights/shared";
import type { TableActionRequest, TableGameId } from "@salvage-rights/shared";
import { createRoom, joinRoom, readRoom, resetRoom, seatRequest, seatStore, sendAction, tableServerName } from "./api";
import type { RoomSnapshot } from "./api";
import { TABLE_GAMES } from "./games";
import TableLobby from "./TableLobby";

const POLL_MS = 2500;
/** A hidden page still says it is there, so a player who looks away is not taken for one who dropped. */
const HIDDEN_MS = 30 * 1000;

interface Seated {
  code: string;
  seat: number;
  token: string;
}

/**
 * One page for all four shared tables. The page keeps the room, the seat and the polling; the game supplies the
 * rules and the words. Both devices run the same game module, so the table they see is the same table.
 */
export default function TablePage({ gameId }: { gameId: TableGameId }) {
  const game = TABLE_GAMES[gameId];
  const [search] = useSearchParams();
  const [name, setName] = useState("");
  const [codeInput, setCodeInput] = useState(() => (search.get("code") ?? "").toUpperCase());
  // A reload, or the same tab coming back, finds its seat again before the first paint.
  const [seated, setSeated] = useState<Seated | null>(() => {
    const wanted = (search.get("code") ?? "").toUpperCase();
    const kept = wanted === "" ? null : seatStore.load(wanted);
    return kept === null ? null : { code: wanted, seat: kept.seat, token: kept.token };
  });
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  // What an action or a join was refused for stays until the next one. A failed read is kept apart, so that the next
  // good read clears only its own message.
  const [problem, setProblem] = useState("");
  const [readProblem, setReadProblem] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  // Worked out when the table is read, not while the page paints: the clock is not part of a render.
  const [daysToLive, setDaysToLive] = useState(0);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [wait, setWait] = useState(5);
  const alive = useRef(true);
  const lastRead = useRef(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const absorb = useCallback((snapshot: RoomSnapshot, seat: number) => {
    if (!alive.current) return;
    setRoom(snapshot);
    setDaysToLive(daysLeft(snapshot.updatedAt, Date.now()));
    // The same object when the seat is unchanged: a new one would restart the polling effect at once, every read.
    setSeated((current) => (current === null || current.seat === seat ? current : { ...current, seat }));
  }, []);

  const refresh = useCallback(
    async (at: Seated) => {
      lastRead.current = Date.now();
      const result = await readRoom(at.code, at.token);
      if (!alive.current) return;
      if (result.ok) {
        absorb(result.value, result.value.seat);
        setReadProblem("");
      } else if (result.status === 403) {
        seatStore.clear(at.code);
        setSeated(null);
        setRoom(null);
        setProblem("This tab is no longer at that table. Join again with the code.");
      } else if (result.status !== 0) {
        setReadProblem(result.error);
      }
    },
    [absorb],
  );

  // The table is read again while the page is open: a table is a document two devices share, not a live feed.
  useEffect(() => {
    if (!seated) return;
    // The first read runs from a timer as well: the table is read, not copied into state during the effect.
    const first = setTimeout(() => { void refresh(seated); }, 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" || Date.now() - lastRead.current >= HIDDEN_MS) void refresh(seated);
    }, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [seated, refresh]);

  const start = async () => {
    if (busy) return;
    const player = name.trim() === "" ? "Player 1" : name.trim();
    setBusy(true);
    setProblem("");
    const result = await createRoom(gameId, player, undefined, { wait });
    setBusy(false);
    if (!result.ok) {
      setProblem(result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    setSeated({ code: result.value.code, seat: result.value.seat, token: result.value.token });
    setStatus("Table made. Send the code to the other player.");
  };

  const join = async (code: string) => {
    if (busy) return;
    const wanted = code.trim().toUpperCase();
    if (wanted.length !== 5) {
      setProblem("A room code is five characters.");
      return;
    }
    // A seat left on this tab is found again first: a started game takes nobody new.
    const back = async (kept: { seat: number; token: string } | null): Promise<boolean> => {
      if (kept === null || !(await readRoom(wanted, kept.token)).ok) return false;
      seatStore.save(wanted, kept.seat, kept.token);
      setSeated({ code: wanted, seat: kept.seat, token: kept.token });
      setStatus("You are back at the table.");
      setProblem("");
      return true;
    };
    if (await back(seatStore.load(wanted))) return;
    const player = name.trim() === "" ? "Player 2" : name.trim();
    setBusy(true);
    setProblem("");
    const result = await joinRoom(wanted, player);
    setBusy(false);
    if (!result.ok) {
      // This device may have held a seat in a tab that has since closed.
      if (result.status === 409 && (await back(seatStore.kept(wanted)))) return;
      setProblem(result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    setSeated({ code: result.value.code, seat: result.value.seat, token: result.value.token });
    setStatus("You are at the table.");
  };

  const act = async (action: TableActionRequest) => {
    if (!seated || !room || busy) return;
    setBusy(true);
    setProblem("");
    const result = await sendAction(seated.code, seated.token, room.version, action);
    setBusy(false);
    if (!result.ok) setProblem(result.error);
    await refresh(seated);
  };

  const reset = async () => {
    if (!seated || !room) return;
    setConfirmingReset(false);
    setBusy(true);
    setProblem("");
    const result = await resetRoom(seated.code, seated.token, room.version);
    setBusy(false);
    if (!result.ok) setProblem(result.error);
    await refresh(seated);
  };

  const seatDo = async (what: "start" | "wait" | "computer", other?: number) => {
    if (!seated) return;
    setProblem("");
    const result = await seatRequest(seated.code, seated.token, what, other);
    if (!result.ok) setProblem(result.error);
    await refresh(seated);
  };

  const leave = () => {
    if (seated) void seatRequest(seated.code, seated.token, "leave");
    setSeated(null);
    setRoom(null);
    setStatus("");
    setProblem("");
    setReadProblem("");
  };

  const view = room ? game.view(room.state, seated?.seat ?? 0) : null;
  const other = room?.seats[seated?.seat === 0 ? 1 : 0];

  return (
    <div className="sr-page">
      <h1>{`${game.title}: shared table`}</h1>
      <p className="bt-hint">{game.blurb}</p>
      <div role="alert" className="bt-problem">
        {problem !== "" ? problem : readProblem}
      </div>
      <p role="status">{status}</p>

      {seated === null && (
        <section className="bt-section" aria-labelledby="table-start">
          <h2 id="table-start">Start or join a table</h2>
          <p>The table is kept on the server, so both players see the same state from different devices.</p>
          <TableServerNotice />
          <TableServerBox />
          <p>
            <label htmlFor="table-name">Your name</label>
            <input id="table-name" value={name} onChange={(event) => { setName(event.target.value); }} maxLength={24} autoComplete="nickname" />
          </p>
          <p>
            <label htmlFor="table-wait">Wait for the other player</label>
            <select id="table-wait" value={wait} onChange={(event) => { setWait(Number(event.target.value)); }}>
              {[2, 5, 10, 30].map((minutes) => (
                <option key={minutes} value={minutes}>{`${String(minutes)} minutes`}</option>
              ))}
            </select>
          </p>
          <p className="bt-row__actions">
            <button type="button" className="bt-button" disabled={busy} onClick={() => { void start(); }}>
              Start a table
            </button>
          </p>
          <p>
            <label htmlFor="table-code">Room code</label>
            <input
              id="table-code"
              value={codeInput}
              onChange={(event) => { setCodeInput(event.target.value.toUpperCase()); }}
              maxLength={5}
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
            />
          </p>
          <p className="bt-row__actions">
            <button type="button" className="bt-button bt-button--secondary" disabled={busy} onClick={() => { void join(codeInput); }}>
              Join the table
            </button>
          </p>
        </section>
      )}

      {seated !== null && room !== null && view !== null && (
        <>
          <section className="bt-section" aria-labelledby="table-room">
            <h2 id="table-room">{`Room ${room.code}`}</h2>
            <p>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  void navigator.clipboard?.writeText(room.code).then(
                    () => { setStatus(`Code ${room.code} copied.`); },
                    () => { setStatus(`The code is ${room.code}.`); },
                  );
                }}
              >
                Copy the code
              </button>{" "}
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  // The link names the server this table is on, so a friend who opens it is brought to the same one.
                  const link = tableJoinAddress(`${window.location.origin}${window.location.pathname}`, room.code, readCustomServer());
                  void navigator.clipboard?.writeText(link).then(
                    () => { setStatus("Join link copied. It names this table and its server."); },
                    () => { setStatus(`The join link is ${link}`); },
                  );
                }}
              >
                Copy the join link
              </button>{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={leave}>
                Leave
              </button>{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirmingReset(true); }}>
                Reset the table
              </button>
            </p>
            <p className="bt-hint">
              {`${room.seats[0]?.name ?? "Player 1"} holds the first seat and ${room.seats[1]?.name ?? "Player 2"} the second.`}
            </p>
            {tableServerName() !== "" && <p className="bt-hint">{`Kept on ${tableServerName()}.`}</p>}
            <p className="bt-hint">
              {`A table is deleted after 14 days without a move. This one has ${String(daysToLive)} days left.`}
            </p>
            <p className="bt-hint">
              {other?.joined === true
                ? `${other.name} is at this table. It updates every ${String(POLL_MS / 1000)} seconds.`
                : "One seat is free. Send the code to the other player."}
            </p>
            {confirmingReset && (
              <div className="bt-confirm" role="group" aria-label="Confirm reset" onKeyDown={(event) => { if (event.key === "Escape") setConfirmingReset(false); }}>
                <p>Start this table again from the beginning? Both players lose the game so far.</p>
                <span className="bt-row__actions">
                  <button type="button" className="bt-button" onClick={() => { void reset(); }}>
                    Reset
                  </button>
                  <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirmingReset(false); }}>
                    Keep playing
                  </button>
                </span>
              </div>
            )}
          </section>

          <TableLobby room={room} seat={seated.seat} onDo={(what, other) => { if (what !== "leave") void seatDo(what, other); }} />

          <section className="bt-section" aria-labelledby="table-view">
            <h2 id="table-view" aria-live="polite">
              {view.headline}
            </h2>
            {view.note !== undefined && <p className="bt-hint">{view.note}</p>}
            <ul>
              {view.seats.map((seatView, index) => (
                <li key={index}>
                  <strong>{`${seatView.name}${index === seated.seat ? " (you)" : ""}`}</strong>
                  <ul>
                    {seatView.lines.map((line, lineIndex) => (
                      <li key={lineIndex}>{line}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {room.started !== false && view.actions.length > 0 && (
              <p className="bt-row__actions">
                {view.actions.map((action, index) => (
                  <button
                    key={`${action.id}:${action.target ?? ""}:${String(index)}`}
                    type="button"
                    className="bt-button bt-button--secondary"
                    disabled={busy}
                    onClick={() => {
                      void act({ seat: seated.seat, id: action.id, target: action.target, value: action.value });
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </p>
            )}
          </section>

          <section className="bt-section" aria-labelledby="table-log">
            <h2 id="table-log">What happened</h2>
            {view.log.length === 0 ? <p>Nothing yet.</p> : <ol>{view.log.map((line, index) => <li key={index}>{line}</li>)}</ol>}
          </section>
        </>
      )}
    </div>
  );
}
