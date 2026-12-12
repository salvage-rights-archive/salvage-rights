import { useEffect, useState } from "react";
import type { RoomSnapshot, SeatRequest } from "./api";

interface TableLobbyProps {
  room: RoomSnapshot;
  /** This device's seat. */
  seat: number;
  onDo: (what: SeatRequest, seat?: number) => void;
}

/**
 * What every shared table says about who is there: the waiting room before a game starts, and, once it has, a player
 * who has dropped. The one who is still there is asked whether to go on against the computer.
 */
export default function TableLobby({ room, seat, onDo }: TableLobbyProps) {
  const [now, setNow] = useState(() => Date.now());
  /** Dropped players this person chose to wait for, so the question is not asked again while they are gone. */
  const [waitingFor, setWaitingFor] = useState<readonly number[]>([]);
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  const nameOf = (index: number): string => room.seats[index]?.name || "Player " + String(index + 1);

  if (room.started === false) {
    const here = room.seats.filter((row) => row.joined).length;
    const count = `${String(here)} of ${String(room.seats.length)} players are here.`;
    const host = seat === 0;
    const left = (room.joinBy ?? 0) - now;
    const minutes = Math.ceil(left / 60000);
    const over = left <= 0;
    return (
      <section className="bt-section" aria-label="Waiting for players">
        <h2>Waiting for players</h2>
        <p role="status">
          {over
            ? `The waiting time is over. ${count}`
            : `${count} The wait has about ${String(minutes)} ${minutes === 1 ? "minute" : "minutes"} left.`}
        </p>
        <p className="bt-hint">The game starts when every seat is taken. Nobody new can join once it has started.</p>
        {over && !host && <p>{`${nameOf(0)} chooses whether to start now or wait longer.`}</p>}
        {over && host && !room.computer && <p>This table has no computer player yet, so it needs the other player.</p>}
        {host && (
          <p className="bt-row__actions">
            {room.computer === true && (
              <button type="button" className="bt-button" onClick={() => onDo("start", undefined)}>
                {over ? "Play against the computer" : "Start now with the computer"}
              </button>
            )}{" "}
            {over && (
              <button type="button" className="bt-button bt-button--secondary" onClick={() => onDo("wait", undefined)}>
                Keep waiting
              </button>
            )}
          </p>
        )}
      </section>
    );
  }

  const away = room.seats.flatMap((row, index) => (row.away === true && index !== seat ? [index] : []));
  // Forget a choice to wait once its player is back, so the next drop asks again.
  if (waitingFor.some((index) => !away.includes(index))) setWaitingFor(waitingFor.filter((index) => away.includes(index)));
  const asked = away.filter((index) => !waitingFor.includes(index));
  if (asked.length === 0) return null;
  const decider = room.seats.findIndex((row) => row.joined && row.computer !== true && row.away !== true);
  return (
    <section className="bt-section" aria-label="A player has dropped">
      {asked.map((index) => (
        <div key={index}>
          <p role="alert">{`${nameOf(index)} has dropped. They take their seat back if they return.`}</p>
          {room.computer !== true && <p>This table has no computer player yet, so it waits for them.</p>}
          {room.computer === true && seat !== decider && <p>{`${nameOf(decider)} chooses whether to continue against the computer.`}</p>}
          {room.computer === true && seat === decider && (
            <p className="bt-row__actions">
              <button type="button" className="bt-button" onClick={() => onDo("computer", index)}>
                Continue against the computer
              </button>{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={() => setWaitingFor([...waitingFor, index])}>
                Keep waiting
              </button>
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
