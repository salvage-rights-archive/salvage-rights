// The tiles of the Archaeology-TRO: an emblem, a name and a line of facts, the whole tile one link to its own page.
// The emblems are drawn here in plain shapes, so no site's or author's own artwork is used.
import type { ReactNode } from "react";
import { Link } from "react-router";
import { BUILT_TEXT, initials } from "./archaeology";

const MARKS: Readonly<Record<string, ReactNode>> = {
  // A gear, for the mechanized industries.
  sampson: (
    <g fill="none" stroke="currentColor">
      <circle cx="24" cy="24" r="17" strokeWidth="6" strokeDasharray="6.68 6.67" />
      <circle cx="24" cy="24" r="11.5" strokeWidth="6" />
      <circle cx="24" cy="24" r="3" strokeWidth="2" />
    </g>
  ),
  // A rock standing in a sphere.
  pryderock: (
    <>
      <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M10 33 20 15l5 8 4-5 9 15z" fill="currentColor" />
    </>
  ),
  // A sun with the seven of its name.
  solaris7: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="currentColor" strokeWidth="5" strokeDasharray="3 6.95" />
      <circle cx="24" cy="24" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M18 17h12v3.5L24.5 32h-4l5.5-11.5h-8z" fill="currentColor" />
    </>
  ),
};

/** The green check of a built entry or family. */
export function BuiltMark() {
  return (
    <span className="ft-built" role="img" aria-label={BUILT_TEXT} title={BUILT_TEXT}>
      <svg viewBox="0 0 16 16" width="16" height="16" focusable="false" aria-hidden="true">
        <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function SiteEmblem({ id, built = false }: { id: string; built?: boolean }) {
  return (
    <span className={built ? "ft-emblem ft-emblem--built" : "ft-emblem"} aria-hidden="true">
      <svg viewBox="0 0 48 48" width="48" height="48" focusable="false">
        {MARKS[id]}
      </svg>
    </span>
  );
}

export function BayEmblem({ author, built = false }: { author: string; built?: boolean }) {
  return (
    <span className={built ? "ft-emblem ft-emblem--bay ft-emblem--built" : "ft-emblem ft-emblem--bay"} aria-hidden="true">
      {initials(author)}
    </span>
  );
}

export interface TileItem {
  readonly id: string;
  readonly to: string;
  readonly name: string;
  readonly meta: string;
  readonly emblem: ReactNode;
  /** Everything in it is built and in the game. */
  readonly built?: boolean;
}

export function Tiles({ items, labelledBy }: { items: readonly TileItem[]; labelledBy: string }) {
  return (
    <ul className="ft-tiles" aria-labelledby={labelledBy}>
      {items.map((item) => (
        <li key={item.id}>
          <Link className="ft-tile" to={item.to}>
            {item.emblem}
            <span className="ft-tile__text">
              <span className="ft-tile__name">
                {item.name}
                {item.built === true && <BuiltMark />}
              </span>{" "}
              <span className="ft-tile__meta">{item.meta}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
