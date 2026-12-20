// One dead fan site of the Archaeology-TRO on a page of its own: where its work came from, then its entries under six headers as a TRO lays
// them out ('Mechs, Aerospace, Vehicles, Naval, Equipment, Other). Each design is one entry holding everything that belongs to it: its readout,
// its story, the units we built, the page it came from and the special equipment it carries.
import { Link, useSearchParams } from "react-router";
import type { ReactNode } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import type { SampsonDesign, SampsonDigest, SampsonPage } from "../../data/archaeology-sampson";
import { expand } from "../../rules/catalog";
import type { EquipmentRow } from "../../rules/catalog";
import { FAN_TRO_HOME, leadById, siteById, siteState } from "./archaeology";
import ArchaeologyLeadPage from "./ArchaeologyLeadPage";
import { ArmorEntry, DesignEntry, EquipmentEntry, Fields, PageEntry } from "./ArchaeologyEntries";
import type { Field } from "./ArchaeologyEntries";
import { SiteEmblem } from "./ArchaeologyTiles";
import { StateMark } from "./WiringMark";
import { sampsonItemsOf } from "./sampson-records";
import { OwnersNote } from "./OwnersNote";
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

/** The sub-headers of Naval and Aerospace, in order, and the kinds each takes. Naval is the black navy (owner's ruling, 2026-12-18): the large craft.
 * Fighters, small craft and shuttles are Aerospace. */
const CRAFT: Readonly<Record<"naval" | "aero", readonly { title: string; test: RegExp }[]>> = {
  naval: [
    { title: "DropShips", test: /dropship/i },
    { title: "JumpShips", test: /jumpship/i },
    { title: "WarShips", test: /warship/i },
    { title: "Stations", test: /station/i },
    { title: "Satellites", test: /satellite/i },
  ],
  aero: [
    { title: "Fighters", test: /fighter/i },
    { title: "Small Craft", test: /small craft/i },
    { title: "Shuttles", test: /shuttle/i },
  ],
};

/** The sub-header a craft goes under, or undefined for a kind the section has none for. */
const craftClass = (section: "naval" | "aero", kind: string): string | undefined => CRAFT[section].find(({ test }) => test.test(kind))?.title;

/** Which header a design goes under, by the kind its page gives it: the large craft under Naval, the smaller ones under Aerospace, then 'Mechs, and every
 * other unit a vehicle, wet-navy craft (surface vessels, hydrofoils, submarines) included. */
export function sectionOf(kind: string): DesignSection {
  if (craftClass("naval", kind) !== undefined) return "naval";
  if (craftClass("aero", kind) !== undefined) return "aero";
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

/** A section's designs under sub-headers: Naval and Aerospace by the type of craft, the others by catalogue class where there is more than one (Light 'Mech,
 * Medium 'Mech and so on). A type with no design is not listed. */
function DesignList({ designs, pages, rows }: { designs: readonly SampsonDesign[]; pages: readonly SampsonPage[]; rows: readonly EquipmentRow[] }) {
  const craft = (design: SampsonDesign): string | undefined => {
    const section = sectionOf(design.kind);
    return section === "naval" || section === "aero" ? craftClass(section, design.kind) : undefined;
  };
  const classOf = (design: SampsonDesign): string => craft(design) ?? design.catalogClass;
  const held = new Set(designs.map(classOf));
  const byCraft = designs.some((design) => craft(design) !== undefined);
  const classes = byCraft ? [...CRAFT.naval, ...CRAFT.aero].map(({ title }) => title).filter((title) => held.has(title)) : [...held];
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
  if (classes.length < 2 && !byCraft) return list(designs);
  return (
    <>
      {classes.map((name) => (
        <section key={name} className="ft-class" aria-label={name}>
          <h3>{name}</h3>
          {list(designs.filter((design) => classOf(design) === name))}
        </section>
      ))}
    </>
  );
}

/** What the site held: its story, then its entries under the six headers. */
function Contents({ site, digest: { pages, history, philosophy, designs } }: { site: ArchaeologySite; digest: SampsonDigest }) {
  const story = [
    { heading: "The History of Sampson", paragraphs: history },
    { heading: "Sampson Design Philosophies", paragraphs: philosophy },
  ].filter((part) => part.paragraphs.length > 0);
  const rows = site.itemIds.flatMap((id) => ROW_BY_ID.get(id) ?? []);
  const armor = site.armor ?? [];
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
    return <DesignList designs={designs.filter((design) => sectionOf(design.kind) === id)} pages={pages} rows={rows} />;
  };

  return (
    <>
      {story.map((part, i) => (
        <section key={part.heading} className="ft-panel" aria-labelledby={`ft-site-story-${String(i)}`}>
          <h2 id={`ft-site-story-${String(i)}`}>{part.heading}</h2>
          {part.paragraphs.map((text, j) => (
            <p key={j}>{text}</p>
          ))}
          <p className="ft-entry__meta">{site.storyCredit}</p>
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
    </>
  );
}

/** A site whose rows are all the app has of it. */
const NO_DIGEST: SampsonDigest = { pages: [], history: [], philosophy: [], designs: [] };

export default function ArchaeologySitePage() {
  const [params] = useSearchParams();
  const site = siteById(params.get("id"));
  const { data, problem, retry } = useDigest<SampsonDigest>(site?.digest);
  const back = (
    <Link className="bt-back" to={FAN_TRO_HOME}>
      <span aria-hidden="true">&larr; </span>Fan TROs
    </Link>
  );
  const lead = leadById(params.get("id"));
  if (site === undefined && lead !== undefined) return <ArchaeologyLeadPage lead={lead} />;
  if (site === undefined) {
    return (
      <div className="sr-page ft-page">
        {back}
        <h1>Site not found</h1>
        <p>The Archaeology-TRO has no site at this address. The Fan TROs page lists every site it holds.</p>
      </div>
    );
  }
  const digest = site.digest === undefined ? NO_DIGEST : data;
  return (
    <div className="sr-page ft-page">
      {back}
      <div className="ft-banner">
        <SiteEmblem id={site.id} state={siteState(site)} />
        <div>
          <div className="ft-headed">
            <h1>{site.title}</h1>
            <StateMark state={siteState(site)} />
          </div>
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
        <OwnersNote />
      </section>
      {site.editingNote !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-site-editing">
          <h2 id="ft-site-editing">Editing note</h2>
          <p>{site.editingNote}</p>
        </section>
      )}
      {digest === undefined ? <DigestStatus what="the site's pages and designs" problem={problem} retry={retry} /> : <Contents site={site} digest={digest} />}
    </div>
  );
}
