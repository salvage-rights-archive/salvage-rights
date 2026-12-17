import { useState } from "react";
import { tableInitiative, unitsInPlay, withInitiative } from "../../rules/as-table";
import type { TableInitiative, TableSide, TableState } from "../../rules/as-table";

const words = (side: TableSide, count: number): string => `${side === "us" ? "You move" : "They move"} ${String(count)}`;

/**
 * The turn's Initiative (ASCE pp. 31-32): each side's 2D6, typed or rolled, and how many units the other side has left. It names
 * the winner (a tie rolls again) and the Movement Phase order: the loser moves first, in proportion when the numbers are unequal.
 */
export default function AsInitiative({ table, change, roll2d6 }: { table: TableState; change: (next: TableState) => void; roll2d6: () => number }) {
  const [theirUnits, setTheirUnits] = useState(String(table.initiative?.theirUnits ?? unitsInPlay(table)));
  const [ours, setOurs] = useState(table.initiative ? String(table.initiative.ours) : "");
  const [theirs, setTheirs] = useState(table.initiative ? String(table.initiative.theirs) : "");
  const n = (text: string): number => Number.parseInt(text, 10);
  const valid = (text: string, low: number, high: number): boolean => Number.isInteger(n(text)) && n(text) >= low && n(text) <= high;
  const ready = valid(ours, 2, 12) && valid(theirs, 2, 12) && valid(theirUnits, 0, 999);
  const save = (o: string, t: string, u: string): void => {
    if (valid(o, 2, 12) && valid(t, 2, 12) && valid(u, 0, 999)) change(withInitiative(table, { ours: n(o), theirs: n(t), theirUnits: n(u) } satisfies TableInitiative));
  };
  const rollBoth = (): void => {
    const o = String(roll2d6());
    const t = String(roll2d6());
    setOurs(o);
    setTheirs(t);
    save(o, t, theirUnits);
  };
  const outcome = ready ? tableInitiative(table, { ours: n(ours), theirs: n(theirs), theirUnits: n(theirUnits) }) : null;
  return (
    <fieldset className="as-table__initiative">
      <legend>Initiative (ASCE pp. 31-32)</legend>
      <p className="bt-row__actions">
        <label htmlFor="as-init-ours">Your 2D6</label>{" "}
        <input id="as-init-ours" type="number" min={2} max={12} value={ours} onChange={(e) => { setOurs(e.target.value); save(e.target.value, theirs, theirUnits); }} />{" "}
        <label htmlFor="as-init-theirs">Their 2D6</label>{" "}
        <input id="as-init-theirs" type="number" min={2} max={12} value={theirs} onChange={(e) => { setTheirs(e.target.value); save(ours, e.target.value, theirUnits); }} />{" "}
        <label htmlFor="as-init-units">Their units left</label>{" "}
        <input id="as-init-units" type="number" min={0} value={theirUnits} onChange={(e) => { setTheirUnits(e.target.value); save(ours, theirs, e.target.value); }} />{" "}
        <button type="button" className="bt-button bt-button--secondary" onClick={rollBoth}>
          Roll both
        </button>
      </p>
      <p aria-live="polite">
        {outcome === null
          ? "Type or roll both sides' dice."
          : outcome.winner === "tie"
            ? "A tie: both sides roll again."
            : `${outcome.winner === "us" ? "You win" : "They win"}: the loser moves first. ${outcome.order.map((s) => words(s.side, s.count)).join(", then ")}.`}
      </p>
    </fieldset>
  );
}
