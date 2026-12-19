// One dead fan site of the Archaeology-TRO on a page of its own: where its work came from, then its entries under six headers as a TRO lays
// them out ('Mechs, Aerospace, Vehicles, Naval, Equipment, Other). Each design is one entry holding everything that belongs to it: its readout,
// its story, the units we built, the page it came from and the special equipment it carries.
import { Link, useSearchParams } from "react-router";
import type { ReactNode } from "react";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import type { SampsonDesign } from "../../data/archaeology-sampson";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import { FAN_TRO_HOME, siteBuilt, siteById } from "./archaeology";
import { ArmorEntry, DesignEntry, EquipmentEntry, Fields, PageEntry } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { SiteEmblem } from "./ArchaeologyTiles";
import { sampsonItemsOf } from "./sampson-records";
import "../classic.scss";
import "./fan-tro.scss";

const ROW_BY_ID = new Map(expand(ARCHAEOLOGY_EQUIPMENT).map((row) => [row.id, row]));

type DesignSection = "mechs" | "aero" | "vehicles" | "naval";
type SectionId = DesignSection | "equipment" | "other";

/** The six headers, in the order a TRO gives them. */
const SECTIONS: readonly { id: SectionId; title: string }[] = [
  { id: "mechs", title: "'Mechs" },
  { id: "aero", title: "Aerospace" },
  { id: "vehicles", title: "Vehicles" },
  { id: "naval", title: "Naval" },
  { id: "equipment", title: "Equipment" },
  { id: "other", title: "Other" },
];

/** Which header a design goes under, by the kind its page gives it: wet-navy craft, then aerospace (fighters and the large craft), then 'Mechs, and
 * every other ground unit a vehicle. */
export function sectionOf(kind: string): DesignSection {
  if (/naval|submarine|hydrofoil|surface vessel/i.test(kind)) return "naval";
  if (/fighter|dropship|warship|jumpship|small craft|space station/i.test(kind)) return "aero";
  if (/mech/i.test(kind)) return "mechs";
  return "vehicles";
}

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

/** A section's designs, under a sub-header for each catalogue class where there is more than one (Light 'Mech, Medium 'Mech and so on). */
function DesignList({ designs, site, rows }: { designs: readonly SampsonDesign[]; site: ArchaeologySite; rows: readonly EquipmentRow[] }) {
  const pages = site.pages ?? [];
  const classes = [...new Set(designs.map((design) => design.catalogClass))];
  const list = (of: readonly SampsonDesign[]) => (
    <ul className="ft-entries">
      {of.map((design) => (
        <li key={design.id}>
          <DesignEntry
            design={design}
            page={pages.find((page) => page.file === design.page)}
            items={sampsonItemsOf(design.id, rows.map((row) => row.id)).flatMap((id) => ROW_BY_ID.get(id) ?? [])}
          />
        </li>
      ))}
    </ul>
  );
  if (classes.length < 2) return list(designs);
  return (
    <>
      {classes.map((name) => (
        <section key={name} className="ft-class" aria-label={name}>
          <h3>{name}</h3>
          {list(designs.filter((design) => design.catalogClass === name))}
        </section>
      ))}
    </>
  );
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
  // A page a design came from is in that design's entry; the equipment page is under Equipment; the rest (main page, history, catalogues) under Other.
  const designPages = new Set(designs.map((design) => design.page));
  const equipmentPages = pages.filter((page) => page.equipment === true && !designPages.has(page.file));
  const otherPages = pages.filter((page) => page.equipment !== true && !designPages.has(page.file));

  const count = (id: SectionId): number =>
    id === "equipment" ? rows.length + armor.length + equipmentPages.length : id === "other" ? otherPages.length : designs.filter((design) => sectionOf(design.kind) === id).length;
  const body = (id: SectionId): ReactNode => {
    if (id === "equipment") {
      return (
        <>
          {equipmentPages.length > 0 && (
            <ul className="ft-entries">
              {equipmentPages.map((page) => (
                <li key={page.file}>
                  <PageEntry page={page} />
                </li>
              ))}
            </ul>
          )}
          {armor.length > 0 && (
            <>
              <h3>{`Catalog armor mappings (${String(armor.length)})`}</h3>
              <ul className="ft-entries">
                {armor.map((item) => (
                  <li key={item.sourceName}>
                    <ArmorEntry armor={item} />
                  </li>
                ))}
              </ul>
            </>
          )}
          {rows.length > 0 && (
            <>
              <h3>{`Catalog rows (${String(rows.length)})`}</h3>
              {rows.some((row) => row.rulesLevel === "unlimited") && (
                <p>
                  The rows are Fan-made (custom), except the Ultra PPC, which is Unlimited (the highest level) because it is a 50-damage, range-75 area weapon
                  built as a joke. A design that carries one of them shows it in its own entry as well.
                </p>
              )}
              <ul className="ft-entries">
                {rows.map((row) => (
                  <li key={row.id}>
                    <EquipmentEntry row={row} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      );
    }
    if (id === "other") {
      return (
        <ul className="ft-entries">
          {otherPages.map((page) => (
            <li key={page.file}>
              <PageEntry page={page} />
            </li>
          ))}
        </ul>
      );
    }
    return <DesignList designs={designs.filter((design) => sectionOf(design.kind) === id)} site={site} rows={rows} />;
  };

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
      {site.editingNote !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-site-editing">
          <h2 id="ft-site-editing">Editing note</h2>
          <p>{site.editingNote}</p>
        </section>
      )}
      {(site.story ?? []).map((part, i) => (
        <section key={part.heading} className="ft-panel" aria-labelledby={`ft-site-story-${String(i)}`}>
          <h2 id={`ft-site-story-${String(i)}`}>{part.heading}</h2>
          {part.paragraphs.map((text, j) => (
            <p key={j}>{text}</p>
          ))}
          <p className="ft-entry__meta">{part.credit}</p>
        </section>
      ))}
      <nav className="ft-links" aria-label="Sections">
        {SECTIONS.map((section) => (
          <a key={section.id} className="bt-button bt-button--secondary" href={`#ft-site-${section.id}`}>
            {`${section.title} (${String(count(section.id))})`}
          </a>
        ))}
      </nav>
      {SECTIONS.map((section) => (
        <section key={section.id} aria-labelledby={`ft-site-${section.id}`}>
          <h2 id={`ft-site-${section.id}`}>{`${section.title} (${String(count(section.id))})`}</h2>
          {count(section.id) === 0 ? <p>None on this site.</p> : body(section.id)}
        </section>
      ))}
    </div>
  );
}
