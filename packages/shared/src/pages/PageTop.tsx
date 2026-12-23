// What every launcher, list and entry page starts with.
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Link, useNavigationType } from "react-router";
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

/** The long introduction, folded. */
export function About({ children }: { children: ReactNode }) {
  return (
    <details className="sr-about">
      <summary>About this page</summary>
      <div className="sr-about__body">{children}</div>
    </details>
  );
}
