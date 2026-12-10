import { useState } from "react";
import { bookName } from "../data/editions";
import { rulesetOf } from "../data/rulesets";

const EDITION = "fourth-edition";

interface Listed {
  editionId?: string;
  tons: number;
}

/** The weight of the listed Fourth Edition 'Mechs: the only book that prints a tonnage limit (its sides are agreed by total weight). */
export const tonnageTotal = (units: readonly Listed[]): number => units.filter((u) => u.editionId === EDITION).reduce((sum, u) => sum + u.tons, 0);

/**
 * The Fourth Edition's tonnage limit (r.p38, Scenario 1 variations): the players agree a total weight and each side stays within it.
 * Shown beside the list, apart from the Battle Value hint. Battledroids, the Manual and the Compendium print no such limit.
 */
export default function TonnageLimit({ units }: { units: readonly Listed[] }) {
  const [typed, setTyped] = useState("");
  const own = rulesetOf(EDITION).rules;
  if (!units.some((u) => u.editionId === EDITION) || own?.balance?.kind !== "tonnage") return null;
  const total = tonnageTotal(units);
  const limit = typed.trim() === "" ? undefined : Number(typed);
  const over = limit === undefined || Number.isNaN(limit) ? undefined : total - limit;
  return (
    <div className="bt-hint" data-testid="tonnage-limit">
      <p>
        Fourth Edition tonnage limit ({bookName(own.book)}, p. {String(own.balance.page)}). Listed: {total} tons.
      </p>
      <label>
        Agreed tonnage limit{" "}
        <input type="number" min={0} inputMode="numeric" value={typed} onChange={(e) => setTyped(e.target.value)} />
      </label>
      {over !== undefined && <strong data-testid="tonnage-badge">{over <= 0 ? "Within limit" : `Over limit by ${String(over)} tons`}</strong>}
    </div>
  );
}
