// The special equipment of Level Three that a platoon or a suit may carry under Master Rules, Revised (Maximum Tech, Revised pp. 38-42): one checkbox for each piece the unit's level and kind offer, with the page that
// prints it and what it does to the price in our words. Hide, do not mark: what the level does not offer is not here, and equipment the record already holds stays so it can be taken off (the rules check speaks).
import type { ReactNode } from "react";
import type { UnitOption } from "../data/master-rules-units";

const money = (n: number): string => n.toLocaleString("en-US");

/** What an option does to the price, in our words ("twice the price", "10,000 C-bills a launcher"). */
export function optionCostText(option: UnitOption): string {
  const cost = option.cost;
  if (cost === "field-gun") return "the weapon's price and a ton of its ammunition, for each gun";
  if ("times" in cost) return `${cost.times === 2 ? "twice" : `${String(cost.times)} times`} the ${cost.last === true ? "cost" : "price"}`;
  if ("plus" in cost) return `adds ${money(cost.plus)} C-bills`;
  return `${money(cost.perLauncher)} C-bills a launcher`;
}

export default function ListedOptions({
  options,
  chosen,
  book,
  readOnly = false,
  onToggle,
  children,
}: {
  options: readonly UnitOption[];
  chosen: readonly string[];
  /** The book that lists them, as each label cites it. */
  book: string;
  readOnly?: boolean;
  onToggle: (id: string, on: boolean) => void;
  /** The fields an option that is on asks for (the Narc launchers, the field gun). */
  children?: ReactNode;
}) {
  if (options.length === 0) return null;
  return (
    <section className="bt-panel" aria-labelledby="listed-options">
      <h2 id="listed-options">Special equipment</h2>
      <div className="bt-grid">
        {options.map((o) => (
          <label key={o.id} className="bt-check bt-grid__wide" htmlFor={`field-option-${o.id}`}>
            <input
              id={`field-option-${o.id}`}
              type="checkbox"
              checked={chosen.includes(o.id)}
              disabled={readOnly}
              onChange={(event) => {
                onToggle(o.id, event.target.checked);
              }}
            />
            {`${o.name} (${book}, p. ${String(o.page)}): ${optionCostText(o)}`}
          </label>
        ))}
        {children}
      </div>
    </section>
  );
}
