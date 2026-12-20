// Solaris7 as a family of its own: what the site was, and a tile for each author's bay. Each tile opens that author's page.
import { Link } from "react-router";
import { useState } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { NUTS_AND_BOLTS, SOLARIS7_AUTHOR_BAYS, SOLARIS7_BAYS, SOLARIS7_META } from "../../data/solaris7-bays";
import { FAN_TRO_HOME, SOLARIS7_WORK_COUNT, bayHref, bayMeta, solaris7State } from "./archaeology";
import { SOLARIS7_COMMANDS_DIGEST, SOLARIS7_COMMAND_COUNT } from "../../data/solaris7-commands";
import type { Solaris7Command } from "../../data/solaris7-commands";
import { ARMORIES_HOME, ARMORY_BLURB, armoryTotalLine, armoryTotals } from "./armories";
import { CommandList, Fields } from "./ArchaeologyEntries";
import { OwnersNote } from "./OwnersNote";
import { BayEmblem, SiteEmblem, Tiles } from "./ArchaeologyTiles";
import { StateMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const CONTEST_BAYS = SOLARIS7_BAYS.filter((bay) => bay.author === NUTS_AND_BOLTS);
const CONTEST_WORKS = CONTEST_BAYS.reduce((total, bay) => total + bay.works, 0);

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
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={FAN_TRO_HOME}>
        <span aria-hidden="true">&larr; </span>Fan TROs
      </Link>
      <div className="ft-banner">
        <SiteEmblem id="solaris7" state={solaris7State()} />
        <div>
          <div className="ft-headed">
            <h1>{SOLARIS7_META.title}</h1>
            <StateMark state={solaris7State()} />
          </div>
          <p className="ft-banner__meta">
            {`Dead site · ${String(SOLARIS7_AUTHOR_BAYS.length)} author bays · ${String(SOLARIS7_WORK_COUNT)} works`}
          </p>
        </div>
      </div>
      <section aria-labelledby="ft-bays-title">
        <h2 id="ft-bays-title">{`Author bays (${String(SOLARIS7_AUTHOR_BAYS.length)})`}</h2>
        <p>Every author has a bay of their own. Open one to see the works saved from it.</p>
        <Tiles
          labelledBy="ft-bays-title"
          items={SOLARIS7_AUTHOR_BAYS.map((bay) => ({
            id: bay.author,
            to: bayHref(bay.author),
            name: bay.author,
            meta: bayMeta(bay),
            emblem: <BayEmblem author={bay.author} state={bay.state} />,
            state: bay.state,
          }))}
        />
      </section>
      <section aria-labelledby="ft-solaris7-contests">
        <h2 id="ft-solaris7-contests">Design contests</h2>
        <p>The designs of the forum&apos;s Nuts and Bolts contests whose authors nobody could name. The others are in their authors&apos; bays.</p>
        <Tiles
          labelledBy="ft-solaris7-contests"
          items={CONTEST_BAYS.map((bay) => ({
            id: bay.author,
            to: bayHref(bay.author),
            name: bay.author,
            meta: bayMeta(bay),
            emblem: <BayEmblem author={bay.author} state={bay.state} />,
            state: bay.state,
          }))}
        />
      </section>
      <section aria-labelledby="ft-solaris7-armories">
        <h2 id="ft-solaris7-armories">Armories from the old site</h2>
        <p>{ARMORY_BLURB}</p>
        <p>
          <strong>{armoryTotalLine(armoryTotals())}</strong>
        </p>
        <p className="ft-links">
          <Link className="bt-button bt-button--secondary" to={ARMORIES_HOME}>
            See the armories
          </Link>
        </p>
      </section>
      <section aria-labelledby="ft-solaris7-commands">
        <h2 id="ft-solaris7-commands">{`Commands from the old site (${String(SOLARIS7_COMMAND_COUNT)})`}</h2>
        <p>
          The old site let players list their own commands: mercenary companies, regiments, Clan clusters. Only the list
          was saved, not the page of each command.
        </p>
        <Commands />
      </section>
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
              value: `${String(SOLARIS7_WORK_COUNT)} fan works, ${String(SOLARIS7_WORK_COUNT - CONTEST_WORKS)} of them by ${String(SOLARIS7_AUTHOR_BAYS.length)} named authors, from the surviving forum, the books of its design contests and the old site's saved pages, plus the old site's list of players' commands.`,
            },
            { label: "Rights", value: SOLARIS7_META.rights },
          ]}
        />
        <p>{SOLARIS7_META.note}</p>
        <OwnersNote />
      </section>
    </div>
  );
}
