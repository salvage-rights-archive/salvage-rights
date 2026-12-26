// What is around every BattleTech page: the look (frame.scss) and the bar of the five areas, with the parts of the Fan TROs under it. The host keeps it on
// the screen while a page loads (FamilyManifest.frame).
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { AREAS, FAN_PARTS, FRONT_PAGE, areaOf, isOn } from "./areas";
import "./frame.scss";

function Item({ name, to, current }: { name: string; to: string; current: boolean }) {
  return (
    <li>
      <Link to={to} aria-current={current ? "true" : undefined}>
        {name}
      </Link>
    </li>
  );
}

export default function BattletechFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const area = areaOf(pathname);
  const part = area === "fan-tros" ? FAN_PARTS.find(({ pages }) => isOn(pages, pathname)) : undefined;
  return (
    <div className="bt-frame">
      <div className="bt-areas">
        <Link className="bt-areas__name" to={FRONT_PAGE}>
          BattleTech
        </Link>
        <nav aria-label="BattleTech">
          <ul>
            {AREAS.map(({ id, name, to }) => (
              <Item key={id} name={name} to={to} current={id === area} />
            ))}
          </ul>
        </nav>
      </div>
      {area === "fan-tros" && (
        <nav className="bt-parts" aria-label="Fan TROs">
          <ul>
            {FAN_PARTS.map(({ name, to, pages }) => (
              <Item key={name} name={name} to={to} current={isOn(pages, pathname)} />
            ))}
          </ul>
        </nav>
      )}
      {part?.lists !== undefined && (
        <nav className="bt-parts bt-parts--lists" aria-label={part.name}>
          <ul>
            {part.lists.map(({ name, to, pages }) => (
              <Item key={name} name={name} to={to} current={isOn(pages, pathname)} />
            ))}
          </ul>
        </nav>
      )}
      {children}
    </div>
  );
}
