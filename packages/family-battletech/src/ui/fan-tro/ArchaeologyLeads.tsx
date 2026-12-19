// The sites found and archived but not built yet, under the Archaeology-TRO: one tile each, with a total line for the scope and a name and kind filter
// so a hundred tiles stay easy to use. Every tile carries the mark the wiring code gives it (orange X until something from the site is in a game).
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead } from "../../data/archaeology-leads";
import { familyState } from "../../data/fan-tro-wiring";
import { leadMeta, leadState, leadTotals, leadWorkCount, siteHref } from "./archaeology";
import { BayEmblem } from "./ArchaeologyTiles";
import TileBrowser from "./TileBrowser";
import type { BrowsableTile } from "./TileBrowser";
import { StateMark } from "./WiringMark";

/** The lead's emblem letters come from the name before any bracket. */
const emblemName = (lead: ArchaeologyLead): string => lead.title.replace(/\s*[(（].*$/, "").trim() || lead.title;

export const LEADS_STATE = familyState(ARCHAEOLOGY_LEADS.map(leadState));
const TOTALS = leadTotals(ARCHAEOLOGY_LEADS);
/** The biggest first, the sites not yet counted by kind last, then by name. */
const ORDERED = [...ARCHAEOLOGY_LEADS].sort((a, b) => leadWorkCount(b) - leadWorkCount(a) || a.title.localeCompare(b.title));

export const totalLine = (totals: ReturnType<typeof leadTotals>): string =>
  `${String(totals.sites)} sites found. ${totals.works.toLocaleString("en-US")} works counted: ${totals.kinds.map(([kind, count]) => `${kind} ${count.toLocaleString("en-US")}`).join(", ")}.` +
  (totals.uncounted > 0 ? ` ${String(totals.uncounted)} more sites are saved but not yet counted by kind.` : "");

const TILES: readonly BrowsableTile[] = ORDERED.map((lead) => ({
  id: lead.id,
  to: siteHref(lead.id),
  name: lead.title,
  meta: leadMeta(lead),
  emblem: <BayEmblem author={emblemName(lead)} state={leadState(lead)} />,
  state: leadState(lead),
  search: `${lead.title} ${lead.credit}`.toLowerCase(),
  kinds: Object.keys(lead.counts),
}));

export default function ArchaeologyLeads() {
  return (
    <section className="ft-family ft-leads" aria-labelledby="ft-leads-title">
      <div className="ft-headed">
        <h2 className="ft-family__name" id="ft-leads-title">
          Found, not built yet
        </h2>
        <StateMark state={LEADS_STATE} />
      </div>
      <p className="ft-family__blurb">
        Other fan sites we found and saved. None of their work is in our games yet. Open one to see where it was and who made it.
      </p>
      <p className="ft-leads__total">
        <strong>{totalLine(TOTALS)}</strong>
      </p>
      <TileBrowser
        tiles={TILES}
        kinds={LEAD_KINDS}
        labelledBy="ft-leads-title"
        nameLabel="Find a site by name or maker"
        kindLabel="Show sites with"
        noun="sites"
      />
    </section>
  );
}
