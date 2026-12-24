// The fan sites we found: those whose work is in the app, those saved but not built yet, and live fiction sites we only link to.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { LEAD_KINDS } from "../../data/archaeology-leads";
import { FAN_TRO_HOME, leadTotals, totalLine } from "./archaeology";
import { FOUND, IMPORTABLE, IN_APP, LINKED, NOT_BUILT, SITE_ROWS } from "./fan-lists";
import { MarkKey } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const FILTERS = [
  { id: "state", label: "In the app", all: "All sites", options: filterOptions(SITE_ROWS, "state", [IN_APP, IMPORTABLE, FOUND, LINKED]) },
  { id: "kind", label: "Sites with", all: "Any work", options: filterOptions(SITE_ROWS, "kind", LEAD_KINDS) },
];

export default function SitesPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Recovered sites"
      line="Fan sites we found, most of them gone, each kept apart under its own name."
      searchLabel="Search by site or maker"
      noun={["site", "sites"]}
      rows={SITE_ROWS}
      filters={FILTERS}
      about={
        <>
          <p>Open a site to see who posted its work, when, and what was saved. Archived for provenance: the rules, designs and text remain their authors&apos;.</p>
          <p>{`Not built yet: ${totalLine(leadTotals(NOT_BUILT))}`}</p>
          <MarkKey />
        </>
      }
    />
  );
}
