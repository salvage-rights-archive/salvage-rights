// One found site on a page of its own: where it was, who the site credits, and how much of each kind of work it holds. Nothing from it is built yet.
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { Link } from "react-router";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { LIVE_FICTION } from "../../data/live-fiction";
import { FAN_TRO_HOME, LIVE_FICTION_PAGE, bayHref, leadDigest, leadKinds, leadMeta, leadState, leadWiring } from "./archaeology";
import { LiveWork } from "./LiveFictionPage";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import TitleGroups from "./TitleGroups";
import { StateMark, wiringWords } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

type Titles = Readonly<Partial<Record<LeadKind, readonly string[]>>>;

export default function ArchaeologyLeadPage({ lead }: { lead: ArchaeologyLead }) {
  const kinds = leadKinds(lead);
  const fields: Field[] = [
    { label: "Credited to", value: lead.credit },
    { label: "Status", value: lead.offline === true ? "No longer online" : "Still online" },
    { label: "Original address", value: lead.url },
    { label: "In our games", value: wiringWords(leadWiring(lead)) },
  ];
  const { data: titles, problem, retry } = useDigest<Titles>(leadDigest(lead));
  // Fiction on a site that is still online is linked there, not kept here.
  const fiction = lead.offline === true ? undefined : LIVE_FICTION.find((site) => site.id === lead.id);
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
        {titles === undefined && kinds.length > 0 && <DigestStatus what="the titles" problem={problem} retry={retry} />}
        {titles !== undefined && (
          <TitleGroups groups={kinds.map(([kind, count]) => ({ key: kind, label: kind, count, titles: titles[kind] ?? [] }))} />
        )}
      </section>
      {fiction !== undefined && (
        <section aria-labelledby="ft-lead-fiction">
          <h2 id="ft-lead-fiction">{`Read it on the site (${String(fiction.works.length)})`}</h2>
          <p>
            Fiction and lore from this site, linked where it lives: the site is still online, so we keep none of its text. Every site&apos;s is listed
            in <Link to={LIVE_FICTION_PAGE}>Fan fiction on live sites</Link>.
          </p>
          <ul className="ft-live-works" aria-labelledby="ft-lead-fiction">
            {fiction.works.map((work) => (
              <LiveWork key={work[3]} work={work} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
