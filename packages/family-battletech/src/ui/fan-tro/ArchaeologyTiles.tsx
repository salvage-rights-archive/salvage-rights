// The tiles of the Archaeology-TRO: an emblem, a name and a line of facts, the whole tile one link to its own page.
// The emblems are drawn here in plain shapes, so no site's or author's own artwork is used.
import type { ReactNode } from "react";
import { Link } from "react-router";
import { initials } from "./archaeology";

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

export function SiteEmblem({ id }: { id: string }) {
  return (
    <span className="ft-emblem" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="48" height="48" focusable="false">
        {MARKS[id]}
      </svg>
    </span>
  );
}

export function BayEmblem({ author }: { author: string }) {
  return (
    <span className="ft-emblem ft-emblem--bay" aria-hidden="true">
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
}

export function Tiles({ items, labelledBy }: { items: readonly TileItem[]; labelledBy: string }) {
  return (
    <ul className="ft-tiles" aria-labelledby={labelledBy}>
      {items.map((item) => (
        <li key={item.id}>
          <Link className="ft-tile" to={item.to}>
            {item.emblem}
            <span className="ft-tile__text">
              <span className="ft-tile__name">{item.name}</span> <span className="ft-tile__meta">{item.meta}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
