import { useEffect, useId, useMemo, useRef, useState } from "react";
import { editionName } from "../../data/editions";
import type { Lack } from "../../rules/copy-edition";
import { copyTargets } from "../../rules/copy-edition";
import { dialogKeyDown } from "./dialog";

/**
 * "Copy to another edition": a modal dialog like the unsaved-changes question. It asks which edition (every offered edition but the unit's own), says what
 * that edition does not have before anything is made, and copies on confirm. Focus goes to the edition list on open and back to the button that opened it
 * on close; Escape closes it.
 */
export default function CopyEdition({
  name,
  editionId,
  family,
  lacksFor,
  leavesOff,
  targets: offered,
  onCopy,
  onClose,
}: {
  /** The unit's name, as the page shows it. */
  name: string;
  /** The edition the unit is built under now. */
  editionId: string;
  /** The unit's family (its unit type id: "mech", "omnimech", "vehicle"): only an edition that builds it is offered. */
  family: string;
  /** What the unit carries that the edition does not have. */
  lacksFor: (targetEditionId: string) => Lack[];
  /** True for a family whose copy cannot keep everything (it fills in or leaves off what the target holds differently): the dialog then says it carries what it can. */
  leavesOff?: boolean;
  /** The editions to offer where the family keeps its own list (the AeroTech editions are not in the ruleset registry); by default the registry list. */
  targets?: { id: string; name: string }[];
  onCopy: (targetEditionId: string) => void;
  onClose: () => void;
}) {
  const targets = offered ?? copyTargets(editionId, family);
  const [target, setTarget] = useState(targets[0]?.id ?? "");
  const lacks = useMemo(() => (target === "" ? [] : lacksFor(target)), [lacksFor, target]);
  const box = useRef<HTMLDivElement>(null);
  const select = useRef<HTMLSelectElement>(null);
  const titleId = useId();
  const selectId = useId();
  const listId = useId();
  useEffect(() => {
    const opener = document.activeElement;
    select.current?.focus();
    return () => {
      // Back to what opened the dialog; if that is gone (the page moved on to the copy), the page's heading takes it.
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      else document.querySelector<HTMLElement>("h1")?.focus();
    };
  }, []);
  const edition = target === "" ? "" : (targets.find((e) => e.id === target)?.name ?? editionName(target));
  return (
    <div className="bt-picker-backdrop">
      <div
        ref={box}
        className="bt-picker bt-confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={(event) => {
          dialogKeyDown(event, box.current, onClose);
        }}
      >
        <h2 id={titleId}>{`Copy ${name} to another edition`}</h2>
        <div className="bt-field">
          <label htmlFor={selectId}>Copy to</label>
          <select
            id={selectId}
            ref={select}
            value={target}
            aria-describedby={listId}
            onChange={(event) => {
              setTarget(event.target.value);
            }}
          >
            {targets.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
        <div id={listId} aria-live="polite">
          {lacks.length === 0 ? (
            <p>{`${edition} has everything this unit uses. The rules check may still find rules that book sets differently.`}</p>
          ) : (
            <>
              <p>{leavesOff ? `${edition} does not have the following. The copy carries what it can, and each line says what it leaves off or what you choose next.` : `${edition} does not have the following. The copy keeps each part and item, and its rules check names it.`}</p>
              <ul aria-label={`What ${edition} does not have`}>
                {lacks.map((lack) => (
                  <li key={`${lack.what}|${lack.why ?? ""}`}>
                    <strong>{lack.what}</strong>
                    {lack.why === undefined ? null : `: ${lack.why}`}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <span className="bt-actions">
          <button
            type="button"
            className="bt-button"
            onClick={() => {
              onCopy(target);
            }}
          >
            Make the copy
          </button>
          <button type="button" className="bt-button bt-button--secondary" onClick={onClose}>
            Cancel
          </button>
        </span>
      </div>
    </div>
  );
}
