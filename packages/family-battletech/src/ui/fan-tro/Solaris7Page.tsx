// Solaris7, one of the recovered sites: what the site was, and one tile for each author, whether their works are in a bay of the new site, an armory of the
// old one, or both. Each tile opens that author's page.
import { Link } from "react-router";
import { useState } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { NUTS_AND_BOLTS, SOLARIS7_BAYS, SOLARIS7_META } from "../../data/solaris7-bays";
import { PagePart, PageTabs } from "../frame/PageTabs";
import { SITES_PAGE, SOLARIS7_WORKS_BUILT, SOLARIS7_WORKS_TO_BUILD, SOLARIS7_WORK_COUNT, bayHref, bayMeta } from "./archaeology";
import { SOLARIS7_WEAPON_IN_GAMES, SOLARIS7_WEAPON_PAGES } from "../../data/solaris7-weapon-figures";
import { SOLARIS7_COMMANDS_DIGEST, SOLARIS7_COMMAND_COUNT } from "../../data/solaris7-commands";
import type { Solaris7Command } from "../../data/solaris7-commands";
import { ARMORY_BLURB, armoryTotalLine, armoryTotals } from "./armories";
import { CommandList, Fields } from "./ArchaeologyEntries";
import { HOUSE_RULES } from "./house-rules";
import { OwnersNote } from "./OwnersNote";
import { BayEmblem, SiteEmblem, Tiles } from "./ArchaeologyTiles";
import RulesUsed from "./RulesUsed";
import Solaris7Weapons from "./Solaris7Weapons";
import Solaris7Writings from "./Solaris7Writings";
import { AUTHOR_KINDS, SOLARIS7_AUTHORS, SOLARIS7_LOOSE_COUNT, SOLARIS7_UNNAMED, authorHref, authorKinds, authorMeta, authorState, solaris7State } from "./solaris7-authors";
import { SourceKey } from "./SourceMark";
import TileBrowser from "./TileBrowser";
import type { BrowsableTile } from "./TileBrowser";
import { StateMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const CONTEST_BAYS = SOLARIS7_BAYS.filter((bay) => bay.author === NUTS_AND_BOLTS);
const CONTEST_WORKS = CONTEST_BAYS.reduce((total, bay) => total + bay.works, 0);
const BAY_AUTHORS = SOLARIS7_AUTHORS.filter((author) => author.bay !== undefined).length;

const AUTHOR_TILES: readonly BrowsableTile[] = SOLARIS7_AUTHORS.map((author) => ({
  id: author.name,
  to: authorHref(author.name),
  name: author.name,
  meta: authorMeta(author),
  emblem: <BayEmblem author={author.name} state={authorState(author)} />,
  state: authorState(author),
  search: [author.name, ...author.armories.map((row) => row[1])].join(" ").toLowerCase(),
  kinds: authorKinds(author),
}));

/** The players' commands: the list is fetched when it is unfolded. */
function Commands() {
  const [open, setOpen] = useState(false);
  const { data, problem, retry } = useDigest<readonly Solaris7Command[]>(open ? SOLARIS7_COMMANDS_DIGEST : undefined);
  return (
    <details
      className="ft-entry"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpen(true);
      }}
    >
      <summary>
        <span className="ft-entry__name">Show the list</span>
      </summary>
      <div className="ft-entry__body">
        {data === undefined ? open && <DigestStatus what="the list" problem={problem} retry={retry} /> : <CommandList commands={data} />}
      </div>
    </details>
  );
}

