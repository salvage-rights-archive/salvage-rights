// The sites found and archived but not built yet, under the Archaeology-TRO: one tile each, with a total line for the scope and a name and kind filter
// so a hundred tiles stay easy to use. Every tile carries the mark the wiring code gives it (orange X until something from the site is in a game).
import { useId, useMemo, useState } from "react";
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";
import { familyState } from "../../data/fan-tro-wiring";
import { leadMeta, leadState, leadTotals, leadWorkCount, siteHref } from "./archaeology";
import { BayEmblem, Tiles } from "./ArchaeologyTiles";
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

export default function ArchaeologyLeads() {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<LeadKind | "">("");
  const nameId = useId();
  const kindId = useId();
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter((word) => word !== "");
    return ORDERED.filter(
      (lead) => (kind === "" || lead.counts[kind] !== undefined) && words.every((word) => `${lead.title} ${lead.credit}`.toLowerCase().includes(word)),
    );
  }, [query, kind]);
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
      <div className="ft-leads__filters">
        <div className="bt-field">
          <label htmlFor={nameId}>Find a site by name or maker</label>
          <input id={nameId} type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
        </div>
        <div className="bt-field">
          <label htmlFor={kindId}>Show sites with</label>
          <select id={kindId} value={kind} onChange={(event) => setKind(event.target.value as LeadKind | "")}>
            <option value="">All kinds</option>
            {LEAD_KINDS.map((one) => (
              <option key={one} value={one}>
                {`${one} (${String(ARCHAEOLOGY_LEADS.filter((lead) => lead.counts[one] !== undefined).length)} sites)`}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p role="status" className="bt-hint">
        {`Showing ${String(shown.length)} of ${String(ARCHAEOLOGY_LEADS.length)} sites.`}
      </p>
      <Tiles
        labelledBy="ft-leads-title"
        items={shown.map((lead) => ({
          id: lead.id,
          to: siteHref(lead.id),
          name: lead.title,
          meta: leadMeta(lead),
          emblem: <BayEmblem author={emblemName(lead)} state={leadState(lead)} />,
          state: leadState(lead),
        }))}
      />
    </section>
  );
}
