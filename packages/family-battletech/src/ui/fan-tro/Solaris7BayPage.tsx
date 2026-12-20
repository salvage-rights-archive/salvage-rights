// One author's bay from Solaris7: that author's space, with every work of theirs saved from the forum.
import { Fragment } from "react";
import { Link, useSearchParams } from "react-router";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import type { Solaris7BayDigest } from "../../data/solaris7-bays";
import { SOLARIS7_HOME, bayByAuthor, bayMeta } from "./archaeology";
import { CommandList, Solaris7WorkEntry } from "./ArchaeologyEntries";
import { OwnersNote } from "./OwnersNote";
import { BayEmblem } from "./ArchaeologyTiles";
import { groupByChassis } from "./chassis-groups";
import { StateMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

/** What the bay holds, once its digest is here. */
function Contents({ digest: { bay, commands } }: { digest: Solaris7BayDigest }) {
  const sections = [...new Set(bay.works.map((work) => work.section))];
  return (
    <>
      <section aria-labelledby="ft-bay-works">
        <h2 id="ft-bay-works">{`Works (${String(bay.works.length)})`}</h2>
        {bay.about !== undefined && <p>{bay.about}</p>}
        {bay.links !== undefined && (
          <p className="ft-links">
            {bay.links.map((link) => (
              <a key={link.url} className="bt-button bt-button--secondary" href={link.url} target="_blank" rel="noreferrer">
                {link.label}
              </a>
            ))}
          </p>
        )}
        {sections.map((section) => (
          <Fragment key={section ?? ""}>
            {section !== undefined && <h3>{section}</h3>}
            <ul className="ft-entries" aria-label={section}>
              {groupByChassis(bay.works.filter((work) => work.section === section), (work) => work.unit ?? { chassis: work.id, type: "Thread", mass: "" }).map((group) => (
                <li key={group.key}>
                  <Solaris7WorkEntry group={group} author={bay.author} />
                </li>
              ))}
            </ul>
          </Fragment>
        ))}
      </section>
      {commands.length > 0 && (
        <section className="ft-panel" aria-labelledby="ft-bay-commands">
          <h2 id="ft-bay-commands">{`Commands on the old site (${String(commands.length)})`}</h2>
          <p>From the old site&apos;s list of players&apos; commands. Only the list was saved, not the page of each command.</p>
          <CommandList commands={commands} players={false} />
        </section>
      )}
    </>
  );
}

export default function Solaris7BayPage() {
  const [params] = useSearchParams();
  const row = bayByAuthor(params.get("author"));
  const { data, problem, retry } = useDigest<Solaris7BayDigest>(row?.digest);
  const back = (
    <Link className="bt-back" to={SOLARIS7_HOME}>
      <span aria-hidden="true">&larr; </span>Solaris7 author bays
    </Link>
  );
  if (row === undefined) {
    return (
      <div className="sr-page ft-page">
        {back}
        <h1>Bay not found</h1>
        <p>Solaris7 has no author bay at this address. The Solaris7 page lists every bay.</p>
      </div>
    );
  }
  return (
    <div className="sr-page ft-page">
      {back}
      <div className="ft-banner">
        <BayEmblem author={row.author} state={row.state} />
        <div>
          <div className="ft-headed">
            <h1>{row.author}</h1>
            <StateMark state={row.state} />
          </div>
          <p className="ft-banner__meta">{bayMeta(row)}</p>
        </div>
      </div>
      {data === undefined ? <DigestStatus what="the works" problem={problem} retry={retry} /> : <Contents digest={data} />}
      <OwnersNote />
    </div>
  );
}
