// An area's own page: a heading, one line, and a panel for each group of links.
import { useId } from "react";
import { Link } from "react-router";
import type { NavItem } from "./areas";

export interface HubSection {
  readonly name: string;
  readonly line?: string;
  readonly links: readonly NavItem[];
}

function Section({ name, line, links }: HubSection) {
  const id = useId();
  return (
    <section className="bt-hub__section" aria-labelledby={id}>
      <h2 id={id}>{name}</h2>
      {line !== undefined && <p>{line}</p>}
      <ul>
        {links.map((link) => (
          <li key={link.name}>
            <Link to={link.to}>{link.name}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HubPage({ title, line, sections }: { title: string; line: string; sections: readonly HubSection[] }) {
  return (
    <div className="sr-page bt-hub">
      <h1>{title}</h1>
      <p className="bt-hub__line">{line}</p>
      <div className="bt-hub__sections">
        {sections.map((section) => (
          <Section key={section.name} {...section} />
        ))}
      </div>
    </div>
  );
}
