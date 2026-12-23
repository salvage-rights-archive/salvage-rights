// One unit, item, rule or story, always in the same order: its name and maker, what it is, the ways to open it, the content, and where it came from.
import type { ReactNode } from "react";
import { useLocation } from "react-router";
import type { BackLink } from "./list-state";
import { Back, useStartAtTop } from "./PageTop";

interface Props {
  /** The list it belongs to. A reader who came from that list goes back to the same search and page. */
  readonly back: BackLink;
  readonly title: string;
  readonly by?: ReactNode;
  readonly line: string;
  readonly actions?: ReactNode;
  readonly children?: ReactNode;
  /** Where it came from, and where we found it. */
  readonly source?: ReactNode;
}

/** Where the reader was in this list, if that is where they came from. */
function cameFrom(state: unknown, to: string): string {
  const from = typeof state === "object" && state !== null && "from" in state ? state.from : undefined;
  return typeof from === "string" && from.split("?")[0] === to.split("?")[0] ? from : to;
}

export function EntryPage({ back, title, by, line, actions, children, source }: Props) {
  useStartAtTop();
  const { state } = useLocation();
  return (
    <div className="sr-page sr-entrypage">
      <Back to={cameFrom(state, back.to)} label={back.label} />
      <h1>{title}</h1>
      {by !== undefined && <p className="sr-entrypage__by">{by}</p>}
      <p className="sr-launcher__line">{line}</p>
      {actions !== undefined && <div className="sr-entrypage__actions">{actions}</div>}
      {children}
      {source !== undefined && (
        <section className="sr-entrypage__source" aria-label="Where it came from">
          <h2>Where it came from</h2>
          {source}
        </section>
      )}
    </div>
  );
}
