// One found site on a page of its own: where it was, who the site credits, and how much of each kind of work it holds. Few have anything built yet:
// one that has links to it, and one whose own files our import reads says how to bring them in.
import { BackToList, DigestStatus, useDigest } from "@salvage-rights/shared";
import { Link } from "react-router";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { ABER_MECHS, ABER_SHIPS, ABER_TRO, ABER_VEHICLES } from "../../data/aber-tro";
import { GAUSS_BEAR, GAUSS_BEAR_ID } from "../../data/old-site-gear";
import { MARAUDER, MARAUDER_ID } from "../../data/old-site-ships";
import { C4_MASTER_ID, C4_SLAVE_ID, DARK_PHOENIX_ID } from "../../data/dark-phoenix";
import { ASSAULT_GAUSS_ID, CAVALIER_ID, CLAN_2830, CLAN_2830_UNITS, HAAC_ID } from "../../data/clan-2830";
import { DRAGONS_HOBBIES, DRAGONS_HOBBIES_ID, HEDGEHOG_ID } from "../../data/dragons-hobbies";
import { DRAGONS_HOBBIES_UNITS } from "../../data/dragons-hobbies-units";
import { BCG3025, BCG3025_ID, BCG3025_MECHS, BCG3025_VEHICLES } from "../../data/bcg3025";
import { LIVE_FICTION } from "../../data/live-fiction";
import { SITE_RULES, rulePageOf } from "../../data/site-rules";
import { SITE_SCENARIOS } from "../../data/site-scenarios";
import { FAN_UNITS_PAGE, LIVE_FICTION_PAGE, SITES_PAGE, bayHref, gearHref, leadDigest, leadKinds, leadMeta, leadState, leadWiring, ruleHref, scenarioHref, siteHref, unitHref } from "./archaeology";
import { LiveWork } from "./LiveFictionPage";
import { Fields } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { BayEmblem } from "./ArchaeologyTiles";
import { FAN_UNITS } from "./fan-units";
import TitleGroups from "./TitleGroups";
import { StateMark, wiringWords } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

/** Where the work of a site that is built in is. */
const IN_THE_APP: Readonly<Record<string, readonly (readonly [label: string, to: string])[]>> = {
  [GAUSS_BEAR_ID]: [["Its nine BattleSpace vessels", `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(GAUSS_BEAR)}`]],
  [MARAUDER_ID]: [["The three vessels of the Vanguard Naval Group", `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(MARAUDER)}`]],
  [DRAGONS_HOBBIES_ID]: [
    [`Its ${String(DRAGONS_HOBBIES_UNITS.length)} 'Mechs`, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(DRAGONS_HOBBIES)}`],
    ["The Hedgehog", gearHref(`${HEDGEHOG_ID}-is`)],
  ],
  [BCG3025_ID]: [[`${String(BCG3025_MECHS.length)} 'Mechs and ${String(BCG3025_VEHICLES.length)} vehicles`, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(BCG3025)}`]],
  [CAVALIER_ID]: [
    [`The ${String(CLAN_2830_UNITS.length)} vehicles of its ${CLAN_2830}`, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(CLAN_2830)}`],
    [`The ${String(ABER_VEHICLES.length + ABER_MECHS.length + ABER_SHIPS.length)} designs of its ABER TRO`, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(ABER_TRO)}`],
    ["The Assault Gauss Rifle", gearHref(ASSAULT_GAUSS_ID)],
    ["The Heavy Assault Autocannon/50", gearHref(HAAC_ID)],
  ],
  [DARK_PHOENIX_ID]: [
    ["C4 Command Computer", gearHref(`${C4_MASTER_ID}-is`)],
    ["C4 Slave Unit", gearHref(`${C4_SLAVE_ID}-is`)],
  ],
};

/** What several of a kind are called, where that is not the kind and an s. */
const PLURALS: Readonly<Record<string, string>> = { "Battle armor": "battle armor suits", Infantry: "infantry units", "Small craft": "small craft" };
const pluralOf = (type: string): string => PLURALS[type] ?? `${/^['’]|Ship/.test(type) ? type : type.toLowerCase()}s`;

/** The units built from a site, a button for each kind: how many designs, and in how many layouts where OmniMechs have more; then the designs that another maker's page here shows too. */
function unitLinks(id: string): (readonly [label: string, to: string])[] {
  const about = siteHref(id);
  const units = FAN_UNITS.filter((unit) => unit.about === about && unit.base !== true);
  return [
    ...[...new Set(units.map((unit) => unit.type))].map((type) => {
      const own = units.filter((unit) => unit.type === type);
      const designs = new Set(own.map((unit) => unit.omni ?? unit.id)).size;
      const label = `${String(designs)} of its ${pluralOf(type)}${designs === own.length ? "" : `, in ${String(own.length)} layouts`}`;
      return [label, `${FAN_UNITS_PAGE}?maker=${encodeURIComponent(own[0]?.maker ?? "")}&type=${encodeURIComponent(type)}`] as const;
    }),
    ...FAN_UNITS.filter((unit) => unit.also?.about === about).map((unit) => [`${unit.chassis}, from ${unit.maker}`, unitHref(unit.id)] as const),
  ];
}