export default function Solaris7Page() {
  const totals = armoryTotals();
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={SITES_PAGE}>
        <span aria-hidden="true">&larr; </span>Recovered sites
      </Link>
      <div className="ft-banner">
        <SiteEmblem id="solaris7" state={solaris7State()} />
        <div>
          <div className="ft-headed">
            <h1>{SOLARIS7_META.title}</h1>
            <StateMark state={solaris7State()} />
          </div>
          <p className="ft-banner__meta">
            {`Dead site · ${String(SOLARIS7_AUTHORS.length)} authors · ${String(SOLARIS7_WORK_COUNT)} works · ${totals.designs.toLocaleString("en-US")} armory designs`}
          </p>
          <p className="ft-banner__meta">
            {`In our games so far: ${String(SOLARIS7_WORKS_BUILT)} of the ${String(SOLARIS7_WORKS_TO_BUILD)} works there is something to build from, ${totals.built.toLocaleString("en-US")} armory designs, ${String(SOLARIS7_LOOSE_COUNT)} more designs from no saved armory, and ${String(SOLARIS7_WEAPON_IN_GAMES)} of ${String(SOLARIS7_WEAPON_PAGES)} custom weapons.`}
          </p>
        </div>
      </div>
      <PageTabs label="Solaris7">
        <PagePart id="authors" name="Authors">
          <section id="ft-authors" aria-labelledby="ft-authors-title">
            <h2 id="ft-authors-title">{`Authors (${String(SOLARIS7_AUTHORS.length)})`}</h2>
            <details>
              <summary>How the authors are listed</summary>
              <p>
                {`Every author has one page, with everything saved of theirs from both sites: the works of their bay on the new site (${String(BAY_AUTHORS)} authors), the armories they kept on the old one, and the designs whose page names no armory. A tag on each part says which.`}
              </p>
              <SourceKey />
              <p>{ARMORY_BLURB}</p>
            </details>
            <p>
              <strong>{armoryTotalLine(totals)}</strong>
            </p>
            <TileBrowser
              tiles={AUTHOR_TILES}
              kinds={AUTHOR_KINDS}
              labelledBy="ft-authors-title"
              nameLabel="Find an author or an armory by name"
              kindLabel="Show authors with"
              noun="authors"
              pageSize={12}
            />
          </section>
        </PagePart>
        <PagePart id="contests" name="Contests">
          <section aria-labelledby="ft-solaris7-contests">
            <h2 id="ft-solaris7-contests">Design contests and unnamed designs</h2>
            <p>The designs of the forum&apos;s Nuts and Bolts contests whose authors nobody could name, and the old site&apos;s designs with no name on them. The others are on their authors&apos; pages.</p>
            <Tiles
              labelledBy="ft-solaris7-contests"
              items={[...CONTEST_BAYS.map((bay) => ({
                id: bay.author,
                to: bayHref(bay.author),
                name: bay.author,
                meta: bayMeta(bay),
                emblem: <BayEmblem author={bay.author} state={bay.state} />,
                state: bay.state,
              })), {
                id: SOLARIS7_UNNAMED.name,
                to: authorHref(SOLARIS7_UNNAMED.name),
                name: SOLARIS7_UNNAMED.name,
                meta: authorMeta(SOLARIS7_UNNAMED),
                emblem: <BayEmblem author="?" state={authorState(SOLARIS7_UNNAMED)} />,
                state: authorState(SOLARIS7_UNNAMED),
              }]}
            />
          </section>
        </PagePart>
        <PagePart id="weapons" name="Weapons">
          <Solaris7Weapons />
        </PagePart>
        <PagePart id="rules" name="Rules">
          <RulesUsed rules={HOUSE_RULES} />
        </PagePart>
        <PagePart id="writings" name="Stories and articles">
          <Solaris7Writings />
        </PagePart>
        <PagePart id="commands" name="Commands">
          <section aria-labelledby="ft-solaris7-commands">
            <h2 id="ft-solaris7-commands">{`Commands from the old site (${String(SOLARIS7_COMMAND_COUNT)})`}</h2>
            <p>
              The old site let players list their own commands: mercenary companies, regiments, Clan clusters. Only the list
              was saved, not the page of each command.
            </p>
            <Commands />
          </section>
        </PagePart>
        <PagePart id="about" name="Where it came from">
          <section className="ft-panel" aria-labelledby="ft-solaris7-about">
            <h2 id="ft-solaris7-about">Where it came from</h2>
            <p className="ft-links">
              <a className="bt-button bt-button--secondary" href={SOLARIS7_META.url} target="_blank" rel="noreferrer">
                Original domain
              </a>
            </p>
            <Fields
              fields={[
                { label: "Status", value: SOLARIS7_META.status },
                { label: "Checked", value: SOLARIS7_META.checkedOn },
                { label: "Archived", value: SOLARIS7_META.archivedOn },
                { label: "Original URL", value: SOLARIS7_META.url },
                {
                  label: "What was gathered",
                  value: `${String(SOLARIS7_WORK_COUNT)} fan works, ${String(SOLARIS7_WORK_COUNT - CONTEST_WORKS)} of them by ${String(BAY_AUTHORS)} named authors, from the surviving forum, the books of its design contests and the old site's saved pages; ${armoryTotalLine(totals)} Also the old site's lists of players' commands and of their stories and articles.`,
                },
                { label: "Rights", value: SOLARIS7_META.rights },
              ]}
            />
            <p>{SOLARIS7_META.note}</p>
            <OwnersNote />
          </section>
        </PagePart>
      </PageTabs>
    </div>
  );
}
