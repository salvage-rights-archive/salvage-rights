// One Solaris7 author on one page: the works of their bay on the new site, and the armories they kept on the old one. Each part, and each work, says which
// of the two it came from. The contest catalog, whose authors nobody names, opens here too.
import { Fragment, useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import type { Solaris7BayDigest, Solaris7BayRow } from "../../data/solaris7-bays";
import { SOLARIS7_HOME, bayByAuthor, bayMeta } from "./archaeology";
import { CommandList, Solaris7WorkEntry } from "./ArchaeologyEntries";
import { OwnersNote } from "./OwnersNote";
import { BayEmblem } from "./ArchaeologyTiles";
import ChassisList from "./ChassisList";
import { countText, groupByChassis } from "./chassis-groups";
import { groupFanUnits, looseUnits } from "./fan-units";
import Solaris7ArmorySection from "./Solaris7ArmorySection";
import { UNNAMED_DESIGNER, authorByName, authorMeta, authorState } from "./solaris7-authors";
import type { Solaris7Author } from "./solaris7-authors";
import { SourceKey, SourceMark } from "./SourceMark";
import { StateMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

/** What the bay holds, once its digest is here. */
function Contents({ digest: { bay, commands } }: { digest: Solaris7BayDigest }) {
  const sections = [...new Set(bay.works.map((work) => work.section))];
  return (
    <>
      <section aria-labelledby="ft-bay-works">
        <div className="ft-headed">
          <h2 id="ft-bay-works">{`Works (${String(bay.works.length)})`}</h2>
          <SourceMark source="new-site" />
        </div>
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

/** The bay's works, fetched with the page. */
function Bay({ row }: { row: Solaris7BayRow }) {
  const { data, problem, retry } = useDigest<Solaris7BayDigest>(row.digest);
  return data === undefined ? <DigestStatus what="the works" problem={problem} retry={retry} /> : <Contents digest={data} />;
}

/** The armories, each a section; the one the address names is opened and scrolled to. */
function Armories({ author }: { author: Solaris7Author }) {
  const { hash } = useLocation();
  const target = hash.startsWith("#armory-") ? hash.slice("#armory-".length) : undefined;
  useEffect(() => {
    if (target !== undefined) document.getElementById(`armory-${target}`)?.scrollIntoView?.();
  }, [target]);
  const count = author.armories.length;
  return (
    <section aria-labelledby="ft-author-armories">
      <div className="ft-headed">
        <h2 id="ft-author-armories">{count === 1 ? "Armory on the old site" : `Armories on the old site (${String(count)})`}</h2>
        <SourceMark source="old-armory" />
      </div>
      <p>The lists of designs this player kept on the old site. The designs whose saved page tells the whole design are built and open in our games.</p>
      {author.armories.map((row) => (
        <Solaris7ArmorySection key={row[0]} row={row} open={row[0] === target} />
      ))}
    </section>
  );
}

/** The author's designs built from pages of the old site that name no armory we have. */
function LooseDesigns({ author }: { author: Solaris7Author }) {
  const groups = groupFanUnits(looseUnits(author.name));
  return (
    <section aria-labelledby="ft-author-loose">
      <div className="ft-headed">
        <h2 id="ft-author-loose">Designs from no saved armory</h2>
        <SourceMark source="old-armory" />
      </div>
      <p>
        {`${countText(groups)}, built from saved pages and builder files of the old site that ${author.name === UNNAMED_DESIGNER ? "name neither a designer nor" : "do not name"} an armory we have. A link opens a preview: nothing is saved until you press Save. None of these is OFFICIAL.`}
      </p>
      <ChassisList groups={groups} noun="chassis" />
    </section>
  );
}

export default function Solaris7BayPage() {
  const [params] = useSearchParams();
  const name = params.get("author");
  const author = authorByName(name);
  // The contest catalog is a bay without an author.
  const row = author?.bay ?? bayByAuthor(name);
  const back = (
    <Link className="bt-back" to={SOLARIS7_HOME}>
      <span aria-hidden="true">&larr; </span>Solaris7 authors
    </Link>
  );
  if (author === undefined && row === undefined) {
    return (
      <div className="sr-page ft-page">
        {back}
        <h1>Author not found</h1>
        <p>Solaris7 has no author at this address. The Solaris7 page lists every author.</p>
      </div>
    );
  }
  const title = author?.name ?? row?.author ?? "";
  const state = author !== undefined ? authorState(author) : (row?.state ?? "none");
  const both = row !== undefined && author !== undefined && (author.armories.length > 0 || author.loose.length > 0);
  return (
    <div className="sr-page ft-page">
      {back}
      <div className="ft-banner">
        <BayEmblem author={title} state={state} />
        <div>
          <div className="ft-headed">
            <h1>{title}</h1>
            <StateMark state={state} />
          </div>
          <p className="ft-banner__meta">{author !== undefined ? authorMeta(author) : row !== undefined ? bayMeta(row) : ""}</p>
        </div>
      </div>
      {both && <SourceKey />}
      {row !== undefined && <Bay row={row} />}
      {author !== undefined && author.armories.length > 0 && <Armories author={author} />}
      {author !== undefined && author.loose.length > 0 && <LooseDesigns author={author} />}
      <OwnersNote />
    </div>
  );
}
