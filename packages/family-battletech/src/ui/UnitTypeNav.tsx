// The one control that switches the Classic home (and its Mordel import) from one kind of unit to another. Links, not a list that acts on each arrow key:
// the current kind is marked by aria-current and by its filled button, so colour is not the only sign.
import { Link } from "react-router";
import { CLASSIC_TYPES } from "./classicTypes";
import type { ClassicType } from "./classicTypes";

export default function UnitTypeNav({ current, href }: { current: ClassicType; href: (type: ClassicType) => string }) {
  return (
    <nav className="bt-typenav" aria-labelledby="bt-typenav-label">
      <p id="bt-typenav-label" className="bt-typenav__label">
        Kind of unit
      </p>
      <ul>
        {CLASSIC_TYPES.map((row) => (
          <li key={row.id}>
            <Link className={row.id === current ? "bt-button" : "bt-button bt-button--secondary"} to={href(row.id)} aria-current={row.id === current ? "page" : undefined}>
              {row.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