type Titles = Readonly<Partial<Record<LeadKind, readonly string[]>>>;

/** A site with more scenarios than this keeps them folded away. */
const MANY = 12;

function Buttons({ links }: { links: readonly (readonly [label: string, to: string])[] }) {
  return (
    <p className="ft-links">
      {links.map(([label, to]) => (
        <Link key={to} className="bt-button bt-button--secondary" to={to}>
          {label}
        </Link>
      ))}
    </p>
  );
}

export default function ArchaeologyLeadPage({ lead }: { lead: ArchaeologyLead }) {
  const kinds = leadKinds(lead);
  const fields: Field[] = [
    { label: "Credited to", value: lead.credit },
    { label: "Status", value: lead.offline === true ? "No longer online" : "Still online" },
    { label: "Original address", value: lead.url },
    { label: "In our games", value: lead.book !== undefined ? "A link only: the book may not be passed on in any other form." : lead.importable === undefined ? wiringWords(leadWiring(lead)) : lead.builtIn === undefined ? "Not kept here: its files can be imported." : "Some are built in, and some are files you can import." },
  ];
  const battles = SITE_SCENARIOS.filter((one) => one.site === lead.id).map(({ id, name }) => [`Scenario: ${name}`, scenarioHref(id)] as const);
  const built = [...(IN_THE_APP[lead.id] ?? unitLinks(lead.id)), ...SITE_RULES.filter((one) => one.id === lead.id).map((one) => [one.rulePage === undefined ? "Its table rules" : `Rules: ${one.name}`, ruleHref(rulePageOf(one))] as const), ...(battles.length > MANY ? [] : battles)];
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
          {lead.book !== undefined && (
            <a className="bt-button bt-button--secondary" href={lead.book} target="_blank" rel="noreferrer">
              The book (PDF)
            </a>
          )}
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
      {built.length > 0 && (
        <section className="ft-panel" aria-labelledby="ft-lead-built">
          <h2 id="ft-lead-built">In the app</h2>
          <Buttons links={built} />
          {battles.length > MANY && (
            <details className="ft-entry">
              <summary>{`Its ${battles.length} scenarios`}</summary>
              <Buttons links={battles} />
            </details>
          )}
        </section>
      )}
      {lead.importable !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-lead-import">
          <h2 id="ft-lead-import">Bring its designs into the app</h2>
          {lead.megamek !== undefined ? (
            <>
              <p>
                {`The maker still gives these away as MegaMek files, so we link them and keep no copy. We tried all ${lead.megamek.files.toLocaleString("en-US")} files and ${lead.megamek.shut === undefined ? "each one opens" : `${String(lead.megamek.files - lead.megamek.shut[0])} open (not ${lead.megamek.shut[1]})`}; ${lead.megamek.gaps === 1 ? "1 has" : `${String(lead.megamek.gaps)} have`} a part the app does not know, and the import says which.`}
              </p>
              <ol>
                <li>Open a link below, find the unit and download its file (.mtf or .blk). A .zip or .rar must be unpacked first.</li>
                <li>
                  Choose the file in the import on the Classic BattleTech home page: <Link to="/battletech/classic/home">&apos;Mechs</Link> for .mtf, <Link to="/battletech/classic/home?type=aero">aerospace</Link> for a ship&apos;s or
                  fighter&apos;s .blk, <Link to="/battletech/classic/home?type=vehicle">vehicles</Link> for a tank&apos;s. Battle armor, infantry, ProtoMechs and support vehicles have pages of their own; a file
                  chosen on the wrong page is not imported, and the page offers the right one.
                </li>
              </ol>
            </>
          ) : lead.packs === undefined ? (
            <>
              <p>The site still gives these away as Heavy Metal files, so we link them and keep no copy. The app reads every one.</p>
              <ol>
                <li>Open a design&apos;s page below and download its .zip file.</li>
                <li>Unpack it: the app reads the .hmp or .hmv file inside, not the .zip.</li>
                <li>
                  Choose that file in the import on the Classic BattleTech home page: <Link to="/battletech/classic/home">&apos;Mechs</Link> for .hmp,{" "}
                  <Link to="/battletech/classic/home?type=vehicle">vehicles</Link> for .hmv.
                </li>
              </ol>
            </>
          ) : (
            <>
              <p>
                {`The site still gives these away as files of old 'Mech builders, so we link them and keep no copy. We tried all ${String(lead.packs.files)} files and each one opens${lead.packs.gaps === 0 ? ", with nothing missing" : `; ${String(lead.packs.gaps)} have an item the app does not know, and the import says which`}.${lead.packs.note === undefined ? "" : ` ${lead.packs.note}`}`}
              </p>
              <ol>
                <li>Download a pack below. It is a .zip of one or more designs.</li>
                <li>Unpack it: the app reads the design files inside (.hmp, .dbm, .bmi, .bmc, .mek or .mep), not the .zip.</li>
                <li>
                  Choose one design at a time in the <Link to="/battletech/classic/home">&apos;Mech import</Link> on the Classic BattleTech home page. A .dbm may bring its write-up: choose the .hst file of the same name with it.
                </li>
              </ol>
            </>
          )}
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
        {lead.unbuilt === undefined ? null : <p>{lead.unbuilt}</p>}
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
