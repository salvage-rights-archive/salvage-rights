import { useState } from "react";
import type { Dispatch, DispatchKind } from "@salvage-rights/shared";

const KIND_WORDS: Record<DispatchKind, string> = { patched: "Patched", found: "Found", added: "Added", news: "News" };

/** How many dispatches the tile shows at first: the newest, so the list stays a glance; the rest wait behind a button. */
export const DISPATCHES_SHOWN = 10;

function dayOf(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  if (year === undefined || month === undefined || day === undefined) return date;
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Dig Dispatches: a family's latest news on its tile, closed until pressed. Each line says what was patched and why,
 * what was found and where, or what was added. The list is written by hand in the family's manifest, newest first.
 */
export function DigDispatches({ familyName, dispatches }: { familyName: string; dispatches: Dispatch[] | undefined }) {
  const [all, setAll] = useState(false);
  if (dispatches === undefined || dispatches.length === 0) return null;
  const shown = all ? dispatches : dispatches.slice(0, DISPATCHES_SHOWN);
  const older = dispatches.length - shown.length;
  // The summary's accessible name must start with its visible text (WCAG 2.5.3, axe label-content-name-mismatch).
  const latest = dayOf(shown[0]?.date ?? "");
  return (
    <details className="sr-dispatches" data-testid="dig-dispatches">
      <summary aria-label={`Dig Dispatches latest ${latest}, ${familyName}`}>
        Dig Dispatches <span className="sr-dispatches__latest">latest {latest}</span>
      </summary>
      <ol className="sr-dispatches__list">
        {shown.map((dispatch) => (
          <li key={`${dispatch.date}-${dispatch.title}`} className="sr-dispatches__item" data-kind={dispatch.kind}>
            <p className="sr-dispatches__head">
              <span className="sr-dispatches__kind">{KIND_WORDS[dispatch.kind]}</span>{" "}
              <time dateTime={dispatch.date}>{dayOf(dispatch.date)}</time>
            </p>
            <p className="sr-dispatches__title">{dispatch.title}</p>
            <p className="sr-dispatches__text">{dispatch.text}</p>
          </li>
        ))}
      </ol>
      {older > 0 && (
        <button
          type="button"
          className="sr-dispatches__more"
          onClick={() => {
            setAll(true);
          }}
        >
          Show {older} older
        </button>
      )}
    </details>
  );
}
