// One found site on a page of its own: where it was, who the site credits, and how much of each kind of work it holds. Few have anything built yet:
// one that has links to it, and one whose own files our import reads says how to bring them in.
import { BackToList, DigestStatus, useDigest } from "@salvage-rights/shared";
import { Link } from "react-router";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { DRAGONS_HOBBIES, DRAGONS_HOBBIES_ID, HEDGEHOG_ID } from "../../data/dragons-hobbies";
import { DRAGONS_HOBBIES_UNITS } from "../../data/dragons-hobbies-units";
import { LIVE_FICTION } from "../../data/live-fiction";
import { FAN_UNITS_PAGE, LIVE_FICTION_PAGE, SITES_PAGE, bayHref, gearHref, leadDigest, leadKinds, leadMeta, leadState, leadWiring, ruleHref } from "./archaeology";
import { LiveWork } from "./LiveFictionPage";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import TitleGroups from "./TitleGroups";
import { StateMark, wiringWords } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

/** Where the work of a site that is built in is. */
const IN_THE_APP: Readonly<Record<string, readonly (readonly [label: string, to: string])[]>> = {
  [DRAGONS_HOBBIES_ID]: [
    [`Its ${String(DRAGONS_HOBBIES_UNITS.length)} 'Mechs`, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(DRAGONS_HOBBIES)}`],
    ["The Hedgehog", gearHref(`${HEDGEHOG_ID}-is`)],
    ["Its table rules", ruleHref(DRAGONS_HOBBIES_ID)],
  ],
};

type Titles = Readonly<Partial<Record<LeadKind, readonly string[]>>>;

export default function ArchaeologyLeadPage({ lead }: { lead: ArchaeologyLead }) {
  const kinds = leadKinds(lead);
  const fields: Field[] = [
    { label: "Credited to", value: lead.credit },
    { label: "Status", value: lead.offline === true ? "No longer online" : "Still online" },
    { label: "Original address", value: lead.url },
    { label: "In our games", value: lead.importable === undefined ? wiringWords(leadWiring(lead)) : "Not kept here: its files can be imported." },
  ];
  const built = IN_THE_APP[lead.id];
  const { data: titles, problem, retry } = useDigest<Titles>(leadDigest(lead));
  // Fiction on a site that is still online is linked there, not kept here.
  const fiction = lead.offline === true ? undefined : LIVE_FICTION.find((site) => site.id === lead.id);
  return (
    <div className="sr-page ft-page">
      <BackToList to={SITES_PAGE} label="Recovered sites" />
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
      {built !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-lead-built">
          <h2 id="ft-lead-built">In the app</h2>
          <p className="ft-links">
            {built.map(([label, to]) => (
              <Link key={to} className="bt-button bt-button--secondary" to={to}>
                {label}
              </Link>
            ))}
          </p>
        </section>
      )}
      {lead.importable !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-lead-import">
          <h2 id="ft-lead-import">Bring its designs into the app</h2>
          <p>The site still gives these away as Heavy Metal files, so we link them and keep no copy. The app reads every one.</p>
          <ol>
            <li>Open a design&apos;s page below and download its .zip file.</li>
            <li>Unpack it: the app reads the .hmp or .hmv file inside, not the .zip.</li>
            <li>
              Choose that file in the import on the Classic BattleTech home page: <Link to="/battletech/classic/home">&apos;Mechs</Link> for .hmp,{" "}
              <Link to="/battletech/classic/home?type=vehicle">vehicles</Link> for .hmv.
            </li>
          </ol>
          <ul className="ft-live-works" aria-labelledby="ft-lead-import">
            {lead.importable.map(([design, page]) => (
              <li key={page}>
                <a href={page} target="_blank" rel="noreferrer">
                  {design}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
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
            in <Link to={LIVE_FICTION_PAGE}>Fan fiction</Link>.
          </p>
          <ul className="ft-live-works" aria-labelledby="ft-lead-fiction">
            {fiction.works.map((work) => (
              <LiveWork key={work[3]} work={work} language={fiction.language} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
