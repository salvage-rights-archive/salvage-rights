import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { MAX_TABLE_SEATS, TableServerBox, TableServerNotice, daysLeft, readCustomServer, tableJoinAddress } from "@salvage-rights/shared";
import { WAR_PACKS, warPackById, type WarPackId } from "../../table/games/war-pack-data";
import type { WarPackAction } from "../../table/games/war-packs";
import {
  createWarPackTable,
  warPackSeatCount,
  warPackTableAction,
  warPackTableRename,
  warPackTableView,
  type WarPackTableState,
} from "../../table/games/war-pack-table";
import {
  createRoom,
  joinRoom,
  nameRoom,
  readRoom,
  resetRoom,
  seatStore,
  sendAction,
  tableServerName,
  type RoomSnapshot,
} from "../../table/api";
import { SUCCESSION_HOME, SUCCESSION_WAR_PACKS } from "./SuccessionHomePage";
import WarPackBoard from "./WarPackBoard";

const POLL_MS = 2500;

interface Seated {
  code: string;
  seat: number;
  token: string;
}

function knownPack(id: string | null): WarPackId | null {
  return WAR_PACKS.some((pack) => pack.id === id) ? (id as WarPackId) : null;
}

function tableOf(room: RoomSnapshot | null): WarPackTableState | null {
  if (room === null || room.game !== "war-packs") return null;
  const state = room.state as unknown as WarPackTableState;
  return knownPack(state.packId) === null ? null : state;
}

/**
 * A war pack at a shared table: one seat for each side the pack plays, up to the eleven sides of The Shattered
 * Fortress. A player starts the table, the others join with the code, and each side gives its orders on its turn.
 */
