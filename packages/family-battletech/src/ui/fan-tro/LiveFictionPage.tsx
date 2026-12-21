// Fan fiction, fanzines, comics and lore on sites that are still online: one list, by site, each work linked where it lives. The app keeps none of
// their text (owner ruling 2026-12-20): a live site should get the readers.
import { useState } from "react";
import { Link } from "react-router";
import { LIVE_FICTION } from "../../data/live-fiction";
import type { LiveFictionWork } from "../../data/live-fiction";
import { ARCHAEOLOGY_LEADS } from "../../data/archaeology-leads";
import { FAN_TRO_HOME, siteHref } from "./archaeology";
import "../classic.scss";
import "./fan-tro.scss";

const TOTAL = LIVE_FICTION.reduce((n, site) => n + site.works.length, 0);
const LEADS = new Set(ARCHAEOLOGY_LEADS.map((lead) => lead.id));

/** One work, linked on its site. */
export function LiveWork({ work: [title, credit, kind, url] }: { work: LiveFictionWork }) {
  return (
    <li>
      <a href={url} target="_blank" rel="noreferrer">
        {title}
      </a>
      <span className="ft-entry__meta">{[kind, credit].filter((part) => part !== "").join(" · ")}</span>
    </li>
  );
}

export default function LiveFictionPage() {
  const [query, setQuery] = useState("");
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== "");
  const match = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const shown = LIVE_FICTION.map((site) => ({ site, works: site.works.filter((work) => match(`${site.title} ${work.join(" ")}`)) })).filter(({ works }) => works.length > 0);
  const count = shown.reduce((n, { works }) => n + works.length, 0);
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={FAN_TRO_HOME}>
        <span aria-hidden="true">&larr; </span>Fan TROs
      </Link>
      <h1>Fan fiction on live sites</h1>
      <p className="ft-lead">
        {`Stories, fanzines, comics and lore by BattleTech fans, ${String(TOTAL)} works on ${String(LIVE_FICTION.length)} sites that are still online. `}
        Each link opens the work where its author or publisher keeps it: read it there. We keep none of their text in the app. None of these is
        OFFICIAL.
      </p>
      <div className="bt-field">
        <label htmlFor="ft-fiction-search">Search by title, author, kind or site</label>
        <input
          id="ft-fiction-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </div>
      <p role="status">{count === 0 ? "No work matches." : `${String(count)} ${count === 1 ? "work" : "works"} on ${String(shown.length)} ${shown.length === 1 ? "site" : "sites"}.`}</p>
      {shown.map(({ site, works }) => (
        <section key={site.id} className="ft-panel" aria-labelledby={`ft-fiction-${site.id}`}>
          <h2 id={`ft-fiction-${site.id}`}>{site.title}</h2>
          <p className="ft-links">
            <a className="bt-button bt-button--secondary" href={site.url} target="_blank" rel="noreferrer" aria-label={`${site.title}: the site`}>
              The site
            </a>
            {LEADS.has(site.id) && (
              <Link className="bt-button bt-button--secondary" to={siteHref(site.id)} aria-label={`${site.title}: its Archaeology-TRO page`}>
                Its Archaeology-TRO page
              </Link>
            )}
          </p>
          <ul className="ft-live-works" aria-label={`${site.title}: works`}>
            {works.map((work) => (
              <LiveWork key={work[3]} work={work} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
