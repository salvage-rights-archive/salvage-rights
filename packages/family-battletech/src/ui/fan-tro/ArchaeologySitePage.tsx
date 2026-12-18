// One dead fan site of the Archaeology-TRO on a page of its own: where its work came from and the rows saved from it.
import { Link, useSearchParams } from "react-router";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import { expand } from "../../rules/catalog";
import { FAN_TRO_HOME, siteBuilt, siteById } from "./archaeology";
import { ArmorEntry, DesignEntry, EquipmentEntry, Fields, PageEntry } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { SiteEmblem } from "./ArchaeologyTiles";
import "../classic.scss";
import "./fan-tro.scss";

const ROW_BY_ID = new Map(expand(ARCHAEOLOGY_EQUIPMENT).map((row) => [row.id, row]));

function siteFields(site: ArchaeologySite): Field[] {
  const fields: Field[] = [
    { label: "Posted by", value: site.postedBy },
    { label: "Posted / dated", value: site.postedWhen },
    { label: "Archived", value: site.archivedWhen },
    { label: "Checked", value: site.checkedOn },
    { label: "Original URL", value: site.originalUrl },
    { label: "Archive URL", value: site.archiveUrl },
    { label: "What was gathered", value: site.gathered },
  ];
  if (site.excluded !== undefined) fields.push({ label: "Left out", value: site.excluded });
  fields.push({ label: "Rights", value: site.rights });
  return fields;
}

export default function ArchaeologySitePage() {
  const [params] = useSearchParams();
  const site = siteById(params.get("id"));
  const back = (
    <Link className="bt-back" to={FAN_TRO_HOME}>
      <span aria-hidden="true">&larr; </span>Fan TROs
    </Link>
  );
  if (site === undefined) {
    return (
      <div className="sr-page ft-page">
        {back}
        <h1>Site not found</h1>
        <p>The Archaeology-TRO has no site at this address. The Fan TROs page lists every site it holds.</p>
      </div>
    );
  }
  const rows = site.itemIds.flatMap((id) => ROW_BY_ID.get(id) ?? []);
  const armor = site.armor ?? [];
  const pages = site.pages ?? [];
  const designs = site.designs ?? [];
  return (
    <div className="sr-page ft-page">
      {back}
      <div className="ft-banner">
        <SiteEmblem id={site.id} built={siteBuilt(site)} />
        <div>
          <h1>{site.title}</h1>
          <p className="ft-banner__meta">{site.meta}</p>
        </div>
      </div>
      <section className="ft-panel" aria-labelledby="ft-site-about">
        <h2 id="ft-site-about">Where it came from</h2>
        <p className="ft-links">
          <a className="bt-button bt-button--secondary" href={site.originalUrl} target="_blank" rel="noreferrer">
            Original page
          </a>
          <a className="bt-button bt-button--secondary" href={site.archiveUrl} target="_blank" rel="noreferrer">
            Archive capture
          </a>
        </p>
        <Fields fields={siteFields(site)} />
      </section>
      {(site.story ?? []).map((part, i) => (
        <section key={part.heading} className="ft-panel" aria-labelledby={`ft-site-story-${String(i)}`}>
          <h2 id={`ft-site-story-${String(i)}`}>{part.heading}</h2>
          {part.paragraphs.map((text, j) => (
            <p key={j}>{text}</p>
          ))}
          <p className="ft-entry__meta">{part.credit}</p>
        </section>
      ))}
      {designs.length > 0 && (
        <section aria-labelledby="ft-site-designs">
          <h2 id="ft-site-designs">{`Designs (${String(designs.length)})`}</h2>
          <ul className="ft-entries">
            {designs.map((design) => (
              <li key={design.id}>
                <DesignEntry design={design} page={pages.find((page) => page.file === design.page)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {pages.length > 0 && (
        <section aria-labelledby="ft-site-pages">
          <h2 id="ft-site-pages">{`Pages of the site (${String(pages.length)})`}</h2>
          <ul className="ft-entries">
            {pages.map((page) => (
              <li key={page.file}>
                <PageEntry page={page} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {armor.length > 0 && (
        <section aria-labelledby="ft-site-armor">
          <h2 id="ft-site-armor">{`Catalog armor mappings (${String(armor.length)})`}</h2>
          <ul className="ft-entries">
            {armor.map((item) => (
              <li key={item.sourceName}>
                <ArmorEntry armor={item} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {rows.length > 0 && (
        <section aria-labelledby="ft-site-rows">
          <h2 id="ft-site-rows">{`Catalog rows (${String(rows.length)})`}</h2>
          {rows.some((row) => row.rulesLevel === "unlimited") && (
            <p>
              The rows are Fan-made (custom), except the Ultra PPC, which is Unlimited (the highest level) because it is a
              50-damage, range-75 area weapon built as a joke.
            </p>
          )}
          <ul className="ft-entries">
            {rows.map((row) => (
              <li key={row.id}>
                <EquipmentEntry row={row} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
