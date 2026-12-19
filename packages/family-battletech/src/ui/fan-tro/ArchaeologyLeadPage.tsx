// One found site on a page of its own: where it was, who the site credits, and how much of each kind of work it holds. Nothing from it is built yet.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { FAN_TRO_HOME, bayHref, leadKinds, leadMeta, leadState, leadWiring } from "./archaeology";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import { StateMark, wiringWords } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

type Titles = Readonly<Partial<Record<LeadKind, readonly string[]>>>;

/** One kind's titles, folded away until opened. A filter that matches opens the groups it matches. */
function TitleGroup({ kind, count, titles, query }: { kind: LeadKind; count: number; titles: readonly string[]; query: string }) {
  const needle = query.trim().toLowerCase();
  const shown = needle === "" ? titles : titles.filter((title) => title.toLowerCase().includes(needle));
  if (needle !== "" && shown.length === 0) return null;
  return (
    <details className="ft-titles" open={needle !== "" ? true : undefined}>
      <summary>{needle === "" ? `${kind} (${String(count)})` : `${kind} (${String(shown.length)} of ${String(count)})`}</summary>
      <ul>
        {shown.map((title, i) => (
          <li key={i}>{title}</li>
        ))}
      </ul>
    </details>
  );
}

export default function ArchaeologyLeadPage({ lead }: { lead: ArchaeologyLead }) {
  const [query, setQuery] = useState("");
  const kinds = leadKinds(lead);
  const fields: Field[] = [
    { label: "Credited to", value: lead.credit },
    { label: "Status", value: lead.offline === true ? "No longer online" : "Still online" },
    { label: "Original address", value: lead.url },
    { label: "In our games", value: wiringWords(leadWiring(lead)) },
  ];
  const [titles, setTitles] = useState<Titles | undefined>(undefined);
  useEffect(() => {
    let live = true;
    void import("../../data/archaeology-lead-titles").then((module) => {
      if (live) setTitles(module.LEAD_TITLES[lead.id] ?? {});
    });
    return () => {
      live = false;
    };
  }, [lead.id]);
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={FAN_TRO_HOME}>
        <span aria-hidden="true">&larr; </span>Fan TROs
      </Link>
      <div className="ft-banner">
        <BayEmblem author={lead.title.replace(/\s*[(（].*$/, "").trim() || lead.title} state={leadState(lead)} />
        <div>
          <div className="ft-headed">
            <h1>{lead.title}</h1>
            <StateMark state={leadState(lead)} />
          </div>
          <p className="ft-banner__meta">{leadMeta(lead)}</p>
        </div>
      </div>
      <section className="ft-panel" aria-labelledby="ft-lead-about">
        <h2 id="ft-lead-about">Where it came from</h2>
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={lead.url} target="_blank" rel="noreferrer">
            Original page
          </a>
          {lead.archive !== undefined && (
            <a className="bt-button bt-button--secondary" href={lead.archive} target="_blank" rel="noreferrer">
              Archive capture
            </a>
          )}
          {lead.bay !== undefined && (
            <Link className="bt-button bt-button--secondary" to={bayHref(lead.bay)}>
              Its Solaris7 bay
            </Link>
          )}
        </p>
        <Fields fields={fields} />
      </section>
      <section aria-labelledby="ft-lead-works">
        <h2 id="ft-lead-works">What is there</h2>
        {kinds.length === 0 ? (
          <p id="ft-lead-works-none">No works are counted here.</p>
        ) : (
          <ul className="ft-key" aria-labelledby="ft-lead-works">
            {kinds.map(([kind, count]) => (
              <li key={kind}>{`${kind}: ${String(count)}`}</li>
            ))}
          </ul>
        )}
        {titles === undefined && kinds.length > 0 && <p role="status">Loading titles…</p>}
        {titles !== undefined && <input
            className="ft-leads__filter"
            type="search"
            aria-label="Filter titles"
            placeholder="Filter titles"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />}
        {titles !== undefined &&
          kinds.map(([kind, count]) => (
            <TitleGroup key={kind} kind={kind} count={count} titles={titles[kind] ?? []} query={query} />
          ))}
      </section>
    </div>
  );
}
