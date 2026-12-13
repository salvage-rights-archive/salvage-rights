/**
 * What a shared map board shows beside its hexes: while the players set up, both forces and each seat's acceptance of
 * them; once play has started, what happened, newest last.
 */
import type { BoardOrder } from "../../maps/board-actions";
import type { ClassicBoard } from "../../table/games/classic";
import { armourWords, describe, weaponsLine } from "./unitWords";

export interface BoardSetupProps {
  board: ClassicBoard;
  /** This device's seat, which is also its side. */
  seat: 0 | 1;
  sideNames: [string, string];
  /** Why the last acceptance was refused, or null. */
  problem: string | null;
  onOrder: (order: BoardOrder) => void;
}

export default function BoardSetup({ board, seat, sideNames, problem, onOrder }: BoardSetupProps) {
  if (board.phase !== "setup") {
    return (
      <section className="bt-section" aria-labelledby="map-log">
        <h2 id="map-log">What happened</h2>
        <ol className="bt-list" aria-live="polite" aria-label="What happened at the table">
          {(board.log ?? []).map((line, index) => (
            <li key={`${String(index)} ${line}`}>{line}</li>
          ))}
        </ol>
      </section>
    );
  }
  const accepted = board.accepted ?? [false, false];
  return (
    <section className="bt-section" aria-labelledby="map-forces">
      <h2 id="map-forces">The forces</h2>
      <p className="bt-hint">Check both forces, then accept them. The game starts when both players have, and any change asks both again.</p>
      {([0, 1] as const).map((side) => {
        const force = board.units.filter((unit) => unit.side === side);
        return (
          <div key={side} role="group" aria-label={`${sideNames[side]} forces`}>
            <h3>{sideNames[side]}</h3>
            {force.length === 0 ? (
              <p>No unit yet.</p>
            ) : (
              <ul className="bt-list">
                {force.map((unit) => (
                  <li key={`${String(unit.column)},${String(unit.row)}`}>
                    <span>{`${unit.name} (${describe(unit)})`}</span> <span className="bt-hint">{weaponsLine(unit)}</span>{" "}
                    <span className="bt-hint">{armourWords(unit)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p role="status">{accepted[side] ? `${sideNames[side]} has accepted.` : `Waiting for ${sideNames[side]}.`}</p>
          </div>
        );
      })}
      {(board.log ?? []).length > 0 && <p className="bt-hint">{board.log?.at(-1)}</p>}
      {problem !== null && <p role="alert">{problem}</p>}
      <p>
        <button type="button" className="bt-button" onClick={() => onOrder({ kind: "accept", on: !accepted[seat] })}>
          {accepted[seat] ? "Withdraw acceptance" : "Accept both forces"}
        </button>
      </p>
    </section>
  );
}
