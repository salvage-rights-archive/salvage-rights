// One piece of fan-made gear: what its maker printed, its figures in our games, and where it came from.
import { DigestStatus, EntryPage } from "@salvage-rights/shared";
import { Link, useSearchParams } from "react-router";
import { C4_CITE } from "../../data/dark-phoenix";
import { HEAVY_METAL_MAKER, SSW_LIST_MAKER } from "../../data/heavy-metal-gear";
import { PLEIADES_PILOT_SUIT } from "../../data/pleiades-mechworks";
import { siteRules } from "../../data/site-rules";
import { GEAR_PAGE, SOLARIS7_HOME, creatorHref, ruleHref, siteHref } from "./archaeology";
import { EquipmentBody } from "./ArchaeologyEntries";
import { GEAR, GEAR_ROWS, PILOT_SUIT, PLEIADES, useWeaponPages, weaponIdOf, weaponRow } from "./fan-lists";
import NotFound from "./NotFound";
import { PleiadesItem, PleiadesSource, WithPosts } from "./PleiadesParts";
import { PostFluff } from "./PostText";
import { WeaponBody } from "./Solaris7Weapons";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: GEAR_PAGE, label: "Fan gear" };

function WeaponPage({ id }: { id: number }) {
  const { data, problem, retry } = useWeaponPages();
  if (data === undefined) {
    return (
      <EntryPage back={BACK} title="Solaris7 weapon" line="A page of the old Solaris7 site.">
        <DigestStatus what="the page" problem={problem} retry={retry} />
      </EntryPage>
    );
  }
  const page = data.find((one) => one.id === id);
  if (page === undefined) return <NotFound back={BACK} what="item" />;
  const { name, meta } = weaponRow(page);
  return (
    <EntryPage back={BACK} title={name} by={<Link to={SOLARIS7_HOME}>From the old Solaris7 site</Link>} line={meta}>
      <WeaponBody page={page} />
    </EntryPage>
  );
}

function PilotSuitPage() {
  return (
    <EntryPage
      back={BACK}
      title="Pilot Suit Interface"
      by={<Link to={creatorHref("pleiades")}>{`By ${PLEIADES}`}</Link>}
      line="A cockpit: the Classic editor offers it with the other cockpits."
      source={<PleiadesSource name="Pilot Suit Interface" book={PLEIADES_PILOT_SUIT} />}
    >
      <WithPosts>
        {(posts) => {
          const fluff = posts.posts[PLEIADES_PILOT_SUIT];
          return fluff === undefined ? null : <PostFluff name="Pilot Suit and Cockpit" fluff={fluff} />;
        }}
      </WithPosts>
    </EntryPage>
  );
}

export default function GearItemPage() {
  const [params] = useSearchParams();
  const id = params.get("id");
  const weapon = weaponIdOf(id);
  if (weapon !== undefined) return <WeaponPage id={weapon} />;
  if (id === PILOT_SUIT) return <PilotSuitPage />;
  const gear = GEAR.find((one) => one.row.id === id);
  if (gear === undefined) return <NotFound back={BACK} what="item" />;
  const { row, maker, site, page: own } = gear;
  const line = GEAR_ROWS.find((one) => one.id === row.id)?.meta ?? "";
  // Its site is still online: the item links its own page there.
  const rules = siteRules(site);
  const page = rules?.pages[row.cite.book === C4_CITE.book ? 1 : 0]?.[1];
  if (own !== undefined) {
    return (
      <EntryPage
        back={BACK}
        title={row.name}
        by={`From ${maker}`}
        line={line}
        source={
          <p className="ft-links">
            {site !== undefined && (
              <Link className="bt-button bt-button--secondary" to={siteHref(site)}>
                {"The site's page"}
              </Link>
            )}
            <a className="bt-button bt-button--secondary" href={own} target="_blank" rel="noreferrer">
              Where its figures are from
            </a>
          </p>
        }
      >
        <EquipmentBody row={row} />
      </EntryPage>
    );
  }
  if (maker === SSW_LIST_MAKER) {
    return (
      <EntryPage back={BACK} title={row.name} by="From a list for Solaris Skunk Werks" line={line} source={<p>{row.credit}</p>}>
        <EquipmentBody row={row} />
      </EntryPage>
    );
  }
  if (maker === HEAVY_METAL_MAKER) {
    return (
      <EntryPage back={BACK} title={row.name} by="From players' design files" line={line} source={<p>Its figures are from design files of Heavy Metal Pro and Heavy Metal Vehicle, two unit builders of the 1990s and 2000s. The files do not name who made it.</p>}>
        <EquipmentBody row={row} />
      </EntryPage>
    );
  }
  if (site === undefined) {
    return (
      <EntryPage back={BACK} title={row.name} by={<Link to={creatorHref("pleiades")}>{`By ${maker}`}</Link>} line={line} source={<PleiadesSource name={row.name} book={row.cite.book} />}>
        <WithPosts>{(posts) => <PleiadesItem row={row} posts={posts} />}</WithPosts>
      </EntryPage>
    );
  }
  return (
    <EntryPage
      back={BACK}
      title={row.name}
      by={`From ${maker}`}
      line={line}
      source={
        <p className="ft-links">
          <Link className="bt-button bt-button--secondary" to={siteHref(site)}>
            {rules === undefined ? "The site's page, with its address and archived copy" : "The site's page"}
          </Link>
          {rules !== undefined && (
            <>
              <Link className="bt-button bt-button--secondary" to={ruleHref(rules.id)}>
                Its rules, in our words
              </Link>
              <a className="bt-button bt-button--secondary" href={page} target="_blank" rel="noreferrer">
                Original page
              </a>
            </>
          )}
        </p>
      }
    >
      <EquipmentBody row={row} />
    </EntryPage>
  );
}