export default function WarPackTablePage() {
  const [search] = useSearchParams();
  const [name, setName] = useState("");
  const [packId, setPackId] = useState<WarPackId>(() => knownPack(search.get("pack")) ?? "reunification");
  const [codeInput, setCodeInput] = useState(() => (search.get("code") ?? "").toUpperCase());
  const [seated, setSeated] = useState<Seated | null>(() => {
    const wanted = (search.get("code") ?? "").toUpperCase();
    const kept = wanted === "" ? null : seatStore.load(wanted);
    return kept === null ? null : { code: wanted, seat: kept.seat, token: kept.token };
  });
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  // What an order or a join was refused for stays until the next one. A failed read is kept apart, so that the next
  // good read clears only its own message.
  const [problem, setProblem] = useState("");
  const [readProblem, setReadProblem] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [daysToLive, setDaysToLive] = useState(0);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const alive = useRef(true);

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

  useEffect(() => {
    if (!seated) return;
    const first = setTimeout(() => {
      void refresh(seated);
    }, 0);
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void refresh(seated);
    }, POLL_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [seated, refresh]);

  const playerName = (fallback: string): string => (name.trim() === "" ? fallback : name.trim());

  const start = async () => {
    if (busy) return;
    const player = playerName("Player 1");
    setBusy(true);
    setProblem("");
    const state = createWarPackTable(packId, [player]);
    const seats = Math.min(warPackSeatCount(packId), MAX_TABLE_SEATS);
    const result = await createRoom("war-packs", player, state, seats);
    setBusy(false);
    if (!result.ok) {
      setProblem(result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    setSeated({ code: result.value.code, seat: result.value.seat, token: result.value.token });
    setStatus(`Table made for ${warPackById(packId).title}. Send the code to the other players.`);
  };

  const join = async (code: string) => {
    if (busy) return;
    const wanted = code.trim().toUpperCase();
    if (wanted.length !== 5) {
      setProblem("A room code is five characters.");
      return;
    }
    // A seat left on this tab is found again first, so leaving never needs a new chair.
    const kept = seatStore.load(wanted);
    if (kept !== null) {
      setBusy(true);
      const back = await readRoom(wanted, kept.token);
      setBusy(false);
      if (back.ok) {
        setSeated({ code: wanted, seat: kept.seat, token: kept.token });
        setStatus("You are back at the table.");
        setProblem("");
        return;
      }
      // Only a seat the server says is gone is dropped. Any other failure keeps it for the next try.
      if (back.status !== 403 && back.status !== 410) {
        setProblem(back.error);
        return;
      }
      seatStore.clear(wanted);
    }
    const player = playerName("Player 2");
    setBusy(true);
    setProblem("");
    const result = await joinRoom(wanted, player);
    setBusy(false);
    if (!result.ok) {
      setProblem(result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    const at = { code: result.value.code, seat: result.value.seat, token: result.value.token };
    setSeated(at);
    setStatus("You are at the table.");
    const snapshot = await readRoom(at.code, at.token);
    if (snapshot.ok && snapshot.value.game === "war-packs" && knownPack((snapshot.value.state as unknown as WarPackTableState).packId) !== null) {
      const table = warPackTableRename(
        snapshot.value.state as unknown as WarPackTableState,
        snapshot.value.seats.map((seat) => seat.name),
      );
      const written = await nameRoom(at.code, at.token, snapshot.value.version, table);
      if (written.ok) {
        await refresh(at);
      } else {
        setProblem(written.error);
      }
    }
  };

  const act = async (action: WarPackAction) => {
    if (!seated || room === null || busy) return;
    const table = tableOf(room);
    if (table === null) {
      setProblem("This room does not hold a war pack.");
      return;
    }
    const result = warPackTableAction(table, seated.seat, action);
    if (result.state === undefined) {
      setProblem(result.error ?? "That action cannot be taken.");
      return;
    }
    setBusy(true);
    setProblem("");
    const sent = await sendAction(seated.code, seated.token, room.version, { seat: seated.seat, id: action.type }, result.state);
    setBusy(false);
    if (!sent.ok) setProblem(sent.error);
    await refresh(seated);
  };

  const reset = async () => {
    if (!seated || room === null) return;
    setConfirmingReset(false);
    const table = tableOf(room);
    if (table === null) return;
    const fresh = createWarPackTable(table.packId, room.seats.map((seat) => seat.name));
    setBusy(true);
    setProblem("");
    const result = await resetRoom(seated.code, seated.token, room.version, fresh);
    setBusy(false);
    if (!result.ok) setProblem(result.error);
    await refresh(seated);
  };

  const leave = () => {
    // The token stays in this tab, so the same player can come back with the code. The seat is not freed for someone
    // else, because the server has no way to hand a side to a new person in the middle of a war.
    setSeated(null);
    setRoom(null);
    setReadProblem("");
    setStatus(seated === null ? "" : `You left room ${seated.code}. Your seat is kept; join with the code to return.`);
    setProblem("");
  };

  const shownProblem = problem !== "" ? problem : readProblem;
  const table = tableOf(room);
  const view = table !== null && seated !== null ? warPackTableView(table, seated.seat) : null;
  const pack = table !== null ? warPackById(table.packId) : null;

  if (seated !== null && room === null) {
    return (
      <div className="sr-page">
        <h1>War packs: shared table</h1>
        <p role="status">Opening the table…</p>
        {shownProblem !== "" && <p role="alert">{shownProblem}</p>}
      </div>
    );
  }

  if (seated === null || room === null || table === null || view === null || pack === null) {
    const chosen = warPackById(packId);
    return (
      <div className="sr-page">
        <h1>War packs: shared table</h1>
        <p className="bt-hint">
          Every side of the pack has a seat. Pick a pack, start the table, and send the five-character code to the other
          players. A pack seats two to eleven people, and each player gives the orders for one side on its turn.
        </p>
        <div role="alert" className="bt-problem">{shownProblem}</div>
        <p role="status">{status}</p>
        <section className="bt-section" aria-labelledby="war-table-start">
          <h2 id="war-table-start">Start or join a table</h2>
          <TableServerNotice />
          <TableServerBox />
          <p>
            <label htmlFor="war-table-name">Your name</label>
            <input
              id="war-table-name"
              value={name}
              onChange={(event) => { setName(event.target.value); }}
              maxLength={24}
              autoComplete="nickname"
            />
          </p>
          <p>
            <label htmlFor="war-table-pack">War pack</label>
            <select id="war-table-pack" value={packId} onChange={(event) => { setPackId(event.target.value as WarPackId); }}>
              {WAR_PACKS.map((row) => (
                <option key={row.id} value={row.id}>
                  {`${row.title} — ${row.years}, up to ${String(warPackSeatCount(row.id))} players`}
                </option>
              ))}
            </select>
          </p>
          <p className="bt-hint">
            {`${chosen.years}. ${String(warPackSeatCount(chosen.id))} seats. ${chosen.victory}`}
          </p>
          <p className="bt-row__actions">
            <button type="button" className="bt-button" disabled={busy} onClick={() => { void start(); }}>
              Start a table
            </button>
          </p>
          <p>
            <label htmlFor="war-table-code">Room code</label>
            <input
              id="war-table-code"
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
        <p className="bt-hint">A table is kept on a server, so every player sees the same war.</p>
        <p>
          <Link to={SUCCESSION_WAR_PACKS}>Back to the war packs</Link> ·{" "}
          <Link to={SUCCESSION_HOME}>Succession Wars</Link>
        </p>
      </div>
    );
  }

  const seatsHere = room.seats.filter((seat) => seat.joined).length;
  const freeSeats = room.seats.length - seatsHere;
  return (
    <div className="sr-page">
      <p>
        <Link to={SUCCESSION_WAR_PACKS}>War packs</Link> ·{" "}
        <Link to={SUCCESSION_HOME}>Succession Wars</Link>
      </p>
      <h1>{`${pack.title}: shared table`}</h1>
      <section className="bt-section" aria-labelledby="war-table-room">
        <h2 id="war-table-room">{`Room ${room.code}`}</h2>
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
          {seated.seat === 0 && (
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirmingReset(true); }}>
              Reset the table
            </button>
          )}
        </p>
        <p role="status">{status}</p>
        <p className="bt-hint">
          {`${String(seatsHere)} of ${String(room.seats.length)} players are here.`}
          {freeSeats > 0 ? " Send the code to the other players; a free seat takes the next side." : " Every seat is taken."}
        </p>
        {tableServerName() !== "" && <p className="bt-hint">{`Kept on ${tableServerName()}.`}</p>}
        <p className="bt-hint">
          {`A table is deleted after 14 days without a move. This one has ${String(daysToLive)} days left. It updates every ${String(POLL_MS / 1000)} seconds.`}
        </p>
        <ol>
          {view.seats.map((seat) => {
            const server = room.seats[seat.seat];
            return (
              <li key={seat.seat}>
                <strong>{server?.name === undefined || server.name === "" ? "Free seat" : server.name}</strong>
                {seat.seat === seated.seat ? " (you)" : ""} — {seat.sideName}
                {seat.active ? " — to move" : ""}
              </li>
            );
          })}
        </ol>
        {confirmingReset && (
          <div className="bt-confirm" role="group" aria-label="Confirm reset" onKeyDown={(event) => { if (event.key === "Escape") setConfirmingReset(false); }}>
            <p>Start this table again from the beginning? Every player loses the game so far.</p>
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
      <WarPackBoard
        state={table}
        canAct={view.canAct}
        onAction={(action) => { void act(action); }}
        problem={shownProblem === "" ? null : shownProblem}
        yourSideName={view.yourSideName}
        note={view.note}
      />
    </div>
  );
}
