// What the naming rule says when Save is pressed (rules/layout-match.ts): another model of the chassis already has this layout, and is offered;
// or the name is held by another layout, and the next number is proposed. The player may save the design as it is all the same.
import { useId } from "react";
import type { LayoutAdvice } from "../../rules/layout-match";

export default function LayoutAdvicePanel({ advice, model, onOpen, onRename, onKeep, onCancel }: { advice: LayoutAdvice; model: string; onOpen: (id: string) => void; onRename: (model: string) => void; onKeep: () => void; onCancel: () => void }) {
  const headingId = useId();
  const { match, rename, clashes } = advice;
  return (
    <section className="bt-notes" aria-labelledby={headingId} data-testid="layout-advice">
      <h2 id={headingId}>{match ? "This design is already in the list" : "This name is taken by another layout"}</h2>
      {match && (
        <p>{`${match.chassis} ${match.model} (${match.source}) has the same armor, structure, engine and the same weapons and equipment in the same locations.`}</p>
      )}
      {clashes.length > 0 && (
        <p>
          {`${clashes.map((d) => `${d.chassis} ${d.model} (${d.source})`).join("; ")} ${clashes.length === 1 ? "has" : "have"} the name ${model} with another layout.`}
          {rename ? ` Proposed name: ${rename}.` : ""}
        </p>
      )}
      <div className="bt-actions">
        {match && (
          <button type="button" className="bt-button" onClick={() => { onOpen(match.id); }}>
            {`Open ${match.chassis} ${match.model}`}
          </button>
        )}
        {rename && (
          <button type="button" className={match ? "bt-button bt-button--secondary" : "bt-button"} onClick={() => { onRename(rename); }}>
            {`Rename to ${rename} and save`}
          </button>
        )}
        <button type="button" className="bt-button bt-button--secondary" onClick={onKeep}>
          Save as it is
        </button>
        <button type="button" className="bt-button bt-button--secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </section>
  );
}
