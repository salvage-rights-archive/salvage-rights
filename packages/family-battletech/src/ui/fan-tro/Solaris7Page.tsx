// Solaris7 as a family of its own: what the site was, and a tile for each author's bay. Each tile opens that author's page.
import { Link } from "react-router";
import { SOLARIS7_BAYS, SOLARIS7_META } from "../../data/solaris7-bays";
import { FAN_TRO_HOME, SOLARIS7_WORK_COUNT, bayHref, bayMeta, bayState, solaris7State } from "./archaeology";
import { Fields } from "./ArchaeologyEntries";
import { BayEmblem, SiteEmblem, Tiles } from "./ArchaeologyTiles";
import { StateMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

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
            {`Dead site · ${String(SOLARIS7_BAYS.length)} author bays · ${String(SOLARIS7_WORK_COUNT)} works`}
          </p>
        </div>
      </div>
      <section aria-labelledby="ft-bays-title">
        <h2 id="ft-bays-title">{`Author bays (${String(SOLARIS7_BAYS.length)})`}</h2>
        <p>Every author has a bay of their own. Open one to see the works saved from it.</p>
        <Tiles
          labelledBy="ft-bays-title"
          items={SOLARIS7_BAYS.map((bay) => ({
            id: bay.author,
            to: bayHref(bay.author),
            name: bay.author,
            meta: bayMeta(bay.works),
            emblem: <BayEmblem author={bay.author} state={bayState(bay)} />,
            state: bayState(bay),
          }))}
        />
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
              value: `${String(SOLARIS7_WORK_COUNT)} fan works by ${String(SOLARIS7_BAYS.length)} authors from the surviving forum, plus the old armory and unit indexes.`,
            },
            { label: "Rights", value: SOLARIS7_META.rights },
          ]}
        />
        <p>{SOLARIS7_META.note}</p>
      </section>
    </div>
  );
}
