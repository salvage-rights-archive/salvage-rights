// What every launcher, list and entry page starts with.
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Link, useLocation, useNavigationType } from "react-router";
import type { BackLink } from "./list-state";

/** A page opened from a link starts at its top. Back and Forward are left to the browser, which returns to where the reader was. */
export function useStartAtTop(): void {
  const how = useNavigationType();
  useEffect(() => {
    if (how === "PUSH") window.scrollTo(0, 0);
    // Only when the page opens: a list that changes its own address must not jump.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export function Back({ to, label }: BackLink) {
  return (
    <Link className="sr-back" to={to}>
      <span aria-hidden="true">&larr; </span>
      {label}
    </Link>
  );
}

/** What a list row's link carries: the list's address as the reader left it, and its title. */
export interface FromList {
  readonly from: string;
  readonly label: string;
}

/** An entry's way back: the list the reader came from, at the same search and page, or else the list it belongs to. */
export function BackToList(own: BackLink) {
  const state = useLocation().state as Partial<FromList> | null;
  return typeof state?.from === "string" && typeof state.label === "string" ? <Back to={state.from} label={state.label} /> : <Back {...own} />;
}

/** The long introduction, folded. */
export function About({ children }: { children: ReactNode }) {
  return (
    <details className="sr-about">
      <summary>About this page</summary>
      <div className="sr-about__body">{children}</div>
    </details>
  );
}
